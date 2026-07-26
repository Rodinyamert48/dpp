"use client";

import { useCallback } from "react";
import { useBlueprintStore } from "./store";
import { generateDpp, CodegenError } from "./codegen";
import { runDpp } from "./pyodide-runner";

export function useRunProgram() {
  const nodes = useBlueprintStore((s) => s.nodes);
  const edges = useBlueprintStore((s) => s.edges);
  const setCode = useBlueprintStore((s) => s.setCode);
  const setOutput = useBlueprintStore((s) => s.setOutput);
  const appendOutput = useBlueprintStore((s) => s.appendOutput);
  const setStatus = useBlueprintStore((s) => s.setStatus);

  return useCallback(async () => {
    setOutput([]);

    let code: string;
    try {
      code = generateDpp(nodes, edges);
      setCode(code);
    } catch (err) {
      const message =
        err instanceof CodegenError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Bilinmeyen bir hata oluştu.";
      setCode("");
      setOutput([`Kod üretilemedi: ${message}`]);
      setStatus("error");
      return;
    }

    setStatus("running");
    try {
      const result = await runDpp(code, (line) => appendOutput(line));
      if (result.lines.length === 0) {
        appendOutput("(çıktı yok)");
      }
      setStatus(result.ok ? "ok" : "error");
    } catch (err) {
      appendOutput(
        `Pyodide başlatılamadı: ${err instanceof Error ? err.message : String(err)}`
      );
      setStatus("error");
    }
  }, [nodes, edges, setCode, setOutput, appendOutput, setStatus]);
}
