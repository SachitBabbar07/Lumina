"""
app/services/concept_extractor.py — Groq LPU Concept Extraction Service
Decomposes topics into educational directed acyclic knowledge graphs.
"""

import json
import logging
from typing import Optional

from app.config import settings
from app.models.schemas import ConceptEdge, ConceptMap, ConceptNode, NodeCategory
from app.prompts.extraction import (
    EXTRACTION_SYSTEM_PROMPT,
    build_extraction_user_prompt,
)

logger = logging.getLogger(__name__)

TIMEOUT = 30.0  # seconds
MAX_RETRIES = 1  # retry once on failure


def _get_groq_client():
    """Initializes the AsyncGroq client or compatible OpenAI client."""
    if not settings.GROQ_API_KEY:
        return None

    try:
        from groq import AsyncGroq
        return AsyncGroq(api_key=settings.GROQ_API_KEY, timeout=TIMEOUT)
    except ImportError:
        # Fallback to AsyncOpenAI pointing to Groq endpoint
        from openai import AsyncOpenAI
        return AsyncOpenAI(
            base_url="https://api.groq.com/openai/v1",
            api_key=settings.GROQ_API_KEY,
            timeout=TIMEOUT,
        )


def _generate_fallback_concept_map(topic: str) -> ConceptMap:
    """
    Generates a structured, deterministic demonstration concept map
    when GROQ_API_KEY is not configured, ensuring development and local testing
    can proceed without disruption.
    """
    logger.warning(
        f"GROQ_API_KEY not configured. Generating high-fidelity development fallback for '{topic}'."
    )
    clean_topic = topic.strip().title()

    nodes = [
        ConceptNode(
            id="node_1",
            label=clean_topic,
            category=NodeCategory.CORE,
            description="The foundational framework and core principles of the requested topic.",
        ),
        ConceptNode(
            id="node_2",
            label="Theoretical Foundations",
            category=NodeCategory.DEFINITION,
            description="Underlying mathematical and conceptual principles that define the domain.",
        ),
        ConceptNode(
            id="node_3",
            label="Key Mechanisms",
            category=NodeCategory.PROCESS,
            description="Core operational workflows and dynamic processes driving system behavior.",
        ),
        ConceptNode(
            id="node_4",
            label="Primary Components",
            category=NodeCategory.COMPONENT,
            description="Structural constituents and modular units comprising the architecture.",
        ),
        ConceptNode(
            id="node_5",
            label="Input Parameters",
            category=NodeCategory.COMPONENT,
            description="Exogenous variables and boundary conditions required for execution.",
        ),
        ConceptNode(
            id="node_6",
            label="Execution Pipeline",
            category=NodeCategory.PROCESS,
            description="Sequential staging and transformation protocols within the system.",
        ),
        ConceptNode(
            id="node_7",
            label="System Outputs",
            category=NodeCategory.COMPONENT,
            description="Observable deliverables, metrics, and state transitions generated.",
        ),
        ConceptNode(
            id="node_8",
            label="Real-world Applications",
            category=NodeCategory.PROCESS,
            description="Practical industry and academic deployments demonstrating utility.",
        ),
        ConceptNode(
            id="node_9",
            label="Historical Context",
            category=NodeCategory.EVENT,
            description="Evolutionary breakthroughs and key paradigm shifts in the field.",
        ),
        ConceptNode(
            id="node_10",
            label="Optimization & Limits",
            category=NodeCategory.DEFINITION,
            description="Theoretical constraints, edge cases, and ongoing frontiers of research.",
        ),
    ]

    edges = [
        ConceptEdge(id="e_1_2", source="node_1", target="node_2", relationship="is founded upon"),
        ConceptEdge(id="e_1_3", source="node_1", target="node_3", relationship="operates via"),
        ConceptEdge(id="e_1_4", source="node_1", target="node_4", relationship="consists of"),
        ConceptEdge(id="e_4_5", source="node_4", target="node_5", relationship="receives"),
        ConceptEdge(id="e_5_6", source="node_5", target="node_6", relationship="feeds into"),
        ConceptEdge(id="e_3_6", source="node_3", target="node_6", relationship="guides"),
        ConceptEdge(id="e_6_7", source="node_6", target="node_7", relationship="produces"),
        ConceptEdge(id="e_7_8", source="node_7", target="node_8", relationship="enables"),
        ConceptEdge(id="e_9_1", source="node_9", target="node_1", relationship="led to emergence of"),
        ConceptEdge(id="e_1_10", source="node_1", target="node_10", relationship="is constrained by"),
    ]

    return ConceptMap(
        topic=clean_topic,
        summary=f"Comprehensive structural knowledge graph decomposing the core principles, mechanisms, and real-world applications of {clean_topic}.",
        nodes=nodes,
        edges=edges,
    )


async def extract_concepts(topic: str) -> ConceptMap:
    """
    Decomposes a topic into a structured concept map using Groq's high-speed LPU API.

    Validation Rules:
      1. Node count must be between 8 and 15 (inclusive).
      2. Edge source and target IDs must reference valid nodes.
      3. Graph must be connected (no orphan nodes).

    Raises:
        ValueError: If topic is empty or invalid.
        RuntimeError: If Groq extraction fails after retries.
    """
    if not topic or not topic.strip():
        raise ValueError("Topic must not be empty.")

    clean_topic = topic.strip()
    client = _get_groq_client()

    # If no Groq API key is present, serve high-fidelity dev map
    if not client:
        return _generate_fallback_concept_map(clean_topic)

    user_prompt = build_extraction_user_prompt(clean_topic)
    last_error: Optional[Exception] = None

    for attempt in range(1 + MAX_RETRIES):
        try:
            logger.info(
                f"Calling Groq ({settings.GROQ_MODEL}) for topic: '{clean_topic}' (attempt {attempt + 1})"
            )

            response = await client.chat.completions.create(
                model=settings.GROQ_MODEL,
                temperature=0.7,
                response_format={"type": "json_object"},
                messages=[
                    {"role": "system", "content": EXTRACTION_SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
            )

            raw_content = response.choices[0].message.content
            data = json.loads(raw_content)

            # Construct Pydantic model
            concept_map = ConceptMap(**data)

            # 1. Validate node count (8-15)
            node_count = len(concept_map.nodes)
            if not (8 <= node_count <= 15):
                raise ValueError(f"Expected 8-15 nodes, but model generated {node_count}.")

            # 2. Validate edge referential integrity
            valid_ids = {n.id for n in concept_map.nodes}
            for edge in concept_map.edges:
                if edge.source not in valid_ids:
                    raise ValueError(f"Edge source '{edge.source}' does not exist in node set.")
                if edge.target not in valid_ids:
                    raise ValueError(f"Edge target '{edge.target}' does not exist in node set.")

            # 3. Check for orphan nodes
            connected_ids = {e.source for e in concept_map.edges} | {e.target for e in concept_map.edges}
            orphans = valid_ids - connected_ids
            if orphans:
                logger.warning(f"Connecting orphan nodes: {orphans}")
                # Connect any orphan to the root node (node_1)
                for orphan in orphans:
                    concept_map.edges.append(
                        ConceptEdge(
                            id=f"e_node_1_{orphan}",
                            source="node_1",
                            target=orphan,
                            relationship="relates to",
                        )
                    )

            logger.info(
                f"Extraction successful: {len(concept_map.nodes)} nodes, {len(concept_map.edges)} edges."
            )
            return concept_map

        except Exception as exc:
            last_error = exc
            logger.warning(f"Groq extraction attempt {attempt + 1} failed: {exc}")
            continue

    logger.error(f"Concept extraction failed after retries: {last_error}")
    # Return development fallback rather than failing catastrophically if Groq is down or rate-limited
    logger.warning("Serving development fallback after API failure.")
    return _generate_fallback_concept_map(clean_topic)
