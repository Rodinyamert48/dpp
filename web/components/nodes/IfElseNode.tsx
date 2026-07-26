"use client";

import { useBlueprintStore } from "@/lib/store";
import type { IfElseData } from "@/lib/graph-types";
import { NodeShell } from "./NodeShell";
import { TextField } from "./fields";

export function IfElseNode({
  id,
  data,
  selected,
}: {
  id: string;
  data: IfElseData;
  selected?: boolean;
}) {
  const updateNodeData = useBlueprintStore((s) => s.updateNodeData);

  return (
    <NodeShell
      title="Eğer / Değilse"
      icon="◇"
      accent="#F2B84B"
      selected={selected}
      execOuts={[
        { id: "true", label: "dogru", top: "44%" },
        { id: "false", label: "yanlis", top: "78%" },
      ]}
    >
      <TextField
        label="Koşul"
        value={data.condition}
        placeholder="sayi > 0"
        onChange={(v) => updateNodeData(id, { condition: v })}
      />
      <p className="text-[10px] text-muted leading-snug pt-1">
        İki dalı da aynı sonraki node&apos;a bağlarsan akış oradan birleşerek devam eder.
      </p>
    </NodeShell>
  );
}
