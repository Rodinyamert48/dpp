import type { NodeTypes } from "@xyflow/react";
import { StartNode } from "./StartNode";
import { SayNode } from "./SayNode";
import { VarDeclNode } from "./VarDeclNode";
import { AssignNode } from "./AssignNode";
import { IfElseNode } from "./IfElseNode";
import { WhileLoopNode } from "./WhileLoopNode";
import { ForLoopNode } from "./ForLoopNode";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const nodeTypes: NodeTypes = {
  start: StartNode as any,
  say: SayNode as any,
  varDecl: VarDeclNode as any,
  assign: AssignNode as any,
  ifElse: IfElseNode as any,
  whileLoop: WhileLoopNode as any,
  forLoop: ForLoopNode as any,
};
