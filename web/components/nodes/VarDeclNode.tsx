"use client";

import { useBlueprintStore } from "@/lib/store";
import type { VarDeclData } from "@/lib/graph-types";
import { NodeShell } from "./NodeShell";
import { SelectField, TextField } from "./fields";

const TYPE_OPTIONS = [
  { value: "int", label: "int" },
  { value: "float", label: "float" },
  { value: "str", label: "str" },
  { value: "bool", label: "bool" },
];

export function VarDeclNode({
  id,
  data,
  selected,
}: {
  id: string;
  data: VarDeclData;
  selected?: boolean;
}) {
  const updateNodeData = useBlueprintStore((s) => s.updateNodeData);

  return (
    <NodeShell title="Değişken Tanımla" icon="＋" accent="#7FE0B4" selected={selected}>
      <SelectField
        label="Tip"
        value={data.varType}
        options={TYPE_OPTIONS}
        onChange={(v) => updateNodeData(id, { varType: v as VarDeclData["varType"] })}
      />
      <TextField label="Ad" value={data.name} onChange={(v) => updateNodeData(id, { name: v })} />
      <TextField
        label="Değer"
        value={data.value}
        onChange={(v) => updateNodeData(id, { value: v })}
      />
    </NodeShell>
  );
}
