import './styles.css';
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { BaseActionIcon, BaseAnchor, BaseBlockquote, BaseBox, BaseCheckbox, BaseCode, BaseCodeHighlight, BaseCopyButton, BaseDivider, BaseGroup, BaseImage, BaseList, BaseStack, BaseTable, BaseText, BaseTitle, BaseTooltip } from "../index.js";
import { memo, useMemo, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { defaultSchema, sanitize } from "hast-util-sanitize";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { toHast } from "mdast-util-to-hast";
import { gfm } from "micromark-extension-gfm";
import remend, { INCOMPLETE_IMAGE_PLACEHOLDER } from "remend";
import { IconCheck, IconCopy } from "@tabler/icons-react";
// src/harden.ts
/** `['*']` -> any; otherwise each prefix as a normalized absolute URL (`https://a.com` -> `https://a.com/`). */
function normalize(prefixes, origin) {
	if (!prefixes || prefixes.includes("*")) return void 0;
	return prefixes.flatMap((prefix) => {
		try {
			return [new URL(prefix, origin).href];
		} catch {
			return [];
		}
	});
}
function allowed(value, prefixes, origin) {
	if (typeof value !== "string") return false;
	if (!prefixes) return true;
	try {
		const href = new URL(value, origin).href;
		return prefixes.some((prefix) => href.startsWith(prefix));
	} catch {
		return false;
	}
}
/**
* Limits links and images to allowed URL prefixes, after sanitizing (the role rehype-harden plays
* in vercel/streamdown, in a few lines). A blocked link keeps its text; a blocked image is removed.
*/
function hardenUrls(safety) {
	const links = normalize(safety.allowedLinkPrefixes, safety.defaultOrigin);
	const images = normalize(safety.allowedImagePrefixes, safety.defaultOrigin);
	const visit = (children) => children.flatMap((node) => {
		if (node.type !== "element") return [node];
		if (node.tagName === "img" && !allowed(node.properties.src, images, safety.defaultOrigin)) return [];
		node.children = visit(node.children);
		if (node.tagName === "a" && !allowed(node.properties.href, links, safety.defaultOrigin)) return node.children;
		return [node];
	});
	return (tree) => {
		tree.children = visit(tree.children);
	};
}
// src/blocks.ts
var createMarkdownCache = () => ({
	stable: [],
	stableSource: ""
});
var schema = {
	...defaultSchema,
	clobberPrefix: ""
};
/** Drops images whose URL has not arrived yet (remend's placeholder), so a half-written image shows nothing. */
function dropIncompleteImages(node) {
	node.children = node.children.filter((child) => !(child.type === "image" && child.url === INCOMPLETE_IMAGE_PLACEHOLDER));
	for (const child of node.children) if ("children" in child) dropIncompleteImages(child);
}
var micromarkExtensions = [gfm()];
var mdastExtensions = [gfmFromMarkdown()];
var cleaners = /* @__PURE__ */ new Map();
/** Sanitizes one block's hast, then limits its URLs (sanitizing drops positions, so it runs after the split). */
function cleanerFor(safety) {
	const key = JSON.stringify([
		safety.allowedLinkPrefixes,
		safety.allowedImagePrefixes,
		safety.defaultOrigin
	]);
	let cleaner = cleaners.get(key);
	if (!cleaner) {
		cleaner = hardenUrls(safety);
		cleaners.set(key, cleaner);
	}
	return {
		key,
		cleaner
	};
}
var DEFINITION = /^ {0,3}\[[^\]\n]+\]:|\[\^[\w-]+\]/m;
/** Whether the document has reference definitions or footnotes (blocks then depend on each other). */
var hasDefinitions = (markdown) => DEFINITION.test(markdown);
function clean(nodes, harden) {
	const tree = sanitize({
		type: "root",
		children: nodes
	}, schema);
	harden(tree);
	return tree.children;
}
/** Splits `markdown` into its top-level blocks and turns each into a sanitized HTML tree. */
function parse(markdown, harden) {
	const mdast = fromMarkdown(markdown, {
		extensions: micromarkExtensions,
		mdastExtensions
	});
	const starts = mdast.children.map((node) => node.position?.start.offset ?? 0);
	if (!starts.length) return [];
	const groups = starts.map(() => []);
	dropIncompleteImages(mdast);
	const hast = toHast(mdast);
	let block = 0;
	for (const node of hast.children) {
		if (node.type === "doctype") continue;
		const offset = node.position?.start.offset;
		if (offset === void 0) {
			if (node.type === "element") groups[groups.length - 1].push(node);
			continue;
		}
		while (block + 1 < starts.length && offset >= starts[block + 1]) block += 1;
		groups[block].push(node);
	}
	return starts.map((start, i) => ({
		source: markdown.slice(i === 0 ? 0 : start, starts[i + 1] ?? markdown.length),
		nodes: groups[i].length ? clean(groups[i], harden) : []
	}));
}
/**
* Blocks of a document that grows by appending (an AI reply mid-stream). Blocks that can no longer
* change are kept from the previous call (same objects, so their rendering can be skipped) and only
* the rest of the document is parsed again. A block is final once it ends with a blank line and two
* more blocks follow it (the approach of vercel/streamdown's parse-blocks).
*/
function parseMarkdownBlocks(markdown, safety = {}, cache) {
	const { key, cleaner } = cleanerFor(safety);
	const blocks = cache && cache.key === key && cache.stable.length > 0 && markdown.length > cache.stableSource.length && markdown.startsWith(cache.stableSource) && !hasDefinitions(markdown) ? cache.stable.concat(parse(markdown.slice(cache.stableSource.length), cleaner)) : parse(markdown, cleaner);
	if (cache) {
		let stable = 0;
		if (!hasDefinitions(markdown)) {
			for (let i = blocks.length - 3; i >= 0; i -= 1) if (blocks[i].source.endsWith("\n\n")) {
				stable = i + 1;
				break;
			}
		}
		cache.key = key;
		cache.stable = blocks.slice(0, stable);
		cache.stableSource = cache.stable.map((b) => b.source).join("");
	}
	return blocks;
}
var markdown_module_default = {
	root: "_root_wxrsx_1",
	paragraph: "_paragraph_wxrsx_7",
	list: "_list_wxrsx_11",
	item: "_item_wxrsx_15",
	taskLabel: "_taskLabel_wxrsx_23",
	quote: "_quote_wxrsx_28",
	inlineCode: "_inlineCode_wxrsx_32",
	codeBlock: "_codeBlock_wxrsx_37",
	codeHeader: "_codeHeader_wxrsx_46",
	code: "_code_wxrsx_37",
	highlight: "_highlight_wxrsx_52"
};
// src/code-block.tsx
/** A code block with its language and a copy button: how markdown, tool output and terminals show code. */
function TexoCodeBlock({ code, language, highlight = false, actions }) {
	return /* @__PURE__ */ jsxs(BaseBox, {
		className: markdown_module_default.codeBlock,
		"data-language": language,
		children: [/* @__PURE__ */ jsxs(BaseGroup, {
			justify: "space-between",
			gap: "xs",
			px: "sm",
			py: "2xs",
			className: markdown_module_default.codeHeader,
			wrap: "nowrap",
			children: [/* @__PURE__ */ jsx(BaseText, {
				size: "xs",
				c: "dimmed",
				ff: "monospace",
				truncate: true,
				children: language || "text"
			}), /* @__PURE__ */ jsxs(BaseGroup, {
				gap: "2xs",
				wrap: "nowrap",
				children: [actions, /* @__PURE__ */ jsx(BaseCopyButton, {
					value: code,
					timeout: 1500,
					children: ({ copied, copy }) => /* @__PURE__ */ jsx(BaseTooltip, {
						label: copied ? "Copied" : "Copy code",
						withArrow: true,
						position: "left",
						children: /* @__PURE__ */ jsx(BaseActionIcon, {
							variant: "subtle",
							color: copied ? "teal" : "gray",
							size: "md",
							onClick: copy,
							"aria-label": copied ? "Copied" : "Copy code",
							children: copied ? /* @__PURE__ */ jsx(IconCheck, { size: 16 }) : /* @__PURE__ */ jsx(IconCopy, { size: 16 })
						})
					})
				})]
			})]
		}), highlight ? /* @__PURE__ */ jsx(BaseCodeHighlight, {
			code,
			language,
			withCopyButton: false,
			className: markdown_module_default.highlight
		}) : /* @__PURE__ */ jsx(BaseCode, {
			block: true,
			className: markdown_module_default.code,
			children: code
		})]
	});
}
// src/components.tsx
/** Text of a hast subtree (a code block's source). */
function hastText(node) {
	if (node.type === "text") return node.value;
	if (node.type === "element") return node.children.map(hastText).join("");
	return "";
}
var classList = (node) => {
	const value = node?.properties.className;
	return Array.isArray(value) ? value.map(String) : typeof value === "string" ? value.split(" ") : [];
};
var childElement = (node, tagName) => node?.children.find((c) => c.type === "element" && c.tagName === tagName);
var align = (node) => {
	const value = node?.properties.align;
	return value === "left" || value === "center" || value === "right" ? value : void 0;
};
/** Heading sizes one step below page titles: markdown headings sit inside a page or a message. */
var HEADING = {
	xs: [
		"h5",
		"h6",
		"h6",
		"h6",
		"h6",
		"h6"
	],
	sm: [
		"h4",
		"h5",
		"h6",
		"h6",
		"h6",
		"h6"
	],
	md: [
		"h3",
		"h4",
		"h5",
		"h6",
		"h6",
		"h6"
	],
	lg: [
		"h2",
		"h3",
		"h4",
		"h5",
		"h6",
		"h6"
	],
	xl: [
		"h1",
		"h2",
		"h3",
		"h4",
		"h5",
		"h6"
	]
};
/** hast tag -> Texo component, for one text size. */
function markdownComponents({ size, highlight }) {
	const heading = (order) => function Heading({ children }) {
		return /* @__PURE__ */ jsx(BaseTitle, {
			order,
			size: HEADING[size][order - 1],
			children
		});
	};
	return {
		h1: heading(1),
		h2: heading(2),
		h3: heading(3),
		h4: heading(4),
		h5: heading(5),
		h6: heading(6),
		p: ({ children }) => /* @__PURE__ */ jsx(BaseText, {
			inherit: true,
			className: markdown_module_default.paragraph,
			children
		}),
		a: ({ href, title, children }) => href ? /* @__PURE__ */ jsx(BaseAnchor, {
			href,
			title,
			target: "_blank",
			rel: "noopener noreferrer",
			inherit: true,
			underline: "always",
			children
		}) : /* @__PURE__ */ jsx("span", { children }),
		ul: ({ children, node }) => /* @__PURE__ */ jsx(BaseList, {
			size,
			spacing: "2xs",
			withPadding: true,
			listStyleType: classList(node).includes("contains-task-list") ? "none" : void 0,
			className: markdown_module_default.list,
			children
		}),
		ol: ({ children, start }) => /* @__PURE__ */ jsx(BaseList, {
			type: "ordered",
			size,
			spacing: "2xs",
			withPadding: true,
			start,
			className: markdown_module_default.list,
			children
		}),
		li: ({ children, node }) => {
			if (!classList(node).includes("task-list-item")) return /* @__PURE__ */ jsx(BaseList.Item, {
				className: markdown_module_default.item,
				children
			});
			const box = childElement(node, "input");
			return /* @__PURE__ */ jsx(BaseList.Item, {
				className: markdown_module_default.item,
				children: /* @__PURE__ */ jsx(BaseCheckbox, {
					readOnly: true,
					checked: !!box?.properties.checked,
					size: "xs",
					label: children,
					classNames: { label: markdown_module_default.taskLabel }
				})
			});
		},
		input: () => null,
		blockquote: ({ children }) => /* @__PURE__ */ jsx(BaseBlockquote, {
			color: "gray",
			p: "sm",
			className: markdown_module_default.quote,
			children
		}),
		hr: () => /* @__PURE__ */ jsx(BaseDivider, {}),
		img: ({ src, alt, title }) => src ? /* @__PURE__ */ jsx(BaseImage, {
			src,
			alt: alt ?? "",
			title,
			radius: "md",
			w: "auto",
			maw: "100%",
			loading: "lazy"
		}) : null,
		table: ({ children }) => /* @__PURE__ */ jsx(BaseTable.ScrollContainer, {
			minWidth: 256,
			type: "native",
			children: /* @__PURE__ */ jsx(BaseTable, {
				withTableBorder: true,
				withColumnBorders: true,
				verticalSpacing: "xs",
				fz: size,
				children
			})
		}),
		thead: ({ children }) => /* @__PURE__ */ jsx(BaseTable.Thead, { children }),
		tbody: ({ children }) => /* @__PURE__ */ jsx(BaseTable.Tbody, { children }),
		tr: ({ children }) => /* @__PURE__ */ jsx(BaseTable.Tr, { children }),
		th: ({ children, node }) => /* @__PURE__ */ jsx(BaseTable.Th, {
			ta: align(node),
			children
		}),
		td: ({ children, node }) => /* @__PURE__ */ jsx(BaseTable.Td, {
			ta: align(node),
			children
		}),
		code: ({ children }) => /* @__PURE__ */ jsx(BaseCode, {
			className: markdown_module_default.inlineCode,
			children
		}),
		pre: ({ node }) => {
			const code = childElement(node, "code");
			const language = classList(code).find((c) => c.startsWith("language-"))?.slice(9);
			return /* @__PURE__ */ jsx(TexoCodeBlock, {
				code: code ? hastText(code).replace(/\n$/, "") : "",
				language,
				highlight
			});
		}
	};
}
// src/repair.ts
var TABLE_ROW = /^\s{0,3}\|.*\|.*$/;
var PARTIAL_DELIMITER = /^\s{0,3}\|?\s*:?-*:?\s*(\|\s*:?-*:?\s*)*\|?\s*$/;
var FULL_DELIMITER = /^\s{0,3}\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/;
/** Cells of a table row: `| a | b |` -> 2. */
function columnCount(row) {
	return row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").length;
}
/**
* A table whose header row has arrived but whose delimiter row has not reads as a paragraph of
* pipes, then jumps to a table a few tokens later. Complete the delimiter row (or finish a partial
* one) so the table is a table from its first row.
*/
var tables = {
	name: "texo-tables",
	priority: 90,
	handle(text) {
		const lines = text.split("\n");
		let start = lines.length;
		while (start > 0 && lines[start - 1].trim() !== "") start -= 1;
		const block = lines.slice(start);
		if (!block.length || !TABLE_ROW.test(block[0])) return text;
		if (lines.slice(0, start).filter((l) => /^\s{0,3}(```|~~~)/.test(l)).length % 2 === 1) return text;
		const columns = columnCount(block[0]);
		if (columns < 2) return text;
		const delimiter = `|${" --- |".repeat(columns)}`;
		if (block.length === 1) return `${text}${text.endsWith("\n") ? "" : "\n"}${delimiter}`;
		if (FULL_DELIMITER.test(block[1]) && columnCount(block[1]) >= columns) return text;
		if (!PARTIAL_DELIMITER.test(block[1])) return text;
		lines[start + 1] = delimiter;
		return lines.join("\n");
	}
};
var OPEN_FENCES = /^\s{0,3}(```|~~~)/gm;
var TRAILING_OPENER = /(^|\s)(\*{1,3}|_{1,3}|~{1,2}|`+|\[|!\[?)$/;
/** A list item, heading or quote marker on the last line with no text yet: an empty bullet or heading. */
var TRAILING_BLOCK_MARKER = /(^|\n)[ \t]*(?:[-+*]|\d{1,9}[.)]|#{1,6}|>)[ \t]*$/;
/**
* An opening marker with nothing after it yet (`spend came in at **`) cannot be closed, so remend
* leaves it and it would flash as literal asterisks; a list, heading or quote marker alone on the
* last line would flash as an empty bullet or heading. Hold them back until their content arrives.
*/
var trailingOpeners = {
	name: "texo-trailing-openers",
	priority: 110,
	handle(text) {
		if ((text.match(OPEN_FENCES)?.length ?? 0) % 2 === 1) return text;
		return text.replace(TRAILING_BLOCK_MARKER, "$1").replace(TRAILING_OPENER, "$1");
	}
};
/**
* Completes markdown that is still being written (an AI reply mid-stream), so every intermediate
* state renders as what it will become: unterminated bold, italic, strikethrough and inline code are
* closed, a link whose URL has not arrived shows as its text, a half-written image is dropped, and a
* table shows as a table from its header row. Built on remend (Apache-2.0, vercel/streamdown).
*/
function repairMarkdown(text, options) {
	return remend(text, {
		linkMode: "text-only",
		...options,
		handlers: [
			tables,
			trailingOpeners,
			...options?.handlers ?? []
		]
	});
}
// src/texo-streaming-markdown.tsx
var MarkdownBlock = memo(function MarkdownBlock({ block, components }) {
	return toJsxRuntime({
		type: "root",
		children: block.nodes
	}, {
		Fragment,
		jsx,
		jsxs,
		components,
		passNode: true,
		ignoreInvalidStyle: true
	});
}, (prev, next) => prev.components === next.components && (prev.block === next.block || !next.volatile && prev.block.source === next.block.source));
/**
* GitHub-flavored markdown rendered with Texo components, safe for model output and for streaming:
* half-written markdown is completed (remend), HTML is dropped, links and images are sanitized and
* limited to allowed prefixes, and only the block that changed re-renders while text streams in.
*/
var TexoStreamingMarkdown = memo(function TexoStreamingMarkdown({ children, streaming = false, size = "sm", c, highlight = false, repair, allowedLinkPrefixes, allowedImagePrefixes, defaultOrigin }) {
	const [cache] = useState(createMarkdownCache);
	const text = streaming ? repairMarkdown(children, repair) : children;
	const safetyKey = JSON.stringify([
		allowedLinkPrefixes,
		allowedImagePrefixes,
		defaultOrigin
	]);
	const blocks = useMemo(() => parseMarkdownBlocks(text, {
		allowedLinkPrefixes,
		allowedImagePrefixes,
		defaultOrigin
	}, cache), [
		text,
		safetyKey,
		cache
	]);
	const components = useMemo(() => markdownComponents({
		size,
		highlight
	}), [size, highlight]);
	const volatile = hasDefinitions(text);
	return /* @__PURE__ */ jsx(BaseStack, {
		gap: "sm",
		fz: size,
		c,
		className: markdown_module_default.root,
		"data-markdown": true,
		"data-streaming": streaming || void 0,
		children: blocks.map((block, i) => /* @__PURE__ */ jsx(MarkdownBlock, {
			block,
			components,
			volatile
		}, i))
	});
});
export { TexoCodeBlock, TexoStreamingMarkdown, createMarkdownCache, hasDefinitions, parseMarkdownBlocks, repairMarkdown };

//# sourceMappingURL=index.js.map