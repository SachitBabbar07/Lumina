"use client";

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeMouseHandler,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ConceptNode } from "./ConceptNode";

const nodeTypes = {
  concept: ConceptNode,
};

const INITIAL_NODES: Node[] = [
  {
    id: "node_1",
    type: "concept",
    position: { x: 170, y: 15 },
    data: {
      id: "node_1",
      label: "Photosynthesis",
      category: "core",
      description: "Process converting light into chemical energy",
    },
  },
  {
    id: "node_2",
    type: "concept",
    position: { x: 20, y: 150 },
    data: {
      id: "node_2",
      label: "Chloroplast",
      category: "component",
      description: "Organelle housing light reaction thylakoids",
    },
  },
  {
    id: "node_3",
    type: "concept",
    position: { x: 320, y: 150 },
    data: {
      id: "node_3",
      label: "Light Reactions",
      category: "process",
      description: "Photon capture producing ATP & NADPH",
    },
  },
  {
    id: "node_4",
    type: "concept",
    position: { x: 40, y: 290 },
    data: {
      id: "node_4",
      label: "Calvin Cycle",
      category: "process",
      description: "Dark reactions fixing CO2 into glucose",
    },
  },
  {
    id: "node_5",
    type: "concept",
    position: { x: 300, y: 290 },
    data: {
      id: "node_5",
      label: "ATP & NADPH",
      category: "component",
      description: "Energy carriers fueling carbon reduction",
    },
  },
];

const INITIAL_EDGES: Edge[] = [
  {
    id: "e1-2",
    source: "node_1",
    target: "node_2",
    label: "occurs inside",
    type: "smoothstep",
    animated: true,
    style: { stroke: "#38BDF8", strokeWidth: 1.5 },
    labelStyle: { fill: "#94A3B8", fontSize: 10, fontFamily: "monospace" },
    labelBgStyle: { fill: "#0D1117", fillOpacity: 0.9 },
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4,
  },
  {
    id: "e1-3",
    source: "node_1",
    target: "node_3",
    label: "initiates via",
    type: "smoothstep",
    animated: true,
    style: { stroke: "#34D399", strokeWidth: 1.5 },
    labelStyle: { fill: "#94A3B8", fontSize: 10, fontFamily: "monospace" },
    labelBgStyle: { fill: "#0D1117", fillOpacity: 0.9 },
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4,
  },
  {
    id: "e3-5",
    source: "node_3",
    target: "node_5",
    label: "synthesizes",
    type: "smoothstep",
    animated: true,
    style: { stroke: "#60A5FA", strokeWidth: 1.5 },
    labelStyle: { fill: "#94A3B8", fontSize: 10, fontFamily: "monospace" },
    labelBgStyle: { fill: "#0D1117", fillOpacity: 0.9 },
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4,
  },
  {
    id: "e5-4",
    source: "node_5",
    target: "node_4",
    label: "fuels",
    type: "smoothstep",
    animated: true,
    style: { stroke: "#F59E0B", strokeWidth: 1.5 },
    labelStyle: { fill: "#94A3B8", fontSize: 10, fontFamily: "monospace" },
    labelBgStyle: { fill: "#0D1117", fillOpacity: 0.9 },
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4,
  },
  {
    id: "e2-4",
    source: "node_2",
    target: "node_4",
    label: "contains stroma",
    type: "smoothstep",
    style: { stroke: "#52525B", strokeWidth: 1.2 },
    labelStyle: { fill: "#71717A", fontSize: 10, fontFamily: "monospace" },
    labelBgStyle: { fill: "#0D1117", fillOpacity: 0.9 },
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4,
  },
];

interface DemoPreviewGraphProps {
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
}

export function DemoPreviewGraph({ selectedNodeId, onSelectNode }: DemoPreviewGraphProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, , onEdgesChange] = useEdgesState(INITIAL_EDGES);

  // Mark selected node
  useMemo(() => {
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        selected: n.id === selectedNodeId,
      }))
    );
  }, [selectedNodeId, setNodes]);

  const handleNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      onSelectNode(node.id);
    },
    [onSelectNode]
  );

  return (
    <div className="w-full h-[440px] sm:h-[460px] bg-[#07080C] relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.18, maxZoom: 1.1 }}
        minZoom={0.5}
        maxZoom={1.6}
        panOnScroll={false}
        zoomOnScroll={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="rgba(255, 255, 255, 0.07)"
        />
        <Controls
          position="bottom-left"
          showInteractive={false}
          className="!bg-[#0D1117] !border-white/10 !rounded-lg overflow-hidden [&>button]:!bg-[#0D1117] [&>button]:!border-white/10 [&>button]:!fill-zinc-300"
        />
      </ReactFlow>
    </div>
  );
}
