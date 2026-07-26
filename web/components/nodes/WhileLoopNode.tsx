"use client";

import { useBlueprintStore } from "@/lib/store";
import type { WhileLoopData } from "@/lib/graph-types";
import { NodeShell } from "./NodeShell";
import { TextField } from "./fields";

export function WhileLoopNode({
  id,
  data,
  selected,
}: {
  id: string;
  data: WhileLoopData;
  selected?: boolean;
}) {
  const updateNodeData = useBlueprintStore((s) => s.updateNodeData);

  return (
    <NodeShell
      title="İken Döngüsü"
      icon="↻"
      accent="#F2B84B"
      selected={selected}
      execOuts={[
        { id: "body", label: "govde", top: "44%" },
        { id: "done", label: "bitti", top: "78%" },
      ]}
    >
      <TextField
        label="Koşul"
        value={data.condition}
        placeholder="x < 5"
        onChange={(v) => updateNodeData(id, { condition: v })}
      />
    </NodeShell>
  );
}
