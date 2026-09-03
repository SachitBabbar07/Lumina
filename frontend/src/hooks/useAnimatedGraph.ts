"use client";

import { useState, useEffect, useMemo } from "react";
import { type Node, type Edge } from "@xyflow/react";

const STAGGER_DELAY = 150; // ms between each node appearing

export function useAnimatedGraph(allNodes: Node[], allEdges: Edge[]) {
  const [visibleCount, setVisibleCount] = useState(0);

  // Reset and animate when nodes change
  useEffect(() => {
    if (allNodes.length === 0) {
      setVisibleCount(0);
      return;
    }

    // Reset for new data
    setVisibleCount(0);

    // Stagger nodes in one by one
    const timeouts: NodeJS.Timeout[] = [];
    allNodes.forEach((_, index) => {
      const timeout = setTimeout(() => {
        setVisibleCount(index + 1);
      }, (index + 1) * STAGGER_DELAY);
      timeouts.push(timeout);
    });

    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, [allNodes]);

  // Slice nodes to only show the visible ones
  const visibleNodes = useMemo(
    () => allNodes.slice(0, visibleCount),
    [allNodes, visibleCount]
  );

  // Only show edges where BOTH source and target are visible
  const visibleNodeIds = useMemo(
    () => new Set(visibleNodes.map((n) => n.id)),
    [visibleNodes]
  );

  const visibleEdges = useMemo(
    () =>
      allEdges.filter(
        (edge) => visibleNodeIds.has(edge.source) && visibleNodeIds.has(edge.target)
      ),
    [allEdges, visibleNodeIds]
  );

  const isAnimating = visibleCount < allNodes.length;

  return { visibleNodes, visibleEdges, isAnimating };
}
