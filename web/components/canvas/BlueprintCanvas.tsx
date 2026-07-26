"use client";

import { useCallback, useRef } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useBlueprintStore } from "@/lib/store";
import { nodeTypes } from "@/components/nodes";
import type { NodeKind } from "@/lib/graph-types";

const VALID_KINDS: NodeKind[] = [
  "say",
  "varDecl",
  "assign",
  "ifElse",
  "whileLoop",
  "forLoop",
];

function CanvasInner() {
  const nodes = useBlueprintStore((s) => s.nodes);
  const edges = useBlueprintStore((s) => s.edges);
  const onNodesChange = useBlueprintStore((s) => s.onNodesChange);
  const onEdgesChange = useBlueprintStore((s) => s.onEdgesChange);
  const onConnect = useBlueprintStore((s) => s.onConnect);
  const addNode = useBlueprintStore((s) => s.addNode);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const kind = event.dataTransfer.getData("application/dpp-node") as NodeKind;
      if (!VALID_KINDS.includes(kind)) return;

      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      addNode(kind, position);
    },
    [addNode, screenToFlowPosition]
  );

  return (
    <div className="w-full h-full" ref={wrapperRef} onDragOver={onDragOver} onDrop={onDrop}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{ type: "default" }}
        minZoom={0.3}
        maxZoom={1.5}
      >
        <Background variant={BackgroundVariant.Dots} gap={32} size={1} color="#1C4B78" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}

export function BlueprintCanvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}
