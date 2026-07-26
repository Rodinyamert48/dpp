"use client";

import { useBlueprintStore } from "@/lib/store";
import type { ForLoopData } from "@/lib/graph-types";
import { NodeShell } from "./NodeShell";
import { TextField } from "./fields";

export function ForLoopNode({
  id,
  data,
  selected,
}: {
  id: string;
  data: ForLoopData;
  selected?: boolean;
}) {
  const updateNodeData = useBlueprintStore((s) => s.updateNodeData);

  return (
    <NodeShell
      title="Dongu (for)"
      icon="↺"
      accent="#F2B84B"
      selected={selected}
      execOuts={[
        { id: "body", label: "govde", top: "44%" },
        { id: "done", label: "bitti", top: "78%" },
      ]}
    >
      <TextField
        label="Değişken"
        value={data.varName}
        onChange={(v) => updateNodeData(id, { varName: v })}
      />
      <div className="flex gap-2">
        <TextField
          label="Başlangıç"
          value={data.from}
          onChange={(v) => updateNodeData(id, { from: v })}
        />
        <TextField label="Bitiş" value={data.to} onChange={(v) => updateNodeData(id, { to: v })} />
      </div>
    </NodeShell>
  );
}
