import dagre from "dagre";
import { ConceptMap } from "@/types";
import { type Node, type Edge } from "@xyflow/react";
import { LayoutDirection } from "@/components/LayoutSwitcher";

const NODE_WIDTH = 200;
const NODE_HEIGHT = 80;

export function getLayoutedElements(
  conceptMap: ConceptMap,
  direction: LayoutDirection = "TB"
): { nodes: Node[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));

  if (direction === "radial") {
    // For radial: use wider spacing
    g.setGraph({
      rankdir: "TB",
      nodesep: 120,
      ranksep: 140,
      marginx: 60,
      marginy: 60,
    });
  } else {
    g.setGraph({
      rankdir: direction,
      nodesep: direction === "LR" ? 60 : 80,
      ranksep: direction === "LR" ? 140 : 100,
      marginx: 40,
      marginy: 40,
    });
  }

  // Add nodes to dagre
  conceptMap.nodes.forEach((node) => {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });

  // Add edges to dagre
  conceptMap.edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  // Calculate layout
  dagre.layout(g);

  // For radial layout, transform positions into a circular arrangement
  let nodePositions: Record<string, { x: number; y: number }> = {};

  if (direction === "radial") {
    const core = conceptMap.nodes.find((n) => n.category === "core");
    const otherNodes = conceptMap.nodes.filter((n) => n.id !== core?.id);
    const centerX = 400;
    const centerY = 400;

    if (core) {
      nodePositions[core.id] = { x: centerX - NODE_WIDTH / 2, y: centerY - NODE_HEIGHT / 2 };
    }

    // Arrange other nodes in concentric circles
    const radius = 250;
    otherNodes.forEach((node, i) => {
      const angle = (2 * Math.PI * i) / otherNodes.length - Math.PI / 2;
      nodePositions[node.id] = {
        x: centerX + radius * Math.cos(angle) - NODE_WIDTH / 2,
        y: centerY + radius * Math.sin(angle) - NODE_HEIGHT / 2,
      };
    });
  } else {
    conceptMap.nodes.forEach((node) => {
      const pos = g.node(node.id);
      nodePositions[node.id] = {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      };
    });
  }

  // Convert to React Flow nodes
  const nodes: Node[] = conceptMap.nodes.map((node) => ({
    id: node.id,
    type: "concept",
    position: nodePositions[node.id],
    data: node as unknown as Record<string, unknown>,
  }));

  // Edge styles based on direction
  const isHorizontal = direction === "LR";

  const edges: Edge[] = conceptMap.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.relationship,
    type: direction === "radial" ? "straight" : "default",
    animated: false,
    style: { stroke: "#4B5563", strokeWidth: 1.5 },
    labelStyle: { fill: "#9CA3AF", fontSize: 11, fontWeight: 500 },
    labelBgStyle: { fill: "#0A0E1A", fillOpacity: 0.85 },
    labelBgPadding: [6, 4] as [number, number],
    labelBgBorderRadius: 4,
    sourcePosition: isHorizontal ? "right" : undefined,
    targetPosition: isHorizontal ? "left" : undefined,
  }));

  return { nodes, edges };
}
