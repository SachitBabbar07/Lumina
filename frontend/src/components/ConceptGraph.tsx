"use client";

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeMouseHandler,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { ConceptNode } from "./ConceptNode";
import { useAnimatedGraph } from "@/hooks/useAnimatedGraph";
import { ConceptNode as ConceptNodeType } from "@/types";

const nodeTypes = {
  concept: ConceptNode,
};

interface ConceptGraphProps {
  nodes: Node[];
  edges: Edge[];
  onNodeClick?: (node: ConceptNodeType) => void;
  selectedNodeId?: string | null;
}

export function ConceptGraph({ 
  nodes: allNodes, 
  edges: allEdges, 
  onNodeClick,
  selectedNodeId 
}: ConceptGraphProps) {
  // Staggered node appearance
  const { visibleNodes, visibleEdges } = useAnimatedGraph(allNodes, allEdges);

  const [nodes, setNodes, onNodesChange] = useNodesState(visibleNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(visibleEdges);

  // Sync animated nodes/edges into React Flow state & mark selected
  useMemo(() => {
    setNodes(
      visibleNodes.map((n) => ({
        ...n,
        selected: selectedNodeId ? n.id === selectedNodeId : false,
      }))
    );
  }, [visibleNodes, setNodes, selectedNodeId]);

  useMemo(() => {
    setEdges(visibleEdges);
  }, [visibleEdges, setEdges]);

  // Handle node click
  const handleNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      if (onNodeClick) {
        onNodeClick(node.data as unknown as ConceptNodeType);
      }
    },
    [onNodeClick]
  );

  return (
    <div className="w-full h-full bg-[#08090C]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2, maxZoom: 1.2 }}
        minZoom={0.3}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{
          style: { stroke: "#3F3F46", strokeWidth: 1.5 },
          type: "default",
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="rgba(255, 255, 255, 0.08)"
        />
        <Controls
          position="bottom-right"
          showInteractive={false}
        />
        <MiniMap
          position="bottom-left"
          nodeColor={() => "#38BDF8"}
          maskColor="rgba(8, 9, 12, 0.85)"
        />
      </ReactFlow>
    </div>
  );
}
