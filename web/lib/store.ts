import { create } from "zustand";
import {
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
} from "@xyflow/react";
import { nanoid } from "nanoid";
import { BpNodeData, NodeKind, defaultDataFor } from "./graph-types";

export type BpNode = Node<BpNodeData>;

interface BlueprintState {
  nodes: BpNode[];
  edges: Edge[];
  code: string;
  output: string[];
  status: "idle" | "running" | "ok" | "error";
  onNodesChange: (changes: NodeChange<BpNode>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (kind: NodeKind, position: { x: number; y: number }) => void;
  updateNodeData: (id: string, data: Partial<BpNodeData>) => void;
  removeNode: (id: string) => void;
  setCode: (code: string) => void;
  setOutput: (lines: string[]) => void;
  appendOutput: (line: string) => void;
  setStatus: (status: BlueprintState["status"]) => void;
}

const initialNodes: BpNode[] = [
  {
    id: "start",
    type: "start",
    position: { x: 40, y: 180 },
    data: { kind: "start" },
    deletable: false,
  },
];

export const useBlueprintStore = create<BlueprintState>((set, get) => ({
  nodes: initialNodes,
  edges: [],
  code: "",
  output: [],
  status: "idle",

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) });
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) });
  },

  onConnect: (connection) => {
    // Aynı hedef "in" pinine birden fazla kablo bağlanabilir (merge/join
    // noktaları için gerekli — bkz. lib/codegen.ts), bu yüzden React Flow'un
    // varsayılan addEdge'ini değil, doğrudan ekleme yapıyoruz.
    const id = `e_${nanoid(6)}`;
    set({
      edges: [
        ...get().edges,
        {
          id,
          source: connection.source!,
          target: connection.target!,
          sourceHandle: connection.sourceHandle,
          targetHandle: connection.targetHandle,
          type: "exec",
        },
      ],
    });
  },

  addNode: (kind, position) => {
    const id = `${kind}_${nanoid(6)}`;
    const node: BpNode = {
      id,
      type: kind,
      position,
      data: defaultDataFor(kind),
    };
    set({ nodes: [...get().nodes, node] });
  },

  updateNodeData: (id, partial) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...partial } as BpNodeData } : n
      ),
    });
  },

  removeNode: (id) => {
    set({
      nodes: get().nodes.filter((n) => n.id !== id),
      edges: get().edges.filter((e) => e.source !== id && e.target !== id),
    });
  },

  setCode: (code) => set({ code }),
  setOutput: (lines) => set({ output: lines }),
  appendOutput: (line) => set({ output: [...get().output, line] }),
  setStatus: (status) => set({ status }),
}));
