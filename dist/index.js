import './texo-ui.css';
import "@mantine/core/styles.css";
import "@mantine/charts/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";
import "@mantine/spotlight/styles.css";
import "@mantine/dropzone/styles.css";
import "@mantine/carousel/styles.css";
import "@mantine/code-highlight/styles.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/nunito";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/jetbrains-mono";
import { Accordion, ActionBar, ActionIcon, Affix, Alert, AlphaSlider, Anchor, AngleSlider, AppShell, AspectRatio, Autocomplete, Avatar, BackgroundImage, Badge, Blockquote, Box, Breadcrumbs, Burger, Button, Card as Card$1, Cascader, Center, Checkbox, Chip, CloseButton, Code, Collapse, ColorInput, ColorPicker, ColorSwatch, ColorWheel, Combobox, ComboboxPopover, CompareSlider, Container, CopyButton, DataList, Dialog, Divider, DownloadTrigger, Drawer, EmptyState, Fieldset, FileButton, FileInput, Flex, FloatingIndicator, FloatingWindow, Grid, Group, Highlight, HoverCard, HueSlider, Image, Indicator, Input, InputBase, JsonInput, Kbd, List as List$1, Loader, LoadingOverlay, Mark, Marquee, MaskInput, Mentions, Menu, Menubar, Modal, MultiSelect, NativeSelect, NavLink, Notification, NumberFormatter, NumberInput, OverflowList, Overlay, Pagination, Paper, PasswordInput, Persona, PhoneInput, Pill, PillsInput, PinInput, Popover, Progress, QRCode, Radio, RangeSlider, Rating, RingProgress, RollingNumber, ScrollArea, Scroller, SegmentedControl, Select, SemiCircleProgress, SimpleGrid, Skeleton, Slider, Space, Splitter, Spoiler, Stack, Stat, Stepper, Switch, Table, TableOfContents, Tabs, TagsInput, Text, TextInput, Textarea, ThemeIcon, Tilt, Timeline, Title, Toggle, Toolbar, Tooltip, Tour, Transition, Tree, TreeSelect, Typography, UnstyledButton, VisuallyHidden, defaultVariantColorsResolver, useCombobox, useComboboxTargetProps, useComputedColorScheme, useDirection, useMantineColorScheme, useMantineTheme, useMatches, useTree } from "@mantine/core";
import { CodeHighlight, CodeHighlightTabs, Diff, InlineCodeHighlight, JsonViewer } from "@mantine/code-highlight";
import { useActiveElement, useBrowserLanguage, useCallbackRef, useClickOutside, useClipboard, useCollapse, useColorScheme, useCountdown, useCounter, useDebouncedCallback, useDebouncedState, useDebouncedValue, useDidUpdate, useDisclosure, useDocumentTitle, useDocumentVisibility, useDrag, useElementSize, useEventListener, useEyeDropper, useFavicon, useFetch, useFileDialog, useFloatingWindow, useFocusReturn, useFocusTrap, useFocusWithin, useForceUpdate, useFullscreenDocument, useFullscreenElement, useHash, useHeadroom, useHorizontalCollapse, useHotkeys as useHotkeys$1, useHover, useId, useIdle, useInViewport, useInputState, useIntersection, useInterval, useIsFirstRender, useIsomorphicEffect, useListState, useLocalStorage, useLogger, useLongPress, useMap, useMask, useMediaQuery, useMergedRef, useMounted, useMouse, useMousePosition, useMove, useMutationObserver, useMutationObserverTarget, useNetwork, useOrientation, useOs, usePageLeave, usePagination, usePreferredLanguages, usePrevious, useQueue, useRadialMove, useReducedMotion, useResizeObserver, useRovingIndex, useScrollDirection, useScrollIntoView, useScrollSpy, useScroller, useSelection, useSessionStorage, useSet, useSetState, useShallowEffect, useSplitter, useStateHistory, useTextSelection, useThrottledCallback, useThrottledState, useThrottledValue, useTilt, useTimeout, useToggle, useUncontrolled, useValidatedState, useViewportSize, useWindowEvent, useWindowScroll } from "@mantine/hooks";
import { Calendar, DateInput, DatePicker, DatePickerInput, DateTimePicker, DatesProvider, InlineDateTimePicker, MaskedDateInput, MiniCalendar, MonthPicker, MonthPickerInput, QuarterPicker, QuarterPickerInput, TimeGrid, TimeInput, TimePicker, TimeValue, WeekPicker, WeekPickerInput, YearPicker, YearPickerInput } from "@mantine/dates";
import { ModalsProvider, modals } from "@mantine/modals";
import { Notifications, notifications } from "@mantine/notifications";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AreaChart, BarChart, BarsList, BubbleChart, BulletChart, CandlestickChart, CompositeChart, DonutChart, FunnelChart, GaugeChart, Heatmap, LineChart, MatrixChart, PieChart, RadarChart, RadialBarChart, SankeyChart, ScatterChart, Sparkline, SunburstChart, Treemap, WaffleChart } from "@mantine/charts";
import { Spotlight, createSpotlight, spotlight } from "@mantine/spotlight";
import { Dropzone } from "@mantine/dropzone";
import { Carousel } from "@mantine/carousel";
import { hasLength, isEmail, isInRange, isJSONString, isNotEmpty, isOneOf, isUrl, matches as matches$1, matchesField, useForm } from "@mantine/form";
import { IconActivity, IconAlertTriangle, IconArrowDown, IconArrowDownRight, IconArrowUp, IconArrowUpRight, IconBuilding, IconCalendar, IconChartBar, IconCheck, IconFilter, IconFocus2, IconGripHorizontal, IconGripVertical, IconHeart, IconHeartFilled, IconInbox, IconLink, IconList, IconMinus, IconPencil, IconPlayerStop, IconPlus, IconRefresh, IconRocket, IconSearch, IconSelector, IconShieldCheck, IconShieldCheckFilled, IconSitemap, IconSparkles, IconSparklesFilled, IconToggleLeft, IconTrash, IconTypography, IconUsers, IconX } from "@tabler/icons-react";
import { Component, createContext, createElement, memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useVirtualizer } from "@tanstack/react-virtual";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { n as useTexoBridge, t as TEXO_PREVIEW_BASE } from "./chunks/texo-bridge-EAunABMd.js";
// \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
// ../tokens/src/contract.ts
/**
* The theme contract. Users and agents change how an app looks ONLY through these tokens: every
* field is a closed set of names, never a raw color, font stack or pixel value. `resolveTokens`
* turns a token set into the full theme; `toMantineTheme` maps that onto Mantine.
*/
var TEXO_PRESETS = [
	"calm",
	"bold",
	"fun",
	"compact",
	"dark"
];
var TEXO_COLOR_SCHEMES = ["light", "dark"];
/** Mantine's palettes. Any of them can be the primary color; all of them are available to `color` props. */
var TEXO_COLORS = [
	"blue",
	"indigo",
	"violet",
	"grape",
	"pink",
	"red",
	"orange",
	"yellow",
	"lime",
	"green",
	"teal",
	"cyan"
];
var TEXO_FONTS = [
	"system",
	"inter",
	"nunito",
	"space-grotesk",
	"fraunces",
	"jetbrains-mono"
];
var TEXO_TYPE_SCALES = [
	"small",
	"default",
	"large"
];
var TEXO_DENSITIES = [
	"compact",
	"comfortable",
	"spacious"
];
var TEXO_RADII = [
	"none",
	"small",
	"medium",
	"large",
	"round"
];
var TEXO_SHADOWS = [
	"none",
	"subtle",
	"soft",
	"lifted"
];
var TEXO_SURFACES = ["plain", "tinted"];
var TEXO_BORDERS = ["hairline", "strong"];
var TEXO_PRESET_DEFINITIONS = {
	calm: {
		name: "calm",
		label: "Calm",
		description: "Quiet, neutral business UI: Inter, soft corners, hairline borders.",
		tokens: {
			colorScheme: "light",
			primaryColor: "indigo",
			accentColors: [
				"teal",
				"orange",
				"grape",
				"cyan"
			],
			font: "inter",
			headingFont: "inter",
			typeScale: "default",
			density: "comfortable",
			radius: "medium",
			shadow: "subtle",
			surface: "plain",
			border: "hairline"
		}
	},
	bold: {
		name: "bold",
		label: "Bold",
		description: "Confident and graphic: Space Grotesk titles, tight corners, strong borders, larger type.",
		tokens: {
			colorScheme: "light",
			primaryColor: "violet",
			accentColors: [
				"orange",
				"teal",
				"pink",
				"yellow"
			],
			font: "inter",
			headingFont: "space-grotesk",
			typeScale: "large",
			density: "comfortable",
			radius: "small",
			shadow: "none",
			surface: "plain",
			border: "strong"
		}
	},
	fun: {
		name: "fun",
		label: "Fun",
		description: "Playful and warm: rounded Nunito, round corners, tinted surfaces, roomy spacing.",
		tokens: {
			colorScheme: "light",
			primaryColor: "grape",
			accentColors: [
				"orange",
				"cyan",
				"lime",
				"pink"
			],
			font: "nunito",
			headingFont: "nunito",
			typeScale: "large",
			density: "spacious",
			radius: "round",
			shadow: "soft",
			surface: "tinted",
			border: "hairline"
		}
	},
	compact: {
		name: "compact",
		label: "Compact",
		description: "Dense data work: smaller type, tight spacing, short rows, square-ish corners.",
		tokens: {
			colorScheme: "light",
			primaryColor: "blue",
			accentColors: [
				"teal",
				"orange",
				"violet",
				"pink"
			],
			font: "inter",
			headingFont: "inter",
			typeScale: "small",
			density: "compact",
			radius: "small",
			shadow: "subtle",
			surface: "plain",
			border: "hairline"
		}
	},
	dark: {
		name: "dark",
		label: "Dark",
		description: "Low-light dark UI with a teal accent.",
		tokens: {
			colorScheme: "dark",
			primaryColor: "teal",
			accentColors: [
				"blue",
				"orange",
				"grape",
				"yellow"
			],
			font: "inter",
			headingFont: "inter",
			typeScale: "default",
			density: "comfortable",
			radius: "medium",
			shadow: "soft",
			surface: "plain",
			border: "hairline"
		}
	}
};
var TEXO_DEFAULT_TOKENS = { preset: "calm" };
/** Font stacks for each approved font. Webfonts are self-hosted by @texo/ui (Fontsource). */
var TEXO_FONT_STACKS = {
	system: {
		label: "System",
		stack: "-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
	},
	inter: {
		label: "Inter",
		stack: "\"Inter Variable\", Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
	},
	nunito: {
		label: "Nunito",
		stack: "\"Nunito Variable\", Nunito, ui-rounded, -apple-system, sans-serif"
	},
	"space-grotesk": {
		label: "Space Grotesk",
		stack: "\"Space Grotesk Variable\", \"Space Grotesk\", -apple-system, sans-serif"
	},
	fraunces: {
		label: "Fraunces",
		stack: "\"Fraunces Variable\", Fraunces, Georgia, serif"
	},
	"jetbrains-mono": {
		label: "JetBrains Mono",
		stack: "\"JetBrains Mono Variable\", \"JetBrains Mono\", ui-monospace, Menlo, monospace"
	}
};
/** Every token and its allowed values, for docs, validation messages and the JSON schema. */
var TEXO_TOKEN_VALUES = {
	preset: TEXO_PRESETS,
	colorScheme: TEXO_COLOR_SCHEMES,
	primaryColor: TEXO_COLORS,
	accentColors: TEXO_COLORS,
	font: TEXO_FONTS,
	headingFont: TEXO_FONTS,
	typeScale: TEXO_TYPE_SCALES,
	density: TEXO_DENSITIES,
	radius: TEXO_RADII,
	shadow: TEXO_SHADOWS,
	surface: TEXO_SURFACES,
	border: TEXO_BORDERS
};
var TEXO_TOKEN_DOCS = {
	preset: "Starting point; every other token defaults to the preset's value.",
	colorScheme: "Light or dark UI.",
	primaryColor: "Brand color: buttons, links, active states, the first chart series.",
	accentColors: "Exactly four colors for chart series after the primary.",
	font: "Body text font.",
	headingFont: "Title font.",
	typeScale: "Font sizes for text and titles.",
	density: "Spacing scale plus table and sidebar row heights.",
	radius: "Corner rounding of cards, inputs and buttons.",
	shadow: "Elevation of overlays and shadow props; cards stay flat.",
	surface: "Plain neutral surfaces, or surfaces tinted with the primary color.",
	border: "Border weight of cards, inputs and tables."
};
// ../tokens/src/color.ts
function hexToRgb(hex) {
	const value = hex.replace("#", "");
	const full = value.length === 3 ? [...value].map((c) => c + c).join("") : value;
	if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`Not a hex color: ${hex}`);
	return [
		0,
		2,
		4
	].map((i) => parseInt(full.slice(i, i + 2), 16));
}
function rgbToHex([r, g, b]) {
	return "#" + [
		r,
		g,
		b
	].map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, "0")).join("");
}
/** `amount` of `b` mixed into `a` (0 = a, 1 = b). */
function mix(a, b, amount) {
	const x = hexToRgb(a);
	const y = hexToRgb(b);
	return rgbToHex([
		0,
		1,
		2
	].map((i) => x[i] + (y[i] - x[i]) * amount));
}
/** WCAG relative luminance. */
function luminance(hex) {
	const [r, g, b] = hexToRgb(hex).map((c) => {
		const s = c / 255;
		return s <= .03928 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
	});
	return .2126 * r + .7152 * g + .0722 * b;
}
/** WCAG contrast ratio between two colors (1 to 21). */
function contrast(a, b) {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + .05) / (lo + .05);
}
/** Normal-size text needs 4.5:1 against its background (WCAG AA). */
var AA_TEXT = 4.5;
/**
* The first color in `candidates` that reaches `ratio` on `background`; if none does, the last
* candidate darkened (or lightened) toward `fallback` until it does.
*/
function firstReadable(candidates, background, fallback, ratio = AA_TEXT) {
	const hit = candidates.find((color) => contrast(color, background) >= ratio);
	if (hit) return hit;
	const last = candidates[candidates.length - 1];
	for (let step = .05; step <= 1; step += .05) {
		const color = mix(last, fallback, step);
		if (contrast(color, background) >= ratio) return color;
	}
	return fallback;
}
// ../tokens/src/palettes.ts
/** Mantine 9 default palettes (shade 0 lightest to 9 darkest), copied so tokens resolve without React. */
var PALETTES = {
	dark: [
		"#c9c9c9",
		"#b8b8b8",
		"#828282",
		"#696969",
		"#424242",
		"#3b3b3b",
		"#2e2e2e",
		"#242424",
		"#1f1f1f",
		"#141414"
	],
	gray: [
		"#f8f9fa",
		"#f1f3f5",
		"#e9ecef",
		"#dee2e6",
		"#ced4da",
		"#adb5bd",
		"#868e96",
		"#495057",
		"#343a40",
		"#212529"
	],
	red: [
		"#fff5f5",
		"#ffe3e3",
		"#ffc9c9",
		"#ffa8a8",
		"#ff8787",
		"#ff6b6b",
		"#fa5252",
		"#f03e3e",
		"#e03131",
		"#c92a2a"
	],
	pink: [
		"#fff0f6",
		"#ffdeeb",
		"#fcc2d7",
		"#faa2c1",
		"#f783ac",
		"#f06595",
		"#e64980",
		"#d6336c",
		"#c2255c",
		"#a61e4d"
	],
	grape: [
		"#f8f0fc",
		"#f3d9fa",
		"#eebefa",
		"#e599f7",
		"#da77f2",
		"#cc5de8",
		"#be4bdb",
		"#ae3ec9",
		"#9c36b5",
		"#862e9c"
	],
	violet: [
		"#f3f0ff",
		"#e5dbff",
		"#d0bfff",
		"#b197fc",
		"#9775fa",
		"#845ef7",
		"#7950f2",
		"#7048e8",
		"#6741d9",
		"#5f3dc4"
	],
	indigo: [
		"#edf2ff",
		"#dbe4ff",
		"#bac8ff",
		"#91a7ff",
		"#748ffc",
		"#5c7cfa",
		"#4c6ef5",
		"#4263eb",
		"#3b5bdb",
		"#364fc7"
	],
	blue: [
		"#e7f5ff",
		"#d0ebff",
		"#a5d8ff",
		"#74c0fc",
		"#4dabf7",
		"#339af0",
		"#228be6",
		"#1c7ed6",
		"#1971c2",
		"#1864ab"
	],
	cyan: [
		"#e3fafc",
		"#c5f6fa",
		"#99e9f2",
		"#66d9e8",
		"#3bc9db",
		"#22b8cf",
		"#15aabf",
		"#1098ad",
		"#0c8599",
		"#0b7285"
	],
	teal: [
		"#e6fcf5",
		"#c3fae8",
		"#96f2d7",
		"#63e6be",
		"#38d9a9",
		"#20c997",
		"#12b886",
		"#0ca678",
		"#099268",
		"#087f5b"
	],
	green: [
		"#ebfbee",
		"#d3f9d8",
		"#b2f2bb",
		"#8ce99a",
		"#69db7c",
		"#51cf66",
		"#40c057",
		"#37b24d",
		"#2f9e44",
		"#2b8a3e"
	],
	lime: [
		"#f4fce3",
		"#e9fac8",
		"#d8f5a2",
		"#c0eb75",
		"#a9e34b",
		"#94d82d",
		"#82c91e",
		"#74b816",
		"#66a80f",
		"#5c940d"
	],
	yellow: [
		"#fff9db",
		"#fff3bf",
		"#ffec99",
		"#ffe066",
		"#ffd43b",
		"#fcc419",
		"#fab005",
		"#f59f00",
		"#f08c00",
		"#e67700"
	],
	orange: [
		"#fff4e6",
		"#ffe8cc",
		"#ffd8a8",
		"#ffc078",
		"#ffa94d",
		"#ff922b",
		"#fd7e14",
		"#f76707",
		"#e8590c",
		"#d9480f"
	]
};
// ../tokens/src/resolve.ts
var TEXO_SIZES = [
	"xs",
	"sm",
	"md",
	"lg",
	"xl"
];
var FONT_SIZES = {
	small: {
		xs: .6875,
		sm: .8125,
		md: .875,
		lg: 1,
		xl: 1.125
	},
	default: {
		xs: .75,
		sm: .875,
		md: 1,
		lg: 1.125,
		xl: 1.25
	},
	large: {
		xs: .8125,
		sm: .9375,
		md: 1.0625,
		lg: 1.25,
		xl: 1.5
	}
};
var HEADING_SIZES = {
	small: {
		h1: 1.75,
		h2: 1.375,
		h3: 1.125,
		h4: 1,
		h5: .875,
		h6: .8125
	},
	default: {
		h1: 2.125,
		h2: 1.625,
		h3: 1.375,
		h4: 1.125,
		h5: 1,
		h6: .875
	},
	large: {
		h1: 2.75,
		h2: 2,
		h3: 1.625,
		h4: 1.25,
		h5: 1.0625,
		h6: .9375
	}
};
var SPACING = {
	compact: {
		"2xs": .25,
		xs: .5,
		sm: .625,
		md: .75,
		lg: 1,
		xl: 1.5
	},
	comfortable: {
		"2xs": .25,
		xs: .625,
		sm: .75,
		md: 1,
		lg: 1.25,
		xl: 2
	},
	spacious: {
		"2xs": .25,
		xs: .75,
		sm: 1,
		md: 1.25,
		lg: 1.75,
		xl: 2.5
	}
};
var RADII = {
	none: {
		scale: {
			xs: 0,
			sm: 0,
			md: 0,
			lg: 0,
			xl: 0
		},
		default: "md"
	},
	small: {
		scale: {
			xs: .125,
			sm: .1875,
			md: .25,
			lg: .375,
			xl: .5
		},
		default: "md"
	},
	medium: {
		scale: {
			xs: .125,
			sm: .25,
			md: .5,
			lg: .75,
			xl: 1
		},
		default: "md"
	},
	large: {
		scale: {
			xs: .25,
			sm: .5,
			md: .75,
			lg: 1,
			xl: 1.5
		},
		default: "md"
	},
	round: {
		scale: {
			xs: .5,
			sm: .75,
			md: 1,
			lg: 1.5,
			xl: 2
		},
		default: "lg"
	}
};
var SHADOWS = {
	none: () => ({
		xs: "none",
		sm: "none",
		md: "none",
		lg: "none",
		xl: "none"
	}),
	subtle: () => ({
		xs: "0 1px 2px rgba(0, 0, 0, 0.05)",
		sm: "0 1px 3px rgba(0, 0, 0, 0.08)",
		md: "0 4px 12px rgba(0, 0, 0, 0.10)",
		lg: "0 8px 24px rgba(0, 0, 0, 0.12)",
		xl: "0 16px 40px rgba(0, 0, 0, 0.14)"
	}),
	soft: (tint) => ({
		xs: `0 1px 3px ${tint}1a`,
		sm: `0 3px 10px ${tint}24`,
		md: `0 8px 24px ${tint}29`,
		lg: `0 14px 36px ${tint}2e`,
		xl: `0 24px 56px ${tint}33`
	}),
	lifted: () => ({
		xs: "0 1px 2px rgba(0, 0, 0, 0.10)",
		sm: "0 2px 6px rgba(0, 0, 0, 0.14)",
		md: "0 10px 28px rgba(0, 0, 0, 0.18)",
		lg: "0 18px 44px rgba(0, 0, 0, 0.22)",
		xl: "0 28px 64px rgba(0, 0, 0, 0.26)"
	})
};
var rem = (n) => `${n}rem`;
var map = (record, fn) => Object.fromEntries(Object.entries(record).map(([k, v]) => [k, fn(v, k)]));
var NEUTRAL = {
	light: {
		body: "#ffffff",
		surface: "#f8f9fa",
		card: "#ffffff",
		popover: "#ffffff",
		input: "#ffffff",
		muted: "#f1f3f5",
		border: "#dee2e6",
		text: "#1f2328",
		dimmed: "#5f666d",
		placeholder: "#868e96"
	},
	dark: {
		body: "#1f1f1f",
		surface: "#242424",
		card: "#242424",
		popover: "#2e2e2e",
		input: "#2e2e2e",
		muted: "#2e2e2e",
		border: "#3b3b3b",
		text: "#e9ecef",
		dimmed: "#a6a7ab",
		placeholder: "#828282"
	}
};
/** Surfaces (tinted ones especially) can pull secondary text under 4.5:1; move it toward the body text until it reads. */
function withReadableDimmed(colors) {
	const backgrounds = [
		colors.body,
		colors.surface,
		colors.card,
		colors.popover,
		colors.muted
	];
	const worst = (color) => Math.min(...backgrounds.map((bg) => contrast(color, bg)));
	let dimmed = colors.dimmed;
	for (let t = .05; t <= 1 && worst(dimmed) < 4.5; t += .05) dimmed = mix(colors.dimmed, colors.text, t);
	return {
		...colors,
		dimmed,
		placeholder: dimmed
	};
}
function semanticColors(scheme, primary, tinted) {
	const base = NEUTRAL[scheme];
	if (!tinted) return withReadableDimmed(base);
	if (scheme === "light") return withReadableDimmed({
		...base,
		body: mix("#ffffff", primary[0], .55),
		surface: mix(primary[0], primary[1], .35),
		muted: primary[1],
		border: mix(primary[2], "#dee2e6", .35),
		text: mix(primary[9], "#1f2328", .6)
	});
	return withReadableDimmed({
		...base,
		body: mix("#1a1b1e", primary[9], .12),
		surface: mix("#25262b", primary[9], .18),
		card: mix("#25262b", primary[9], .18),
		popover: mix("#2c2e33", primary[9], .2),
		muted: mix("#2c2e33", primary[9], .25),
		border: mix("#3b3b3b", primary[7], .3)
	});
}
/** The first candidate reaching 4.5:1 on every background, else the last one pushed toward `fallback` until it does. */
function readableOnAll(candidates, backgrounds, fallback) {
	const worst = (color) => Math.min(...backgrounds.map((bg) => contrast(color, bg)));
	const hit = candidates.find((c) => worst(c) >= AA_TEXT);
	if (hit) return hit;
	const last = candidates[candidates.length - 1];
	let text = last;
	for (let t = .05; t <= 1 && worst(text) < 4.5; t += .05) text = mix(last, fallback, t);
	return text;
}
/** Text, filled and light-tint colors per palette that stay readable on every background of the scheme. */
function colorRoles(scheme, semantic) {
	const backgrounds = [
		semantic.body,
		semantic.surface,
		semantic.card,
		semantic.muted
	];
	return map(PALETTES, (palette) => {
		const textShades = scheme === "light" ? [
			6,
			7,
			8,
			9
		] : [
			4,
			3,
			2,
			1,
			0
		];
		const fallback = scheme === "light" ? "#000000" : "#ffffff";
		const text = readableOnAll(textShades.map((s) => palette[s]), backgrounds, fallback);
		const tintShade = scheme === "light" ? 6 : 8;
		const [alpha, hoverAlpha] = scheme === "light" ? [.1, .14] : [.15, .2];
		const tinted = backgrounds.flatMap((bg) => [mix(bg, palette[tintShade], alpha), mix(bg, palette[tintShade], hoverAlpha)]);
		const onLight = readableOnAll(textShades.map((s) => palette[s]), tinted, fallback);
		const tintRgb = hexToRgb(palette[tintShade]).join(", ");
		const start = scheme === "light" ? 6 : 7;
		const whiteShade = [
			start,
			start + 1,
			start + 2
		].find((s) => s <= 9 && contrast("#ffffff", palette[s]) >= 4.5);
		const filledShade = whiteShade ?? start;
		const onFilled = whiteShade === void 0 ? firstReadable(["#1a1b1e"], palette[start], "#000000") : "#ffffff";
		return {
			text,
			filled: palette[filledShade],
			filledHover: palette[Math.min(9, filledShade + 1)],
			onFilled,
			light: `rgba(${tintRgb}, ${alpha})`,
			lightHover: `rgba(${tintRgb}, ${hoverAlpha})`,
			onLight
		};
	});
}
/** Preset merged with the given overrides. Unknown or invalid values are not checked here: use `parseTokens`. */
function tokenValues(tokens) {
	const preset = TEXO_PRESET_DEFINITIONS[tokens.preset] ?? TEXO_PRESET_DEFINITIONS.calm;
	const overrides = Object.fromEntries(Object.entries(tokens).filter(([, v]) => v !== void 0));
	return {
		...preset.tokens,
		...overrides,
		preset: preset.name
	};
}
function resolveTokens(tokens) {
	const values = tokenValues(tokens);
	const palettes = PALETTES;
	const primaryPalette = palettes[values.primaryColor];
	const tinted = values.surface === "tinted";
	const semantic = {
		light: semanticColors("light", primaryPalette, tinted),
		dark: semanticColors("dark", primaryPalette, tinted)
	};
	const roles = {
		light: colorRoles("light", semantic.light),
		dark: colorRoles("dark", semantic.dark)
	};
	const series = [values.primaryColor, ...values.accentColors];
	const chartShade = values.colorScheme === "light" ? 6 : 5;
	const radius = RADII[values.radius];
	const fontSizes = FONT_SIZES[values.typeScale];
	const compact = values.density === "compact";
	return {
		tokens: values,
		colorScheme: values.colorScheme,
		primaryColor: values.primaryColor,
		primaryPalette,
		palettes,
		roles,
		semantic,
		chartColors: series.map((c) => palettes[c][chartShade]),
		chartSeries: series.map((c) => `${c}.${chartShade}`),
		fontFamily: TEXO_FONT_STACKS[values.font].stack,
		fontFamilyHeadings: TEXO_FONT_STACKS[values.headingFont].stack,
		fontFamilyMonospace: TEXO_FONT_STACKS["jetbrains-mono"].stack,
		fontSizes: map(fontSizes, rem),
		lineHeights: {
			xs: "1.4",
			sm: "1.45",
			md: "1.55",
			lg: "1.6",
			xl: "1.65"
		},
		headingSizes: map(HEADING_SIZES[values.typeScale], (size) => ({
			fontSize: rem(size),
			lineHeight: size >= 2 ? "1.2" : size >= 1.375 ? "1.3" : "1.45",
			fontWeight: values.headingFont === "space-grotesk" || values.headingFont === "fraunces" ? "650" : "700"
		})),
		spacing: map(SPACING[values.density], rem),
		radius: map(radius.scale, rem),
		defaultRadius: radius.default,
		shadows: SHADOWS[values.shadow](primaryPalette[9]),
		borderWidth: values.border === "strong" ? "2px" : "1px",
		table: {
			borders: values.border === "strong" ? "grid" : "horizontal",
			density: compact ? "compact" : "comfortable",
			header: values.surface === "tinted" ? "primary" : "muted",
			hover: true,
			stickyHeader: true,
			striped: false
		},
		sidebar: {
			activeIndicator: values.surface === "tinted" ? "fill" : "subtle",
			collapsible: true,
			density: compact ? "compact" : "comfortable",
			hierarchy: "flat",
			nestedIndent: compact ? "tight" : "default",
			sections: "labeled",
			width: compact ? "compact" : values.density === "spacious" ? "wide" : "default"
		}
	};
}
/** Every palette name a `color` prop accepts (Mantine's, plus the stable `primary` alias). */
var TEXO_COLOR_PROP_VALUES = [
	...TEXO_COLORS,
	"gray",
	"dark",
	"primary"
];
// ../tokens/src/validate.ts
var list$2 = (values) => values.map((v) => `"${v}"`).join(", ");
/**
* Checks an untrusted theme file. Errors name the token and its allowed values, so an agent can
* fix its own output. Unknown keys are errors: there is no way to set a raw value.
*/
function parseTokens(input) {
	if (typeof input !== "object" || input === null || Array.isArray(input)) return {
		ok: false,
		errors: ["Theme must be an object like {\"preset\": \"calm\"}."]
	};
	const errors = [];
	const record = input;
	if (!("preset" in record)) errors.push(`"preset" is required: one of ${list$2(TEXO_TOKEN_VALUES.preset)}.`);
	for (const [key, value] of Object.entries(record)) {
		if (!(key in TEXO_TOKEN_VALUES)) {
			errors.push(`Unknown token "${key}". Tokens: ${list$2(Object.keys(TEXO_TOKEN_VALUES))}.`);
			continue;
		}
		const allowed = TEXO_TOKEN_VALUES[key];
		if (key === "accentColors") {
			if (!Array.isArray(value) || value.length !== 4 || value.some((v) => !allowed.includes(v))) errors.push(`"accentColors" must be 4 of ${list$2(allowed)}.`);
		} else if (!allowed.includes(value)) errors.push(`"${key}" is ${JSON.stringify(value)}; allowed: ${list$2(allowed)}.`);
	}
	return errors.length ? {
		ok: false,
		errors
	} : {
		ok: true,
		tokens: record
	};
}
/** JSON Schema (draft 2020-12) of a theme file, generated from the same contract. */
var TEXO_TOKENS_SCHEMA = {
	$schema: "https://json-schema.org/draft/2020-12/schema",
	$id: "https://github.com/webdevike/Texo/packages/tokens/schema.json",
	title: "Texo theme tokens",
	type: "object",
	additionalProperties: false,
	required: ["preset"],
	properties: Object.fromEntries(Object.entries(TEXO_TOKEN_VALUES).map(([key, values]) => [key, key === "accentColors" ? {
		description: TEXO_TOKEN_DOCS.accentColors,
		type: "array",
		minItems: 4,
		maxItems: 4,
		items: { enum: values }
	} : {
		description: TEXO_TOKEN_DOCS[key],
		enum: values
	}]))
};
// src/mantine-base.ts
var BaseAccordion = Accordion;
var BaseActionBar = ActionBar;
var BaseActionIcon = ActionIcon;
var BaseAffix = Affix;
var BaseAlert = Alert;
var BaseAlphaSlider = AlphaSlider;
var BaseAnchor = Anchor;
var BaseAngleSlider = AngleSlider;
var BaseAppShell = AppShell;
var BaseAspectRatio = AspectRatio;
var BaseAutocomplete = Autocomplete;
var BaseAvatar = Avatar;
var BaseBackgroundImage = BackgroundImage;
var BaseBadge = Badge;
var BaseBlockquote = Blockquote;
var BaseBox = Box;
var BaseBreadcrumbs = Breadcrumbs;
var BaseBurger = Burger;
var BaseButton = Button;
var BaseCard = Card$1;
var BaseCascader = Cascader;
var BaseCenter = Center;
var BaseCheckbox = Checkbox;
var BaseChip = Chip;
var BaseCloseButton = CloseButton;
var BaseCode = Code;
var BaseCollapse = Collapse;
var BaseColorInput = ColorInput;
var BaseColorPicker = ColorPicker;
var BaseColorSwatch = ColorSwatch;
var BaseColorWheel = ColorWheel;
var BaseCombobox = Combobox;
var BaseComboboxPopover = ComboboxPopover;
var BaseCompareSlider = CompareSlider;
var BaseContainer = Container;
var BaseCopyButton = CopyButton;
var BaseDataList = DataList;
var BaseDialog = Dialog;
var BaseDivider = Divider;
var BaseDownloadTrigger = DownloadTrigger;
var BaseDrawer = Drawer;
var BaseEmptyState = EmptyState;
var BaseFieldset = Fieldset;
var BaseFileButton = FileButton;
var BaseFileInput = FileInput;
var BaseFlex = Flex;
var BaseFloatingIndicator = FloatingIndicator;
var BaseFloatingWindow = FloatingWindow;
var BaseGrid = Grid;
var BaseGroup = Group;
var BaseHighlight = Highlight;
var BaseHoverCard = HoverCard;
var BaseHueSlider = HueSlider;
var BaseImage = Image;
var BaseIndicator = Indicator;
var BaseInput = Input;
var BaseInputBase = InputBase;
var BaseJsonInput = JsonInput;
var BaseKbd = Kbd;
var BaseList = List$1;
var BaseLoader = Loader;
var BaseLoadingOverlay = LoadingOverlay;
var BaseMark = Mark;
var BaseMarquee = Marquee;
var BaseMaskInput = MaskInput;
var BaseMentions = Mentions;
var BaseMenu = Menu;
var BaseMenubar = Menubar;
var BaseModal = Modal;
var BaseMultiSelect = MultiSelect;
var BaseNativeSelect = NativeSelect;
var BaseNavLink = NavLink;
var BaseNotification = Notification;
var BaseNumberFormatter = NumberFormatter;
var BaseNumberInput = NumberInput;
var BaseOverflowList = OverflowList;
var BaseOverlay = Overlay;
var BasePagination = Pagination;
var BasePaper = Paper;
var BasePasswordInput = PasswordInput;
var BasePersona = Persona;
var BasePhoneInput = PhoneInput;
var BasePill = Pill;
var BasePillsInput = PillsInput;
var BasePinInput = PinInput;
var BasePopover = Popover;
var BaseProgress = Progress;
var BaseQRCode = QRCode;
var BaseRadio = Radio;
var BaseRangeSlider = RangeSlider;
var BaseRating = Rating;
var BaseRingProgress = RingProgress;
var BaseRollingNumber = RollingNumber;
var BaseScrollArea = ScrollArea;
var BaseScroller = Scroller;
var BaseSegmentedControl = SegmentedControl;
var BaseSelect = Select;
var BaseSemiCircleProgress = SemiCircleProgress;
var BaseSimpleGrid = SimpleGrid;
var BaseSkeleton = Skeleton;
var BaseSlider = Slider;
var BaseSpace = Space;
var BaseSplitter = Splitter;
var BaseSpoiler = Spoiler;
var BaseStack = Stack;
var BaseStat = Stat;
var BaseStepper = Stepper;
var BaseSwitch = Switch;
var BaseTable = Table;
var BaseTableOfContents = TableOfContents;
var BaseTabs = Tabs;
var BaseTagsInput = TagsInput;
var BaseText = Text;
var BaseTextInput = TextInput;
var BaseTextarea = Textarea;
var BaseThemeIcon = ThemeIcon;
var BaseTilt = Tilt;
var BaseTimeline = Timeline;
var BaseTitle = Title;
var BaseToggle = Toggle;
var BaseToolbar = Toolbar;
var BaseTooltip = Tooltip;
var BaseTour = Tour;
var BaseTransition = Transition;
var BaseTree = Tree;
var BaseTreeSelect = TreeSelect;
var BaseTypography = Typography;
var BaseUnstyledButton = UnstyledButton;
var BaseVisuallyHidden = VisuallyHidden;
var BaseAreaChart = AreaChart;
var BaseBarChart = BarChart;
var BaseBarsList = BarsList;
var BaseBubbleChart = BubbleChart;
var BaseBulletChart = BulletChart;
var BaseCandlestickChart = CandlestickChart;
var BaseCompositeChart = CompositeChart;
var BaseDonutChart = DonutChart;
var BaseFunnelChart = FunnelChart;
var BaseGaugeChart = GaugeChart;
var BaseHeatmap = Heatmap;
var BaseLineChart = LineChart;
var BaseMatrixChart = MatrixChart;
var BasePieChart = PieChart;
var BaseRadarChart = RadarChart;
var BaseRadialBarChart = RadialBarChart;
var BaseSankeyChart = SankeyChart;
var BaseScatterChart = ScatterChart;
var BaseSparkline = Sparkline;
var BaseSunburstChart = SunburstChart;
var BaseTreemap = Treemap;
var BaseWaffleChart = WaffleChart;
var BaseCalendar = Calendar;
var BaseDateInput = DateInput;
var BaseDatePicker = DatePicker;
var BaseDatePickerInput = DatePickerInput;
var BaseDateTimePicker = DateTimePicker;
var BaseInlineDateTimePicker = InlineDateTimePicker;
var BaseMaskedDateInput = MaskedDateInput;
var BaseMiniCalendar = MiniCalendar;
var BaseMonthPicker = MonthPicker;
var BaseMonthPickerInput = MonthPickerInput;
var BaseQuarterPicker = QuarterPicker;
var BaseQuarterPickerInput = QuarterPickerInput;
var BaseTimeGrid = TimeGrid;
var BaseTimeInput = TimeInput;
var BaseTimePicker = TimePicker;
var BaseTimeValue = TimeValue;
var BaseWeekPicker = WeekPicker;
var BaseWeekPickerInput = WeekPickerInput;
var BaseYearPicker = YearPicker;
var BaseYearPickerInput = YearPickerInput;
var BaseSpotlight = Spotlight;
var BaseDropzone = Dropzone;
var BaseCarousel = Carousel;
var BaseCodeHighlight = CodeHighlight;
var BaseCodeHighlightTabs = CodeHighlightTabs;
var BaseDiff = Diff;
var BaseInlineCodeHighlight = InlineCodeHighlight;
var BaseJsonViewer = JsonViewer;
var useBaseActiveElement = useActiveElement;
var useBaseBrowserLanguage = useBrowserLanguage;
var useBaseCallbackRef = useCallbackRef;
var useBaseClickOutside = useClickOutside;
var useBaseClipboard = useClipboard;
var useBaseCollapse = useCollapse;
var useBaseColorScheme = useColorScheme;
var useBaseCountdown = useCountdown;
var useBaseCounter = useCounter;
var useBaseDebouncedCallback = useDebouncedCallback;
var useBaseDebouncedState = useDebouncedState;
var useBaseDebouncedValue = useDebouncedValue;
var useBaseDidUpdate = useDidUpdate;
var useBaseDisclosure = useDisclosure;
var useBaseDocumentTitle = useDocumentTitle;
var useBaseDocumentVisibility = useDocumentVisibility;
var useBaseDrag = useDrag;
var useBaseElementSize = useElementSize;
var useBaseEventListener = useEventListener;
var useBaseEyeDropper = useEyeDropper;
var useBaseFavicon = useFavicon;
var useBaseFetch = useFetch;
var useBaseFileDialog = useFileDialog;
var useBaseFloatingWindow = useFloatingWindow;
var useBaseFocusReturn = useFocusReturn;
var useBaseFocusTrap = useFocusTrap;
var useBaseFocusWithin = useFocusWithin;
var useBaseForceUpdate = useForceUpdate;
var useBaseFullscreenDocument = useFullscreenDocument;
var useBaseFullscreenElement = useFullscreenElement;
var useBaseHash = useHash;
var useBaseHeadroom = useHeadroom;
var useBaseHorizontalCollapse = useHorizontalCollapse;
var useBaseHotkeys = useHotkeys$1;
var useBaseHover = useHover;
var useBaseId = useId;
var useBaseIdle = useIdle;
var useBaseInViewport = useInViewport;
var useBaseInputState = useInputState;
var useBaseIntersection = useIntersection;
var useBaseInterval = useInterval;
var useBaseIsFirstRender = useIsFirstRender;
var useBaseIsomorphicEffect = useIsomorphicEffect;
var useBaseListState = useListState;
var useBaseLocalStorage = useLocalStorage;
var useBaseLogger = useLogger;
var useBaseLongPress = useLongPress;
var useBaseMap = useMap;
var useBaseMask = useMask;
var useBaseMediaQuery = useMediaQuery;
var useBaseMergedRef = useMergedRef;
var useBaseMounted = useMounted;
var useBaseMouse = useMouse;
var useBaseMousePosition = useMousePosition;
var useBaseMove = useMove;
var useBaseMutationObserver = useMutationObserver;
var useBaseMutationObserverTarget = useMutationObserverTarget;
var useBaseNetwork = useNetwork;
var useBaseOrientation = useOrientation;
var useBaseOs = useOs;
var useBasePageLeave = usePageLeave;
var useBasePagination = usePagination;
var useBasePreferredLanguages = usePreferredLanguages;
var useBasePrevious = usePrevious;
var useBaseQueue = useQueue;
var useBaseRadialMove = useRadialMove;
var useBaseReducedMotion = useReducedMotion;
var useBaseResizeObserver = useResizeObserver;
var useBaseRovingIndex = useRovingIndex;
var useBaseScrollDirection = useScrollDirection;
var useBaseScrollIntoView = useScrollIntoView;
var useBaseScrollSpy = useScrollSpy;
var useBaseScroller = useScroller;
var useBaseSelection = useSelection;
var useBaseSessionStorage = useSessionStorage;
var useBaseSet = useSet;
var useBaseSetState = useSetState;
var useBaseShallowEffect = useShallowEffect;
var useBaseSplitter = useSplitter;
var useBaseStateHistory = useStateHistory;
var useBaseTextSelection = useTextSelection;
var useBaseThrottledCallback = useThrottledCallback;
var useBaseThrottledState = useThrottledState;
var useBaseThrottledValue = useThrottledValue;
var useBaseTilt = useTilt;
var useBaseTimeout = useTimeout;
var useBaseToggle = useToggle;
var useBaseUncontrolled = useUncontrolled;
var useBaseValidatedState = useValidatedState;
var useBaseViewportSize = useViewportSize;
var useBaseWindowEvent = useWindowEvent;
var useBaseWindowScroll = useWindowScroll;
var useBaseCombobox = useCombobox;
var useBaseComboboxTargetProps = useComboboxTargetProps;
var useBaseComputedColorScheme = useComputedColorScheme;
var useBaseMantineColorScheme = useMantineColorScheme;
var useBaseMantineTheme = useMantineTheme;
var useBaseMatches = useMatches;
var useBaseTree = useTree;
var useBaseDirection = useDirection;
/** `baseNotifications.show({ title, message, color })`; rendered by TexoThemeProvider. */
var baseNotifications = notifications;
/** `baseModals.openConfirmModal({ title, children, labels, onConfirm })`; provided by TexoThemeProvider. */
var baseModals = modals;
/** `baseSpotlight.open()` for a `<BaseSpotlight actions={...} />` on the page. */
var baseSpotlight = spotlight;
/** `const [store, actions] = createBaseSpotlight()`: a spotlight with its own store (`<BaseSpotlight store={store} />`, `actions.open()`). */
var createBaseSpotlight = createSpotlight;
/** Mantine `useForm`: `useBaseForm({ initialValues, validate })`. */
var useBaseForm = useForm;
/** Mantine form validators for `useBaseForm({ validate })`. */
var baseValidators = {
	hasLength,
	isEmail,
	isInRange,
	isJSONString,
	isNotEmpty,
	isOneOf,
	isUrl,
	matches: matches$1,
	matchesField
};
// src/mantine.ts
var mantine_exports = /* @__PURE__ */ __exportAll({
	DatesProvider: () => DatesProvider,
	ModalsProvider: () => ModalsProvider,
	Notifications: () => Notifications
}, 2);
import * as import__mantine_core from "@mantine/core";
__reExport(mantine_exports, import__mantine_core);
import * as import__mantine_code_highlight from "@mantine/code-highlight";
__reExport(mantine_exports, import__mantine_code_highlight);
import * as import__mantine_hooks from "@mantine/hooks";
__reExport(mantine_exports, import__mantine_hooks);
// ../tokens/src/mantine.ts
/**
* Maps a resolved Texo theme onto Mantine: the theme override, the CSS variables per scheme
* (semantic surfaces plus contrast-safe text and filled colors for every palette), and a variant
* resolver so `filled`, `outline` and `subtle` components use those colors. Import from
* `@texo/tokens/mantine`; the token contract itself (`@texo/tokens`) has no Mantine runtime.
*/
var PALETTE_NAMES = Object.keys(PALETTES);
function paletteName(config, color) {
	const [raw, shade] = (color || "primary").split(".");
	const name = raw === "primary" ? config.primaryColor : raw;
	if (!(name in PALETTES)) return null;
	return {
		name,
		shade: shade === void 0 ? void 0 : Number(shade)
	};
}
function schemeVariables(config, scheme) {
	const semantic = config.semantic[scheme];
	const roles = config.roles[scheme];
	const primary = roles[config.primaryColor];
	const vars = {
		"--mantine-color-body": semantic.body,
		"--mantine-color-text": semantic.text,
		"--mantine-color-dimmed": semantic.dimmed,
		"--mantine-color-placeholder": semantic.placeholder,
		"--mantine-color-default": semantic.input,
		"--mantine-color-default-hover": semantic.muted,
		"--mantine-color-default-color": semantic.text,
		"--mantine-color-default-border": semantic.border,
		"--mantine-color-anchor": primary.text,
		"--mantine-color-error": roles.red.text,
		[scheme === "light" ? "--mantine-color-gray-6" : "--mantine-color-dark-2"]: semantic.dimmed,
		"--mantine-primary-color-filled": primary.filled,
		"--mantine-primary-color-filled-hover": primary.filledHover,
		"--mantine-primary-color-contrast": primary.onFilled,
		"--mantine-primary-color-light": primary.light,
		"--mantine-primary-color-light-hover": primary.lightHover,
		"--mantine-primary-color-light-color": primary.onLight,
		"--texo-color-surface": semantic.surface,
		"--texo-color-card": semantic.card,
		"--texo-color-popover": semantic.popover,
		"--texo-color-input": semantic.input,
		"--texo-color-muted": semantic.muted,
		"--texo-chat-context-background": semantic.surface
	};
	for (const [name, role] of [...PALETTE_NAMES.map((n) => [n, roles[n]]), ["primary", primary]]) {
		vars[`--mantine-color-${name}-text`] = role.text;
		vars[`--mantine-color-${name}-outline`] = role.text;
		vars[`--mantine-color-${name}-filled`] = role.filled;
		vars[`--mantine-color-${name}-filled-hover`] = role.filledHover;
		vars[`--texo-color-${name}-on-filled`] = role.onFilled;
		vars[`--mantine-color-${name}-light`] = role.light;
		vars[`--mantine-color-${name}-light-hover`] = role.lightHover;
		vars[`--mantine-color-${name}-light-color`] = role.onLight;
	}
	return vars;
}
function toMantineCssVariables(config) {
	const { sidebar, table } = config;
	const variables = {
		"--texo-border-width": config.borderWidth,
		"--texo-card-shadow": "none",
		"--texo-control-shadow": "none",
		"--texo-sidebar-active-background": sidebar.activeIndicator === "text" ? "transparent" : sidebar.activeIndicator === "fill" ? "var(--mantine-primary-color-filled)" : "var(--mantine-primary-color-light)",
		"--texo-sidebar-active-color": sidebar.activeIndicator === "fill" ? "var(--mantine-primary-color-contrast)" : "var(--mantine-primary-color-light-color)",
		"--texo-sidebar-indent": sidebar.hierarchy === "flat" ? "0px" : sidebar.nestedIndent === "tight" ? "14px" : "24px",
		"--texo-sidebar-section-display": sidebar.sections === "plain" ? "none" : "block",
		"--texo-sidebar-row-height": sidebar.density === "compact" ? "28px" : "34px",
		"--texo-sidebar-width": sidebar.width === "compact" ? "220px" : sidebar.width === "wide" ? "300px" : "260px",
		"--texo-table-border-style": table.borders,
		"--texo-table-header-background": table.header === "primary" ? "var(--mantine-primary-color-light)" : table.header === "muted" ? "var(--texo-color-muted)" : "transparent",
		"--texo-table-header-color": table.header === "primary" ? "var(--mantine-primary-color-light-color)" : "var(--mantine-color-dimmed)",
		"--texo-table-row-height": table.density === "compact" ? "36px" : "46px"
	};
	config.chartColors.forEach((color, i) => variables[`--texo-chart-${i + 1}`] = color);
	const light = schemeVariables(config, "light");
	const dark = schemeVariables(config, "dark");
	return () => ({
		variables,
		light,
		dark
	});
}
/** Filled, light, outline and subtle variants read the contrast-safe roles instead of a fixed shade. */
function toVariantColorResolver(config) {
	return (input) => {
		const base = defaultVariantColorsResolver(input);
		const parsed = paletteName(config, input.color);
		if (!parsed) return base;
		const { name, shade } = parsed;
		if (input.variant === "filled") {
			if (shade !== void 0) {
				const background = PALETTES[name][shade];
				const color = contrast("#ffffff", background) >= 4.5 ? "#ffffff" : "#1a1b1e";
				return {
					...base,
					background,
					hover: PALETTES[name][Math.min(9, shade + 1)],
					color,
					hoverColor: color
				};
			}
			return {
				...base,
				background: `var(--mantine-color-${name}-filled)`,
				hover: `var(--mantine-color-${name}-filled-hover)`,
				color: `var(--texo-color-${name}-on-filled)`,
				hoverColor: `var(--texo-color-${name}-on-filled)`
			};
		}
		if (input.variant === "light" && shade === void 0) return {
			...base,
			background: `var(--mantine-color-${name}-light)`,
			hover: `var(--mantine-color-${name}-light-hover)`,
			color: `var(--mantine-color-${name}-light-color)`,
			hoverColor: `var(--mantine-color-${name}-light-color)`
		};
		if (input.variant === "outline") return {
			...base,
			color: `var(--mantine-color-${name}-text)`,
			border: `1px solid var(--mantine-color-${name}-text)`
		};
		if (input.variant === "subtle" || input.variant === "transparent") return {
			...base,
			color: `var(--mantine-color-${name}-text)`,
			hoverColor: `var(--mantine-color-${name}-text)`
		};
		return base;
	};
}
function toMantineTheme(config) {
	const primary = config.roles;
	const shadeOf = (scheme) => Math.max(0, config.primaryPalette.indexOf(primary[scheme][config.primaryColor].filled));
	return {
		autoContrast: false,
		colors: {
			...Object.fromEntries(PALETTE_NAMES.map((name) => [name, [...PALETTES[name]]])),
			primary: [...config.primaryPalette]
		},
		primaryColor: config.primaryColor,
		primaryShade: {
			light: shadeOf("light"),
			dark: shadeOf("dark")
		},
		variantColorResolver: toVariantColorResolver(config),
		cursorType: "pointer",
		focusRing: "auto",
		respectReducedMotion: true,
		fontSmoothing: true,
		fontFamily: config.fontFamily,
		fontFamilyMonospace: config.fontFamilyMonospace,
		headings: {
			fontFamily: config.fontFamilyHeadings,
			sizes: config.headingSizes
		},
		fontSizes: config.fontSizes,
		lineHeights: config.lineHeights,
		spacing: config.spacing,
		radius: config.radius,
		defaultRadius: config.defaultRadius,
		shadows: config.shadows
	};
}
// src/theme.ts
/** Mantine theme of the default tokens (Calm), for `BaseProvider` used without `TexoThemeProvider`. */
var theme = (0, mantine_exports.createTheme)(toMantineTheme(resolveTokens(TEXO_DEFAULT_TOKENS)));
// src/provider.tsx
function BaseProvider({ children, themeOverride = {}, ...props }) {
	return /* @__PURE__ */ jsx(mantine_exports.MantineProvider, {
		theme: (0, mantine_exports.mergeThemeOverrides)(theme, themeOverride),
		...props,
		children
	});
}
var texo_app_shell_module_default = {
	root: "_root_15bon_3",
	sidebar: "_sidebar_15bon_12",
	actions: "_actions_15bon_20",
	previewTabs: "_previewTabs_15bon_21",
	workspace: "_workspace_15bon_29",
	footer: "_footer_15bon_41",
	canvas: "_canvas_15bon_58"
};
// src/texo-app-shell.tsx
var SIDEBAR_WIDTH = 240;
/** Linear-style shell: one sidebar on a quiet surface, the workspace as an inset card. */
function TexoAppShell({ actions, children, footer, previewTabs, sidebar }) {
	const variables = { "--texo-sidebar-width": `${SIDEBAR_WIDTH}px` };
	return /* @__PURE__ */ jsxs(BaseBox, {
		className: texo_app_shell_module_default.root,
		style: variables,
		children: [
			/* @__PURE__ */ jsx(BaseBox, {
				component: "nav",
				"aria-label": "Sidebar",
				className: texo_app_shell_module_default.sidebar,
				children: sidebar
			}),
			/* @__PURE__ */ jsxs(BaseBox, {
				className: texo_app_shell_module_default.workspace,
				children: [
					/* @__PURE__ */ jsx(BaseBox, {
						className: texo_app_shell_module_default.actions,
						children: actions
					}),
					/* @__PURE__ */ jsx(BaseBox, {
						className: texo_app_shell_module_default.previewTabs,
						children: previewTabs
					}),
					/* @__PURE__ */ jsx(BaseBox, {
						component: "main",
						className: texo_app_shell_module_default.canvas,
						children
					})
				]
			}),
			footer ? /* @__PURE__ */ jsx(BaseBox, {
				className: texo_app_shell_module_default.footer,
				children: footer
			}) : null
		]
	});
}
// src/texo-panel.tsx
function TexoPanel({ children, contained = false, gutter = 16, onClose, opened, title }) {
	const [height, setHeight] = useState(320);
	useEffect(() => {
		if (!opened) return;
		const closeOnEscape = (event) => {
			if (event.key === "Escape") onClose();
		};
		window.addEventListener("keydown", closeOnEscape);
		return () => window.removeEventListener("keydown", closeOnEscape);
	}, [onClose, opened]);
	const startResize = (event) => {
		event.preventDefault();
		const startY = event.clientY;
		const startHeight = height;
		const resize = (pointerEvent) => {
			setHeight(Math.min(window.innerHeight - 96, Math.max(180, startHeight + startY - pointerEvent.clientY)));
		};
		const stopResize = () => {
			window.removeEventListener("pointermove", resize);
			window.removeEventListener("pointerup", stopResize);
		};
		window.addEventListener("pointermove", resize);
		window.addEventListener("pointerup", stopResize);
	};
	return /* @__PURE__ */ jsxs(BaseBox, {
		"aria-hidden": !opened,
		bg: "var(--mantine-color-body)",
		bottom: 0,
		component: "section",
		h: height,
		left: contained ? "50%" : `calc(var(--texo-navbar-width, 0px) + ${8 + gutter}px)`,
		pos: contained ? "absolute" : "fixed",
		right: contained ? void 0 : 8 + gutter,
		role: "dialog",
		w: contained ? "min(420px, calc(100% - 32px))" : void 0,
		style: {
			border: contained ? "1px solid var(--mantine-color-default-border)" : void 0,
			borderTop: "1px solid var(--mantine-color-default-border)",
			borderRadius: contained ? "var(--mantine-radius-default) var(--mantine-radius-default) 0 0" : void 0,
			overflow: "visible",
			pointerEvents: opened ? "auto" : "none",
			transform: opened ? contained ? "translate(-50%, 0)" : "translateY(0)" : contained ? `translate(-50%, calc(100% + ${gutter}px))` : `translateY(calc(100% + ${gutter}px))`,
			transition: "transform 180ms ease",
			zIndex: 200
		},
		children: [
			/* @__PURE__ */ jsx(BaseBox, {
				"aria-label": "Resize panel",
				bg: "var(--mantine-color-body)",
				h: 16,
				left: "50%",
				onPointerDown: startResize,
				pos: "absolute",
				role: "separator",
				top: 0,
				w: 28,
				style: {
					alignItems: "center",
					border: "1px solid var(--mantine-color-default-border)",
					borderRadius: "var(--mantine-radius-xl)",
					color: "var(--mantine-color-dimmed)",
					cursor: "row-resize",
					display: "flex",
					justifyContent: "center",
					touchAction: "none",
					transform: "translate(-50%, -50%)",
					zIndex: 1
				},
				children: /* @__PURE__ */ jsx(IconGripHorizontal, { size: 14 })
			}),
			/* @__PURE__ */ jsxs(BaseGroup, {
				h: 48,
				justify: "space-between",
				px: "md",
				children: [/* @__PURE__ */ jsx(BaseText, {
					fw: 500,
					children: title
				}), /* @__PURE__ */ jsx(BaseActionIcon, {
					"aria-label": "Close panel",
					variant: "subtle",
					onClick: onClose,
					children: /* @__PURE__ */ jsx(IconX, { size: 16 })
				})]
			}),
			/* @__PURE__ */ jsx(BaseBox, {
				h: "calc(100% - 48px)",
				style: { overflow: "auto" },
				children
			})
		]
	});
}
// src/texo-component.tsx
function defineTexoComponent(definition) {
	return definition;
}
/** True for values produced by `defineTexoComponent`; used to collect definitions from discovered modules. */
function isTexoComponentDefinition(value) {
	if (!value || typeof value !== "object") return false;
	const candidate = value;
	return typeof candidate.id === "string" && typeof candidate.name === "string" && candidate.component != null && typeof candidate.properties === "object" && typeof candidate.defaultProps === "object";
}
var TexoComponentErrorBoundary = class extends Component {
	state = { error: null };
	static getDerivedStateFromError(error) {
		return { error };
	}
	componentDidCatch(_error, _info) {}
	render() {
		if (this.state.error) return /* @__PURE__ */ jsx(BaseCard, {
			padding: "md",
			withBorder: true,
			children: /* @__PURE__ */ jsxs(BaseStack, {
				gap: 4,
				children: [/* @__PURE__ */ jsxs(BaseText, {
					fw: 600,
					children: ["Could not render ", this.props.componentName]
				}), /* @__PURE__ */ jsx(BaseText, {
					c: "dimmed",
					size: "sm",
					children: this.state.error.message
				})]
			})
		});
		return this.props.children;
	}
};
function TexoComponent({ id, props, registry }) {
	const definition = registry[id];
	if (!definition) return /* @__PURE__ */ jsx(BaseCard, {
		padding: "md",
		withBorder: true,
		children: /* @__PURE__ */ jsxs(BaseText, {
			c: "dimmed",
			children: ["Unknown component: ", id]
		})
	});
	const componentProps = {
		...definition.defaultProps,
		...props
	};
	return /* @__PURE__ */ jsx(TexoComponentErrorBoundary, {
		componentName: definition.name,
		children: createElement(definition.component, componentProps)
	}, id);
}
// src/texo-icons.tsx
var TEXO_ICONS = {
	activity: IconActivity,
	building: IconBuilding,
	chart: IconChartBar,
	heart: IconHeart,
	rocket: IconRocket,
	shield: IconShieldCheck,
	sparkles: IconSparkles,
	users: IconUsers
};
var TEXO_FILLED_ICONS = {
	heart: IconHeartFilled,
	shield: IconShieldCheckFilled,
	sparkles: IconSparklesFilled
};
function TexoIcon({ value, ...props }) {
	const OutlineIcon = TEXO_ICONS[value.name] ?? IconActivity;
	const FilledIcon = TEXO_FILLED_ICONS[value.name];
	const Icon = value.variant === "filled" && FilledIcon ? FilledIcon : OutlineIcon;
	return /* @__PURE__ */ jsx(Icon, {
		...props,
		stroke: value.variant === "outline" ? value.stroke : void 0
	});
}
function TexoIconPicker({ label, onChange, value }) {
	const selectedName = value.name in TEXO_ICONS ? value.name : "activity";
	const supportsFilled = selectedName in TEXO_FILLED_ICONS;
	const selectedValue = {
		name: selectedName,
		stroke: Number.isFinite(value.stroke) ? value.stroke : 1.75,
		variant: value.variant === "filled" && supportsFilled ? "filled" : "outline"
	};
	return /* @__PURE__ */ jsxs(BaseStack, {
		gap: "xs",
		children: [
			/* @__PURE__ */ jsx(BaseComboboxPopover, {
				allowDeselect: false,
				data: Object.keys(TEXO_ICONS).map((name) => ({
					label: name,
					value: name
				})),
				onChange: (nextValue) => nextValue && onChange({
					...selectedValue,
					name: nextValue,
					variant: nextValue in TEXO_FILLED_ICONS ? selectedValue.variant : "outline"
				}),
				renderOption: ({ option }) => /* @__PURE__ */ jsxs(BaseGroup, {
					gap: "xs",
					children: [/* @__PURE__ */ jsx(TexoIcon, {
						value: {
							name: option.value,
							stroke: 1.75,
							variant: "outline"
						},
						size: 16
					}), /* @__PURE__ */ jsx(BaseText, {
						size: "sm",
						tt: "capitalize",
						children: option.label
					})]
				}),
				searchable: true,
				value: selectedName,
				children: /* @__PURE__ */ jsx(BaseComboboxPopover.Target, { children: /* @__PURE__ */ jsx(BaseInputBase, {
					label,
					leftSection: /* @__PURE__ */ jsx(TexoIcon, {
						value: selectedValue,
						size: 16
					}),
					pointer: true,
					readOnly: true,
					rightSection: /* @__PURE__ */ jsx(BaseCombobox.Chevron, {}),
					value: selectedName
				}) })
			}),
			/* @__PURE__ */ jsx(BaseSelect, {
				data: [{
					label: "Outline",
					value: "outline"
				}, {
					disabled: !supportsFilled,
					label: "Filled",
					value: "filled"
				}],
				label: "Variant",
				onChange: (variant) => variant && onChange({
					...selectedValue,
					variant
				}),
				value: selectedValue.variant
			}),
			selectedValue.variant === "outline" && /* @__PURE__ */ jsx(BaseTextInput, {
				label: "Stroke width",
				max: 3,
				min: .5,
				onChange: (event) => onChange({
					...selectedValue,
					stroke: Number(event.target.value)
				}),
				step: .25,
				type: "number",
				value: selectedValue.stroke
			})
		]
	});
}
var theme_components_module_default = {
	card: "_card_kfwo5_1",
	paper: "_paper_kfwo5_2",
	input: "_input_kfwo5_16",
	checkboxInput: "_checkboxInput_kfwo5_22",
	popover: "_popover_kfwo5_31",
	badge: "_badge_kfwo5_37"
};
// src/texo-theme-provider.tsx
/**
* Inline <head> script for server-rendered apps: sets the color scheme before
* hydration so the first paint matches the provider's scheme. Not a visual
* component, hence no Base* alias (the gallery renders those).
*/
var TexoColorSchemeScript = mantine_exports.ColorSchemeScript;
/** The named presets, resolved, for pickers. */
var TEXO_THEME_PRESETS = TEXO_PRESETS.map((name) => ({
	value: name,
	label: TEXO_PRESET_DEFINITIONS[name].label,
	description: TEXO_PRESET_DEFINITIONS[name].description,
	tokens: { preset: name },
	config: resolveTokens({ preset: name })
}));
var TexoThemeContext = createContext(null);
var componentThemes = {
	Badge: BaseBadge.extend({ classNames: { root: theme_components_module_default.badge } }),
	AvatarGroup: BaseAvatar.Group.extend({ defaultProps: { spacing: 8 } }),
	Card: BaseCard.extend({ classNames: { root: theme_components_module_default.card } }),
	Paper: BasePaper.extend({ classNames: { root: theme_components_module_default.paper } }),
	Checkbox: BaseCheckbox.extend({ classNames: { input: theme_components_module_default.checkboxInput } }),
	ColorInput: BaseColorInput.extend({ classNames: { input: theme_components_module_default.input } }),
	InputBase: BaseInputBase.extend({ classNames: { input: theme_components_module_default.input } }),
	Menu: BaseMenu.extend({ classNames: { dropdown: theme_components_module_default.popover } }),
	Select: BaseSelect.extend({ classNames: { input: theme_components_module_default.input } }),
	Textarea: BaseTextarea.extend({ classNames: { input: theme_components_module_default.input } }),
	TextInput: BaseTextInput.extend({ classNames: { input: theme_components_module_default.input } })
};
/**
* Mantine's color scheme, stored in the tokens: `useMantineColorScheme().setColorScheme` (a header
* toggle) commits `colorScheme` like any other token, so it persists through `onChange` instead of
* being overridden by the theme.
*/
function useTokenColorSchemeManager(scheme, setScheme) {
	const current = useRef(scheme);
	current.current = scheme;
	const set = useRef(setScheme);
	set.current = setScheme;
	const listener = useRef(null);
	const manager = useMemo(() => ({
		get: () => current.current,
		set: (value) => {
			const next = value === "auto" ? typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light" : value;
			if (next !== current.current) set.current(next);
		},
		subscribe: (onUpdate) => {
			listener.current = onUpdate;
		},
		unsubscribe: () => {
			listener.current = null;
		},
		clear: () => void 0
	}), []);
	useEffect(() => {
		listener.current?.(scheme);
	}, [scheme]);
	return manager;
}
function TexoThemeProvider({ children, tokens, onChange }) {
	const [history, setHistory] = useState({
		future: [],
		past: [],
		present: tokens ?? TEXO_DEFAULT_TOKENS
	});
	const seeded = useRef(true);
	const change = useRef(onChange);
	change.current = onChange;
	useEffect(() => {
		if (seeded.current) {
			seeded.current = false;
			return;
		}
		change.current?.(history.present);
	}, [history.present]);
	const config = useMemo(() => resolveTokens(history.present), [history.present]);
	const value = useMemo(() => {
		const commit = (update) => setHistory((current) => {
			const next = update(current.present);
			return next === current.present ? current : {
				future: [],
				past: [...current.past, current.present],
				present: next
			};
		});
		return {
			tokens: history.present,
			config,
			setTokens: commit,
			applyPreset: (preset) => commit(() => ({ preset })),
			setColorScheme: (colorScheme) => commit((current) => resolveTokens(current).colorScheme === colorScheme ? current : {
				...current,
				colorScheme
			}),
			canRedo: history.future.length > 0,
			canUndo: history.past.length > 0,
			undo: () => setHistory((current) => {
				const previous = current.past.at(-1);
				return previous ? {
					future: [current.present, ...current.future],
					past: current.past.slice(0, -1),
					present: previous
				} : current;
			}),
			redo: () => setHistory((current) => {
				const next = current.future[0];
				return next ? {
					future: current.future.slice(1),
					past: [...current.past, current.present],
					present: next
				} : current;
			})
		};
	}, [history, config]);
	const manager = useTokenColorSchemeManager(config.colorScheme, value.setColorScheme);
	const themeOverride = useMemo(() => ({
		...toMantineTheme(config),
		components: componentThemes
	}), [config]);
	const cssVariablesResolver = useMemo(() => toMantineCssVariables(config), [config]);
	return /* @__PURE__ */ jsx(TexoThemeContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx(BaseProvider, {
			colorSchemeManager: manager,
			defaultColorScheme: config.colorScheme,
			cssVariablesResolver,
			themeOverride,
			children: /* @__PURE__ */ jsx(DatesProvider, {
				settings: { locale: "en" },
				children: /* @__PURE__ */ jsxs(ModalsProvider, { children: [/* @__PURE__ */ jsx(Notifications, { position: "top-right" }), children] })
			})
		})
	});
}
function useTexoTheme() {
	const context = useContext(TexoThemeContext);
	if (!context) throw new Error("useTexoTheme must be used within TexoThemeProvider");
	return context;
}
var texo_theme_picker_module_default = { option: "_option_1cpxr_1" };
// src/texo-theme-picker.tsx
function ThemeSwatches({ config }) {
	const colors = [
		config.primaryPalette[6],
		config.semantic[config.colorScheme].surface,
		config.semantic[config.colorScheme].border,
		config.semantic[config.colorScheme].text
	];
	return /* @__PURE__ */ jsx(BaseGroup, {
		gap: "calc(var(--mantine-spacing-xs) / 3)",
		wrap: "nowrap",
		children: colors.map((color, index) => /* @__PURE__ */ jsx(BaseBox, {
			bg: color,
			h: 12,
			w: 12,
			style: {
				border: "1px solid var(--mantine-color-default-border)",
				borderRadius: "var(--mantine-radius-default)"
			}
		}, `${color}-${index}`))
	});
}
function TexoThemePicker({ onChange, options, value }) {
	const selected = options.find((option) => option.value === value) ?? options[0];
	return /* @__PURE__ */ jsx(BaseComboboxPopover, {
		allowDeselect: false,
		checkIconPosition: "right",
		classNames: { option: texo_theme_picker_module_default.option },
		comboboxProps: {
			dropdownPadding: 0,
			offset: {
				crossAxis: 12,
				mainAxis: 8
			},
			position: "bottom-start",
			transitionProps: {
				duration: 150,
				transition: "pop-top-left"
			},
			width: "calc(min(var(--texo-inspector-width), 100vw) - 2 * var(--mantine-spacing-sm))"
		},
		data: options.map((option) => ({
			label: option.label,
			value: option.value
		})),
		maxDropdownHeight: 360,
		nothingFoundMessage: "No themes found",
		onChange: (nextValue) => nextValue && onChange(nextValue),
		renderOption: ({ option, checked }) => {
			const theme = options.find((item) => item.value === option.value);
			return /* @__PURE__ */ jsxs(BaseGroup, {
				gap: "sm",
				justify: "space-between",
				wrap: "nowrap",
				w: "100%",
				children: [/* @__PURE__ */ jsxs(BaseGroup, {
					gap: "sm",
					wrap: "nowrap",
					children: [theme && /* @__PURE__ */ jsx(ThemeSwatches, { config: theme.config }), /* @__PURE__ */ jsx(BaseText, { children: option.label })]
				}), checked && /* @__PURE__ */ jsx(IconCheck, {
					"aria-hidden": true,
					color: "var(--mantine-color-dimmed)",
					opacity: .65,
					size: 15,
					stroke: 1.75
				})]
			});
		},
		searchable: true,
		selectFirstOptionOnDropdownOpen: true,
		withCheckIcon: false,
		value,
		children: /* @__PURE__ */ jsx(BaseComboboxPopover.Target, { children: /* @__PURE__ */ jsx(BaseInputBase, {
			component: "button",
			pointer: true,
			rightSection: /* @__PURE__ */ jsx(BaseCombobox.Chevron, {}),
			rightSectionPointerEvents: "none",
			w: "100%",
			styles: {
				input: {
					border: 0,
					borderRadius: 0,
					boxShadow: "none",
					height: "100%",
					paddingInlineStart: "var(--mantine-spacing-sm)"
				},
				root: { height: "100%" },
				wrapper: { height: "100%" }
			},
			children: /* @__PURE__ */ jsxs(BaseGroup, {
				gap: "xs",
				wrap: "nowrap",
				children: [/* @__PURE__ */ jsx(ThemeSwatches, { config: selected.config }), /* @__PURE__ */ jsx(BaseText, {
					fw: 500,
					size: "sm",
					truncate: true,
					children: selected.label
				})]
			})
		}) })
	});
}
/**
* Compact picker: the current theme's swatches as a button; clicking opens a
* menu of themes. For chrome where a full select would be too loud.
*/
function TexoThemeSwatchMenu({ onChange, options, value }) {
	const selected = options.find((option) => option.value === value) ?? options[0];
	return /* @__PURE__ */ jsxs(BaseMenu, {
		position: "bottom-start",
		shadow: "md",
		width: 240,
		withinPortal: true,
		children: [/* @__PURE__ */ jsx(BaseMenu.Target, { children: /* @__PURE__ */ jsx(BaseUnstyledButton, {
			"aria-label": `Theme: ${selected.label}`,
			p: 4,
			style: {
				borderRadius: "var(--mantine-radius-default)",
				display: "flex"
			},
			title: selected.label,
			children: /* @__PURE__ */ jsx(ThemeSwatches, { config: selected.config })
		}) }), /* @__PURE__ */ jsx(BaseMenu.Dropdown, { children: options.map((option) => /* @__PURE__ */ jsx(BaseMenu.Item, {
			leftSection: /* @__PURE__ */ jsx(ThemeSwatches, { config: option.config }),
			onClick: () => onChange(option.value),
			rightSection: option.value === selected.value ? /* @__PURE__ */ jsx(IconCheck, {
				"aria-hidden": true,
				color: "var(--mantine-color-dimmed)",
				size: 15,
				stroke: 1.75
			}) : null,
			children: option.label
		}, option.value)) })]
	});
}
var texo_table_module_default = {
	viewport: "_viewport_1h3gr_1",
	table: "_table_1h3gr_6"
};
var texo_table_skin_module_default = {
	shell: "_shell_m6x5g_1",
	surface: "_surface_m6x5g_13",
	header: "_header_m6x5g_17",
	cell: "_cell_m6x5g_26",
	tableCell: "_tableCell_m6x5g_31",
	gridCell: "_gridCell_m6x5g_36",
	selectionCell: "_selectionCell_m6x5g_45"
};
// src/texo-table.tsx
function TexoTable({ columns, rows, selectable = false }) {
	const { config } = useTexoTheme();
	const [selected, setSelected] = useState([]);
	const allSelected = rows.length > 0 && selected.length === rows.length;
	const toggleAll = () => setSelected(allSelected ? [] : rows.map((row) => row.id));
	const toggleRow = (id) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
	return /* @__PURE__ */ jsx(BaseBox, {
		className: `${texo_table_skin_module_default.shell} ${texo_table_module_default.viewport}`,
		children: /* @__PURE__ */ jsxs(BaseTable, {
			className: `${texo_table_skin_module_default.surface} ${texo_table_module_default.table}`,
			"data-borders": config.table.borders,
			"data-hover": config.table.hover || void 0,
			"data-sticky": config.table.stickyHeader || void 0,
			"data-striped": config.table.striped || void 0,
			children: [/* @__PURE__ */ jsx(BaseTable.Thead, { children: /* @__PURE__ */ jsxs(BaseTable.Tr, { children: [selectable && /* @__PURE__ */ jsx(BaseTable.Th, {
				className: `${texo_table_skin_module_default.header} ${texo_table_skin_module_default.tableCell} ${texo_table_skin_module_default.selectionCell}`,
				children: /* @__PURE__ */ jsx(BaseCheckbox, {
					"aria-label": "Select all rows",
					checked: allSelected,
					indeterminate: selected.length > 0 && !allSelected,
					onChange: toggleAll,
					size: "xs"
				})
			}), columns.map((column) => /* @__PURE__ */ jsx(BaseTable.Th, {
				className: `${texo_table_skin_module_default.header} ${texo_table_skin_module_default.tableCell}`,
				style: {
					textAlign: column.align,
					width: column.width
				},
				children: column.label
			}, column.key))] }) }), /* @__PURE__ */ jsx(BaseTable.Tbody, { children: rows.map((row) => /* @__PURE__ */ jsxs(BaseTable.Tr, {
				"data-selected": selected.includes(row.id) || void 0,
				children: [selectable && /* @__PURE__ */ jsx(BaseTable.Td, {
					className: `${texo_table_skin_module_default.cell} ${texo_table_skin_module_default.tableCell} ${texo_table_skin_module_default.selectionCell}`,
					children: /* @__PURE__ */ jsx(BaseCheckbox, {
						"aria-label": `Select ${row.id}`,
						checked: selected.includes(row.id),
						onChange: () => toggleRow(row.id),
						size: "xs"
					})
				}), columns.map((column) => /* @__PURE__ */ jsx(BaseTable.Td, {
					className: `${texo_table_skin_module_default.cell} ${texo_table_skin_module_default.tableCell}`,
					style: { textAlign: column.align },
					children: row[column.key]
				}, column.key))]
			}, row.id)) })]
		})
	});
}
// src/texo-nav.tsx
function TexoNavItem({ active, icon, label, onClick, href }) {
	return /* @__PURE__ */ jsx(BaseNavLink, {
		active,
		component: href ? "a" : "button",
		href,
		label,
		leftSection: icon,
		onClick,
		styles: { root: {
			height: "var(--texo-sidebar-row-height)",
			minHeight: "var(--texo-sidebar-row-height)",
			paddingBlock: 0,
			borderRadius: "var(--mantine-radius-default)",
			...active ? {
				background: "var(--texo-sidebar-active-background)",
				color: "var(--texo-sidebar-active-color)"
			} : {}
		} },
		variant: "subtle"
	});
}
function TexoNavSection({ children, label, defaultCollapsed = false }) {
	const { config } = useTexoTheme();
	const { hierarchy, sections } = config.sidebar;
	if (sections === "collapsible") return /* @__PURE__ */ jsx(BaseNavLink, {
		childrenOffset: hierarchy === "tree" ? "var(--texo-sidebar-indent)" : 0,
		defaultOpened: !defaultCollapsed,
		label,
		styles: {
			root: {
				height: "var(--texo-sidebar-row-height)",
				minHeight: "var(--texo-sidebar-row-height)",
				paddingBlock: 0
			},
			label: {
				fontSize: "calc(var(--mantine-font-size-xs) * 0.875)",
				fontWeight: 600,
				color: "var(--mantine-color-dimmed)"
			}
		},
		variant: "subtle",
		children: /* @__PURE__ */ jsx(BaseStack, {
			gap: 2,
			children
		})
	});
	return /* @__PURE__ */ jsxs(BaseStack, {
		gap: 2,
		children: [/* @__PURE__ */ jsx(BaseText, {
			c: "dimmed",
			fw: 600,
			px: "sm",
			style: {
				display: "var(--texo-sidebar-section-display)",
				fontSize: "calc(var(--mantine-font-size-xs) * 0.875)",
				marginTop: "var(--mantine-spacing-sm)"
			},
			children: label
		}), /* @__PURE__ */ jsx(BaseStack, {
			gap: 2,
			pl: hierarchy === "tree" ? "var(--texo-sidebar-indent)" : 0,
			children
		})]
	});
}
var texo_field_list_module_default = {
	root: "_root_174oz_1",
	list: "_list_174oz_8",
	row: "_row_174oz_13",
	rowMain: "_rowMain_174oz_28",
	handle: "_handle_174oz_37",
	kind: "_kind_174oz_47",
	label: "_label_174oz_86",
	description: "_description_174oz_90",
	trailing: "_trailing_174oz_98",
	editor: "_editor_174oz_102",
	children: "_children_174oz_108",
	add: "_add_174oz_134"
};
// src/texo-field-list.tsx
var KIND_META = {
	text: {
		color: "green",
		icon: /* @__PURE__ */ jsx(IconTypography, { size: 16 }),
		label: "Text"
	},
	number: {
		color: "red",
		icon: /* @__PURE__ */ jsx(BaseText, {
			fw: 700,
			size: "xs",
			children: "123"
		}),
		label: "Number"
	},
	boolean: {
		color: "yellow",
		icon: /* @__PURE__ */ jsx(IconToggleLeft, { size: 16 }),
		label: "Boolean"
	},
	enum: {
		color: "grape",
		icon: /* @__PURE__ */ jsx(IconList, { size: 16 }),
		label: "Enumeration"
	},
	date: {
		color: "orange",
		icon: /* @__PURE__ */ jsx(IconCalendar, { size: 16 }),
		label: "Date"
	},
	relation: {
		color: "indigo",
		icon: /* @__PURE__ */ jsx(IconLink, { size: 16 }),
		label: "Relation"
	},
	group: {
		color: "gray",
		icon: /* @__PURE__ */ jsx(IconSitemap, { size: 16 }),
		label: "Component"
	}
};
function texoFieldKindLabel(kind) {
	return KIND_META[kind].label;
}
function Row({ item, depth, props }) {
	const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
	const meta = KIND_META[item.kind];
	const open = props.editing === item.id;
	return /* @__PURE__ */ jsxs(BaseBox, {
		className: texo_field_list_module_default.row,
		"data-dragging": isDragging || void 0,
		"data-open": open || void 0,
		ref: setNodeRef,
		style: {
			transform: CSS.Transform.toString(transform),
			transition
		},
		children: [
			/* @__PURE__ */ jsxs(BaseGroup, {
				className: texo_field_list_module_default.rowMain,
				gap: "sm",
				wrap: "nowrap",
				children: [
					/* @__PURE__ */ jsx(BaseActionIcon, {
						"aria-label": `Reorder ${item.label}`,
						className: texo_field_list_module_default.handle,
						size: "sm",
						variant: "subtle",
						...attributes,
						...listeners,
						children: /* @__PURE__ */ jsx(IconGripVertical, { size: 14 })
					}),
					/* @__PURE__ */ jsx(BaseBox, {
						className: texo_field_list_module_default.kind,
						"data-color": meta.color,
						children: meta.icon
					}),
					/* @__PURE__ */ jsx(BaseText, {
						className: texo_field_list_module_default.label,
						fw: 600,
						size: "sm",
						children: item.label
					}),
					/* @__PURE__ */ jsx(BaseText, {
						c: "dimmed",
						className: texo_field_list_module_default.description,
						size: "sm",
						children: item.description ?? meta.label
					}),
					/* @__PURE__ */ jsxs(BaseGroup, {
						className: texo_field_list_module_default.trailing,
						gap: "xs",
						wrap: "nowrap",
						children: [
							item.badges?.map((badge) => /* @__PURE__ */ jsx(BaseBadge, {
								size: "xs",
								variant: "outline",
								children: badge
							}, badge)),
							props.onEdit && /* @__PURE__ */ jsx(BaseActionIcon, {
								"aria-label": `Edit ${item.label}`,
								onClick: () => props.onEdit?.(item.id),
								size: "sm",
								variant: open ? "light" : "subtle",
								children: /* @__PURE__ */ jsx(IconPencil, { size: 14 })
							}),
							props.onRemove && /* @__PURE__ */ jsx(BaseActionIcon, {
								"aria-label": `Remove ${item.label}`,
								color: "red",
								onClick: () => props.onRemove?.(item.id),
								size: "sm",
								variant: "subtle",
								children: /* @__PURE__ */ jsx(IconTrash, { size: 14 })
							})
						]
					})
				]
			}),
			props.renderEditor && /* @__PURE__ */ jsx(BaseCollapse, {
				expanded: open,
				children: /* @__PURE__ */ jsx(BaseBox, {
					className: texo_field_list_module_default.editor,
					children: open ? props.renderEditor(item) : null
				})
			}),
			item.children && /* @__PURE__ */ jsx(BaseBox, {
				className: texo_field_list_module_default.children,
				children: /* @__PURE__ */ jsx(List, {
					depth: depth + 1,
					items: item.children,
					parentId: item.id,
					props
				})
			})
		]
	});
}
function List({ items, parentId, depth, props }) {
	const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
	const onDragEnd = ({ active, over }) => {
		if (!over || active.id === over.id) return;
		const ids = items.map((item) => item.id);
		const from = ids.indexOf(String(active.id));
		const to = ids.indexOf(String(over.id));
		if (from === -1 || to === -1) return;
		props.onReorder?.(parentId, arrayMove(ids, from, to));
	};
	return /* @__PURE__ */ jsxs(BaseBox, {
		className: texo_field_list_module_default.list,
		"data-depth": depth,
		children: [/* @__PURE__ */ jsx(DndContext, {
			collisionDetection: closestCenter,
			onDragEnd,
			sensors,
			children: /* @__PURE__ */ jsx(SortableContext, {
				items: items.map((item) => item.id),
				strategy: verticalListSortingStrategy,
				children: items.map((item) => /* @__PURE__ */ jsx(Row, {
					depth,
					item,
					props
				}, item.id))
			})
		}), props.onAdd && /* @__PURE__ */ jsx(BaseButton, {
			className: texo_field_list_module_default.add,
			leftSection: /* @__PURE__ */ jsx(IconPlus, { size: 14 }),
			onClick: () => props.onAdd?.(parentId),
			size: "xs",
			variant: "subtle",
			children: props.addLabel ?? "Add new field"
		})]
	});
}
function TexoFieldList(props) {
	return /* @__PURE__ */ jsx(BaseBox, {
		className: texo_field_list_module_default.root,
		children: /* @__PURE__ */ jsx(List, {
			depth: 0,
			items: props.items,
			parentId: null,
			props
		})
	});
}
// src/texo-hotkeys.ts
var SEQUENCE_TIMEOUT_MS = 1e3;
var MODIFIER_KEYS = {
	Meta: true,
	Control: true,
	Shift: true,
	Alt: true,
	AltGraph: true,
	CapsLock: true
};
var KEY_ALIASES = {
	esc: "escape",
	return: "enter",
	space: " ",
	up: "arrowup",
	down: "arrowdown",
	left: "arrowleft",
	right: "arrowright",
	plus: "+"
};
var isMac = typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
function parseChord(text) {
	const parts = text.toLowerCase().split("+").filter(Boolean);
	const key = KEY_ALIASES[parts[parts.length - 1]] ?? parts[parts.length - 1];
	const mods = parts.slice(0, -1);
	return {
		key,
		mod: mods.includes("mod") || (isMac ? mods.includes("cmd") || mods.includes("meta") : mods.includes("ctrl")),
		ctrl: isMac ? mods.includes("ctrl") : false,
		alt: mods.includes("alt") || mods.includes("option"),
		shift: mods.includes("shift") ? true : /^[a-z0-9]$/.test(key) ? false : void 0
	};
}
function parseSequence(keys) {
	return keys.trim().split(/\s+/).map(parseChord);
}
/** The chord a keydown event represents, or null for a bare modifier press. */
function chordOf(event) {
	if (MODIFIER_KEYS[event.key]) return null;
	return {
		key: event.key.toLowerCase(),
		mod: isMac ? event.metaKey : event.ctrlKey,
		ctrl: isMac ? event.ctrlKey : false,
		alt: event.altKey,
		shift: event.shiftKey
	};
}
function chordMatches(spec, actual) {
	return spec.key === actual.key && spec.mod === actual.mod && spec.ctrl === actual.ctrl && spec.alt === actual.alt && (spec.shift === void 0 || spec.shift === actual.shift);
}
function isPrefix(buffer, spec) {
	return buffer.length <= spec.length && buffer.every((chord, i) => chordMatches(spec[i], chord));
}
function isEditable(target) {
	if (!(target instanceof HTMLElement)) return false;
	if (target.isContentEditable) return true;
	const tag = target.tagName;
	return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}
function keysOf(command) {
	if (!command.keys) return [];
	return Array.isArray(command.keys) ? command.keys : [command.keys];
}
/**
* Bind `commands` on `target`. Returns the unbind function. `getCommands` is read on every
* keypress so callers can hand in a ref and never rebind.
*/
function bindHotkeys(getCommands, target = window) {
	let buffer = [];
	let timer;
	const reset = () => {
		buffer = [];
		clearTimeout(timer);
		timer = void 0;
	};
	const onKeyDown = (event) => {
		const keyboardEvent = event;
		if (keyboardEvent.defaultPrevented) return;
		const chord = chordOf(keyboardEvent);
		if (!chord) return;
		const editable = isEditable(keyboardEvent.target);
		const candidates = [];
		for (const command of getCommands()) {
			if (editable && !command.inInputs || !(command.when?.() ?? true)) continue;
			for (const keys of keysOf(command)) candidates.push({
				sequence: parseSequence(keys),
				command
			});
		}
		const attempt = (next) => {
			const exact = candidates.find((c) => c.sequence.length === next.length && isPrefix(next, c.sequence));
			if (exact) {
				keyboardEvent.preventDefault();
				reset();
				exact.command.run();
				return true;
			}
			if (candidates.some((c) => c.sequence.length > next.length && isPrefix(next, c.sequence))) {
				keyboardEvent.preventDefault();
				buffer = next;
				clearTimeout(timer);
				timer = setTimeout(reset, SEQUENCE_TIMEOUT_MS);
				return true;
			}
			return false;
		};
		if (buffer.length > 0 && attempt([...buffer, chord])) return;
		reset();
		attempt([chord]);
	};
	target.addEventListener("keydown", onKeyDown);
	return () => {
		reset();
		target.removeEventListener("keydown", onKeyDown);
	};
}
/** Register every command's `keys` for the lifetime of the component. Never rebinds; reads the latest commands. */
function useHotkeys(commands) {
	const latest = useRef(commands);
	latest.current = commands;
	useEffect(() => bindHotkeys(() => latest.current), []);
}
var GLYPHS = isMac ? {
	mod: "⌘",
	shift: "⇧",
	alt: "⌥",
	ctrl: "⌃",
	enter: "↩",
	escape: "Esc",
	arrowup: "↑",
	arrowdown: "↓",
	arrowleft: "←",
	arrowright: "→",
	" ": "Space"
} : {
	mod: "Ctrl",
	shift: "Shift",
	alt: "Alt",
	ctrl: "Ctrl",
	enter: "Enter",
	escape: "Esc",
	arrowup: "↑",
	arrowdown: "↓",
	arrowleft: "←",
	arrowright: "→",
	" ": "Space"
};
/** Human-readable form of one binding: one list of keycap glyphs per chord in the sequence. */
function formatKeys(keys) {
	return keys.trim().split(/\s+/).map((chord) => {
		const parts = chord.toLowerCase().split("+").filter(Boolean);
		const key = KEY_ALIASES[parts[parts.length - 1]] ?? parts[parts.length - 1];
		const glyphs = [];
		for (const m of [
			"ctrl",
			"alt",
			"shift",
			"mod"
		]) if (parts.includes(m)) glyphs.push(GLYPHS[m]);
		glyphs.push(GLYPHS[key] ?? (key.length === 1 ? key.toUpperCase() : key));
		return glyphs;
	});
}
var texo_command_palette_module_default = {
	body: "_body_1uw3l_1",
	search: "_search_1uw3l_5",
	list: "_list_1uw3l_9",
	group: "_group_1uw3l_15",
	item: "_item_1uw3l_23",
	keys: "_keys_1uw3l_49",
	chordGap: "_chordGap_1uw3l_56",
	empty: "_empty_1uw3l_60"
};
// src/texo-command-palette.tsx
/**
* Subsequence fuzzy match. Scores contiguous runs and word starts higher so `sys` prefers
* "Go to system" over a label that merely contains the letters in order.
*/
function fuzzyMatch(query, label) {
	const q = query.toLowerCase();
	const l = label.toLowerCase();
	if (q.length === 0) return [];
	const hits = [];
	let from = 0;
	for (const ch of q) {
		const at = l.indexOf(ch, from);
		if (at === -1) return null;
		hits.push(at);
		from = at + 1;
	}
	return hits;
}
function scoreHits(hits, label) {
	let score = 0;
	for (let i = 0; i < hits.length; i++) {
		const at = hits[i];
		if (at === 0 || label[at - 1] === " ") score += 3;
		if (i > 0 && hits[i - 1] === at - 1) score += 2;
		score += 1;
	}
	return score - hits[hits.length - 1] * .01;
}
function rankItems(items, query) {
	const trimmed = query.trim();
	const matches = [];
	for (const item of items) {
		const hits = fuzzyMatch(trimmed, item.label);
		if (hits) matches.push({
			item,
			hits,
			score: trimmed ? scoreHits(hits, item.label) : 0
		});
	}
	if (trimmed) matches.sort((a, b) => b.score - a.score);
	return matches;
}
function highlight(label, hits) {
	if (hits.length === 0) return label;
	const out = [];
	let cursor = 0;
	for (const at of hits) {
		if (at > cursor) out.push(label.slice(cursor, at));
		out.push(/* @__PURE__ */ jsx("mark", { children: label[at] }, at));
		cursor = at + 1;
	}
	if (cursor < label.length) out.push(label.slice(cursor));
	return out;
}
function TexoKeys({ keys }) {
	const chords = formatKeys(keys);
	return /* @__PURE__ */ jsx("span", {
		className: texo_command_palette_module_default.keys,
		children: chords.map((glyphs, i) => /* @__PURE__ */ jsxs("span", {
			className: texo_command_palette_module_default.keys,
			children: [i > 0 && /* @__PURE__ */ jsx("span", { className: texo_command_palette_module_default.chordGap }), glyphs.map((g, j) => /* @__PURE__ */ jsx(BaseKbd, {
				size: "xs",
				children: g
			}, j))]
		}, i))
	});
}
function TexoCommandPalette({ items, onClose, onRun, opened, placeholder = "Type a command" }) {
	const [query, setQuery] = useState("");
	const [active, setActive] = useState(0);
	const listRef = useRef(null);
	const ranked = useMemo(() => rankItems(items, query), [items, query]);
	const groups = useMemo(() => {
		const order = [];
		const byGroup = {};
		for (const m of ranked) {
			const g = m.item.group ?? "Commands";
			if (!byGroup[g]) {
				byGroup[g] = [];
				order.push(g);
			}
			byGroup[g].push(m);
		}
		return order.map((g) => ({
			label: g,
			matches: byGroup[g]
		}));
	}, [ranked]);
	const flat = useMemo(() => groups.flatMap((g) => g.matches), [groups]);
	useEffect(() => {
		if (opened) {
			setQuery("");
			setActive(0);
		}
	}, [opened]);
	useEffect(() => setActive(0), [query]);
	useEffect(() => {
		listRef.current?.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" });
	}, [active]);
	const run = (match) => {
		if (!match) return;
		onClose();
		onRun(match.item);
	};
	const onKeyDown = (event) => {
		if (event.key === "ArrowDown") {
			event.preventDefault();
			setActive((i) => flat.length ? (i + 1) % flat.length : 0);
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			setActive((i) => flat.length ? (i - 1 + flat.length) % flat.length : 0);
		} else if (event.key === "Enter") {
			event.preventDefault();
			run(flat[active]);
		} else if (event.key === "Escape") {
			event.preventDefault();
			onClose();
		}
	};
	let index = 0;
	return /* @__PURE__ */ jsxs(BaseModal, {
		classNames: { body: texo_command_palette_module_default.body },
		onClose,
		opened,
		padding: 0,
		size: "md",
		withCloseButton: false,
		yOffset: "12vh",
		children: [/* @__PURE__ */ jsx(BaseBox, {
			className: texo_command_palette_module_default.search,
			children: /* @__PURE__ */ jsx(BaseTextInput, {
				"aria-label": "Command",
				autoComplete: "off",
				"data-autofocus": true,
				leftSection: /* @__PURE__ */ jsx(IconSearch, { size: 16 }),
				onChange: (event) => setQuery(event.currentTarget.value),
				onKeyDown,
				placeholder,
				size: "md",
				styles: { input: {
					border: 0,
					background: "transparent"
				} },
				value: query,
				variant: "unstyled"
			})
		}), /* @__PURE__ */ jsxs(BaseBox, {
			className: texo_command_palette_module_default.list,
			ref: listRef,
			role: "listbox",
			children: [groups.map((group) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
				className: texo_command_palette_module_default.group,
				children: group.label
			}), group.matches.map((match) => {
				const i = index++;
				const key = keysOf(match.item)[0];
				return /* @__PURE__ */ jsxs("button", {
					"aria-selected": i === active,
					className: texo_command_palette_module_default.item,
					"data-active": i === active || void 0,
					onClick: () => run(match),
					onMouseMove: () => setActive(i),
					role: "option",
					type: "button",
					children: [/* @__PURE__ */ jsx(BaseText, {
						component: "span",
						size: "sm",
						children: highlight(match.item.label, match.hits)
					}), key && /* @__PURE__ */ jsx(TexoKeys, { keys: key })]
				}, match.item.id);
			})] }, group.label)), flat.length === 0 && /* @__PURE__ */ jsx(BaseText, {
				c: "dimmed",
				className: texo_command_palette_module_default.empty,
				size: "sm",
				children: "No commands match"
			})]
		})]
	});
}
var texo_data_table_module_default = {
	root: "_root_yrwbt_1",
	viewport: "_viewport_yrwbt_8",
	grid: "_grid_yrwbt_14",
	header: "_header_yrwbt_22 _grid_yrwbt_14",
	body: "_body_yrwbt_38",
	row: "_row_yrwbt_43 _grid_yrwbt_14",
	cell: "_cell_yrwbt_57",
	headerCell: "_headerCell_yrwbt_58",
	sortIndex: "_sortIndex_yrwbt_99",
	empty: "_empty_yrwbt_105",
	"default": "_default_yrwbt_110"
};
// src/texo-data-table.tsx
var ROW_HEIGHT = {
	compact: 36,
	comfortable: 46
};
var SELECTION_TRACK = "42px";
var NO_SORT = [];
var NO_SELECTION = [];
function defaultCell(_column, value) {
	if (value === void 0 || value === null) return /* @__PURE__ */ jsx(BaseText, {
		c: "dimmed",
		size: "sm",
		children: "-"
	});
	if (typeof value === "object") return /* @__PURE__ */ jsx(BaseText, {
		size: "sm",
		className: texo_data_table_module_default.default,
		children: JSON.stringify(value)
	});
	return /* @__PURE__ */ jsx(BaseText, {
		size: "sm",
		className: texo_data_table_module_default.default,
		children: String(value)
	});
}
/** Next sort list after clicking `field`. `additive` (shift) keeps other keys. */
function cycleSort(current, field, additive) {
	const existing = current.find((s) => s.field === field);
	const next = existing === void 0 ? {
		field,
		direction: "asc"
	} : existing.direction === "asc" ? {
		field,
		direction: "desc"
	} : void 0;
	if (!additive) return next ? [next] : [];
	const rest = current.filter((s) => s.field !== field);
	if (!next) return rest;
	if (!existing) return [...rest, next];
	return current.map((s) => s.field === field ? next : s);
}
/** Memoized so a range change only renders the rows that entered the window. */
var TableRow = memo(function TableRow({ columns, focused, index, measure, onClick, onToggle, renderCell, row, selectable, selected }) {
	return /* @__PURE__ */ jsxs("div", {
		"aria-rowindex": index + 1,
		"aria-selected": selectable ? selected : void 0,
		className: `${texo_data_table_module_default.row} ${texo_table_skin_module_default.cell}`,
		"data-even": index % 2 === 1 ? "" : void 0,
		"data-focused": focused ? "" : void 0,
		"data-index": index,
		"data-record": row.id,
		"data-record-label": String(row[columns[0]?.key ?? "id"] ?? row.id),
		"data-record-template": "",
		"data-target": "row",
		"data-target-label": "Row",
		onClick: () => onClick(index, row),
		ref: measure,
		role: "row",
		children: [selectable && /* @__PURE__ */ jsx("div", {
			className: `${texo_data_table_module_default.cell} ${texo_table_skin_module_default.gridCell} ${texo_table_skin_module_default.tableCell} ${texo_table_skin_module_default.selectionCell}`,
			onClick: (e) => e.stopPropagation(),
			role: "gridcell",
			children: /* @__PURE__ */ jsx(BaseCheckbox, {
				"aria-label": `Select ${row.id}`,
				checked: selected,
				onChange: () => onToggle(row.id),
				size: "xs"
			})
		}), columns.map((column) => /* @__PURE__ */ jsx("div", {
			className: `${texo_data_table_module_default.cell} ${texo_table_skin_module_default.gridCell} ${texo_table_skin_module_default.tableCell}`,
			"data-align": column.align,
			role: "gridcell",
			children: renderCell(column, row[column.key], row)
		}, column.key))]
	});
});
function TexoDataTable({ columns, rows, renderCell = defaultCell, sort = NO_SORT, onSortChange, onOpen, selectable = false, selected = NO_SELECTION, onSelectedChange, onEndReached, loading = false, emptyLabel = "No rows", overscan = 12 }) {
	const { config } = useTexoTheme();
	const rowHeight = ROW_HEIGHT[config.table.density];
	const viewportRef = useRef(null);
	const [focused, setFocused] = useState(-1);
	const virtualizer = useVirtualizer({
		count: rows.length,
		getScrollElement: () => viewportRef.current,
		estimateSize: () => rowHeight,
		scrollMargin: rowHeight,
		scrollPaddingStart: config.table.stickyHeader ? rowHeight : 0,
		overscan,
		getItemKey: (index) => rows[index].id,
		directDomUpdates: true,
		directDomUpdatesMode: "transform"
	});
	const items = virtualizer.getVirtualItems();
	const lastRendered = items.length ? items[items.length - 1].index : -1;
	useEffect(() => {
		virtualizer.measure();
	}, [rowHeight, virtualizer]);
	useEffect(() => {
		if (onEndReached && rows.length > 0 && lastRendered >= rows.length - 1) onEndReached();
	}, [
		lastRendered,
		rows.length,
		onEndReached
	]);
	useEffect(() => {
		if (focused >= rows.length) setFocused(rows.length - 1);
	}, [focused, rows.length]);
	const moveFocus = useCallback((index) => {
		const clamped = Math.max(0, Math.min(rows.length - 1, index));
		if (rows.length === 0) return;
		setFocused(clamped);
		virtualizer.scrollToIndex(clamped, { align: "auto" });
	}, [rows.length, virtualizer]);
	const toggle = useCallback((id) => {
		if (!onSelectedChange) return;
		onSelectedChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
	}, [onSelectedChange, selected]);
	const onRowClick = useCallback((index, row) => {
		setFocused(index);
		onOpen?.(row);
	}, [onOpen]);
	const onKeyDown = (event) => {
		switch (event.key) {
			case "ArrowDown":
				event.preventDefault();
				moveFocus(focused < 0 ? 0 : focused + 1);
				break;
			case "ArrowUp":
				event.preventDefault();
				moveFocus(focused < 0 ? 0 : focused - 1);
				break;
			case "Home":
				event.preventDefault();
				moveFocus(0);
				break;
			case "End":
				event.preventDefault();
				moveFocus(rows.length - 1);
				break;
			case "PageDown":
				event.preventDefault();
				moveFocus(focused + Math.floor((viewportRef.current?.clientHeight ?? rowHeight * 10) / rowHeight));
				break;
			case "PageUp":
				event.preventDefault();
				moveFocus(focused - Math.floor((viewportRef.current?.clientHeight ?? rowHeight * 10) / rowHeight));
				break;
			case "Enter":
				if (focused >= 0 && rows[focused] && onOpen) {
					event.preventDefault();
					onOpen(rows[focused]);
				}
				break;
			case " ": if (selectable && focused >= 0 && rows[focused]) {
				event.preventDefault();
				toggle(rows[focused].id);
			}
		}
	};
	const onHeaderClick = (event, key) => {
		onSortChange?.(cycleSort(sort, key, event.shiftKey));
	};
	const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id));
	const style = { "--texo-data-table-columns": [...selectable ? [SELECTION_TRACK] : [], ...columns.map((c) => typeof c.width === "number" ? `${c.width}px` : c.width ?? "minmax(160px, 1fr)")].join(" ") };
	return /* @__PURE__ */ jsx(BaseBox, {
		"aria-busy": loading || void 0,
		"aria-rowcount": rows.length,
		className: `${texo_data_table_module_default.root} ${texo_table_skin_module_default.shell}`,
		"data-borders": config.table.borders,
		"data-hover": config.table.hover || void 0,
		"data-striped": config.table.striped || void 0,
		onKeyDown,
		role: "grid",
		style,
		tabIndex: 0,
		children: /* @__PURE__ */ jsxs("div", {
			className: texo_data_table_module_default.viewport,
			ref: viewportRef,
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: `${texo_data_table_module_default.header} ${texo_table_skin_module_default.header}`,
					"data-sticky": config.table.stickyHeader || void 0,
					role: "row",
					children: [selectable && /* @__PURE__ */ jsx("div", {
						className: `${texo_data_table_module_default.headerCell} ${texo_table_skin_module_default.gridCell} ${texo_table_skin_module_default.tableCell} ${texo_table_skin_module_default.selectionCell}`,
						role: "columnheader",
						children: /* @__PURE__ */ jsx(BaseCheckbox, {
							"aria-label": "Select all rows",
							checked: allSelected,
							indeterminate: selected.length > 0 && !allSelected,
							onChange: () => onSelectedChange?.(allSelected ? [] : rows.map((r) => r.id)),
							size: "xs"
						})
					}), columns.map((column) => {
						const at = sort.findIndex((s) => s.field === column.key);
						const active = at >= 0 ? sort[at] : void 0;
						return /* @__PURE__ */ jsxs("div", {
							"aria-sort": active ? active.direction === "asc" ? "ascending" : "descending" : "none",
							className: `${texo_data_table_module_default.headerCell} ${texo_table_skin_module_default.gridCell} ${texo_table_skin_module_default.tableCell}`,
							"data-align": column.align,
							"data-sorted": active ? "" : void 0,
							onClick: (event) => onHeaderClick(event, column.key),
							role: "columnheader",
							children: [
								column.label,
								active && (active.direction === "asc" ? /* @__PURE__ */ jsx(IconArrowUp, { size: 12 }) : /* @__PURE__ */ jsx(IconArrowDown, { size: 12 })),
								active && sort.length > 1 && /* @__PURE__ */ jsx("span", {
									className: texo_data_table_module_default.sortIndex,
									children: at + 1
								})
							]
						}, column.key);
					})]
				}),
				rows.length === 0 && !loading && /* @__PURE__ */ jsx(BaseText, {
					c: "dimmed",
					className: texo_data_table_module_default.empty,
					size: "sm",
					children: emptyLabel
				}),
				/* @__PURE__ */ jsx("div", {
					className: texo_data_table_module_default.body,
					ref: virtualizer.containerRef,
					role: "rowgroup",
					children: items.map((item) => /* @__PURE__ */ jsx(TableRow, {
						columns,
						focused: focused === item.index,
						index: item.index,
						measure: virtualizer.measureElement,
						onClick: onRowClick,
						onToggle: toggle,
						renderCell,
						row: rows[item.index],
						selectable,
						selected: selectable && selected.includes(rows[item.index].id)
					}, item.key))
				})
			]
		})
	});
}
// src/business/texo-date-range.tsx
var iso = (date) => date.toISOString().slice(0, 10);
var daysBefore = (date, days) => /* @__PURE__ */ new Date(date.getTime() - days * 864e5);
/** Quick picks relative to `today` (default: now): last 7, 30 and 90 days, month and year to date. */
function texoDateRangePresets(today = /* @__PURE__ */ new Date()) {
	const end = iso(today);
	return [
		{
			label: "Last 7 days",
			value: [iso(daysBefore(today, 6)), end]
		},
		{
			label: "Last 30 days",
			value: [iso(daysBefore(today, 29)), end]
		},
		{
			label: "Last 90 days",
			value: [iso(daysBefore(today, 89)), end]
		},
		{
			label: "Month to date",
			value: [`${end.slice(0, 7)}-01`, end]
		},
		{
			label: "Year to date",
			value: [`${end.slice(0, 4)}-01-01`, end]
		}
	];
}
/** Date range input with quick picks, for page toolbars and filter bars. */
function TexoDateRangePicker({ value, onChange, label, today, minDate, maxDate, clearable = true }) {
	return /* @__PURE__ */ jsx(BaseDatePickerInput, {
		type: "range",
		"aria-label": label ?? "Date range",
		label,
		placeholder: "All dates",
		value,
		onChange: (next) => onChange([next[0] ?? null, next[1] ?? null]),
		presets: texoDateRangePresets(today),
		leftSection: /* @__PURE__ */ jsx(IconCalendar, { size: 16 }),
		valueFormat: "MMM D, YYYY",
		minDate,
		maxDate,
		clearable,
		miw: "16rem",
		"data-texo": "date-range"
	});
}
/** True when `date` (`YYYY-MM-DD` or ISO) falls inside the range (ends inclusive, null = open). */
function inTexoDateRange(date, [from, to]) {
	if (!date) return !from && !to;
	const day = date.slice(0, 10);
	return (!from || day >= from) && (!to || day <= to);
}
// src/texo-filter-bar.tsx
var OPS_BY_KIND = {
	string: [
		"contains",
		"eq",
		"isNull"
	],
	number: [
		"eq",
		"lt",
		"lte",
		"gt",
		"gte",
		"isNull"
	],
	date: [
		"eq",
		"lt",
		"lte",
		"gt",
		"gte",
		"isNull"
	],
	boolean: ["eq"],
	enum: ["in", "nin"],
	relation: ["eq", "isNull"]
};
var INNER_COMBOBOX = { withinPortal: false };
var OP_LABEL = {
	eq: "is",
	ne: "is not",
	in: "is any of",
	nin: "is none of",
	lt: "<",
	lte: "<=",
	gt: ">",
	gte: ">=",
	contains: "contains",
	isNull: "is empty"
};
/** Fold chips into the store's Where: one entry per field (a later chip on the same field wins). */
function filtersToWhere(filters) {
	const where = {};
	for (const f of filters) where[f.field] = f.op === "eq" ? f.value : {
		op: f.op,
		value: f.value
	};
	return where;
}
function describe(filter, field) {
	const label = field?.label ?? filter.field;
	if (filter.op === "isNull") return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("b", { children: label }), " is empty"] });
	const value = Array.isArray(filter.value) ? filter.value.join(", ") : String(filter.value);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("b", { children: label }),
		" ",
		OP_LABEL[filter.op],
		" ",
		value
	] });
}
function FilterEditor({ fields, onAdd }) {
	const [fieldName, setFieldName] = useState(fields[0]?.name ?? null);
	const field = fields.find((f) => f.name === fieldName);
	const ops = field ? OPS_BY_KIND[field.kind] : [];
	const [op, setOp] = useState(ops[0] ?? "eq");
	const [value, setValue] = useState(field?.kind === "boolean" ? true : field?.kind === "enum" ? [] : "");
	const effectiveOp = ops.includes(op) ? op : ops[0];
	const pickField = (name) => {
		const next = fields.find((f) => f.name === name);
		setFieldName(name);
		if (!next) return;
		setOp(OPS_BY_KIND[next.kind][0]);
		setValue(next.kind === "boolean" ? true : next.kind === "enum" ? [] : "");
	};
	const ready = !!field && (effectiveOp === "isNull" || field.kind === "boolean" || (field.kind === "enum" ? Array.isArray(value) && value.length > 0 : value !== "" && value !== void 0 && value !== null));
	const submit = () => {
		if (!field || !ready) return;
		const v = effectiveOp === "isNull" ? void 0 : field.kind === "number" ? Number(value) : value;
		onAdd({
			field: field.name,
			op: effectiveOp,
			value: v
		});
	};
	return /* @__PURE__ */ jsxs(BaseStack, {
		gap: "xs",
		miw: 260,
		children: [
			/* @__PURE__ */ jsx(BaseSelect, {
				allowDeselect: false,
				comboboxProps: INNER_COMBOBOX,
				data: fields.map((f) => ({
					value: f.name,
					label: typeof f.label === "string" ? f.label : f.name
				})),
				label: "Field",
				onChange: pickField,
				size: "xs",
				value: fieldName
			}),
			field && /* @__PURE__ */ jsx(BaseSelect, {
				allowDeselect: false,
				comboboxProps: INNER_COMBOBOX,
				data: ops.map((o) => ({
					value: o,
					label: OP_LABEL[o]
				})),
				label: "Condition",
				onChange: (v) => v && setOp(v),
				size: "xs",
				value: effectiveOp
			}),
			field && effectiveOp !== "isNull" && field.kind === "enum" && /* @__PURE__ */ jsx(BaseMultiSelect, {
				comboboxProps: INNER_COMBOBOX,
				data: field.options ?? [],
				label: "Values",
				onChange: setValue,
				size: "xs",
				value: Array.isArray(value) ? value : []
			}),
			field && effectiveOp !== "isNull" && field.kind === "boolean" && /* @__PURE__ */ jsx(BaseSwitch, {
				checked: value === true,
				label: value === true ? "true" : "false",
				onChange: (e) => setValue(e.currentTarget.checked),
				size: "xs"
			}),
			field && effectiveOp !== "isNull" && field.kind === "number" && /* @__PURE__ */ jsx(BaseNumberInput, {
				label: "Value",
				onChange: setValue,
				size: "xs",
				value: typeof value === "number" ? value : value
			}),
			field && effectiveOp !== "isNull" && (field.kind === "string" || field.kind === "date" || field.kind === "relation") && /* @__PURE__ */ jsx(BaseTextInput, {
				label: field.kind === "relation" ? "Id" : field.kind === "date" ? "Date (ISO)" : "Value",
				onChange: (e) => setValue(e.currentTarget.value),
				onKeyDown: (e) => e.key === "Enter" && submit(),
				placeholder: field.kind === "date" ? "2026-01-31" : void 0,
				size: "xs",
				value: String(value ?? "")
			}),
			/* @__PURE__ */ jsx(BaseButton, {
				disabled: !ready,
				onClick: submit,
				size: "xs",
				children: "Add filter"
			})
		]
	});
}
function TexoFilterBar({ fields, filters, onFiltersChange, search, onSearchChange, total, noun = "row", searchPlaceholder = "Search", actions, dateRange }) {
	const [opened, setOpened] = useState(false);
	const plural = total === 1 ? noun : `${noun}s`;
	return /* @__PURE__ */ jsxs(BaseStack, {
		gap: "xs",
		children: [/* @__PURE__ */ jsxs(BaseGroup, {
			gap: "xs",
			wrap: "nowrap",
			children: [
				/* @__PURE__ */ jsx(BaseTextInput, {
					"aria-label": "Search",
					leftSection: /* @__PURE__ */ jsx(IconSearch, { size: 14 }),
					onChange: (e) => onSearchChange(e.currentTarget.value),
					placeholder: searchPlaceholder,
					rightSection: search ? /* @__PURE__ */ jsx(BaseCloseButton, {
						"aria-label": "Clear search",
						onClick: () => onSearchChange(""),
						size: "xs"
					}) : void 0,
					size: "xs",
					style: {
						flex: 1,
						maxWidth: 360
					},
					value: search
				}),
				/* @__PURE__ */ jsxs(BasePopover, {
					onChange: setOpened,
					opened,
					position: "bottom-start",
					shadow: "sm",
					withinPortal: true,
					children: [/* @__PURE__ */ jsx(BasePopover.Target, { children: /* @__PURE__ */ jsx(BaseButton, {
						leftSection: /* @__PURE__ */ jsx(IconFilter, { size: 14 }),
						onClick: () => setOpened((o) => !o),
						size: "xs",
						variant: "default",
						children: "Filter"
					}) }), /* @__PURE__ */ jsx(BasePopover.Dropdown, { children: /* @__PURE__ */ jsx(FilterEditor, {
						fields,
						onAdd: (filter) => {
							onFiltersChange([...filters, filter]);
							setOpened(false);
						}
					}, opened ? "open" : "closed") })]
				}),
				dateRange && /* @__PURE__ */ jsx(TexoDateRangePicker, {
					value: dateRange.value,
					onChange: dateRange.onChange,
					today: dateRange.today
				}),
				total !== void 0 && /* @__PURE__ */ jsxs(BaseText, {
					c: "dimmed",
					"data-testid": "filter-total",
					size: "xs",
					style: { whiteSpace: "nowrap" },
					children: [
						total.toLocaleString(),
						" ",
						plural
					]
				}),
				actions && /* @__PURE__ */ jsx(BaseGroup, {
					gap: "xs",
					ml: "auto",
					wrap: "nowrap",
					children: actions
				})
			]
		}), filters.length > 0 && /* @__PURE__ */ jsxs(BaseGroup, {
			gap: "xs",
			children: [filters.map((filter, i) => /* @__PURE__ */ jsx(BasePill, {
				onRemove: () => onFiltersChange(filters.filter((_, j) => j !== i)),
				size: "sm",
				withRemoveButton: true,
				children: describe(filter, fields.find((f) => f.name === filter.field))
			}, `${filter.field}-${filter.op}-${i}`)), /* @__PURE__ */ jsx(BaseButton, {
				leftSection: /* @__PURE__ */ jsx(IconX, { size: 12 }),
				onClick: () => onFiltersChange([]),
				size: "compact-sm",
				variant: "subtle",
				children: "Clear"
			})]
		})]
	});
}
// src/texo-board.tsx
function Card({ card, renderCard, onOpen }) {
	const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: card.id });
	return /* @__PURE__ */ jsx(BaseBox, {
		"data-card": card.id,
		onClick: () => onOpen?.(card),
		ref: setNodeRef,
		style: {
			border: "1px solid var(--mantine-color-default-border)",
			borderRadius: "var(--mantine-radius-default)",
			background: "var(--texo-color-card)",
			padding: "var(--mantine-spacing-xs)",
			cursor: "grab",
			opacity: isDragging ? .4 : 1,
			transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : void 0
		},
		...listeners,
		...attributes,
		children: renderCard(card)
	});
}
function Column({ column, renderCard, onOpen }) {
	const { setNodeRef, isOver } = useDroppable({ id: column.id });
	return /* @__PURE__ */ jsxs(BaseStack, {
		"data-column": column.id,
		gap: "xs",
		ref: setNodeRef,
		style: {
			minWidth: 240,
			flex: 1,
			padding: "var(--mantine-spacing-xs)",
			borderRadius: "var(--mantine-radius-default)",
			background: isOver ? "var(--mantine-color-default-hover)" : "var(--texo-color-surface)",
			overflowY: "auto",
			height: "100%"
		},
		children: [/* @__PURE__ */ jsxs(BaseGroup, {
			gap: "xs",
			px: "calc(var(--mantine-spacing-xs) / 2)",
			children: [/* @__PURE__ */ jsx(BaseText, {
				fw: 600,
				size: "sm",
				children: column.label
			}), /* @__PURE__ */ jsx(BaseText, {
				c: "dimmed",
				size: "xs",
				"data-count": true,
				children: column.total
			})]
		}), column.cards.map((card) => /* @__PURE__ */ jsx(Card, {
			card,
			onOpen,
			renderCard
		}, card.id))]
	});
}
function TexoBoard({ columns, renderCard, onMove, onOpen }) {
	const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
	const onDragEnd = (event) => {
		const to = event.over?.id;
		if (typeof to !== "string") return;
		if (columns.find((c) => c.cards.some((card) => card.id === event.active.id))?.id !== to) onMove(String(event.active.id), to);
	};
	return /* @__PURE__ */ jsx(DndContext, {
		onDragEnd,
		sensors,
		children: /* @__PURE__ */ jsx(BaseGroup, {
			align: "stretch",
			gap: "sm",
			style: {
				height: "100%",
				overflowX: "auto"
			},
			wrap: "nowrap",
			children: columns.map((c) => /* @__PURE__ */ jsx(Column, {
				column: c,
				onOpen,
				renderCard
			}, c.id))
		})
	});
}
var texo_chat_composer_module_default = {
	root: "_root_1h34o_1",
	context: "_context_1h34o_22",
	contextButton: "_contextButton_1h34o_31",
	metadata: "_metadata_1h34o_32",
	contextInner: "_contextInner_1h34o_43",
	label: "_label_1h34o_47",
	clear: "_clear_1h34o_56",
	field: "_field_1h34o_75",
	toolbar: "_toolbar_1h34o_91",
	input: "_input_1h34o_96"
};
// src/texo-chat-composer.tsx
/** A recessed context strip above a separately themed message field. */
function TexoChatComposer({ value, onChange, onSubmit, context, onInspectContext, onClearContext, onAttachContext, streaming = false, onStop, disabled = false, placeholder = "Ask Texo...", messageLabel = "Message", className }) {
	const composing = useRef(false);
	const input = useRef(null);
	const canSubmit = !disabled && value.trim().length > 0;
	const submit = () => {
		if (canSubmit) onSubmit();
	};
	const contextAction = context ? onInspectContext : onAttachContext;
	const contextActionLabel = context ? "Inspect current context" : "Attach current context";
	return /* @__PURE__ */ jsxs("div", {
		className: [texo_chat_composer_module_default.root, className].filter(Boolean).join(" "),
		"data-context": context ? true : void 0,
		children: [context && /* @__PURE__ */ jsxs("div", {
			className: texo_chat_composer_module_default.context,
			children: [/* @__PURE__ */ jsx(BaseTooltip, {
				disabled: !context.source && !onInspectContext,
				events: {
					hover: true,
					focus: true,
					touch: false
				},
				label: context.source ?? "Inspect current context",
				children: onInspectContext ? /* @__PURE__ */ jsx(BaseButton, {
					"aria-label": `Inspect current context: ${context.label}`,
					"aria-haspopup": "dialog",
					className: texo_chat_composer_module_default.contextButton,
					classNames: {
						label: texo_chat_composer_module_default.label,
						inner: texo_chat_composer_module_default.contextInner
					},
					color: "gray",
					h: "auto",
					leftSection: /* @__PURE__ */ jsx(IconSparkles, {
						"aria-hidden": true,
						size: "1em"
					}),
					onClick: onInspectContext,
					type: "button",
					variant: "transparent",
					children: /* @__PURE__ */ jsx(BaseText, {
						component: "span",
						c: "dimmed",
						fw: 400,
						size: "sm",
						truncate: true,
						children: context.label
					})
				}) : /* @__PURE__ */ jsxs(BaseGroup, {
					className: texo_chat_composer_module_default.metadata,
					gap: "xs",
					wrap: "nowrap",
					tabIndex: context.source ? 0 : void 0,
					children: [/* @__PURE__ */ jsx(IconSparkles, {
						"aria-hidden": true,
						size: "1em"
					}), /* @__PURE__ */ jsx(BaseText, {
						c: "dimmed",
						fw: 400,
						size: "sm",
						truncate: true,
						children: context.label
					})]
				})
			}), onClearContext && /* @__PURE__ */ jsx(BaseActionIcon, {
				"aria-label": "Clear context",
				className: texo_chat_composer_module_default.clear,
				color: "gray",
				onClick: () => {
					onClearContext();
					input.current?.focus();
				},
				size: "sm",
				type: "button",
				variant: "subtle",
				children: /* @__PURE__ */ jsx(IconX, {
					"aria-hidden": true,
					size: "1em"
				})
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: texo_chat_composer_module_default.field,
			children: [/* @__PURE__ */ jsx(BaseTextarea, {
				"aria-label": messageLabel,
				autosize: true,
				classNames: { input: texo_chat_composer_module_default.input },
				disabled,
				maxRows: 8,
				minRows: 1,
				onChange: (event) => onChange(event.currentTarget.value),
				onCompositionStart: () => {
					composing.current = true;
				},
				onCompositionEnd: () => {
					composing.current = false;
				},
				onKeyDown: (event) => {
					if (event.key !== "Enter" || event.shiftKey || composing.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
					event.preventDefault();
					submit();
				},
				placeholder,
				ref: input,
				value,
				variant: "unstyled"
			}), /* @__PURE__ */ jsxs(BaseGroup, {
				className: texo_chat_composer_module_default.toolbar,
				gap: "xs",
				justify: "flex-end",
				wrap: "nowrap",
				children: [
					streaming && onStop && /* @__PURE__ */ jsx(BaseButton, {
						leftSection: /* @__PURE__ */ jsx(IconPlayerStop, {
							"aria-hidden": true,
							size: "1em"
						}),
						onClick: onStop,
						size: "compact-sm",
						type: "button",
						variant: "default",
						children: "Stop"
					}),
					contextAction && /* @__PURE__ */ jsx(BaseTooltip, {
						label: contextActionLabel,
						children: /* @__PURE__ */ jsx(BaseActionIcon, {
							"aria-label": contextActionLabel,
							color: "gray",
							onClick: contextAction,
							radius: "xl",
							size: "sm",
							type: "button",
							variant: context ? "light" : "subtle",
							children: /* @__PURE__ */ jsx(IconFocus2, {
								"aria-hidden": true,
								size: "1em"
							})
						})
					}),
					/* @__PURE__ */ jsx(BaseTooltip, {
						label: "Send message (Enter). Shift + Enter for a new line.",
						children: /* @__PURE__ */ jsx(BaseActionIcon, {
							"aria-label": "Send message",
							disabled: !canSubmit,
							onClick: submit,
							radius: "xl",
							size: "sm",
							type: "button",
							variant: "filled",
							children: /* @__PURE__ */ jsx(IconArrowUp, {
								"aria-hidden": true,
								size: "1em"
							})
						})
					})
				]
			})]
		})]
	});
}
var texo_markdown_module_default = {
	root: "_root_1iza7_1",
	tableScroll: "_tableScroll_1iza7_80"
};
// src/texo-markdown.tsx
var plugins = [remarkGfm];
var components = {
	h1: ({ children }) => /* @__PURE__ */ jsx(BaseTitle, {
		order: 1,
		size: "xl",
		children
	}),
	h2: ({ children }) => /* @__PURE__ */ jsx(BaseTitle, {
		order: 2,
		size: "lg",
		children
	}),
	h3: ({ children }) => /* @__PURE__ */ jsx(BaseTitle, {
		order: 3,
		size: "md",
		children
	}),
	h4: ({ children }) => /* @__PURE__ */ jsx(BaseTitle, {
		order: 4,
		size: "sm",
		children
	}),
	h5: ({ children }) => /* @__PURE__ */ jsx(BaseTitle, {
		order: 5,
		size: "sm",
		children
	}),
	h6: ({ children }) => /* @__PURE__ */ jsx(BaseTitle, {
		order: 6,
		size: "sm",
		children
	}),
	code: ({ children, className }) => /* @__PURE__ */ jsx(BaseCode, {
		className,
		children
	}),
	a: ({ href, title, children }) => href ? /* @__PURE__ */ jsx(BaseText, {
		component: "a",
		inherit: true,
		href,
		title,
		target: "_blank",
		rel: "noopener noreferrer",
		children
	}) : /* @__PURE__ */ jsx("span", { children }),
	table: ({ children }) => /* @__PURE__ */ jsx(BaseBox, {
		className: texo_markdown_module_default.tableScroll,
		role: "region",
		"aria-label": "Markdown table",
		tabIndex: 0,
		children: /* @__PURE__ */ jsx("table", { children })
	}),
	img: ({ src, alt, title }) => src ? /* @__PURE__ */ jsx("img", {
		src,
		alt: alt ?? "",
		title,
		loading: "lazy"
	}) : /* @__PURE__ */ jsx("span", { children: alt })
};
/** Safe GFM content. Raw HTML stays disabled; ReactMarkdown filters unsafe URLs. */
var TexoMarkdown = memo(function TexoMarkdown({ children, size = "sm", c }) {
	return /* @__PURE__ */ jsx(BaseBox, {
		className: texo_markdown_module_default.root,
		fz: size,
		lh: size,
		c,
		children: /* @__PURE__ */ jsx(ReactMarkdown, {
			components,
			remarkPlugins: plugins,
			skipHtml: true,
			children
		})
	});
});
// src/texo-theme-sync.tsx
/**
* The workspace persists the framed app's theme tokens under this localStorage key. Apps framed
* under the same origin read it at boot and follow edits live through `storage` events.
*/
var TEXO_THEME_KEY = "texo.theme";
/** Saved tokens; undefined when absent, invalid, or on the server. */
function readTexoTheme() {
	if (typeof localStorage === "undefined") return void 0;
	try {
		const parsed = parseTokens(JSON.parse(localStorage.getItem("texo.theme") ?? "null"));
		return parsed.ok ? parsed.tokens : void 0;
	} catch {
		return;
	}
}
function writeTexoTheme(tokens) {
	localStorage.setItem(TEXO_THEME_KEY, JSON.stringify(tokens));
}
/**
* Follows the workspace's saved theme. Applies it after mount (so server-rendered markup stays
* deterministic) and on every later `storage` event.
*/
function TexoThemeSync() {
	const { setTokens } = useTexoTheme();
	const update = useRef(setTokens);
	update.current = setTokens;
	useEffect(() => {
		const apply = () => {
			const next = readTexoTheme();
			if (next) update.current((current) => JSON.stringify(current) === JSON.stringify(next) ? current : next);
		};
		apply();
		const onStorage = (event) => {
			if (event.key === "texo.theme") apply();
		};
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, []);
	return null;
}
// src/business/charts.ts
/**
* Chart series colors from the theme tokens (primary first, then the accent colors), as Mantine
* color names for @mantine/charts: `series={[{ name: 'savings', color: colors[0] }]}`.
*/
function useTexoChartColors() {
	return useTexoTheme().config.chartSeries;
}
// src/business/format.ts
var EMPTY = "-";
/**
* Formats a value for display. `percent` takes a ratio (0.25 -> 25%). Dates accept `YYYY-MM-DD`
* strings (read as calendar dates, never shifted by time zone), ISO timestamps or Date objects.
*/
function formatTexoValue(value, format = "text", options = {}) {
	if (value === null || value === void 0 || value === "") return EMPTY;
	const { currency = "USD", digits, compact } = options;
	const notation = compact ? "compact" : "standard";
	switch (format) {
		case "number":
		case "integer":
		case "currency":
		case "percent": {
			const n = typeof value === "number" ? value : Number(value);
			if (!Number.isFinite(n)) return String(value);
			if (format === "integer") return new Intl.NumberFormat("en-US", {
				notation,
				maximumFractionDigits: 0
			}).format(n);
			if (format === "currency") return new Intl.NumberFormat("en-US", {
				style: "currency",
				currency,
				notation,
				minimumFractionDigits: digits ?? (compact ? 0 : 2),
				maximumFractionDigits: digits ?? (compact ? 1 : 2)
			}).format(n);
			if (format === "percent") return new Intl.NumberFormat("en-US", {
				style: "percent",
				maximumFractionDigits: digits ?? 1
			}).format(n);
			return new Intl.NumberFormat("en-US", {
				notation,
				maximumFractionDigits: digits ?? 2
			}).format(n);
		}
		case "date":
		case "datetime": {
			const date = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? /* @__PURE__ */ new Date(`${value}T00:00:00Z`) : new Date(value);
			if (Number.isNaN(date.getTime())) return String(value);
			const dateOnly = typeof value === "string" && value.length === 10;
			return new Intl.DateTimeFormat("en-US", {
				dateStyle: "medium",
				...format === "datetime" && !dateOnly ? { timeStyle: "short" } : {},
				...dateOnly ? { timeZone: "UTC" } : {}
			}).format(date);
		}
		default: return String(value);
	}
}
// src/business/texo-list-detail.tsx
/**
* List with a slide-out detail panel that resizes the list instead of covering it, so the list
* stays usable. Below the `md` breakpoint the detail opens as a drawer.
*/
function TexoListDetail({ list, detail, onClose, label = "Details", width = "26rem" }) {
	const wide = useBaseMediaQuery("(min-width: 62em)", true);
	const open = detail !== null && detail !== void 0 && detail !== false;
	if (!wide) return /* @__PURE__ */ jsxs(Fragment, { children: [list, /* @__PURE__ */ jsx(BaseDrawer, {
		opened: open,
		onClose,
		position: "right",
		size: "lg",
		title: label,
		children: detail
	})] });
	return /* @__PURE__ */ jsxs(BaseBox, {
		"data-texo": "list-detail",
		style: {
			display: "flex",
			gap: "var(--mantine-spacing-md)",
			alignItems: "flex-start"
		},
		children: [/* @__PURE__ */ jsx(BaseBox, {
			style: {
				flex: 1,
				minWidth: 0
			},
			children: list
		}), open && /* @__PURE__ */ jsxs(BaseBox, {
			component: "aside",
			"aria-label": label,
			bg: "var(--texo-color-card)",
			style: {
				width,
				flexShrink: 0,
				position: "sticky",
				top: "var(--mantine-spacing-md)",
				border: "var(--texo-border-width) solid var(--mantine-color-default-border)",
				borderRadius: "var(--mantine-radius-default)"
			},
			children: [/* @__PURE__ */ jsx(BaseGroup, {
				justify: "flex-end",
				px: "xs",
				pt: "xs",
				children: /* @__PURE__ */ jsx(BaseCloseButton, {
					"aria-label": `Close ${label.toLowerCase()}`,
					onClick: onClose
				})
			}), /* @__PURE__ */ jsx(BaseScrollArea.Autosize, {
				mah: "calc(100vh - 8rem)",
				px: "md",
				pb: "md",
				children: detail
			})]
		})]
	});
}
// src/business/texo-page.tsx
/**
* The page shell every screen starts from: title and description as one unit, actions on the
* right, an optional toolbar, then the sections. Spacing comes from the density token.
*/
function TexoPageShell({ title, description, actions, toolbar, children }) {
	return /* @__PURE__ */ jsxs(BaseStack, {
		gap: "xl",
		"data-texo": "page",
		children: [/* @__PURE__ */ jsxs(BaseStack, {
			gap: "md",
			children: [/* @__PURE__ */ jsxs(BaseGroup, {
				justify: "space-between",
				align: "flex-start",
				wrap: "wrap",
				gap: "md",
				children: [/* @__PURE__ */ jsxs(BaseStack, {
					gap: "2xs",
					miw: 0,
					children: [/* @__PURE__ */ jsx(BaseTitle, {
						order: 2,
						children: title
					}), description && /* @__PURE__ */ jsx(BaseText, {
						c: "dimmed",
						size: "sm",
						children: description
					})]
				}), actions && /* @__PURE__ */ jsx(BaseGroup, {
					gap: "xs",
					children: actions
				})]
			}), toolbar]
		}), children]
	});
}
/** A titled block of a page: one chart, one table, one list. Use instead of stacking loose cards. */
function TexoSection({ title, description, actions, variant = "bordered", flush = false, children }) {
	const header = (title || actions) && /* @__PURE__ */ jsxs(BaseGroup, {
		justify: "space-between",
		align: "flex-start",
		wrap: "nowrap",
		gap: "md",
		children: [/* @__PURE__ */ jsxs(BaseStack, {
			gap: "2xs",
			miw: 0,
			children: [title && /* @__PURE__ */ jsx(BaseTitle, {
				order: 4,
				children: title
			}), description && /* @__PURE__ */ jsx(BaseText, {
				c: "dimmed",
				size: "sm",
				children: description
			})]
		}), actions && /* @__PURE__ */ jsx(BaseGroup, {
			gap: "xs",
			wrap: "nowrap",
			children: actions
		})]
	});
	if (variant === "plain") return /* @__PURE__ */ jsxs(BaseStack, {
		gap: "sm",
		"data-texo": "section",
		children: [header, children]
	});
	return /* @__PURE__ */ jsxs(BaseBox, {
		"data-texo": "section",
		bg: "var(--texo-color-card)",
		style: {
			border: "var(--texo-border-width) solid var(--mantine-color-default-border)",
			borderRadius: "var(--mantine-radius-default)",
			overflow: "hidden"
		},
		children: [header && /* @__PURE__ */ jsx(BaseBox, {
			p: "md",
			pb: flush ? "md" : 0,
			children: header
		}), /* @__PURE__ */ jsx(BaseBox, {
			p: flush ? 0 : "md",
			children
		})]
	});
}
// src/business/texo-record-detail.tsx
/** One record's details: header, labeled values in sections, then anything extra. For panels, drawers and modals. */
function TexoRecordDetail({ title, subtitle, status, actions, sections, children, columns = 2 }) {
	return /* @__PURE__ */ jsxs(BaseStack, {
		gap: "lg",
		"data-texo": "record-detail",
		children: [
			/* @__PURE__ */ jsxs(BaseGroup, {
				justify: "space-between",
				align: "flex-start",
				wrap: "nowrap",
				gap: "md",
				children: [/* @__PURE__ */ jsxs(BaseStack, {
					gap: "2xs",
					miw: 0,
					children: [/* @__PURE__ */ jsxs(BaseGroup, {
						gap: "xs",
						wrap: "nowrap",
						children: [/* @__PURE__ */ jsx(BaseTitle, {
							order: 3,
							lineClamp: 2,
							children: title
						}), status && /* @__PURE__ */ jsx(BaseBadge, {
							variant: "light",
							color: status.color,
							radius: "sm",
							children: status.label
						})]
					}), subtitle && /* @__PURE__ */ jsx(BaseText, {
						size: "sm",
						c: "dimmed",
						children: subtitle
					})]
				}), actions && /* @__PURE__ */ jsx(BaseGroup, {
					gap: "xs",
					wrap: "nowrap",
					children: actions
				})]
			}),
			sections.map((section, i) => /* @__PURE__ */ jsxs(BaseStack, {
				gap: "sm",
				children: [
					i > 0 && /* @__PURE__ */ jsx(BaseDivider, {}),
					section.title && /* @__PURE__ */ jsx(BaseText, {
						fw: 600,
						size: "sm",
						children: section.title
					}),
					/* @__PURE__ */ jsx(BaseSimpleGrid, {
						cols: {
							base: 1,
							xs: Math.min(2, columns),
							md: columns
						},
						spacing: "lg",
						verticalSpacing: "md",
						children: section.fields.map((field, j) => /* @__PURE__ */ jsxs(BaseStack, {
							gap: 2,
							style: field.wide ? { gridColumn: "1 / -1" } : void 0,
							children: [/* @__PURE__ */ jsx(BaseText, {
								size: "xs",
								c: "dimmed",
								children: field.label
							}), /* @__PURE__ */ jsx(BaseText, {
								size: "sm",
								fw: 500,
								style: {
									fontVariantNumeric: "tabular-nums",
									overflowWrap: "anywhere"
								},
								children: formatTexoValue(field.value, field.format, field.formatOptions)
							})]
						}, j))
					})
				]
			}, i)),
			children
		]
	});
}
// src/business/texo-stat.tsx
/** One key number: label, big value, optional change and context. Flat: put stats in a `TexoKpiRow`. */
function TexoStat({ label, value, format = "number", formatOptions, delta, goodDirection = "up", description, icon, loading = false }) {
	const shown = typeof value === "number" ? formatTexoValue(value, format, {
		compact: Math.abs(value) >= 1e5,
		...formatOptions
	}) : value ?? "-";
	const hasDelta = typeof delta === "number" && Number.isFinite(delta);
	const flat = hasDelta && Math.abs(delta) < 5e-4;
	const good = hasDelta && !flat && delta > 0 === (goodDirection === "up");
	return /* @__PURE__ */ jsxs(BaseStack, {
		gap: "2xs",
		"data-texo": "stat",
		miw: 0,
		children: [
			/* @__PURE__ */ jsxs(BaseGroup, {
				gap: "2xs",
				wrap: "nowrap",
				c: "dimmed",
				children: [icon, /* @__PURE__ */ jsx(BaseText, {
					size: "sm",
					c: "dimmed",
					truncate: true,
					children: label
				})]
			}),
			loading ? /* @__PURE__ */ jsx(BaseSkeleton, {
				h: "1.75rem",
				w: "60%"
			}) : /* @__PURE__ */ jsxs(BaseGroup, {
				gap: "xs",
				align: "baseline",
				wrap: "nowrap",
				children: [/* @__PURE__ */ jsx(BaseText, {
					fz: "xl",
					fw: 700,
					lh: 1.2,
					style: { fontVariantNumeric: "tabular-nums" },
					children: shown
				}), hasDelta && /* @__PURE__ */ jsxs(BaseGroup, {
					gap: 2,
					wrap: "nowrap",
					c: flat ? "dimmed" : good ? "teal" : "red",
					children: [/* @__PURE__ */ jsx(flat ? IconMinus : hasDelta && delta > 0 ? IconArrowUpRight : IconArrowDownRight, {
						size: 14,
						"aria-hidden": true
					}), /* @__PURE__ */ jsx(BaseText, {
						size: "sm",
						fw: 600,
						c: flat ? "dimmed" : good ? "teal" : "red",
						children: formatTexoValue(Math.abs(delta), "percent")
					})]
				})]
			}),
			description && /* @__PURE__ */ jsx(BaseText, {
				size: "xs",
				c: "dimmed",
				children: description
			})
		]
	});
}
/**
* The headline numbers of a page on ONE bordered surface, separated by hairlines: not a row of
* floating cards. Wraps to two columns on small screens.
*/
function TexoKpiRow({ items, loading }) {
	return /* @__PURE__ */ jsx(BaseBox, {
		"data-texo": "kpi-row",
		bg: "var(--texo-color-card)",
		style: {
			border: "var(--texo-border-width) solid var(--mantine-color-default-border)",
			borderRadius: "var(--mantine-radius-default)",
			overflow: "hidden"
		},
		children: /* @__PURE__ */ jsx(BaseSimpleGrid, {
			cols: {
				base: items.length % 2 === 0 ? 2 : 1,
				md: items.length
			},
			spacing: 0,
			verticalSpacing: 0,
			bg: "var(--mantine-color-default-border)",
			style: { gap: "var(--texo-border-width)" },
			children: items.map((item, i) => /* @__PURE__ */ jsx(BaseBox, {
				p: "md",
				bg: "var(--texo-color-card)",
				children: /* @__PURE__ */ jsx(TexoStat, {
					loading,
					...item
				})
			}, i))
		})
	});
}
// src/business/texo-states.tsx
/** Nothing to show: says why and offers the one next step. */
function TexoEmptyState({ title, description, icon, action }) {
	return /* @__PURE__ */ jsx(BaseEmptyState, {
		"data-texo": "empty-state",
		py: "xl",
		title,
		description,
		icon: icon ?? /* @__PURE__ */ jsx(IconInbox, {
			size: 28,
			stroke: 1.5
		}),
		withIndicatorBackground: true,
		children: action && /* @__PURE__ */ jsx(BaseEmptyState.Actions, { children: action })
	});
}
/** Placeholder lines while data loads; keeps the layout from jumping. */
function TexoLoadingState({ rows = 4, label = "Loading" }) {
	return /* @__PURE__ */ jsx(BaseStack, {
		gap: "sm",
		"data-texo": "loading-state",
		"aria-busy": "true",
		"aria-label": label,
		role: "status",
		children: Array.from({ length: rows }, (_, i) => /* @__PURE__ */ jsx(BaseSkeleton, {
			h: "1rem",
			w: i === rows - 1 ? "60%" : "100%"
		}, i))
	});
}
function message(error) {
	if (error instanceof Error) return error.message;
	if (typeof error === "string") return error;
	return "Something went wrong.";
}
/** A failed load: what failed, the reason, and a retry when one makes sense. */
function TexoErrorState({ title = "Could not load this", error, onRetry }) {
	return /* @__PURE__ */ jsx(BaseEmptyState, {
		"data-texo": "error-state",
		py: "xl",
		variant: "light",
		color: "red",
		title,
		description: message(error),
		icon: /* @__PURE__ */ jsx(IconAlertTriangle, {
			size: 28,
			stroke: 1.5
		}),
		role: "alert",
		children: onRetry && /* @__PURE__ */ jsx(BaseEmptyState.Actions, { children: /* @__PURE__ */ jsx(BaseButton, {
			variant: "default",
			leftSection: /* @__PURE__ */ jsx(IconRefresh, { size: 16 }),
			onClick: onRetry,
			children: "Retry"
		}) })
	});
}
/**
* Picks the right state for data from a hook (`{data, loading, error}`): loading skeleton, error
* with retry, empty state, or the content. Wrap every data-driven block in one.
*/
function TexoAsync({ loading, error, empty, emptyTitle = "Nothing here yet", emptyDescription, emptyAction, onRetry, rows, children }) {
	if (error) return /* @__PURE__ */ jsx(TexoErrorState, {
		error,
		onRetry
	});
	if (loading) return /* @__PURE__ */ jsx(TexoLoadingState, { rows });
	if (empty) return /* @__PURE__ */ jsx(TexoEmptyState, {
		title: emptyTitle,
		description: emptyDescription,
		action: emptyAction
	});
	return /* @__PURE__ */ jsx(Fragment, { children });
}
// src/business/texo-table-view.tsx
var NUMERIC = [
	"number",
	"integer",
	"currency",
	"percent"
];
function compare(a, b) {
	if (a === b) return 0;
	if (a === null || a === void 0) return 1;
	if (b === null || b === void 0) return -1;
	if (typeof a === "number" && typeof b === "number") return a - b;
	return String(a).localeCompare(String(b), "en", {
		numeric: true,
		sensitivity: "base"
	});
}
function matches(value, filter) {
	const { op, value: target } = filter;
	if (op === "isNull") return value === null || value === void 0 || value === "";
	if (op === "in") return Array.isArray(target) && target.map(String).includes(String(value));
	if (op === "nin") return Array.isArray(target) && !target.map(String).includes(String(value));
	if (op === "contains") return String(value ?? "").toLowerCase().includes(String(target ?? "").toLowerCase());
	if (op === "eq") return String(value) === String(target);
	if (op === "ne") return String(value) !== String(target);
	const order = compare(value, typeof value === "number" ? Number(target) : target);
	return op === "lt" ? order < 0 : op === "lte" ? order <= 0 : op === "gt" ? order > 0 : order >= 0;
}
/** Rows that pass every filter chip (client-side version of TexoFilterBar's semantics). */
function applyTexoFilters(rows, filters) {
	return rows.filter((row) => filters.every((f) => matches(row[f.field], f)));
}
/**
* A complete table for a page: search, filter chips, a date range, sortable headers, formatted
* cells, pagination, and loading, error and empty states. Sits on its own bordered surface.
*/
function TexoTableView({ rows, columns, search = false, filters: filterFields, dateKey, defaultDateRange = [null, null], today, defaultSort, pageSize = 10, onRowClick, activeId, noun = "row", actions, loading, error, onRetry, emptyTitle = "No matching rows", emptyDescription, caption }) {
	const [query, setQuery] = useState("");
	const [filters, setFilters] = useState([]);
	const [range, setRange] = useState(defaultDateRange);
	const [sort, setSort] = useState(defaultSort ?? null);
	const [page, setPage] = useState(1);
	const searchKeys = search === true ? columns.map((c) => c.key) : search || [];
	const visible = useMemo(() => {
		const needle = query.trim().toLowerCase();
		let out = applyTexoFilters(rows, filters);
		if (dateKey) out = out.filter((row) => inTexoDateRange(row[dateKey], range));
		if (needle) out = out.filter((row) => searchKeys.some((key) => String(row[key] ?? "").toLowerCase().includes(needle)));
		if (sort) {
			const sign = sort.direction === "asc" ? 1 : -1;
			out = [...out].sort((a, b) => sign * compare(a[sort.key], b[sort.key]));
		}
		return out;
	}, [
		rows,
		filters,
		range,
		dateKey,
		query,
		sort,
		searchKeys.join()
	]);
	const pages = Math.max(1, Math.ceil(visible.length / pageSize));
	const current = Math.min(page, pages);
	const shown = visible.slice((current - 1) * pageSize, current * pageSize);
	const plural = visible.length === 1 ? noun : `${noun}s`;
	const reset = () => setPage(1);
	const alignOf = (column, index) => column.align ?? (index > 0 && column.format && NUMERIC.includes(column.format) ? "right" : "left");
	const toggleSort = (key) => {
		setSort((s) => s?.key !== key ? {
			key,
			direction: "asc"
		} : s.direction === "asc" ? {
			key,
			direction: "desc"
		} : null);
		reset();
	};
	const toolbar = (filterFields?.length || searchKeys.length || dateKey || actions) && /* @__PURE__ */ jsxs(BaseGroup, {
		gap: "xs",
		align: "flex-start",
		wrap: "wrap",
		children: [
			filterFields?.length ? /* @__PURE__ */ jsx(BaseBox, {
				style: {
					flex: 1,
					minWidth: "18rem"
				},
				children: /* @__PURE__ */ jsx(TexoFilterBar, {
					fields: filterFields,
					filters,
					onFiltersChange: (next) => {
						setFilters(next);
						reset();
					},
					search: query,
					onSearchChange: (next) => {
						setQuery(next);
						reset();
					},
					total: visible.length,
					noun
				})
			}) : searchKeys.length ? /* @__PURE__ */ jsx(BaseTextInput, {
				"aria-label": "Search",
				placeholder: "Search",
				leftSection: /* @__PURE__ */ jsx(IconSearch, { size: 14 }),
				rightSection: query ? /* @__PURE__ */ jsx(BaseCloseButton, {
					"aria-label": "Clear search",
					size: "xs",
					onClick: () => setQuery("")
				}) : void 0,
				value: query,
				onChange: (e) => {
					setQuery(e.currentTarget.value);
					reset();
				},
				style: {
					flex: 1,
					maxWidth: "22rem"
				}
			}) : null,
			dateKey && /* @__PURE__ */ jsx(TexoDateRangePicker, {
				value: range,
				onChange: (next) => {
					setRange(next);
					reset();
				},
				today
			}),
			actions && /* @__PURE__ */ jsx(BaseGroup, {
				gap: "xs",
				ml: "auto",
				children: actions
			})
		]
	});
	return /* @__PURE__ */ jsxs(BaseStack, {
		gap: "sm",
		"data-texo": "table-view",
		children: [toolbar, /* @__PURE__ */ jsx(BaseBox, {
			bg: "var(--texo-color-card)",
			style: {
				border: "var(--texo-border-width) solid var(--mantine-color-default-border)",
				borderRadius: "var(--mantine-radius-default)",
				overflow: "hidden"
			},
			children: /* @__PURE__ */ jsxs(TexoAsync, {
				loading,
				error,
				onRetry,
				empty: visible.length === 0,
				emptyTitle,
				emptyDescription: emptyDescription ?? (rows.length > 0 ? "Try a wider date range or fewer filters." : void 0),
				children: [/* @__PURE__ */ jsx(BaseTable.ScrollContainer, {
					minWidth: "36rem",
					type: "native",
					children: /* @__PURE__ */ jsxs(BaseTable, {
						highlightOnHover: !!onRowClick,
						verticalSpacing: "sm",
						horizontalSpacing: "md",
						stickyHeader: true,
						children: [
							caption && /* @__PURE__ */ jsx(BaseTable.Caption, { children: caption }),
							/* @__PURE__ */ jsx(BaseTable.Thead, {
								bg: "var(--texo-table-header-background)",
								children: /* @__PURE__ */ jsx(BaseTable.Tr, { children: columns.map((column, i) => {
									const sortable = column.sortable !== false;
									const direction = sort?.key === column.key ? sort.direction : null;
									const Icon = direction === "asc" ? IconArrowUp : direction === "desc" ? IconArrowDown : IconSelector;
									return /* @__PURE__ */ jsx(BaseTable.Th, {
										w: column.width,
										ta: alignOf(column, i),
										"aria-sort": direction === "asc" ? "ascending" : direction === "desc" ? "descending" : void 0,
										children: sortable ? /* @__PURE__ */ jsx(BaseUnstyledButton, {
											onClick: () => toggleSort(column.key),
											fz: "sm",
											fw: 600,
											mih: "1.5rem",
											children: /* @__PURE__ */ jsxs(BaseGroup, {
												gap: "2xs",
												wrap: "nowrap",
												justify: alignOf(column, i) === "right" ? "flex-end" : "flex-start",
												children: [column.label, /* @__PURE__ */ jsx(Icon, {
													size: 14,
													opacity: direction ? 1 : .4,
													"aria-hidden": true
												})]
											})
										}) : column.label
									}, column.key);
								}) })
							}),
							/* @__PURE__ */ jsx(BaseTable.Tbody, { children: shown.map((row) => /* @__PURE__ */ jsx(BaseTable.Tr, {
								onClick: onRowClick ? () => onRowClick(row) : void 0,
								onKeyDown: onRowClick ? (e) => {
									if (e.key === "Enter") onRowClick(row);
								} : void 0,
								tabIndex: onRowClick ? 0 : void 0,
								style: onRowClick ? { cursor: "pointer" } : void 0,
								bg: activeId === row.id ? "var(--mantine-primary-color-light)" : void 0,
								children: columns.map((column, i) => /* @__PURE__ */ jsx(BaseTable.Td, {
									ta: alignOf(column, i),
									style: column.format && NUMERIC.includes(column.format) ? { fontVariantNumeric: "tabular-nums" } : void 0,
									children: column.render ? column.render(row) : formatTexoValue(row[column.key], column.format, column.formatOptions)
								}, column.key))
							}, row.id)) })
						]
					})
				}), (pages > 1 || !filterFields?.length) && /* @__PURE__ */ jsxs(BaseGroup, {
					justify: "space-between",
					px: "md",
					py: "xs",
					style: { borderTop: "var(--texo-border-width) solid var(--mantine-color-default-border)" },
					children: [/* @__PURE__ */ jsxs(BaseText, {
						size: "sm",
						c: "dimmed",
						children: [
							visible.length.toLocaleString(),
							" ",
							plural
						]
					}), pages > 1 && /* @__PURE__ */ jsx(BasePagination, {
						size: "sm",
						total: pages,
						value: current,
						onChange: setPage
					})]
				})]
			})
		})]
	});
}
var BaseCodeHighlightAdapterProvider = mantine_exports.CodeHighlightAdapterProvider;
var createBaseShikiAdapter = mantine_exports.createShikiAdapter;
export { BaseAccordion, BaseActionBar, BaseActionIcon, BaseAffix, BaseAlert, BaseAlphaSlider, BaseAnchor, BaseAngleSlider, BaseAppShell, BaseAreaChart, BaseAspectRatio, BaseAutocomplete, BaseAvatar, BaseBackgroundImage, BaseBadge, BaseBarChart, BaseBarsList, BaseBlockquote, BaseBox, BaseBreadcrumbs, BaseBubbleChart, BaseBulletChart, BaseBurger, BaseButton, BaseCalendar, BaseCandlestickChart, BaseCard, BaseCarousel, BaseCascader, BaseCenter, BaseCheckbox, BaseChip, BaseCloseButton, BaseCode, BaseCodeHighlight, BaseCodeHighlightAdapterProvider, BaseCodeHighlightTabs, BaseCollapse, BaseColorInput, BaseColorPicker, BaseColorSwatch, BaseColorWheel, BaseCombobox, BaseComboboxPopover, BaseCompareSlider, BaseCompositeChart, BaseContainer, BaseCopyButton, BaseDataList, BaseDateInput, BaseDatePicker, BaseDatePickerInput, BaseDateTimePicker, BaseDialog, BaseDiff, BaseDivider, BaseDonutChart, BaseDownloadTrigger, BaseDrawer, BaseDropzone, BaseEmptyState, BaseFieldset, BaseFileButton, BaseFileInput, BaseFlex, BaseFloatingIndicator, BaseFloatingWindow, BaseFunnelChart, BaseGaugeChart, BaseGrid, BaseGroup, BaseHeatmap, BaseHighlight, BaseHoverCard, BaseHueSlider, BaseImage, BaseIndicator, BaseInlineCodeHighlight, BaseInlineDateTimePicker, BaseInput, BaseInputBase, BaseJsonInput, BaseJsonViewer, BaseKbd, BaseLineChart, BaseList, BaseLoader, BaseLoadingOverlay, BaseMark, BaseMarquee, BaseMaskInput, BaseMaskedDateInput, BaseMatrixChart, BaseMentions, BaseMenu, BaseMenubar, BaseMiniCalendar, BaseModal, BaseMonthPicker, BaseMonthPickerInput, BaseMultiSelect, BaseNativeSelect, BaseNavLink, BaseNotification, BaseNumberFormatter, BaseNumberInput, BaseOverflowList, BaseOverlay, BasePagination, BasePaper, BasePasswordInput, BasePersona, BasePhoneInput, BasePieChart, BasePill, BasePillsInput, BasePinInput, BasePopover, BaseProgress, BaseProvider, BaseQRCode, BaseQuarterPicker, BaseQuarterPickerInput, BaseRadarChart, BaseRadialBarChart, BaseRadio, BaseRangeSlider, BaseRating, BaseRingProgress, BaseRollingNumber, BaseSankeyChart, BaseScatterChart, BaseScrollArea, BaseScroller, BaseSegmentedControl, BaseSelect, BaseSemiCircleProgress, BaseSimpleGrid, BaseSkeleton, BaseSlider, BaseSpace, BaseSparkline, BaseSplitter, BaseSpoiler, BaseSpotlight, BaseStack, BaseStat, BaseStepper, BaseSunburstChart, BaseSwitch, BaseTable, BaseTableOfContents, BaseTabs, BaseTagsInput, BaseText, BaseTextInput, BaseTextarea, BaseThemeIcon, BaseTilt, BaseTimeGrid, BaseTimeInput, BaseTimePicker, BaseTimeValue, BaseTimeline, BaseTitle, BaseToggle, BaseToolbar, BaseTooltip, BaseTour, BaseTransition, BaseTree, BaseTreeSelect, BaseTreemap, BaseTypography, BaseUnstyledButton, BaseVisuallyHidden, BaseWaffleChart, BaseWeekPicker, BaseWeekPickerInput, BaseYearPicker, BaseYearPickerInput, PALETTES, TEXO_BORDERS, TEXO_COLORS, TEXO_COLOR_PROP_VALUES, TEXO_COLOR_SCHEMES, TEXO_DEFAULT_TOKENS, TEXO_DENSITIES, TEXO_FONTS, TEXO_FONT_STACKS, TEXO_ICONS, TEXO_PRESETS, TEXO_PRESET_DEFINITIONS, TEXO_PREVIEW_BASE, TEXO_RADII, TEXO_SHADOWS, TEXO_SIZES, TEXO_SURFACES, TEXO_THEME_KEY, TEXO_THEME_PRESETS, TEXO_TOKENS_SCHEMA, TEXO_TOKEN_DOCS, TEXO_TOKEN_VALUES, TEXO_TYPE_SCALES, TexoAppShell, TexoAsync, TexoBoard, TexoChatComposer, TexoColorSchemeScript, TexoCommandPalette, TexoComponent, TexoDataTable, TexoDateRangePicker, TexoEmptyState, TexoErrorState, TexoFieldList, TexoFilterBar, TexoIcon, TexoIconPicker, TexoKeys, TexoKpiRow, TexoListDetail, TexoLoadingState, TexoMarkdown, TexoNavItem, TexoNavSection, TexoPageShell, TexoPanel, TexoRecordDetail, TexoSection, TexoStat, TexoTable, TexoTableView, TexoThemePicker, TexoThemeProvider, TexoThemeSwatchMenu, TexoThemeSync, applyTexoFilters, baseModals, baseNotifications, baseSpotlight, baseValidators, bindHotkeys, chordOf, contrast, createBaseShikiAdapter, createBaseSpotlight, cycleSort, defineTexoComponent, filtersToWhere, formatKeys, formatTexoValue, fuzzyMatch, inTexoDateRange, isEditable, isMac, isTexoComponentDefinition, keysOf, luminance, mix, parseChord, parseSequence, parseTokens, rankItems, readTexoTheme, resolveTokens, texoDateRangePresets, texoFieldKindLabel, theme, tokenValues, useBaseActiveElement, useBaseBrowserLanguage, useBaseCallbackRef, useBaseClickOutside, useBaseClipboard, useBaseCollapse, useBaseColorScheme, useBaseCombobox, useBaseComboboxTargetProps, useBaseComputedColorScheme, useBaseCountdown, useBaseCounter, useBaseDebouncedCallback, useBaseDebouncedState, useBaseDebouncedValue, useBaseDidUpdate, useBaseDirection, useBaseDisclosure, useBaseDocumentTitle, useBaseDocumentVisibility, useBaseDrag, useBaseElementSize, useBaseEventListener, useBaseEyeDropper, useBaseFavicon, useBaseFetch, useBaseFileDialog, useBaseFloatingWindow, useBaseFocusReturn, useBaseFocusTrap, useBaseFocusWithin, useBaseForceUpdate, useBaseForm, useBaseFullscreenDocument, useBaseFullscreenElement, useBaseHash, useBaseHeadroom, useBaseHorizontalCollapse, useBaseHotkeys, useBaseHover, useBaseId, useBaseIdle, useBaseInViewport, useBaseInputState, useBaseIntersection, useBaseInterval, useBaseIsFirstRender, useBaseIsomorphicEffect, useBaseListState, useBaseLocalStorage, useBaseLogger, useBaseLongPress, useBaseMantineColorScheme, useBaseMantineTheme, useBaseMap, useBaseMask, useBaseMatches, useBaseMediaQuery, useBaseMergedRef, useBaseMounted, useBaseMouse, useBaseMousePosition, useBaseMove, useBaseMutationObserver, useBaseMutationObserverTarget, useBaseNetwork, useBaseOrientation, useBaseOs, useBasePageLeave, useBasePagination, useBasePreferredLanguages, useBasePrevious, useBaseQueue, useBaseRadialMove, useBaseReducedMotion, useBaseResizeObserver, useBaseRovingIndex, useBaseScrollDirection, useBaseScrollIntoView, useBaseScrollSpy, useBaseScroller, useBaseSelection, useBaseSessionStorage, useBaseSet, useBaseSetState, useBaseShallowEffect, useBaseSplitter, useBaseStateHistory, useBaseTextSelection, useBaseThrottledCallback, useBaseThrottledState, useBaseThrottledValue, useBaseTilt, useBaseTimeout, useBaseToggle, useBaseTree, useBaseUncontrolled, useBaseValidatedState, useBaseViewportSize, useBaseWindowEvent, useBaseWindowScroll, useHotkeys, useTexoBridge, useTexoChartColors, useTexoTheme, writeTexoTheme };

//# sourceMappingURL=index.js.map