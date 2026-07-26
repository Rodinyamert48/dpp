"use client";

import { useBlueprintStore } from "@/lib/store";
import type { AssignData } from "@/lib/graph-types";
import { NodeShell } from "./NodeShell";
import { TextField } from "./fields";

export function AssignNode({
  id,
  data,
  selected,
}: {
  id: string;
  data: AssignData;
  selected?: boolean;
}) {
  const updateNodeData = useBlueprintStore((s) => s.updateNodeData);

  return (
    <NodeShell title="Değer Ata" icon="↦" accent="#7FE0B4" selected={selected}>
      <TextField label="Ad" value={data.name} onChange={(v) => updateNodeData(id, { name: v })} />
      <TextField
        label="Yeni Değer"
        value={data.value}
        onChange={(v) => updateNodeData(id, { value: v })}
      />
    </NodeShell>
  );
}
