import { ConceptMap, ExplanationResponse, QuizResponse } from "@/types";

export const MOCK_CONCEPT_MAP: ConceptMap = {
  topic: "Photosynthesis",
  summary:
    "Photosynthesis is the process by which green plants convert light energy into chemical energy, producing glucose and oxygen from carbon dioxide and water.",
  nodes: [
    { id: "node-1", label: "Photosynthesis", description: "Process converting light energy to chemical energy", category: "core" },
    { id: "node-2", label: "Sunlight", description: "Primary energy source driving the process", category: "component" },
    { id: "node-3", label: "Chlorophyll", description: "Green pigment that absorbs light energy", category: "component" },
    { id: "node-4", label: "Carbon Dioxide", description: "Gas absorbed from the atmosphere", category: "component" },
    { id: "node-5", label: "Water", description: "Absorbed by roots from the soil", category: "component" },
    { id: "node-6", label: "Light Reactions", description: "First stage occurring in thylakoid membranes", category: "process" },
    { id: "node-7", label: "Calvin Cycle", description: "Second stage occurring in the stroma", category: "process" },
    { id: "node-8", label: "Glucose", description: "Sugar produced as the main energy output", category: "component" },
    { id: "node-9", label: "Oxygen", description: "Released as a byproduct into the atmosphere", category: "component" },
    { id: "node-10", label: "Chloroplast", description: "Organelle where photosynthesis takes place", category: "component" },
  ],
  edges: [
    { id: "e-1", source: "node-2", target: "node-3", relationship: "absorbed by" },
    { id: "e-2", source: "node-3", target: "node-6", relationship: "powers" },
    { id: "e-3", source: "node-5", target: "node-6", relationship: "split during" },
    { id: "e-4", source: "node-6", target: "node-9", relationship: "releases" },
    { id: "e-5", source: "node-6", target: "node-7", relationship: "provides ATP to" },
    { id: "e-6", source: "node-4", target: "node-7", relationship: "fixed during" },
    { id: "e-7", source: "node-7", target: "node-8", relationship: "produces" },
    { id: "e-8", source: "node-10", target: "node-1", relationship: "hosts" },
    { id: "e-9", source: "node-3", target: "node-10", relationship: "found in" },
    { id: "e-10", source: "node-1", target: "node-6", relationship: "begins with" },
    { id: "e-11", source: "node-1", target: "node-7", relationship: "continues with" },
    { id: "e-12", source: "node-8", target: "node-1", relationship: "is output of" },
  ],
};

export const MOCK_EXPLANATIONS: Record<string, ExplanationResponse> = {
  eli5: {
    explanation:
      "Chlorophyll is like green paint inside leaves. It's what makes leaves green! Its special job is to catch sunlight, kind of like how a solar panel catches sun to make electricity. Without chlorophyll, plants couldn't eat!",
    analogy: "Think of chlorophyll like a tiny solar panel inside every leaf — it catches sunlight and turns it into energy the plant can use.",
    example: "Next time you see a green leaf, you're actually seeing millions of tiny chlorophyll molecules working hard to catch sunlight!",
    key_terms: ["pigment", "light absorption", "leaf cells"],
  },
  beginner: {
    explanation:
      "Chlorophyll is a green pigment found inside plant cells, specifically in structures called chloroplasts. Its primary function is to absorb light energy from the sun, which the plant then uses to power photosynthesis. Chlorophyll absorbs mostly blue and red light, reflecting green light — which is why plants appear green to us.",
    analogy: "Chlorophyll works like a solar panel that specifically captures blue and red light waves while bouncing green light back to our eyes.",
    example: "When leaves change color in autumn, it's because chlorophyll breaks down and stops masking the other pigments (yellows and oranges) that were always there.",
    key_terms: ["pigment", "chloroplast", "light absorption", "wavelength"],
  },
  intermediate: {
    explanation:
      "Chlorophyll is a photosynthetic pigment located in the thylakoid membranes of chloroplasts. It contains a porphyrin ring with a magnesium ion at its center, which is responsible for light absorption. Chlorophyll a absorbs primarily at 430nm (blue) and 662nm (red), while chlorophyll b absorbs at 453nm and 642nm. The absorbed photon energy excites electrons, which are then transferred through the electron transport chain to generate ATP and NADPH.",
    analogy: null,
    example: "In a spectrophotometry lab, you can measure chlorophyll concentration by analyzing how much light at 662nm is absorbed by a leaf extract solution.",
    key_terms: ["porphyrin ring", "thylakoid membrane", "electron transport chain", "ATP", "NADPH"],
  },
  advanced: {
    explanation:
      "Chlorophyll molecules are tetrapyrrole-based chromophores coordinated around a central Mg²⁺ ion, embedded in the thylakoid membrane lipid bilayer via a hydrophobic phytol tail. In photosystem II (P680), chlorophyll a acts as the primary electron donor, with photoexcitation promoting an electron to the excited singlet state S₁, subsequently transferred to pheophytin. The resultant P680⁺ oxidation potential (+1.12V) is sufficient to drive the oxygen-evolving complex (OEC), catalyzing H₂O oxidation via the Kok cycle (S₀-S₄ states). Antenna chlorophylls in light-harvesting complexes (LHCII) exhibit Förster resonance energy transfer (FRET) with near-unity quantum efficiency.",
    analogy: null,
    example: "Fluorescence spectroscopy of isolated PSII reaction centers reveals the charge separation dynamics between P680* and pheophytin occurring within ~3 picoseconds.",
    key_terms: ["P680", "pheophytin", "Kok cycle", "FRET", "quantum yield", "reaction center"],
  },
};

export const MOCK_QUIZ: QuizResponse = {
  questions: [
    {
      id: "q1",
      question: "What is the primary role of chlorophyll in photosynthesis?",
      options: [
        "To absorb water from the soil",
        "To absorb light energy from the sun",
        "To release oxygen into the air",
        "To transport glucose to other parts",
      ],
      correct_index: 1,
      explanation:
        "Chlorophyll absorbs light energy, primarily from red and blue wavelengths, which drives the photosynthesis reactions.",
    },
    {
      id: "q2",
      question: "What are the two main stages of photosynthesis?",
      options: [
        "Krebs cycle and glycolysis",
        "Light reactions and Calvin cycle",
        "Transpiration and respiration",
        "Osmosis and diffusion",
      ],
      correct_index: 1,
      explanation:
        "Photosynthesis occurs in two stages: light reactions (in thylakoids) and the Calvin cycle (in stroma).",
    },
    {
      id: "q3",
      question: "Which gas is released as a byproduct of photosynthesis?",
      options: ["Carbon dioxide", "Nitrogen", "Oxygen", "Hydrogen"],
      correct_index: 2,
      explanation: "Oxygen is released when water molecules are split during the light reactions.",
    },
    {
      id: "q4",
      question: "Where does photosynthesis take place inside a plant cell?",
      options: ["Mitochondria", "Nucleus", "Chloroplast", "Cell membrane"],
      correct_index: 2,
      explanation:
        "Chloroplasts contain chlorophyll and are the organelles where both light reactions and the Calvin cycle occur.",
    },
  ],
};
