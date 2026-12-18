import './styles.css';
import { IconArrowDown, IconArrowUp, IconArrowUpRight, IconBookmark, IconBraces, IconBrain, IconBulb, IconCheck, IconChecklist, IconChevronDown, IconChevronLeft, IconChevronRight, IconCircle, IconCircleCheck, IconCircleDashed, IconCircleDot, IconCircleX, IconCopy, IconFile, IconFileCode, IconFileSpreadsheet, IconFileText, IconFileTypePdf, IconFlask, IconFolder, IconFolderOpen, IconListDetails, IconListSearch, IconPaperclip, IconPhoto, IconPlayerPlay, IconPlayerStopFilled, IconRobot, IconRoute, IconShieldQuestion, IconStack2, IconTable, IconTerminal2, IconTool, IconTrash, IconWorld, IconX } from "@tabler/icons-react";
import { BaseActionIcon, BaseAnchor, BaseAvatar, BaseBadge, BaseBox, BaseButton, BaseCollapse, BaseCopyButton, BaseDivider, BaseFileButton, BaseGroup, BaseHoverCard, BaseImage, BaseLoader, BaseMenu, BasePaper, BaseProgress, BaseRingProgress, BaseStack, BaseText, BaseTextarea, BaseThemeIcon, BaseTooltip, BaseTransition, BaseTree, BaseUnstyledButton, BaseVisuallyHidden, useBaseClipboard, useBaseReducedMotion, useBaseTree, useBaseUncontrolled } from "../index.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { TexoCodeBlock, TexoStreamingMarkdown } from "../markdown/index.js";
import { Children, Fragment as Fragment$1, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
var trace_module_default = {
	trace: "_trace_tf7oc_1",
	line: "_line_tf7oc_5",
	icon: "_icon_tf7oc_21",
	title: "_title_tf7oc_29",
	description: "_description_tf7oc_34",
	chevron: "_chevron_tf7oc_39",
	trigger: "_trigger_tf7oc_49",
	"static": "_static_tf7oc_65",
	content: "_content_tf7oc_71"
};
// src/trace.tsx
/** The steps an agent took in one turn, one line each. */
function TexoTrace({ children }) {
	return /* @__PURE__ */ jsx(BaseStack, {
		gap: "2xs",
		className: trace_module_default.trace,
		"data-trace": true,
		children
	});
}
/**
* One step an agent took: an icon, a title, an optional description, and detail that expands.
* Every agent step (reasoning, tool calls, plan and queue items, tasks, sources) has this shape.
*/
function TexoTraceStep({ title, icon, description, status = "done", children, defaultOpen = false, open, onOpenChange, href }) {
	const [opened, setOpened] = useBaseUncontrolled({
		value: open,
		defaultValue: defaultOpen,
		finalValue: false,
		onChange: onOpenChange
	});
	const collapsible = children !== void 0 && children !== null && children !== false;
	const line = /* @__PURE__ */ jsxs(BaseGroup, {
		gap: "xs",
		wrap: "nowrap",
		className: trace_module_default.line,
		"data-status": status,
		children: [
			/* @__PURE__ */ jsx(BaseBox, {
				component: "span",
				className: trace_module_default.icon,
				"aria-hidden": true,
				children: status === "running" ? /* @__PURE__ */ jsx(BaseLoader, { size: 14 }) : icon
			}),
			/* @__PURE__ */ jsx(BaseText, {
				component: "span",
				size: "sm",
				truncate: true,
				className: trace_module_default.title,
				title: typeof title === "string" ? title : void 0,
				children: title
			}),
			description !== void 0 && /* @__PURE__ */ jsx(BaseText, {
				component: "span",
				size: "sm",
				c: "dimmed",
				className: trace_module_default.description,
				children: description
			}),
			href && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(BaseVisuallyHidden, { children: "(opens in a new tab)" }), /* @__PURE__ */ jsx(BaseBox, {
				component: "span",
				className: trace_module_default.icon,
				"aria-hidden": true,
				children: /* @__PURE__ */ jsx(IconArrowUpRight, { size: 16 })
			})] }),
			collapsible && !href && /* @__PURE__ */ jsx(BaseBox, {
				component: "span",
				className: trace_module_default.chevron,
				"aria-hidden": true,
				"data-open": opened || void 0,
				children: /* @__PURE__ */ jsx(IconChevronRight, { size: 16 })
			})
		]
	});
	if (href) return /* @__PURE__ */ jsx(BaseUnstyledButton, {
		component: "a",
		href,
		target: "_blank",
		rel: "noopener noreferrer",
		className: trace_module_default.trigger,
		"data-trace-step": true,
		children: line
	});
	if (!collapsible) return /* @__PURE__ */ jsx(BaseBox, {
		className: trace_module_default.static,
		"data-trace-step": true,
		children: line
	});
	return /* @__PURE__ */ jsxs(BaseBox, {
		"data-trace-step": true,
		children: [/* @__PURE__ */ jsx(BaseUnstyledButton, {
			className: trace_module_default.trigger,
			"aria-expanded": opened,
			onClick: () => setOpened(!opened),
			children: line
		}), /* @__PURE__ */ jsx(BaseCollapse, {
			expanded: opened,
			children: /* @__PURE__ */ jsx(BaseBox, {
				className: trace_module_default.content,
				pt: "2xs",
				pb: "xs",
				children
			})
		})]
	});
}
// src/ui-message.ts
var isTextPart = (part) => part.type === "text";
var isReasoningPart = (part) => part.type === "reasoning";
var isToolPart = (part) => part.type.startsWith("tool-") || part.type === "dynamic-tool";
var isSourceUrlPart = (part) => part.type === "source-url";
var isSourceDocumentPart = (part) => part.type === "source-document";
var isFilePart = (part) => part.type === "file";
/** The message's text parts joined, e.g. to copy a reply. */
function getTexoMessageText(message) {
	return message.parts.filter(isTextPart).map((p) => p.text).join("\n\n");
}
/** `tool-runCommand` -> `runCommand`; a dynamic tool -> its `toolName`. */
function getTexoToolName(part) {
	return part.type === "dynamic-tool" ? part.toolName ?? "tool" : part.type.slice(5);
}
/**
* How a tool part reads as a trace line, following the AI Elements tool states. `streaming`: the
* chat is still streaming (`status === 'streaming' || status === 'submitted'`); a call with no
* output after the stream stopped failed, unless it runs on the client (`clientSide`), where it
* waits for `addToolOutput`.
*/
function getTexoToolStatus(part, streaming, clientSide = false) {
	switch (part.state) {
		case "approval-requested": return {
			status: "pending",
			verb: "Waiting to run",
			needsApproval: true
		};
		case "approval-responded": return part.approval?.approved ? {
			status: "running",
			verb: "Running",
			needsApproval: false
		} : {
			status: "done",
			verb: "Denied",
			needsApproval: false
		};
		case "output-available": return {
			status: "done",
			verb: "Ran",
			needsApproval: false
		};
		case "output-error": return {
			status: "error",
			verb: "Failed to run",
			needsApproval: false
		};
		case "output-denied": return {
			status: "done",
			verb: "Denied",
			needsApproval: false
		};
		default:
			if (streaming) return {
				status: "running",
				verb: "Running",
				needsApproval: false
			};
			return clientSide ? {
				status: "pending",
				verb: "Waiting to run",
				needsApproval: false
			} : {
				status: "error",
				verb: "Failed to run",
				needsApproval: false
			};
	}
}
/**
* Groups a message's parts in order for rendering: consecutive reasoning and tool parts form one
* trace, consecutive files one attachment row; sources are collected into one list after the rest.
* Parts Texo does not render are skipped. `index` is the first part's position (a stable key).
*/
function groupTexoMessageParts(message) {
	const segments = [];
	const sources = [];
	let sourcesIndex = -1;
	message.parts.forEach((part, index) => {
		const last = segments.at(-1);
		if (isTextPart(part)) {
			if (part.text.trim()) segments.push({
				kind: "text",
				part,
				index
			});
		} else if (isReasoningPart(part) || isToolPart(part)) {
			if (last?.kind === "steps") last.parts.push(part);
			else segments.push({
				kind: "steps",
				parts: [part],
				index
			});
		} else if (isFilePart(part)) {
			if (last?.kind === "files") last.parts.push(part);
			else segments.push({
				kind: "files",
				parts: [part],
				index
			});
		} else if (isSourceUrlPart(part) || isSourceDocumentPart(part)) {
			if (sourcesIndex < 0) sourcesIndex = index;
			sources.push(part);
		}
	});
	if (sources.length) segments.push({
		kind: "sources",
		parts: sources,
		index: sourcesIndex
	});
	return segments;
}
var chat_module_default = {
	root: "_root_70slf_1",
	thread: "_thread_70slf_9",
	empty: "_empty_70slf_20"
};
var message_scroller_module_default = {
	root: "_root_1lvfi_1",
	viewport: "_viewport_1lvfi_9",
	content: "_content_1lvfi_24",
	toEnd: "_toEnd_1lvfi_32"
};
// src/chat/scroll-follow.ts
/** How far the viewport is from the end of its content, in CSS pixels. */
function distanceFromEnd({ scrollTop, scrollHeight, clientHeight }) {
	return Math.max(0, scrollHeight - scrollTop - clientHeight);
}
/**
* Whether the scroller follows the live edge after a scroll event. Reaching the end (within
* `threshold`) follows again; moving up past it releases the view; any other move keeps the
* previous decision, so a programmatic scroll toward the end never releases it.
*/
function followAfterScroll(following, previousTop, metrics, threshold) {
	if (distanceFromEnd(metrics) <= threshold) return true;
	if (metrics.scrollTop < previousTop) return false;
	return following;
}
/**
* Where to scroll after the content or the viewport changed size: the end while following or
* when the reader just started a new turn, else `null` to keep the reader's place.
*/
function scrollTargetAfterChange(following, newTurn, metrics) {
	if (!following && !newTurn) return null;
	const end = Math.max(0, metrics.scrollHeight - metrics.clientHeight);
	return end === metrics.scrollTop ? null : end;
}
// src/chat/message-scroller.tsx
/** Turns a `TexoMessage` marks as the person's, so a new one scrolls the thread to the end. */
var USER_TURN = "[data-texo-turn=\"user\"]";
/** Fallback for "about a line" when the viewport's line height is `normal`. */
var LINE = 24;
/**
* A chat transcript viewport: follows a streaming reply while the reader is at the end, keeps
* their place once they scroll up, offers a Scroll to end button and scrolls to the end when the
* person sends a new message.
*/
function TexoMessageScroller({ children, h, mah, label = "Messages", ref }) {
	const viewport = useRef(null);
	const content = useRef(null);
	const following = useRef(true);
	const lastTop = useRef(0);
	const threshold = useRef(LINE);
	const reduceMotion = useBaseReducedMotion();
	const smooth = useRef(!reduceMotion);
	smooth.current = !reduceMotion;
	const [atEnd, setAtEnd] = useState(true);
	const scrollToEnd = useCallback(() => {
		const el = viewport.current;
		if (!el) return;
		following.current = true;
		el.scrollTo({
			top: el.scrollHeight,
			behavior: smooth.current ? "smooth" : "auto"
		});
	}, []);
	const scrollToStart = useCallback(() => {
		following.current = false;
		viewport.current?.scrollTo({
			top: 0,
			behavior: smooth.current ? "smooth" : "auto"
		});
	}, []);
	useImperativeHandle(ref, () => ({
		scrollToEnd,
		scrollToStart
	}), [scrollToEnd, scrollToStart]);
	useEffect(() => {
		const el = viewport.current;
		const inner = content.current;
		threshold.current = Number.parseFloat(getComputedStyle(el).lineHeight) || LINE;
		let userTurns = -1;
		const sync = () => {
			const turns = inner.querySelectorAll(USER_TURN).length;
			const newTurn = userTurns >= 0 && turns > userTurns;
			userTurns = turns;
			if (newTurn) following.current = true;
			const metrics = metricsOf(el);
			const target = scrollTargetAfterChange(following.current, newTurn, metrics);
			if (target !== null) el.scrollTo({
				top: target,
				behavior: newTurn && smooth.current ? "smooth" : "auto"
			});
			setAtEnd(distanceFromEnd(target === null ? metrics : {
				...metrics,
				scrollTop: target
			}) <= threshold.current);
		};
		const observer = new ResizeObserver(sync);
		observer.observe(inner);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);
	const onScroll = () => {
		const metrics = metricsOf(viewport.current);
		following.current = followAfterScroll(following.current, lastTop.current, metrics, threshold.current);
		lastTop.current = metrics.scrollTop;
		setAtEnd(distanceFromEnd(metrics) <= threshold.current);
	};
	return /* @__PURE__ */ jsxs(BaseBox, {
		className: message_scroller_module_default.root,
		h,
		mah,
		children: [/* @__PURE__ */ jsx(BaseBox, {
			ref: viewport,
			className: message_scroller_module_default.viewport,
			onScroll,
			role: "log",
			"aria-label": label,
			"aria-relevant": "additions",
			tabIndex: 0,
			children: /* @__PURE__ */ jsx(BaseBox, {
				ref: content,
				className: message_scroller_module_default.content,
				children
			})
		}), /* @__PURE__ */ jsx(BaseTransition, {
			mounted: !atEnd,
			transition: "pop",
			duration: 150,
			children: (styles) => /* @__PURE__ */ jsx(BaseActionIcon, {
				className: message_scroller_module_default.toEnd,
				style: styles,
				variant: "default",
				radius: "xl",
				size: "lg",
				"aria-label": "Scroll to end",
				onClick: scrollToEnd,
				children: /* @__PURE__ */ jsx(IconArrowDown, { size: 16 })
			})
		})]
	});
}
function metricsOf(el) {
	return {
		scrollTop: el.scrollTop,
		scrollHeight: el.scrollHeight,
		clientHeight: el.clientHeight
	};
}
// src/chat/chat.tsx
/** A conversation with the agent: the thread in a message scroller and the prompt input docked under it. */
function TexoChat({ children, input, empty, h = "100%", scrollerRef }) {
	const isEmpty = Children.toArray(children).length === 0;
	return /* @__PURE__ */ jsxs(BaseBox, {
		className: chat_module_default.root,
		h,
		children: [isEmpty && empty ? /* @__PURE__ */ jsx(BaseBox, {
			className: chat_module_default.empty,
			children: empty
		}) : /* @__PURE__ */ jsx(BaseBox, {
			className: chat_module_default.thread,
			children: /* @__PURE__ */ jsx(TexoMessageScroller, {
				ref: scrollerRef,
				children
			})
		}), input]
	});
}
var checkpoint_module_default = {
	root: "_root_1pa0d_1",
	label: "_label_1pa0d_5",
	text: "_text_1pa0d_10",
	icon: "_icon_1pa0d_14",
	time: "_time_1pa0d_19"
};
// src/chat/checkpoint.tsx
/**
* A point in the conversation the person can return to: a quiet divider with a label, its time
* and a Restore button that drops every later turn.
*/
function TexoCheckpoint({ label, time, onRestore, restoreLabel = "Restore", tooltip, icon = /* @__PURE__ */ jsx(IconBookmark, { size: 16 }) }) {
	const button = onRestore && /* @__PURE__ */ jsx(BaseButton, {
		variant: "default",
		radius: "xl",
		size: "compact-sm",
		fw: 500,
		onClick: onRestore,
		"aria-label": typeof label === "string" ? `${restoreLabel} to ${label}` : void 0,
		children: restoreLabel
	});
	return /* @__PURE__ */ jsx(BaseDivider, {
		className: checkpoint_module_default.root,
		labelPosition: "center",
		label: /* @__PURE__ */ jsxs(BaseGroup, {
			gap: "xs",
			wrap: "nowrap",
			className: checkpoint_module_default.label,
			children: [/* @__PURE__ */ jsxs(BaseGroup, {
				gap: "2xs",
				wrap: "nowrap",
				className: checkpoint_module_default.text,
				children: [
					/* @__PURE__ */ jsx(BaseText, {
						span: true,
						className: checkpoint_module_default.icon,
						c: "dimmed",
						children: icon
					}),
					/* @__PURE__ */ jsx(BaseText, {
						size: "xs",
						c: "dimmed",
						fw: 500,
						truncate: true,
						children: label
					}),
					time && /* @__PURE__ */ jsx(BaseText, {
						size: "xs",
						c: "dimmed",
						className: checkpoint_module_default.time,
						children: time
					})
				]
			}), button && (tooltip ? /* @__PURE__ */ jsx(BaseTooltip, {
				label: tooltip,
				children: button
			}) : button)]
		})
	});
}
var context_module_default = {
	trigger: "_trigger_ifa2x_1",
	number: "_number_ifa2x_5"
};
// src/chat/context.tsx
var compact = new Intl.NumberFormat("en-US", {
	notation: "compact",
	maximumFractionDigits: 1
});
/** Token counts as people say them: 980, 12.4K, 1.2M. */
function formatTexoTokens(tokens) {
	return compact.format(tokens);
}
function formatCost(cost) {
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: cost < 1 ? 4 : 2,
		minimumFractionDigits: 2
	}).format(cost);
}
/**
* How much of the model's context window the conversation uses: a small ring and percentage
* that open a card with a bar, the token breakdown and the cost on hover.
*/
function TexoContext({ usedTokens, maxTokens, usage, cost }) {
	const share = maxTokens > 0 ? Math.min(1, usedTokens / maxTokens) : 0;
	const percent = Math.round(share * 100);
	const color = percent >= 90 ? "red" : percent >= 75 ? "orange" : "var(--mantine-primary-color-filled)";
	const used = formatTexoTokens(usedTokens);
	const max = formatTexoTokens(maxTokens);
	const rows = [
		["Input", usage?.inputTokens],
		["Output", usage?.outputTokens],
		["Reasoning", usage?.reasoningTokens],
		["Cached", usage?.cachedInputTokens]
	].filter((row) => typeof row[1] === "number");
	return /* @__PURE__ */ jsxs(BaseHoverCard, {
		position: "top",
		openDelay: 100,
		closeDelay: 150,
		width: 260,
		children: [/* @__PURE__ */ jsx(BaseHoverCard.Target, { children: /* @__PURE__ */ jsxs(BaseButton, {
			variant: "subtle",
			color: "gray",
			size: "compact-sm",
			fw: 500,
			"aria-label": `${percent}% of context used, ${used} of ${max} tokens`,
			leftSection: /* @__PURE__ */ jsx(BaseRingProgress, {
				size: 18,
				thickness: 3,
				roundCaps: true,
				sections: [{
					value: percent,
					color
				}],
				rootColor: "var(--mantine-color-default-border)"
			}),
			className: context_module_default.trigger,
			children: [percent, "%"]
		}) }), /* @__PURE__ */ jsx(BaseHoverCard.Dropdown, { children: /* @__PURE__ */ jsxs(BaseStack, {
			gap: "sm",
			children: [
				/* @__PURE__ */ jsxs(BaseStack, {
					gap: "xs",
					children: [/* @__PURE__ */ jsxs(BaseGroup, {
						justify: "space-between",
						gap: "sm",
						wrap: "nowrap",
						children: [/* @__PURE__ */ jsx(BaseText, {
							size: "sm",
							fw: 500,
							children: "Context window"
						}), /* @__PURE__ */ jsxs(BaseText, {
							size: "sm",
							c: "dimmed",
							className: context_module_default.number,
							children: [
								used,
								" / ",
								max
							]
						})]
					}), /* @__PURE__ */ jsx(BaseProgress, {
						value: percent,
						size: "sm",
						color,
						"aria-label": "Context used"
					})]
				}),
				rows.length > 0 && /* @__PURE__ */ jsx(BaseStack, {
					gap: "2xs",
					children: rows.map(([label, value]) => /* @__PURE__ */ jsxs(BaseGroup, {
						justify: "space-between",
						gap: "sm",
						wrap: "nowrap",
						children: [/* @__PURE__ */ jsx(BaseText, {
							size: "sm",
							c: "dimmed",
							children: label
						}), /* @__PURE__ */ jsx(BaseText, {
							size: "sm",
							className: context_module_default.number,
							children: formatTexoTokens(value)
						})]
					}, label))
				}),
				cost !== void 0 && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(BaseDivider, {}), /* @__PURE__ */ jsxs(BaseGroup, {
					justify: "space-between",
					gap: "sm",
					wrap: "nowrap",
					children: [/* @__PURE__ */ jsx(BaseText, {
						size: "sm",
						c: "dimmed",
						children: "Cost"
					}), /* @__PURE__ */ jsx(BaseText, {
						size: "sm",
						fw: 500,
						className: context_module_default.number,
						children: formatCost(cost)
					})]
				})] })
			]
		}) })]
	});
}
var message_module_default = {
	root: "_root_19rmf_1",
	avatar: "_avatar_19rmf_13",
	body: "_body_19rmf_18",
	header: "_header_19rmf_27",
	bubble: "_bubble_19rmf_35",
	footer: "_footer_19rmf_45",
	action: "_action_19rmf_54",
	group: "_group_19rmf_63"
};
// src/chat/message.tsx
/**
* One turn in a chat: the person's message as a bubble on the right, the agent's reply as
* markdown across the width, with an optional avatar, header, footer and actions.
*/
function TexoMessage({ from, text, streaming = false, children, avatar, header, footer, actions, copy = false }) {
	const clipboard = useBaseClipboard({ timeout: 2e3 });
	const user = from === "user";
	const hasText = text !== void 0 && text !== "";
	const showCopy = copy && hasText && !streaming;
	const hasActions = showCopy || (actions?.length ?? 0) > 0;
	return /* @__PURE__ */ jsxs(BaseBox, {
		className: message_module_default.root,
		"data-from": from,
		"data-texo-turn": from,
		children: [avatar && /* @__PURE__ */ jsx(BaseBox, {
			className: message_module_default.avatar,
			children: avatar
		}), /* @__PURE__ */ jsxs(BaseStack, {
			className: message_module_default.body,
			gap: "xs",
			children: [
				header && /* @__PURE__ */ jsx(BaseText, {
					component: "div",
					size: "xs",
					c: "dimmed",
					className: message_module_default.header,
					children: header
				}),
				children,
				hasText && (user ? /* @__PURE__ */ jsx(BaseText, {
					size: "sm",
					className: message_module_default.bubble,
					children: text
				}) : /* @__PURE__ */ jsx(TexoStreamingMarkdown, {
					streaming,
					children: text
				})),
				(footer || hasActions) && /* @__PURE__ */ jsxs(BaseGroup, {
					className: message_module_default.footer,
					gap: "2xs",
					wrap: "nowrap",
					"data-footer": footer ? true : void 0,
					children: [
						footer && /* @__PURE__ */ jsx(BaseText, {
							component: "div",
							size: "xs",
							c: "dimmed",
							children: footer
						}),
						showCopy && /* @__PURE__ */ jsx(MessageAction, {
							label: clipboard.copied ? "Copied" : "Copy",
							icon: clipboard.copied ? /* @__PURE__ */ jsx(IconCheck, { size: 16 }) : /* @__PURE__ */ jsx(IconCopy, { size: 16 }),
							onClick: () => clipboard.copy(text)
						}),
						actions?.map((action) => /* @__PURE__ */ jsx(MessageAction, { ...action }, action.label))
					]
				})
			]
		})]
	});
}
function MessageAction({ label, icon, onClick, active }) {
	return /* @__PURE__ */ jsx(BaseTooltip, {
		label,
		children: /* @__PURE__ */ jsx(BaseActionIcon, {
			variant: "subtle",
			color: "gray",
			size: "md",
			"aria-label": label,
			"aria-pressed": active,
			onClick,
			className: message_module_default.action,
			children: icon
		})
	});
}
/** Consecutive turns from one sender, set closer together than separate turns. */
function TexoMessageGroup({ children }) {
	return /* @__PURE__ */ jsx(BaseStack, {
		gap: "xs",
		className: message_module_default.group,
		children
	});
}
// src/chat/model-selector.tsx
/** Two compact menus for the prompt input's tools: which model the agent runs and how hard it thinks. */
function TexoModelSelector({ models, model, onModelChange, efforts, effort, onEffortChange, disabled = false }) {
	const [modelId, setModel] = useBaseUncontrolled({
		value: model,
		finalValue: models[0]?.id ?? "",
		onChange: onModelChange
	});
	const [effortId, setEffort] = useBaseUncontrolled({
		value: effort,
		finalValue: efforts?.[0]?.id ?? "",
		onChange: onEffortChange
	});
	const current = models.find((m) => m.id === modelId) ?? models[0];
	const currentEffort = efforts?.find((e) => e.id === effortId) ?? efforts?.[0];
	const providers = [...new Set(models.map((m) => m.provider ?? ""))];
	return /* @__PURE__ */ jsxs(BaseGroup, {
		gap: "2xs",
		wrap: "nowrap",
		children: [/* @__PURE__ */ jsx(OptionMenu, {
			label: `Model ${current?.name ?? ""}`.trim(),
			trigger: current?.name ?? "Model",
			disabled: disabled || !models.length,
			sections: providers.map((provider) => ({
				title: provider,
				options: models.filter((m) => (m.provider ?? "") === provider)
			})),
			selected: current?.id,
			onSelect: setModel
		}), efforts && efforts.length > 0 && /* @__PURE__ */ jsx(OptionMenu, {
			label: `Effort ${currentEffort?.name ?? ""}`.trim(),
			trigger: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(BaseText, {
				span: true,
				inherit: true,
				c: "dimmed",
				mr: "2xs",
				children: "Effort"
			}), currentEffort?.name] }),
			disabled,
			sections: [{
				title: "Effort",
				options: efforts
			}],
			selected: currentEffort?.id,
			onSelect: setEffort
		})]
	});
}
function OptionMenu({ label, trigger, disabled, sections, selected, onSelect }) {
	return /* @__PURE__ */ jsxs(BaseMenu, {
		position: "top-start",
		width: 260,
		disabled,
		children: [/* @__PURE__ */ jsx(BaseMenu.Target, { children: /* @__PURE__ */ jsx(BaseButton, {
			variant: "subtle",
			color: "gray",
			size: "compact-sm",
			fw: 500,
			"aria-label": label,
			rightSection: /* @__PURE__ */ jsx(IconChevronDown, { size: 16 }),
			disabled,
			children: trigger
		}) }), /* @__PURE__ */ jsx(BaseMenu.Dropdown, { children: sections.map((section, index) => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			index > 0 && /* @__PURE__ */ jsx(BaseMenu.Divider, {}),
			section.title && /* @__PURE__ */ jsx(BaseMenu.Label, { children: section.title }),
			section.options.map((option) => /* @__PURE__ */ jsx(BaseMenu.Item, {
				onClick: () => onSelect(option.id),
				rightSection: option.id === selected ? /* @__PURE__ */ jsx(IconCheck, { size: 16 }) : void 0,
				children: /* @__PURE__ */ jsxs(BaseStack, {
					component: "span",
					gap: 0,
					children: [/* @__PURE__ */ jsxs(BaseText, {
						span: true,
						size: "sm",
						children: [option.name, option.id === selected && /* @__PURE__ */ jsx(BaseVisuallyHidden, {
							component: "span",
							children: ", selected"
						})]
					}), option.description && /* @__PURE__ */ jsx(BaseText, {
						span: true,
						size: "xs",
						c: "dimmed",
						children: option.description
					})]
				})
			}, option.id))
		] }, section.title || index)) })]
	});
}
var prompt_input_module_default = {
	root: "_root_1hrv9_1",
	input: "_input_1hrv9_24",
	files: "_files_1hrv9_35",
	file: "_file_1hrv9_35",
	fileIcon: "_fileIcon_1hrv9_49",
	fileName: "_fileName_1hrv9_55",
	tools: "_tools_1hrv9_59"
};
// src/chat/prompt-input.tsx
/**
* The field a person types a message to the agent in: text that grows with its content, attached
* files as removable chips, tool controls and a send button that turns into stop while a reply runs.
*/
function TexoPromptInput({ onSubmit, value, onChange, status = "ready", onStop, placeholder = "Send a message", allowAttachments = false, accept, attachments, onAttachmentsChange, tools, disabled = false, label = "Message" }) {
	const [text, setText] = useBaseUncontrolled({
		value,
		defaultValue: "",
		finalValue: "",
		onChange
	});
	const [files, setFiles] = useBaseUncontrolled({
		value: attachments,
		defaultValue: [],
		finalValue: [],
		onChange: onAttachmentsChange
	});
	const [dragging, setDragging] = useState(false);
	const composing = useRef(false);
	const input = useRef(null);
	const busy = status === "submitted" || status === "streaming";
	const canSend = !disabled && !busy && (text.trim() !== "" || files.length > 0);
	const send = () => {
		if (!canSend) return;
		onSubmit({
			text: text.trim(),
			files
		});
		setText("");
		if (files.length) setFiles([]);
	};
	const attach = (added) => {
		const accepted = added.filter((file) => accepts(file, accept));
		if (accepted.length) setFiles([...files, ...accepted]);
	};
	const remove = (index) => {
		setFiles(files.filter((_, i) => i !== index));
		input.current?.focus();
	};
	const dropZone = allowAttachments && !disabled ? {
		onDragOver: (event) => {
			if (!event.dataTransfer.types.includes("Files")) return;
			event.preventDefault();
			setDragging(true);
		},
		onDragLeave: (event) => {
			if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
		},
		onDrop: (event) => {
			event.preventDefault();
			setDragging(false);
			attach(Array.from(event.dataTransfer.files));
		}
	} : {};
	return /* @__PURE__ */ jsxs(BaseBox, {
		component: "form",
		className: prompt_input_module_default.root,
		"data-dragging": dragging || void 0,
		"data-disabled": disabled || void 0,
		onSubmit: (event) => {
			event.preventDefault();
			send();
		},
		...dropZone,
		children: [
			files.length > 0 && /* @__PURE__ */ jsx(BaseGroup, {
				gap: "xs",
				className: prompt_input_module_default.files,
				"aria-label": "Attached files",
				role: "list",
				children: files.map((file, index) => /* @__PURE__ */ jsxs(BaseGroup, {
					gap: "2xs",
					wrap: "nowrap",
					className: prompt_input_module_default.file,
					role: "listitem",
					children: [
						/* @__PURE__ */ jsx(BaseBox, {
							className: prompt_input_module_default.fileIcon,
							children: fileIcon$1(file)
						}),
						/* @__PURE__ */ jsx(BaseText, {
							size: "sm",
							truncate: true,
							className: prompt_input_module_default.fileName,
							children: file.name
						}),
						/* @__PURE__ */ jsx(BaseActionIcon, {
							variant: "subtle",
							color: "gray",
							size: "md",
							radius: "xl",
							"aria-label": `Remove ${file.name}`,
							onClick: () => remove(index),
							disabled,
							children: /* @__PURE__ */ jsx(IconX, { size: 16 })
						})
					]
				}, `${file.name}-${index}`))
			}),
			/* @__PURE__ */ jsx(BaseTextarea, {
				ref: input,
				"aria-label": label,
				variant: "unstyled",
				autosize: true,
				minRows: 2,
				maxRows: 8,
				classNames: { input: prompt_input_module_default.input },
				placeholder,
				value: text,
				disabled,
				onChange: (event) => setText(event.currentTarget.value),
				onCompositionStart: () => {
					composing.current = true;
				},
				onCompositionEnd: () => {
					composing.current = false;
				},
				onKeyDown: (event) => {
					if (event.key !== "Enter" || event.shiftKey || composing.current || event.nativeEvent.isComposing) return;
					event.preventDefault();
					send();
				}
			}),
			/* @__PURE__ */ jsxs(BaseGroup, {
				justify: "space-between",
				gap: "xs",
				wrap: "nowrap",
				children: [/* @__PURE__ */ jsxs(BaseGroup, {
					gap: "2xs",
					wrap: "nowrap",
					className: prompt_input_module_default.tools,
					children: [allowAttachments && /* @__PURE__ */ jsx(BaseFileButton, {
						onChange: attach,
						multiple: true,
						accept,
						disabled,
						children: (props) => /* @__PURE__ */ jsx(BaseTooltip, {
							label: "Attach files",
							children: /* @__PURE__ */ jsx(BaseActionIcon, {
								...props,
								variant: "subtle",
								color: "gray",
								size: "md",
								"aria-label": "Attach files",
								children: /* @__PURE__ */ jsx(IconPaperclip, { size: 16 })
							})
						})
					}), tools]
				}), busy && onStop ? /* @__PURE__ */ jsx(BaseTooltip, {
					label: "Stop",
					children: /* @__PURE__ */ jsx(BaseActionIcon, {
						type: "button",
						variant: "filled",
						radius: "xl",
						size: "md",
						"aria-label": "Stop",
						onClick: onStop,
						children: /* @__PURE__ */ jsx(IconPlayerStopFilled, { size: 16 })
					})
				}) : /* @__PURE__ */ jsx(BaseTooltip, {
					label: "Send (Enter)",
					children: /* @__PURE__ */ jsx(BaseActionIcon, {
						type: "submit",
						variant: "filled",
						radius: "xl",
						size: "md",
						"aria-label": "Send message",
						disabled: !canSend,
						loading: busy,
						children: /* @__PURE__ */ jsx(IconArrowUp, { size: 16 })
					})
				})]
			})
		]
	});
}
function fileIcon$1(file) {
	const name = file.name.toLowerCase();
	if (file.type.startsWith("image/")) return /* @__PURE__ */ jsx(IconPhoto, { size: 16 });
	if (file.type === "application/pdf" || name.endsWith(".pdf")) return /* @__PURE__ */ jsx(IconFileTypePdf, { size: 16 });
	if (/\.(csv|xlsx?|ods|tsv)$/.test(name) || file.type.includes("spreadsheet") || file.type === "text/csv") return /* @__PURE__ */ jsx(IconFileSpreadsheet, { size: 16 });
	return /* @__PURE__ */ jsx(IconFileText, { size: 16 });
}
/** Whether a file matches an `accept` list (`image/*,.pdf,text/csv`), as the file picker would. */
function accepts(file, accept) {
	if (!accept) return true;
	const name = file.name.toLowerCase();
	return accept.split(",").some((raw) => {
		const rule = raw.trim().toLowerCase();
		if (!rule) return false;
		if (rule.startsWith(".")) return name.endsWith(rule);
		if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
		return file.type === rule;
	});
}
var suggestion_module_default = {
	row: "_row_p6slj_1",
	item: "_item_p6slj_12"
};
// src/chat/suggestion.tsx
/** A row of prompts the person can send in one click, above the prompt input or in an empty thread. */
function TexoSuggestion({ suggestions, onSelect, wrap = false, disabled = false }) {
	return /* @__PURE__ */ jsx(BaseGroup, {
		gap: "xs",
		wrap: wrap ? "wrap" : "nowrap",
		className: suggestion_module_default.row,
		"data-wrap": wrap || void 0,
		role: "list",
		"aria-label": "Suggestions",
		children: suggestions.map((suggestion) => /* @__PURE__ */ jsx(BaseBox, {
			role: "listitem",
			className: suggestion_module_default.item,
			children: /* @__PURE__ */ jsx(BaseButton, {
				variant: "default",
				radius: "xl",
				size: "sm",
				fw: 400,
				disabled,
				onClick: () => onSelect(suggestion),
				children: suggestion
			})
		}, suggestion))
	});
}
// src/steps/shared.tsx
/** Open while `auto` (a step that is running), unless the caller controls it or the reader toggled it. */
function useAutoOpen(auto, open, defaultOpen, onOpenChange) {
	const [choice, setChoice] = useState(defaultOpen);
	const opened = open ?? choice ?? auto;
	const setOpened = (next) => {
		setChoice(next);
		onOpenChange?.(next);
	};
	return [opened, setOpened];
}
/** The circle icon for a checklist line: check when done, dot while running, ring when pending, cross on error. */
function statusIcon(status) {
	if (status === "done") return /* @__PURE__ */ jsx(IconCircleCheck, { size: 16 });
	if (status === "running") return /* @__PURE__ */ jsx(IconCircleDot, { size: 16 });
	if (status === "error") return /* @__PURE__ */ jsx(IconCircleX, { size: 16 });
	return /* @__PURE__ */ jsx(IconCircle, { size: 16 });
}
/** The verb that starts a run's title in the tense of its status. */
var RUN_VERBS = {
	done: "Ran",
	running: "Running",
	error: "Failed to run",
	pending: "Waiting to run"
};
/** `42` -> `42s`, `95` -> `1m 35s`. */
function formatSeconds(seconds) {
	const s = Math.max(0, Math.round(seconds));
	if (s < 60) return `${s}s`;
	const m = Math.floor(s / 60);
	return s % 60 ? `${m}m ${s % 60}s` : `${m}m`;
}
/** The status of a group of steps: running while any runs, failed when any failed, else done. */
function rollupStatus(statuses) {
	if (statuses.includes("running")) return "running";
	if (statuses.includes("error")) return "error";
	if (statuses.length > 0 && statuses.every((s) => s === "pending")) return "pending";
	return "done";
}
// src/steps/reasoning.tsx
/** The agent's thinking as it streams: "Thinking" and open while the model thinks, "Thought for 5s" after. */
function TexoReasoning({ text, part, streaming, duration, icon, open, defaultOpen, onOpenChange }) {
	const body = text ?? part?.text ?? "";
	const running = part ? (streaming ?? true) && part.state === "streaming" : !!streaming;
	const [timing, setTiming] = useState(() => ({
		running,
		startedAt: running ? Date.now() : void 0
	}));
	if (timing.running !== running) {
		const now = Date.now();
		setTiming(running ? {
			running,
			startedAt: now
		} : {
			running,
			startedAt: timing.startedAt,
			seconds: timing.startedAt === void 0 ? void 0 : Math.max(1, Math.round((now - timing.startedAt) / 1e3))
		});
	}
	const seconds = duration ?? (running ? void 0 : timing.seconds);
	const [opened, setOpened] = useAutoOpen(running, open, defaultOpen, onOpenChange);
	const title = running ? "Thinking" : seconds === void 0 ? "Thought" : `Thought for ${formatSeconds(seconds)}`;
	return /* @__PURE__ */ jsx(TexoTraceStep, {
		title,
		icon: icon ?? /* @__PURE__ */ jsx(IconBrain, { size: 16 }),
		status: running ? "running" : "done",
		open: opened,
		onOpenChange: setOpened,
		children: body.length > 0 && /* @__PURE__ */ jsx(TexoStreamingMarkdown, {
			size: "sm",
			c: "dimmed",
			streaming: running,
			children: body
		})
	});
}
// src/steps/tool.tsx
/** One tool call from input to output: a line while it runs that expands into its input and output once they arrive. */
function TexoTool({ name, part, streaming = false, clientSide, status: statusProp = "done", title, formatTitle, icon, description, input, output, errorText, children, defaultOpen, open, onOpenChange }) {
	const fromPart = part ? getTexoToolStatus(part, streaming, clientSide) : void 0;
	const status = fromPart?.status ?? statusProp;
	const verb = fromPart?.verb ?? RUN_VERBS[status];
	const toolName = name ?? (part ? getTexoToolName(part) : "tool");
	const callInput = input ?? part?.input;
	const callOutput = output ?? (part?.state === "output-available" ? part.output : void 0);
	const callError = errorText ?? (part?.state === "output-error" ? part.errorText : void 0);
	const detail = children ?? ((status === "done" || status === "error") && (callOutput !== void 0 || callError) ? /* @__PURE__ */ jsxs(BaseStack, {
		gap: "xs",
		children: [callInput !== void 0 && /* @__PURE__ */ jsx(Block, {
			label: "Input",
			value: callInput
		}), callError ? /* @__PURE__ */ jsx(Block, {
			label: "Error",
			value: callError
		}) : /* @__PURE__ */ jsx(Block, {
			label: "Output",
			value: callOutput
		})]
	}) : void 0);
	return /* @__PURE__ */ jsx(TexoTraceStep, {
		title: title ?? formatTitle?.({
			verb,
			name: toolName,
			status,
			input: callInput
		}) ?? `${verb} ${toolName}`,
		icon: icon ?? /* @__PURE__ */ jsx(IconTool, { size: 16 }),
		description,
		status,
		defaultOpen,
		open,
		onOpenChange,
		children: detail
	});
}
function Block({ label, value }) {
	const text = typeof value === "string";
	return /* @__PURE__ */ jsxs(BaseStack, {
		gap: "2xs",
		children: [/* @__PURE__ */ jsx(BaseText, {
			size: "xs",
			fw: 600,
			c: "dimmed",
			children: label
		}), /* @__PURE__ */ jsx(TexoCodeBlock, {
			language: text ? "text" : "json",
			code: text ? value : JSON.stringify(value, null, 2) ?? String(value)
		})]
	});
}
var steps_module_default = {
	confirmation: "_confirmation_1mjil_2",
	confirmationBody: "_confirmationBody_1mjil_9",
	confirmationText: "_confirmationText_1mjil_14",
	row: "_row_1mjil_20",
	rowStep: "_rowStep_1mjil_24",
	rowActions: "_rowActions_1mjil_29",
	image: "_image_1mjil_33"
};
// src/steps/confirmation.tsx
function partState(part) {
	if (part.state === "approval-requested") return "requested";
	if (part.state === "output-denied" || part.approval?.approved === false) return "denied";
	return "approved";
}
/** Asks the person to approve or deny a tool call before it runs, then shows the answer. */
function TexoConfirmation({ title, description, icon, part, state, reason, onApprove, onDeny, onRespond, approveLabel = "Approve", denyLabel = "Deny" }) {
	const [answer, setAnswer] = useBaseUncontrolled({
		value: state ?? (part ? partState(part) : void 0),
		defaultValue: "requested",
		finalValue: "requested"
	});
	const respond = (approved) => {
		setAnswer(approved ? "approved" : "denied");
		if (approved) onApprove?.();
		else onDeny?.();
		if (part?.approval) onRespond?.({
			id: part.approval.id,
			approved
		});
	};
	const question = title ?? (part ? `Run ${getTexoToolName(part)}?` : "Run this tool?");
	const why = reason ?? part?.approval?.reason;
	return /* @__PURE__ */ jsxs(BaseGroup, {
		className: steps_module_default.confirmation,
		gap: "sm",
		wrap: "nowrap",
		align: "flex-start",
		role: "group",
		"aria-label": typeof question === "string" ? question : "Approval",
		children: [/* @__PURE__ */ jsx(BaseThemeIcon, {
			variant: "light",
			color: "gray",
			size: "md",
			radius: "md",
			"aria-hidden": true,
			children: icon ?? /* @__PURE__ */ jsx(IconShieldQuestion, { size: 18 })
		}), /* @__PURE__ */ jsxs(BaseGroup, {
			gap: "sm",
			className: steps_module_default.confirmationBody,
			justify: "space-between",
			align: "center",
			children: [/* @__PURE__ */ jsxs(BaseStack, {
				gap: "2xs",
				className: steps_module_default.confirmationText,
				children: [
					/* @__PURE__ */ jsx(BaseText, {
						size: "sm",
						fw: 500,
						children: question
					}),
					description !== void 0 && /* @__PURE__ */ jsx(BaseText, {
						size: "sm",
						c: "dimmed",
						children: description
					}),
					answer === "denied" && why !== void 0 && /* @__PURE__ */ jsxs(BaseText, {
						size: "sm",
						c: "dimmed",
						children: ["Reason: ", why]
					})
				]
			}), answer === "requested" ? /* @__PURE__ */ jsxs(BaseGroup, {
				gap: "xs",
				wrap: "nowrap",
				children: [/* @__PURE__ */ jsx(BaseButton, {
					size: "xs",
					variant: "default",
					onClick: () => respond(false),
					children: denyLabel
				}), /* @__PURE__ */ jsx(BaseButton, {
					size: "xs",
					onClick: () => respond(true),
					children: approveLabel
				})]
			}) : answer === "approved" ? /* @__PURE__ */ jsx(BaseBadge, {
				variant: "light",
				color: "teal",
				leftSection: /* @__PURE__ */ jsx(IconCheck, { size: 14 }),
				role: "status",
				children: "Approved"
			}) : /* @__PURE__ */ jsx(BaseBadge, {
				variant: "light",
				color: "red",
				leftSection: /* @__PURE__ */ jsx(IconX, { size: 14 }),
				role: "status",
				children: "Denied"
			})]
		})]
	});
}
// src/steps/plan.tsx
/** The steps the agent plans to take and how far it got: a header with "3 of 5 done" over a checklist. */
function TexoPlan({ title, description, steps, streaming = false, icon, defaultOpen = true, open, onOpenChange }) {
	const done = steps.filter((s) => s.status === "done").length;
	const failed = steps.filter((s) => s.status === "error").length;
	const status = streaming ? "running" : rollupStatus(steps.map((s) => s.status));
	return /* @__PURE__ */ jsx(TexoTraceStep, {
		title,
		icon: icon ?? /* @__PURE__ */ jsx(IconRoute, { size: 16 }),
		description: `${done} of ${steps.length} done${failed ? `, ${failed} failed` : ""}`,
		status: status === "pending" ? "done" : status,
		defaultOpen,
		open,
		onOpenChange,
		children: /* @__PURE__ */ jsxs(BaseStack, {
			gap: "xs",
			children: [description !== void 0 && /* @__PURE__ */ jsx(BaseText, {
				size: "sm",
				c: "dimmed",
				children: description
			}), /* @__PURE__ */ jsx(TexoTrace, { children: steps.map((step) => /* @__PURE__ */ jsx(TexoTraceStep, {
				title: step.title,
				icon: statusIcon(step.status),
				status: step.status,
				children: step.description !== void 0 && /* @__PURE__ */ jsx(BaseText, {
					component: "div",
					size: "sm",
					c: "dimmed",
					children: step.description
				})
			}, step.id)) })]
		})
	});
}
// src/steps/queue.tsx
/** The agent's todo list, split into what is left and what is done, with counts. */
function TexoQueue({ items, streaming = true, onRemove, onRunNow, completedDefaultOpen = false }) {
	const open = items.filter((item) => item.status !== "done");
	const done = items.filter((item) => item.status === "done");
	const line = (item) => {
		const status = item.status === "running" && !streaming ? "done" : item.status;
		const step = /* @__PURE__ */ jsx(TexoTraceStep, {
			title: item.title,
			icon: statusIcon(item.status),
			status,
			children: item.description !== void 0 && /* @__PURE__ */ jsx(BaseText, {
				component: "div",
				size: "sm",
				c: "dimmed",
				children: item.description
			})
		});
		const runNow = onRunNow && item.status === "pending";
		const remove = onRemove && item.status !== "done";
		if (!runNow && !remove) return /* @__PURE__ */ jsx(BaseBox, { children: step }, item.id);
		const name = typeof item.title === "string" ? `: ${item.title}` : "";
		return /* @__PURE__ */ jsxs(BaseGroup, {
			gap: "2xs",
			wrap: "nowrap",
			align: "flex-start",
			className: steps_module_default.row,
			children: [/* @__PURE__ */ jsx(BaseBox, {
				className: steps_module_default.rowStep,
				children: step
			}), /* @__PURE__ */ jsxs(BaseGroup, {
				gap: 0,
				wrap: "nowrap",
				className: steps_module_default.rowActions,
				children: [runNow && /* @__PURE__ */ jsx(BaseTooltip, {
					label: "Run now",
					withArrow: true,
					children: /* @__PURE__ */ jsx(BaseActionIcon, {
						variant: "subtle",
						color: "gray",
						size: "calc(var(--mantine-spacing-md) * 1.5)",
						"aria-label": `Run now${name}`,
						onClick: () => onRunNow(item.id),
						children: /* @__PURE__ */ jsx(IconPlayerPlay, { size: 16 })
					})
				}), remove && /* @__PURE__ */ jsx(BaseTooltip, {
					label: "Remove",
					withArrow: true,
					children: /* @__PURE__ */ jsx(BaseActionIcon, {
						variant: "subtle",
						color: "gray",
						size: "calc(var(--mantine-spacing-md) * 1.5)",
						"aria-label": `Remove${name}`,
						onClick: () => onRemove(item.id),
						children: /* @__PURE__ */ jsx(IconTrash, { size: 16 })
					})
				})]
			})]
		}, item.id);
	};
	return /* @__PURE__ */ jsxs(TexoTrace, { children: [open.length > 0 && /* @__PURE__ */ jsx(TexoTraceStep, {
		title: `${open.length} to do`,
		icon: /* @__PURE__ */ jsx(IconListDetails, { size: 16 }),
		defaultOpen: true,
		children: /* @__PURE__ */ jsx(TexoTrace, { children: open.map(line) })
	}), done.length > 0 && /* @__PURE__ */ jsx(TexoTraceStep, {
		title: `${done.length} completed`,
		icon: /* @__PURE__ */ jsx(IconChecklist, { size: 16 }),
		defaultOpen: completedDefaultOpen,
		children: /* @__PURE__ */ jsx(TexoTrace, { children: done.map(line) })
	})] });
}
// src/steps/task.tsx
/** A piece of work the agent is doing, with each step it takes listed under it as it takes it. */
function TexoTask({ title, items = [], children, status: statusProp, icon, description, open, defaultOpen, onOpenChange }) {
	const status = statusProp ?? rollupStatus(items.map((item) => item.status ?? "done"));
	const [opened, setOpened] = useAutoOpen(status === "running", open, defaultOpen, onOpenChange);
	return /* @__PURE__ */ jsx(TexoTraceStep, {
		title,
		icon: icon ?? /* @__PURE__ */ jsx(IconListSearch, { size: 16 }),
		description,
		status,
		open: opened,
		onOpenChange: setOpened,
		children: /* @__PURE__ */ jsxs(TexoTrace, { children: [items.map((item) => /* @__PURE__ */ jsx(TexoTraceStep, {
			title: item.file ? /* @__PURE__ */ jsxs(Fragment, { children: [
				item.title,
				" ",
				/* @__PURE__ */ jsx(BaseBadge, {
					component: "span",
					variant: "default",
					size: "sm",
					radius: "sm",
					ff: "monospace",
					children: item.file
				})
			] }) : item.title,
			icon: item.icon,
			status: item.status,
			description: item.description,
			href: item.href,
			children: item.detail !== void 0 && /* @__PURE__ */ jsx(BaseText, {
				component: "div",
				size: "sm",
				c: "dimmed",
				children: item.detail
			})
		}, item.id)), children] })
	});
}
// src/steps/chain-of-thought.tsx
function hostname(url) {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch {
		return url;
	}
}
/** A summary line ("Researched in 3 steps") that expands into the steps the agent took to answer. */
function TexoChainOfThought({ steps = [], children, title, streaming, icon, open, defaultOpen, onOpenChange }) {
	const statuses = steps.map((s) => s.status ?? "done");
	const running = streaming ?? statuses.includes("running");
	const failed = statuses.filter((s) => s === "error").length;
	const status = running ? "running" : failed > 0 ? "error" : rollupStatus(statuses) === "pending" ? "pending" : "done";
	const [opened, setOpened] = useAutoOpen(running, open, defaultOpen, onOpenChange);
	const count = steps.length + Children.toArray(children).length;
	const summary = title ?? (running ? "Researching" : `Researched in ${count} ${count === 1 ? "step" : "steps"}${failed ? `, ${failed} failed` : ""}`);
	return /* @__PURE__ */ jsx(TexoTraceStep, {
		title: summary,
		icon: icon ?? /* @__PURE__ */ jsx(IconBulb, { size: 16 }),
		status,
		open: opened,
		onOpenChange: setOpened,
		children: /* @__PURE__ */ jsxs(TexoTrace, { children: [steps.map((step) => {
			const hasDetail = (step.results?.length ?? 0) > 0 || step.image !== void 0 || step.detail !== void 0;
			return /* @__PURE__ */ jsx(TexoTraceStep, {
				title: step.title,
				icon: step.icon ?? statusIcon(step.status ?? "done"),
				status: step.status,
				description: step.description,
				href: step.href,
				defaultOpen: step.defaultOpen,
				children: hasDetail && /* @__PURE__ */ jsxs(BaseStack, {
					gap: "xs",
					children: [
						step.results && step.results.length > 0 && /* @__PURE__ */ jsx(BaseGroup, {
							gap: "2xs",
							children: step.results.map((result) => /* @__PURE__ */ jsx(BaseBadge, {
								variant: "default",
								size: "sm",
								radius: "sm",
								title: result.title,
								children: hostname(result.url)
							}, result.url))
						}),
						step.image && /* @__PURE__ */ jsxs(BaseStack, {
							gap: "2xs",
							children: [/* @__PURE__ */ jsx(BaseImage, {
								src: step.image.src,
								alt: step.image.alt,
								className: steps_module_default.image
							}), step.image.caption !== void 0 && /* @__PURE__ */ jsx(BaseText, {
								size: "xs",
								c: "dimmed",
								children: step.image.caption
							})]
						}),
						step.detail !== void 0 && /* @__PURE__ */ jsx(BaseText, {
							component: "div",
							size: "sm",
							c: "dimmed",
							children: step.detail
						})
					]
				})
			}, step.id);
		}), children] })
	});
}
// src/steps/subagent.tsx
/** A run handed to a subagent: a line naming it, that expands into its task, tool calls and result. */
function TexoSubagent({ name, status = "done", title, task, duration, model, tools, parts = [], children, result, icon, open, defaultOpen, onOpenChange }) {
	const running = status === "running";
	const [opened, setOpened] = useAutoOpen(running, open, defaultOpen, onOpenChange);
	const hasCalls = parts.length > 0 || Children.toArray(children).length > 0;
	const hasBadges = !!model || (tools?.length ?? 0) > 0;
	const hasDetail = hasBadges || task !== void 0 || hasCalls || !!result;
	return /* @__PURE__ */ jsx(TexoTraceStep, {
		title: title ?? `${RUN_VERBS[status]} ${name}`,
		icon: icon ?? /* @__PURE__ */ jsx(IconRobot, { size: 16 }),
		description: typeof duration === "number" ? formatSeconds(duration) : duration,
		status,
		open: opened,
		onOpenChange: setOpened,
		children: hasDetail && /* @__PURE__ */ jsxs(BaseStack, {
			gap: "sm",
			children: [
				hasBadges && /* @__PURE__ */ jsxs(BaseGroup, {
					gap: "2xs",
					children: [model && /* @__PURE__ */ jsx(BaseBadge, {
						variant: "light",
						color: "gray",
						size: "sm",
						radius: "sm",
						children: model
					}), tools?.map((tool) => /* @__PURE__ */ jsx(BaseBadge, {
						variant: "default",
						size: "sm",
						radius: "sm",
						ff: "monospace",
						children: tool
					}, tool))]
				}),
				task !== void 0 && /* @__PURE__ */ jsx(BaseText, {
					component: "div",
					size: "sm",
					children: task
				}),
				hasCalls && /* @__PURE__ */ jsxs(TexoTrace, { children: [parts.map((part) => /* @__PURE__ */ jsx(TexoTool, {
					part,
					streaming: running
				}, part.toolCallId)), children] }),
				result && /* @__PURE__ */ jsx(TexoStreamingMarkdown, {
					streaming: running,
					children: result
				})
			]
		})
	});
}
// src/references/utils.ts
/** A URL's host without `www.` ("supplier.example.com"); the input itself when it is not a URL. */
function getTexoSourceHost(url) {
	try {
		return new URL(url).hostname.replace(/^www\./, "") || url;
	} catch {
		return url;
	}
}
var ESC = String.fromCharCode(27);
var BEL = String.fromCharCode(7);
var ANSI = new RegExp(`${ESC}\\[[0-?]*[ -/]*[@-~]|${ESC}\\][^${BEL}${ESC}]*(?:${BEL}|${ESC}\\\\)|${ESC}[@-Z\\\\-_]`, "g");
/** Terminal output without ANSI escape codes (colors, cursor moves, links), for plain display and copying. */
function stripTexoAnsi(text) {
	return text.replace(ANSI, "");
}
/** Milliseconds as a short duration: `320ms`, `4.2s`, `1m 12s`. */
function formatTexoDuration(ms) {
	if (ms < 1e3) return `${Math.round(ms)}ms`;
	if (ms < 6e4) return `${(ms / 1e3).toFixed(ms < 1e4 ? 1 : 0)}s`;
	const minutes = Math.floor(ms / 6e4);
	const seconds = Math.round(ms % 6e4 / 1e3);
	return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
}
// src/references/sources.tsx
function toItems(sources) {
	const seen = /* @__PURE__ */ new Set();
	const items = [];
	for (const source of sources) {
		if ("type" in source && source.type === "source-document") {
			if (seen.has(source.sourceId)) continue;
			seen.add(source.sourceId);
			items.push({
				key: source.sourceId,
				title: source.title,
				description: source.filename ?? source.mediaType
			});
			continue;
		}
		if (seen.has(source.url)) continue;
		seen.add(source.url);
		const host = getTexoSourceHost(source.url);
		items.push({
			key: source.url,
			url: source.url,
			title: source.title || host,
			description: source.title ? host : void 0
		});
	}
	return items;
}
/** The links an agent used for a reply: a "Used 3 sources" line that opens into one link per source. */
function TexoSources({ sources, withFavicons = false, getFavicon, defaultOpen, open, onOpenChange }) {
	const items = toItems(sources);
	if (items.length === 0) return null;
	const icon = (item) => {
		if (!item.url) return /* @__PURE__ */ jsx(IconFileText, { size: 16 });
		const src = getFavicon?.(item.url);
		if (!withFavicons && !src) return /* @__PURE__ */ jsx(IconWorld, { size: 16 });
		return /* @__PURE__ */ jsx(BaseAvatar, {
			size: 16,
			radius: "xl",
			src,
			name: getTexoSourceHost(item.url),
			color: "initials",
			alt: ""
		});
	};
	return /* @__PURE__ */ jsx(TexoTrace, { children: /* @__PURE__ */ jsx(TexoTraceStep, {
		icon: /* @__PURE__ */ jsx(IconWorld, { size: 16 }),
		title: `Used ${items.length} ${items.length === 1 ? "source" : "sources"}`,
		defaultOpen,
		open,
		onOpenChange,
		children: /* @__PURE__ */ jsx(TexoTrace, { children: items.map((item) => /* @__PURE__ */ jsx(TexoTraceStep, {
			icon: icon(item),
			title: item.title,
			description: item.description,
			href: item.url
		}, item.key)) })
	}) });
}
var references_module_default = {
	citation: "_citation_1jugj_2",
	panel: "_panel_1jugj_30",
	panelHeader: "_panelHeader_1jugj_39",
	noShrink: "_noShrink_1jugj_45",
	tabular: "_tabular_1jugj_49",
	output: "_output_1jugj_53",
	mono: "_mono_1jugj_68",
	frames: "_frames_1jugj_72",
	treeRow: "_treeRow_1jugj_79",
	treeChevron: "_treeChevron_1jugj_97",
	treeIcon: "_treeIcon_1jugj_107",
	treeName: "_treeName_1jugj_117",
	treeSpacer: "_treeSpacer_1jugj_126",
	added: "_added_1jugj_132",
	danger: "_danger_1jugj_136",
	tree: "_tree_1jugj_79",
	errorText: "_errorText_1jugj_155",
	frameLine: "_frameLine_1jugj_161",
	quote: "_quote_1jugj_166"
};
// src/references/inline-citation.tsx
/** A source marker inside a sentence that shows the source's title, link and quote on hover or focus. */
function TexoInlineCitation({ sources, label }) {
	const [index, setIndex] = useState(0);
	if (sources.length === 0) return null;
	const current = Math.min(index, sources.length - 1);
	const source = sources[current];
	const host = getTexoSourceHost(source.url);
	const quote = "quote" in source ? source.quote : void 0;
	const description = "description" in source ? source.description : void 0;
	const firstHost = getTexoSourceHost(sources[0].url);
	const marker = label ?? (sources.length > 1 ? `${firstHost} +${sources.length - 1}` : firstHost);
	return /* @__PURE__ */ jsxs(BaseHoverCard, {
		openDelay: 10,
		closeDelay: 150,
		width: 288,
		position: "top",
		interactive: true,
		withinPortal: true,
		onClose: () => setIndex(0),
		children: [/* @__PURE__ */ jsx(BaseHoverCard.Target, { children: /* @__PURE__ */ jsxs(BaseUnstyledButton, {
			component: "button",
			type: "button",
			className: references_module_default.citation,
			children: [/* @__PURE__ */ jsx(BaseVisuallyHidden, { children: sources.length > 1 ? "Sources: " : "Source: " }), marker]
		}) }), /* @__PURE__ */ jsx(BaseHoverCard.Dropdown, {
			p: "sm",
			children: /* @__PURE__ */ jsxs(BaseStack, {
				gap: "xs",
				children: [
					sources.length > 1 && /* @__PURE__ */ jsxs(BaseGroup, {
						justify: "space-between",
						wrap: "nowrap",
						gap: "xs",
						children: [/* @__PURE__ */ jsxs(BaseText, {
							size: "xs",
							c: "dimmed",
							"aria-live": "polite",
							children: [
								"Source ",
								current + 1,
								" of ",
								sources.length
							]
						}), /* @__PURE__ */ jsxs(BaseGroup, {
							gap: "2xs",
							wrap: "nowrap",
							children: [/* @__PURE__ */ jsx(BaseActionIcon, {
								variant: "subtle",
								color: "gray",
								size: "md",
								"aria-label": "Previous source",
								disabled: current === 0,
								onClick: () => setIndex(current - 1),
								children: /* @__PURE__ */ jsx(IconChevronLeft, { size: 16 })
							}), /* @__PURE__ */ jsx(BaseActionIcon, {
								variant: "subtle",
								color: "gray",
								size: "md",
								"aria-label": "Next source",
								disabled: current === sources.length - 1,
								onClick: () => setIndex(current + 1),
								children: /* @__PURE__ */ jsx(IconChevronRight, { size: 16 })
							})]
						})]
					}),
					/* @__PURE__ */ jsxs(BaseStack, {
						gap: "2xs",
						children: [/* @__PURE__ */ jsx(BaseText, {
							size: "sm",
							fw: 600,
							lineClamp: 2,
							children: source.title || host
						}), /* @__PURE__ */ jsxs(BaseAnchor, {
							href: source.url,
							target: "_blank",
							rel: "noopener noreferrer",
							size: "xs",
							c: "dimmed",
							children: [host, /* @__PURE__ */ jsx(BaseVisuallyHidden, { children: " (opens in a new tab)" })]
						})]
					}),
					quote ? /* @__PURE__ */ jsxs(BaseText, {
						size: "sm",
						className: references_module_default.quote,
						children: [
							"“",
							quote,
							"”"
						]
					}) : description && /* @__PURE__ */ jsx(BaseText, {
						size: "sm",
						c: "dimmed",
						children: description
					})
				]
			})
		})]
	});
}
// src/references/terminal.tsx
var NEAR_END = 24;
function TerminalPanel({ command, text, streaming, exitCode, duration, maxHeight }) {
	const viewport = useRef(null);
	const following = useRef(true);
	const follow = useCallback((content) => {
		if (!content || !streaming) return;
		const observer = new ResizeObserver(() => {
			const el = viewport.current;
			if (el && following.current) el.scrollTop = el.scrollHeight;
		});
		observer.observe(content);
		return () => observer.disconnect();
	}, [streaming]);
	const onScroll = (event) => {
		const el = event.currentTarget;
		following.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_END;
	};
	return /* @__PURE__ */ jsxs(BaseBox, {
		className: references_module_default.panel,
		children: [/* @__PURE__ */ jsxs(BaseGroup, {
			justify: "space-between",
			gap: "xs",
			px: "sm",
			py: "2xs",
			wrap: "nowrap",
			className: references_module_default.panelHeader,
			children: [/* @__PURE__ */ jsxs(BaseText, {
				size: "xs",
				ff: "monospace",
				truncate: true,
				children: [/* @__PURE__ */ jsxs(BaseText, {
					span: true,
					inherit: true,
					c: "dimmed",
					"aria-hidden": true,
					children: ["$", " "]
				}), command]
			}), /* @__PURE__ */ jsxs(BaseGroup, {
				gap: "xs",
				wrap: "nowrap",
				className: references_module_default.noShrink,
				children: [
					duration && /* @__PURE__ */ jsx(BaseText, {
						size: "xs",
						c: "dimmed",
						className: references_module_default.tabular,
						children: duration
					}),
					streaming ? /* @__PURE__ */ jsx(BaseBadge, {
						variant: "light",
						color: "gray",
						size: "sm",
						children: "Running"
					}) : exitCode !== void 0 && /* @__PURE__ */ jsxs(BaseBadge, {
						variant: "light",
						color: exitCode === 0 ? "teal" : "red",
						size: "sm",
						children: ["Exit ", exitCode]
					}),
					/* @__PURE__ */ jsx(BaseCopyButton, {
						value: text,
						timeout: 1500,
						children: ({ copied, copy }) => /* @__PURE__ */ jsx(BaseTooltip, {
							label: copied ? "Copied" : "Copy output",
							withArrow: true,
							position: "left",
							children: /* @__PURE__ */ jsx(BaseActionIcon, {
								variant: "subtle",
								color: copied ? "teal" : "gray",
								size: "md",
								onClick: copy,
								"aria-label": copied ? "Copied" : "Copy output",
								disabled: !text,
								children: copied ? /* @__PURE__ */ jsx(IconCheck, { size: 16 }) : /* @__PURE__ */ jsx(IconCopy, { size: 16 })
							})
						})
					})
				]
			})]
		}), /* @__PURE__ */ jsx(BaseBox, {
			component: "pre",
			ref: viewport,
			onScroll,
			tabIndex: 0,
			"aria-label": `Output of ${command}`,
			mah: maxHeight,
			px: "sm",
			py: "xs",
			className: references_module_default.output,
			children: /* @__PURE__ */ jsx(BaseBox, {
				component: "code",
				ref: follow,
				display: "block",
				c: text ? void 0 : "dimmed",
				children: text || (streaming ? "Waiting for output" : "No output")
			})
		})]
	});
}
/** A command the agent runs, with its exit status and its output as it streams, on a trace line or as a panel. */
function TexoTerminal({ command, output = "", streaming = false, exitCode, duration, variant = "step", title, maxHeight = 256, defaultOpen = false, open, onOpenChange }) {
	const text = stripTexoAnsi(output);
	const [userOpen, setUserOpen] = useState();
	const [autoOpened, setAutoOpened] = useState(false);
	if (streaming && text && !autoOpened) setAutoOpened(true);
	const time = duration === void 0 ? void 0 : formatTexoDuration(duration);
	const panel = /* @__PURE__ */ jsx(TerminalPanel, {
		command,
		text,
		streaming,
		exitCode,
		duration: variant === "panel" ? time : void 0,
		maxHeight
	});
	if (variant === "panel") return panel;
	const failed = !streaming && exitCode !== void 0 && exitCode !== 0;
	const status = streaming ? "running" : failed ? "error" : "done";
	const heading = title ?? (streaming ? `Running ${command}` : failed ? `${command} exited with code ${exitCode}` : `Ran ${command}`);
	return /* @__PURE__ */ jsx(TexoTraceStep, {
		icon: /* @__PURE__ */ jsx(IconTerminal2, { size: 16 }),
		title: heading,
		description: time,
		status,
		open: open ?? userOpen ?? (defaultOpen || autoOpened),
		onOpenChange: (next) => {
			setUserOpen(next);
			onOpenChange?.(next);
		},
		children: panel
	});
}
// src/references/file-tree-data.ts
/**
* Turns flat file paths into folders: folders first, then files, each sorted by name. A path seen
* twice keeps its first entry.
*/
function buildTexoFileTree(files, { collapse = true } = {}) {
	const root = {
		name: "",
		path: "",
		children: []
	};
	const folders = /* @__PURE__ */ new Map([["", root]]);
	const seen = /* @__PURE__ */ new Set();
	for (const file of files) {
		const segments = file.path.split("/").filter((s) => s && s !== ".");
		if (segments.length === 0) continue;
		const path = segments.join("/");
		if (seen.has(path)) continue;
		seen.add(path);
		let parent = root;
		for (let i = 0; i < segments.length - 1; i++) {
			const folderPath = segments.slice(0, i + 1).join("/");
			let folder = folders.get(folderPath);
			if (!folder) {
				folder = {
					name: segments[i],
					path: folderPath,
					children: []
				};
				folders.set(folderPath, folder);
				parent.children.push(folder);
			}
			parent = folder;
		}
		parent.children.push({
			name: segments[segments.length - 1],
			path,
			file: {
				...file,
				path
			}
		});
	}
	return finish(root.children, collapse);
}
function finish(nodes, collapse) {
	return nodes.map((node) => {
		if (!node.children) return node;
		let folder = node;
		let name = node.name;
		while (collapse && folder.children.length === 1 && folder.children[0].children) {
			folder = folder.children[0];
			name = `${name}/${folder.name}`;
		}
		return {
			name,
			path: folder.path,
			children: finish(folder.children, collapse)
		};
	}).sort((a, b) => Number(!a.children) - Number(!b.children) || a.name.localeCompare(b.name));
}
/** Every folder path in a tree, for expanding all of it. */
function getTexoFileTreeFolders(nodes) {
	return nodes.flatMap((node) => node.children ? [node.path, ...getTexoFileTreeFolders(node.children)] : []);
}
// src/references/file-tree.tsx
var STATUS = {
	added: {
		letter: "A",
		label: "added",
		color: "teal"
	},
	modified: {
		letter: "M",
		label: "modified",
		color: "blue"
	},
	deleted: {
		letter: "D",
		label: "deleted",
		color: "red"
	},
	renamed: {
		letter: "R",
		label: "renamed",
		color: "gray"
	}
};
var CODE = /\.(m?[jt]sx?|c[jt]s|py|go|rs|rb|java|kt|swift|php|sh|css|scss|html|vue|svelte)$/;
var DATA = /\.(csv|tsv|xlsx?|parquet|sql)$/;
var CONFIG = /\.(json|ya?ml|toml)$/;
var DOC = /\.(md|mdx|txt|rst|pdf)$/;
function fileIcon(name) {
	if (CODE.test(name)) return /* @__PURE__ */ jsx(IconFileCode, { size: 16 });
	if (DATA.test(name)) return /* @__PURE__ */ jsx(IconTable, { size: 16 });
	if (CONFIG.test(name)) return /* @__PURE__ */ jsx(IconBraces, { size: 16 });
	if (DOC.test(name)) return /* @__PURE__ */ jsx(IconFileText, { size: 16 });
	return /* @__PURE__ */ jsx(IconFile, { size: 16 });
}
function toData(nodes) {
	return nodes.map((node) => ({
		label: node.name,
		value: node.path,
		children: node.children && toData(node.children),
		nodeProps: { file: node.file }
	}));
}
/** The files an agent changed as a folder tree, with A/M/D badges, line counts and a selected file. */
function TexoFileTree({ files, collapseFolders = true, selected, defaultSelected = null, onSelect, defaultExpanded, "aria-label": ariaLabel = "Changed files" }) {
	const nodes = useMemo(() => buildTexoFileTree(files, { collapse: collapseFolders }), [files, collapseFolders]);
	const data = useMemo(() => toData(nodes), [nodes]);
	const [current, setCurrent] = useBaseUncontrolled({
		value: selected,
		defaultValue: defaultSelected,
		finalValue: null
	});
	const tree = useBaseTree({
		initialExpandedState: Object.fromEntries((defaultExpanded ?? getTexoFileTreeFolders(nodes)).map((path) => [path, true])),
		selectedState: current ? [current] : []
	});
	const choose = (path) => {
		setCurrent(path);
		onSelect?.(path);
	};
	const onKeyDown = (event) => {
		const item = event.target.closest("[role=treeitem]");
		if (event.key !== "Enter" || !item || item.hasAttribute("aria-expanded")) return;
		event.preventDefault();
		choose(item.dataset.value);
	};
	return /* @__PURE__ */ jsx(BaseTree, {
		data,
		tree,
		levelOffset: "md",
		"aria-label": ariaLabel,
		className: references_module_default.tree,
		onKeyDown,
		renderNode: ({ node, expanded, hasChildren, selected: isSelected, elementProps }) => {
			const file = node.nodeProps?.file;
			const status = file?.status && STATUS[file.status];
			return /* @__PURE__ */ jsxs(BaseGroup, {
				...elementProps,
				gap: "xs",
				wrap: "nowrap",
				className: `${elementProps.className} ${references_module_default.treeRow}`,
				onClick: (event) => {
					elementProps.onClick(event);
					if (!hasChildren) choose(node.value);
				},
				children: [
					hasChildren ? /* @__PURE__ */ jsx(BaseBox, {
						component: "span",
						className: references_module_default.treeChevron,
						"data-open": expanded || void 0,
						"aria-hidden": true,
						children: /* @__PURE__ */ jsx(IconChevronRight, { size: 16 })
					}) : /* @__PURE__ */ jsx(BaseBox, {
						component: "span",
						className: references_module_default.treeSpacer,
						"aria-hidden": true
					}),
					/* @__PURE__ */ jsx(BaseBox, {
						component: "span",
						className: references_module_default.treeIcon,
						"aria-hidden": true,
						children: hasChildren ? expanded ? /* @__PURE__ */ jsx(IconFolderOpen, { size: 16 }) : /* @__PURE__ */ jsx(IconFolder, { size: 16 }) : fileIcon(node.value)
					}),
					/* @__PURE__ */ jsx(BaseText, {
						component: "span",
						size: "sm",
						truncate: true,
						className: references_module_default.treeName,
						"data-deleted": file?.status === "deleted" || void 0,
						fw: isSelected ? 500 : void 0,
						children: node.label
					}),
					file && (file.additions !== void 0 || file.deletions !== void 0) && /* @__PURE__ */ jsxs(BaseText, {
						component: "span",
						size: "xs",
						ff: "monospace",
						className: references_module_default.noShrink,
						children: [
							file.additions !== void 0 && /* @__PURE__ */ jsxs(BaseText, {
								span: true,
								inherit: true,
								className: references_module_default.added,
								children: ["+", file.additions]
							}),
							file.additions !== void 0 && file.deletions !== void 0 && " ",
							file.deletions !== void 0 && /* @__PURE__ */ jsxs(BaseText, {
								span: true,
								inherit: true,
								className: references_module_default.danger,
								children: ["-", file.deletions]
							})
						]
					}),
					status && /* @__PURE__ */ jsxs(BaseBadge, {
						variant: "light",
						color: status.color,
						size: "sm",
						radius: "sm",
						w: 24,
						px: 0,
						className: references_module_default.noShrink,
						children: [status.letter, /* @__PURE__ */ jsxs(BaseVisuallyHidden, { children: [", ", status.label] })]
					})
				]
			});
		}
	});
}
// src/references/stack.ts
var V8_FRAME = /^\s*at\s+(?:(.+?)\s+\((.+?)\)|(.+?))\s*$/;
var GECKO_FRAME = /^\s*([^@]*)@(.+?)\s*$/;
var LOCATION = /^(.*?):(\d+)(?::(\d+))?$/;
var HEADER = /^(?:Uncaught\s+)?([A-Za-z_$][\w$.]*(?:\s\[\w+\])?)(?::\s?([\s\S]*))?$/;
var ANONYMOUS = /^(<anonymous>|anonymous|global code|module code|eval code)$/;
/** Whether a frame's file is code the app does not own. */
function isTexoInternalFrame(file) {
	return /(^|[/\\])node_modules[/\\]/.test(file) || /^(node:|internal\/)/.test(file) || file === "native" || file === "[native code]" || file === "<anonymous>";
}
function frame(fn, location) {
	const clean = fn?.replace(/^async(\s+|\*)/, "").replace(/(\/<)+$/, "").trim();
	const name = clean && !ANONYMOUS.test(clean) ? clean : void 0;
	const at = LOCATION.exec(location);
	const file = at ? at[1] : location;
	return {
		...name ? { fn: name } : {},
		file,
		...at ? { line: Number(at[2]) } : {},
		...at?.[3] ? { column: Number(at[3]) } : {},
		...isTexoInternalFrame(file) || !at ? { internal: true } : {}
	};
}
function parseFrame(line) {
	const v8 = V8_FRAME.exec(line);
	if (v8) {
		if (v8[2] !== void 0) {
			const evalAt = /^eval at .+? \((.+?)\)/.exec(v8[2]);
			return frame(v8[1], evalAt ? evalAt[1] : v8[2]);
		}
		return frame(void 0, v8[3].replace(/^async\s+/, ""));
	}
	if (/^\s*\[native code\]\s*$/.test(line)) return frame(void 0, "[native code]");
	const gecko = GECKO_FRAME.exec(line);
	if (gecko && (LOCATION.test(gecko[2]) || gecko[2] === "[native code]")) return frame(gecko[1] || void 0, gecko[2]);
}
/**
* Parses a JavaScript stack (`error.stack` from V8, SpiderMonkey or JavaScriptCore) into the error
* name, message and frames. Lines before the first frame are the header (`TypeError: ...`); lines
* that are not frames are skipped.
*/
function parseTexoStack(stack) {
	const lines = stack.replace(/\r\n?/g, "\n").split("\n");
	const frames = [];
	const header = [];
	for (const line of lines) {
		const parsed = parseFrame(line);
		if (parsed) frames.push(parsed);
		else if (frames.length === 0 && line.trim()) header.push(line.trim());
	}
	const head = HEADER.exec(header[0] ?? "");
	if (!head) return header.length ? {
		message: header.join("\n"),
		frames
	} : { frames };
	const message = [head[2] ?? "", ...header.slice(1)].join("\n").trim();
	return {
		name: head[1],
		...message ? { message } : {},
		frames
	};
}
/** A frame as a stack line: `at fn (file:1:2)`. */
function formatTexoStackFrame({ fn, file, line, column }) {
	const location = [
		file,
		line,
		column
	].filter((part) => part !== void 0).join(":");
	return fn ? `at ${fn} (${location})` : `at ${location}`;
}
// src/references/stack-trace.tsx
/** The directory every file sits under ("/srv/invoice-audit/jobs/"), or '' when they share only the filesystem root. */
function commonDirectory(files) {
	const [first, ...rest] = files.map((file) => file.split("/").slice(0, -1));
	let length = first.length;
	for (const dirs of rest) {
		let i = 0;
		while (i < length && i < dirs.length && dirs[i] === first[i]) i++;
		length = i;
	}
	const shared = first.slice(0, length);
	return shared.filter(Boolean).length > 0 ? `${shared.join("/")}/` : "";
}
/** A failed tool call as an error line that opens into its stack frames, your own code first. */
function TexoStackTrace({ stack, frames, name, message, getFrameHref, defaultOpen, open, onOpenChange }) {
	const parsed = stack ? parseTexoStack(stack) : void 0;
	const errorName = name ?? parsed?.name;
	const errorMessage = message ?? parsed?.message;
	const all = frames ?? parsed?.frames ?? [];
	const own = all.filter((frame) => !frame.internal);
	const internal = all.filter((frame) => frame.internal);
	const root = own.length > 1 ? commonDirectory(own.map((frame) => frame.file)) : "";
	const error = [errorName, errorMessage].filter(Boolean).join(": ") || "Error";
	const copyText = stack ?? [error, ...all.map((frame) => `    ${formatTexoStackFrame(frame)}`)].join("\n");
	return /* @__PURE__ */ jsx(TexoTraceStep, {
		icon: /* @__PURE__ */ jsx(IconCircleX, { size: 16 }),
		title: `Failed: ${error.split("\n")[0]}`,
		status: "error",
		defaultOpen,
		open,
		onOpenChange,
		children: /* @__PURE__ */ jsxs(BaseBox, {
			className: references_module_default.panel,
			children: [/* @__PURE__ */ jsxs(BaseGroup, {
				justify: "space-between",
				align: "flex-start",
				gap: "xs",
				pl: "sm",
				pr: "2xs",
				py: "2xs",
				wrap: "nowrap",
				className: references_module_default.panelHeader,
				children: [/* @__PURE__ */ jsx(BaseText, {
					size: "xs",
					className: `${references_module_default.mono} ${references_module_default.danger} ${references_module_default.errorText}`,
					py: "2xs",
					children: error
				}), /* @__PURE__ */ jsx(BaseCopyButton, {
					value: copyText,
					timeout: 1500,
					children: ({ copied, copy }) => /* @__PURE__ */ jsx(BaseTooltip, {
						label: copied ? "Copied" : "Copy stack",
						withArrow: true,
						position: "left",
						children: /* @__PURE__ */ jsx(BaseActionIcon, {
							variant: "subtle",
							color: copied ? "teal" : "gray",
							size: "md",
							onClick: copy,
							"aria-label": copied ? "Copied" : "Copy stack",
							className: references_module_default.noShrink,
							children: copied ? /* @__PURE__ */ jsx(IconCheck, { size: 16 }) : /* @__PURE__ */ jsx(IconCopy, { size: 16 })
						})
					})
				})]
			}), all.length > 0 && /* @__PURE__ */ jsx(BaseBox, {
				px: "sm",
				py: "xs",
				children: /* @__PURE__ */ jsxs(TexoTrace, { children: [own.map((frame, index) => /* @__PURE__ */ jsx(TexoTraceStep, {
					icon: /* @__PURE__ */ jsx(IconFileCode, { size: 16 }),
					title: /* @__PURE__ */ jsxs(Fragment, { children: [
						frame.fn ?? "anonymous",
						" ",
						/* @__PURE__ */ jsx(BaseText, {
							span: true,
							inherit: true,
							className: references_module_default.mono,
							title: frame.file,
							children: [
								frame.file.slice(root.length),
								frame.line,
								frame.column
							].filter((part) => part !== void 0).join(":")
						})
					] }),
					href: getFrameHref?.(frame)
				}, index)), internal.length > 0 && /* @__PURE__ */ jsx(TexoTraceStep, {
					icon: /* @__PURE__ */ jsx(IconStack2, { size: 16 }),
					title: `${internal.length} framework ${internal.length === 1 ? "frame" : "frames"}`,
					children: /* @__PURE__ */ jsx(BaseBox, {
						component: "ol",
						className: `${references_module_default.frames} ${references_module_default.mono}`,
						fz: "xs",
						c: "dimmed",
						children: internal.map((frame, index) => /* @__PURE__ */ jsx(BaseBox, {
							component: "li",
							className: references_module_default.frameLine,
							children: formatTexoStackFrame(frame)
						}, index))
					})
				})] })
			})]
		})
	});
}
// src/references/test-results.tsx
function count(tests) {
	let passed = 0;
	let failed = 0;
	let skipped = 0;
	for (const test of tests) if (test.status === "passed") passed++;
	else if (test.status === "failed") failed++;
	else skipped++;
	return {
		total: tests.length,
		passed,
		failed,
		skipped
	};
}
function describeCounts({ total, failed, skipped }) {
	return [
		`${total} ${total === 1 ? "test" : "tests"}`,
		failed > 0 && `${failed} failed`,
		skipped > 0 && `${skipped} skipped`
	].filter(Boolean).join(", ");
}
function TestLine({ test }) {
	const time = test.duration === void 0 ? void 0 : formatTexoDuration(test.duration);
	if (test.status === "failed") return /* @__PURE__ */ jsx(TexoTraceStep, {
		icon: /* @__PURE__ */ jsx(IconX, { size: 16 }),
		title: test.name,
		description: time,
		status: "error",
		defaultOpen: !!test.error,
		children: test.error && /* @__PURE__ */ jsx(TexoCodeBlock, {
			code: test.error,
			language: "text"
		})
	});
	if (test.status === "skipped") return /* @__PURE__ */ jsx(TexoTraceStep, {
		icon: /* @__PURE__ */ jsx(IconCircleDashed, { size: 16 }),
		title: `Skipped ${test.name}`
	});
	return /* @__PURE__ */ jsx(TexoTraceStep, {
		icon: /* @__PURE__ */ jsx(IconCheck, { size: 16 }),
		title: test.name,
		description: time
	});
}
/** A test run by the agent: pass, fail and skip counts, then each suite and its tests, failures open with their error. */
function TexoTestResults({ suites, duration, running = false, title, defaultOpen }) {
	const counts = count(suites.flatMap((suite) => suite.tests));
	const time = duration === void 0 ? void 0 : formatTexoDuration(duration);
	const failed = counts.failed > 0;
	const heading = title ?? (running ? counts.total ? `Running tests, ${describeCounts(counts)} so far` : "Running tests" : `Ran ${describeCounts(counts)}`);
	return /* @__PURE__ */ jsx(TexoTraceStep, {
		icon: /* @__PURE__ */ jsx(IconFlask, { size: 16 }),
		title: heading,
		description: time,
		status: running ? "running" : failed ? "error" : "done",
		defaultOpen: defaultOpen ?? failed,
		children: /* @__PURE__ */ jsxs(BaseStack, {
			gap: "xs",
			children: [/* @__PURE__ */ jsxs(BaseStack, {
				gap: "2xs",
				children: [/* @__PURE__ */ jsxs(BaseGroup, {
					gap: "xs",
					children: [
						/* @__PURE__ */ jsxs(BaseBadge, {
							variant: "light",
							color: "teal",
							size: "sm",
							children: [counts.passed, " passed"]
						}),
						counts.failed > 0 && /* @__PURE__ */ jsxs(BaseBadge, {
							variant: "light",
							color: "red",
							size: "sm",
							children: [counts.failed, " failed"]
						}),
						counts.skipped > 0 && /* @__PURE__ */ jsxs(BaseBadge, {
							variant: "light",
							color: "gray",
							size: "sm",
							children: [counts.skipped, " skipped"]
						})
					]
				}), counts.total > 0 && /* @__PURE__ */ jsxs(BaseProgress.Root, {
					size: "xs",
					"aria-label": `${counts.passed} of ${counts.total} tests passed`,
					children: [
						/* @__PURE__ */ jsx(BaseProgress.Section, {
							value: counts.passed / counts.total * 100,
							color: "teal"
						}),
						/* @__PURE__ */ jsx(BaseProgress.Section, {
							value: counts.failed / counts.total * 100,
							color: "red"
						}),
						/* @__PURE__ */ jsx(BaseProgress.Section, {
							value: counts.skipped / counts.total * 100,
							color: "gray"
						})
					]
				})]
			}), /* @__PURE__ */ jsx(TexoTrace, { children: suites.map((suite, index) => {
				const suiteCounts = count(suite.tests);
				return /* @__PURE__ */ jsx(TexoTraceStep, {
					icon: /* @__PURE__ */ jsx(IconFileCode, { size: 16 }),
					title: suite.name,
					description: describeCounts(suiteCounts),
					status: suiteCounts.failed > 0 ? "error" : "done",
					defaultOpen: suiteCounts.failed > 0,
					children: /* @__PURE__ */ jsx(TexoTrace, { children: suite.tests.map((test, testIndex) => /* @__PURE__ */ jsx(TestLine, { test }, `${test.name}-${testIndex}`)) })
				}, `${suite.name}-${index}`);
			}) })]
		})
	});
}
// src/message-parts.tsx
function FileChip({ part }) {
	if (part.mediaType.startsWith("image/")) return /* @__PURE__ */ jsx(BaseImage, {
		src: part.url,
		alt: part.filename ?? "Attached image",
		h: 120,
		w: "auto",
		maw: "100%",
		radius: "md"
	});
	return /* @__PURE__ */ jsx(BasePaper, {
		withBorder: true,
		radius: "md",
		px: "sm",
		py: "2xs",
		children: /* @__PURE__ */ jsxs(BaseGroup, {
			gap: "xs",
			wrap: "nowrap",
			children: [/* @__PURE__ */ jsx(IconFile, { size: 16 }), /* @__PURE__ */ jsx(BaseAnchor, {
				href: part.url,
				target: "_blank",
				rel: "noopener noreferrer",
				size: "sm",
				truncate: true,
				maw: 240,
				children: part.filename ?? part.mediaType
			})]
		})
	});
}
/**
* Renders a chat message's parts in order with the Texo AI elements: text as streaming markdown,
* reasoning and tool calls as one trace, tool approvals as confirmations, files as attachments and
* sources as one list after the reply.
*/
function TexoMessageParts({ message, streaming = false, onToolApproval, renderTool, clientTools }) {
	const segments = groupTexoMessageParts(message);
	const lastText = segments.findLast((s) => s.kind === "text");
	return /* @__PURE__ */ jsxs(BaseStack, {
		gap: "sm",
		"data-message-parts": true,
		children: [segments.map((segment) => {
			switch (segment.kind) {
				case "text": return /* @__PURE__ */ jsx(TexoStreamingMarkdown, {
					streaming: streaming && segment === lastText && segment.part.state !== "done",
					children: segment.part.text
				}, segment.index);
				case "steps": {
					const lines = [];
					const approvals = [];
					segment.parts.forEach((part, i) => {
						const key = `${segment.index}-${i}`;
						if (isReasoningPart(part)) {
							lines.push(/* @__PURE__ */ jsx(TexoReasoning, {
								part,
								streaming
							}, key));
							return;
						}
						const custom = renderTool?.(part);
						if (custom !== void 0) {
							lines.push(/* @__PURE__ */ jsx(BaseStack, { children: custom }, key));
							return;
						}
						const clientSide = clientTools?.includes(part.type.replace(/^tool-/, "")) ?? false;
						if (getTexoToolStatus(part, streaming, clientSide).needsApproval) {
							approvals.push(/* @__PURE__ */ jsx(TexoConfirmation, {
								part,
								onRespond: onToolApproval
							}, key));
							return;
						}
						lines.push(/* @__PURE__ */ jsx(TexoTool, {
							part,
							streaming,
							clientSide,
							icon: /* @__PURE__ */ jsx(IconTool, { size: 16 })
						}, key));
					});
					return /* @__PURE__ */ jsxs(BaseStack, {
						gap: "xs",
						children: [lines.length > 0 && /* @__PURE__ */ jsx(TexoTrace, { children: lines }), approvals]
					}, segment.index);
				}
				case "files": return /* @__PURE__ */ jsx(BaseGroup, {
					gap: "xs",
					children: segment.parts.map((part, i) => /* @__PURE__ */ jsx(FileChip, { part }, i))
				}, segment.index);
				case "sources": return /* @__PURE__ */ jsx(TexoSources, { sources: segment.parts }, segment.index);
			}
		}), streaming && segments.length === 0 && /* @__PURE__ */ jsx(BaseText, {
			size: "sm",
			c: "dimmed",
			children: "Thinking"
		})]
	});
}
export { TexoChainOfThought, TexoChat, TexoCheckpoint, TexoConfirmation, TexoContext, TexoFileTree, TexoInlineCitation, TexoMessage, TexoMessageGroup, TexoMessageParts, TexoMessageScroller, TexoModelSelector, TexoPlan, TexoPromptInput, TexoQueue, TexoReasoning, TexoSources, TexoStackTrace, TexoSubagent, TexoSuggestion, TexoTask, TexoTerminal, TexoTestResults, TexoTool, TexoTrace, TexoTraceStep, buildTexoFileTree, formatTexoDuration, formatTexoStackFrame, getTexoFileTreeFolders, getTexoMessageText, getTexoSourceHost, getTexoToolName, getTexoToolStatus, groupTexoMessageParts, isFilePart, isReasoningPart, isSourceDocumentPart, isSourceUrlPart, isTexoInternalFrame, isTextPart, isToolPart, parseTexoStack, stripTexoAnsi };

//# sourceMappingURL=index.js.map