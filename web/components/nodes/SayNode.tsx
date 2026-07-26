"use client";

import { useBlueprintStore } from "@/lib/store";
import type { SayData } from "@/lib/graph-types";
import { NodeShell } from "./NodeShell";
import { TextField } from "./fields";

export function SayNode({
  id,
  data,
  selected,
}: {
  id: string;
  data: SayData;
  selected?: boolean;
}) {
  const updateNodeData = useBlueprintStore((s) => s.updateNodeData);

  return (
    <NodeShell title="Yazdır" icon="🖨" accent="#4FC3F7" selected={selected}>
      <TextField
        label="İfade (say ...)"
        value={data.expression}
        placeholder='"Merhaba " + isim'
        onChange={(v) => updateNodeData(id, { expression: v })}
      />
    </NodeShell>
  );
}
