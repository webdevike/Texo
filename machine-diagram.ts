// machine-diagram: render an XState v5 machine as a Mermaid stateDiagram-v2, straight from the machine definition.
// Used by skill://xstate (§ Diagram and doc per machine). Copy it into a repo next to its machines (e.g.
// src/lib/machineDiagram.ts) and call it from a docs test that fails when docs/state-machines/<name>.md is stale.
//
//   import { machineDiagram } from "./machineDiagram";
//   const mermaid = machineDiagram(myMachine);   // "stateDiagram-v2\n  ..."
//
// Draws: nested and parallel states, initial and final states, every event transition with its guard
// ("event [guard]"), `always`, `after` delays, invoke done/error. Self-transitions without a target
// (context-only updates) are left out so the picture stays readable.

import type { AnyStateMachine } from "xstate";

/** The StateNode fields the walk reads; typed structurally so the file works across xstate 5.x minors. */
interface Node {
	key: string;
	path: string[];
	type: "atomic" | "compound" | "parallel" | "final" | "history";
	states: Record<string, Node>;
	initial?: { target: Node[] };
	transitions: Map<string, Transition[]>;
	always?: Transition[];
	invoke?: { id: string; src: unknown }[];
}

interface Transition {
	eventType: string;
	target?: Node[];
	guard?: unknown;
}

function idOf(node: Node): string {
	return node.path.length === 0 ? "any_state" : node.path.join("__");
}

function guardName(guard: unknown): string | null {
	if (guard === undefined) return null;
	if (typeof guard === "string") return guard;
	if (typeof guard === "function") return guard.name || "guard";
	if (typeof guard === "object" && guard !== null && "type" in guard) return String(guard.type);
	return "guard";
}

/** Plain words for XState's internal event names; invoke events use the actor's `src` name, not its auto id. */
function eventLabel(eventType: string, node: Node): string {
	if (eventType === "") return "always";
	const actor = /^xstate\.(done|error)\.actor\.(.+)$/.exec(eventType);
	if (actor) {
		const src = node.invoke?.find((inv) => inv.id === actor[2])?.src;
		return `${actor[1]}: ${typeof src === "string" ? src : actor[2]}`;
	}
	if (eventType.startsWith("xstate.done.state.")) return "done";
	const after = /^xstate\.after\.([^.]+)\./.exec(eventType);
	if (after) return `after ${after[1]}`;
	if (eventType === "*") return "any event";
	return eventType;
}

function edges(node: Node, out: string[], indent: string): void {
	const all = [...node.transitions.values()].flat().concat(node.always ?? []);
	for (const t of all) {
		if (!t.target || t.target.length === 0) continue;
		const guard = guardName(t.guard);
		const event = eventLabel(t.eventType, node);
		const label = guard ? `${event} [${guard}]` : event;
		for (const target of t.target) out.push(`${indent}${idOf(node)} --> ${idOf(target)}: ${label}`);
	}
}

function block(node: Node, out: string[], indent: string): void {
	const children = Object.values(node.states);
	if (node.initial && node.type === "compound") {
		for (const target of node.initial.target) out.push(`${indent}[*] --> ${idOf(target)}`);
	}
	children.forEach((child, i) => {
		if (node.type === "parallel" && i > 0) out.push(`${indent}--`);
		out.push(`${indent}state "${child.key}" as ${idOf(child)}`);
		if (Object.keys(child.states).length > 0) {
			out.push(`${indent}state ${idOf(child)} {`);
			block(child, out, `${indent}  `);
			out.push(`${indent}}`);
		}
		if (child.type === "final") out.push(`${indent}${idOf(child)} --> [*]`);
		// A parallel region's edges stay inside its own `--` section.
		if (node.type === "parallel") edges(child, out, indent);
	});
	// Edges go after the region's states so Mermaid never sees a target before its declaration.
	if (node.type !== "parallel") for (const child of children) edges(child, out, indent);
}

export function machineDiagram(machine: AnyStateMachine): string {
	const root = machine.root as unknown as Node;
	const out = ["stateDiagram-v2"];
	block(root, out, "  ");
	// Root-level `on` (events handled in every state) draws from one "any state" box.
	const rootEdges: string[] = [];
	edges(root, rootEdges, "  ");
	if (rootEdges.length > 0) out.push(`  state "(any state)" as any_state`, ...rootEdges);
	return `${out.join("\n")}\n`;
}
