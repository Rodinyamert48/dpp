import { BlueprintCanvas } from "@/components/canvas/BlueprintCanvas";
import { NodePalette } from "@/components/panel/NodePalette";
import { CodePanel } from "@/components/panel/CodePanel";
import { OutputConsole } from "@/components/panel/OutputConsole";
import { TopBar } from "@/components/panel/TopBar";

export default function Home() {
  return (
    <div className="h-screen w-screen flex flex-col bg-blueprint-bg text-ink">
      <TopBar />
      <div className="flex flex-1 min-h-0">
        <NodePalette />
        <main className="flex-1 min-w-0">
          <BlueprintCanvas />
        </main>
        <div className="w-[380px] shrink-0 border-l border-blueprint-line flex flex-col">
          <div className="h-1/2 border-b border-blueprint-line min-h-0">
            <CodePanel />
          </div>
          <div className="h-1/2 min-h-0">
            <OutputConsole />
          </div>
        </div>
      </div>
    </div>
  );
}
