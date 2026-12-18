#!/usr/bin/env node

// packages/cli/src/texo.mts
import { readFileSync } from "node:fs";

// packages/tokens/src/contract.ts
var TEXO_PRESETS = ["calm", "bold", "fun", "compact", "dark"];
var TEXO_COLOR_SCHEMES = ["light", "dark"];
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
var TEXO_TYPE_SCALES = ["small", "default", "large"];
var TEXO_DENSITIES = ["compact", "comfortable", "spacious"];
var TEXO_RADII = [
  "none",
  "small",
  "medium",
  "large",
  "round"
];
var TEXO_SHADOWS = ["none", "subtle", "soft", "lifted"];
var TEXO_SURFACES = ["plain", "tinted"];
var TEXO_BORDERS = ["hairline", "strong"];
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

// packages/tokens/src/validate.ts
var list = (values) => values.map((v) => `"${v}"`).join(", ");
function parseTokens(input) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return {
      ok: false,
      errors: ['Theme must be an object like {"preset": "calm"}.']
    };
  }
  const errors = [];
  const record = input;
  if (!("preset" in record))
    errors.push(`"preset" is required: one of ${list(TEXO_TOKEN_VALUES.preset)}.`);
  for (const [key, value] of Object.entries(record)) {
    if (!(key in TEXO_TOKEN_VALUES)) {
      errors.push(`Unknown token "${key}". Tokens: ${list(Object.keys(TEXO_TOKEN_VALUES))}.`);
      continue;
    }
    const allowed = TEXO_TOKEN_VALUES[key];
    if (key === "accentColors") {
      if (!Array.isArray(value) || value.length !== 4 || value.some((v) => !allowed.includes(v))) {
        errors.push(`"accentColors" must be 4 of ${list(allowed)}.`);
      }
    } else if (!allowed.includes(value)) {
      errors.push(`"${key}" is ${JSON.stringify(value)}; allowed: ${list(allowed)}.`);
    }
  }
  return errors.length ? { ok: false, errors } : { ok: true, tokens: record };
}
var TEXO_TOKENS_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://github.com/webdevike/Texo/packages/tokens/schema.json",
  title: "Texo theme tokens",
  type: "object",
  additionalProperties: false,
  required: ["preset"],
  properties: Object.fromEntries(Object.entries(TEXO_TOKEN_VALUES).map(([key, values]) => [
    key,
    key === "accentColors" ? {
      description: TEXO_TOKEN_DOCS.accentColors,
      type: "array",
      minItems: 4,
      maxItems: 4,
      items: { enum: values }
    } : {
      description: TEXO_TOKEN_DOCS[key],
      enum: values
    }
  ]))
};

// packages/cli/src/init.ts
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

// packages/eslint-plugin/src/index.ts
import { execFile } from "node:child_process";
import { promisify } from "node:util";

// packages/eslint-plugin/src/util.ts
function createRule(rule) {
  const url = `https://github.com/webdevike/Texo/blob/main/packages/eslint-plugin/README.md#${rule.name}`;
  return {
    meta: { ...rule.meta, docs: { ...rule.meta.docs, url } },
    defaultOptions: rule.defaultOptions,
    create: (context) => rule.create(context, rule.defaultOptions.map((defaults, i) => ({
      ...defaults,
      ...context.options[i]
    })))
  };
}
var STYLE_KEYS = {
  style: true,
  styles: true,
  sx: true
};
function has(table, key) {
  return key !== undefined && table[key] === true;
}
function table(words) {
  return Object.fromEntries(words.map((w) => [w, true]));
}
var STYLE_VARIABLE = /^(style|styles|sx)$|Styles?$/;
function keyName(node) {
  if (node.type === "Identifier")
    return node.name;
  if (node.type === "Literal" && typeof node.value === "string")
    return node.value;
  return;
}
function jsxAttrName(attr) {
  return attr.name.type === "JSXIdentifier" ? attr.name.name : `${attr.name.namespace.name}:${attr.name.name.name}`;
}
function isStyleAttr(attr) {
  return has(STYLE_KEYS, jsxAttrName(attr));
}
function literalContext(node) {
  const result = {
    inStyle: false,
    cssKey: undefined,
    directValue: false,
    inPropAttr: false
  };
  let child = node;
  let keySeen = false;
  for (let p = node.parent;p; child = p, p = p.parent) {
    if (p.type === "Property") {
      if (p.key === child && !p.computed)
        return result;
      if (!keySeen) {
        keySeen = true;
        result.cssKey = keyName(p.key);
        result.directValue = p.value === child;
      }
      const name = keyName(p.key);
      if (has(STYLE_KEYS, name))
        result.inStyle = true;
    } else if (p.type === "VariableDeclarator") {
      if (p.id.type === "Identifier" && STYLE_VARIABLE.test(p.id.name))
        result.inStyle = true;
    } else if (p.type === "JSXAttribute") {
      if (isStyleAttr(p))
        result.inStyle = true;
      else if (!result.inStyle)
        result.inPropAttr = true;
      return result;
    }
  }
  return result;
}
function literalText(node, placeholder = "") {
  if (node.type === "Literal" && typeof node.value === "string")
    return node.value;
  if (node.type === "TemplateLiteral") {
    return node.quasis.map((q) => q.value.cooked ?? q.value.raw).join(placeholder);
  }
  return;
}
function attrLeaves(attr, placeholder = "") {
  const leaves = [];
  const visit = (node) => {
    if (!node)
      return;
    switch (node.type) {
      case "JSXExpressionContainer":
        if (node.expression.type !== "JSXEmptyExpression")
          visit(node.expression);
        return;
      case "Literal":
        if (typeof node.value === "string" || typeof node.value === "number")
          leaves.push({ node, value: node.value });
        return;
      case "TemplateLiteral":
        leaves.push({ node, value: literalText(node, placeholder) ?? "" });
        return;
      case "UnaryExpression":
        if (node.operator === "-" && node.argument.type === "Literal" && typeof node.argument.value === "number") {
          leaves.push({ node, value: -node.argument.value });
        }
        return;
      case "ConditionalExpression":
        visit(node.consequent);
        visit(node.alternate);
        return;
      case "LogicalExpression":
        visit(node.left);
        visit(node.right);
        return;
      case "TSAsExpression":
      case "TSSatisfiesExpression":
        visit(node.expression);
        return;
      case "ObjectExpression":
        for (const prop of node.properties)
          if (prop.type === "Property")
            visit(prop.value);
        return;
      case "ArrayExpression":
        for (const el of node.elements)
          if (el && el.type !== "SpreadElement")
            visit(el);
        return;
      default:
        return;
    }
  };
  visit(attr.value);
  return leaves;
}
function numericValue(node) {
  if (node.type === "Literal" && typeof node.value === "number")
    return node.value;
  if (node.type === "UnaryExpression" && node.operator === "-" && node.argument.type === "Literal" && typeof node.argument.value === "number") {
    return -node.argument.value;
  }
  return;
}

// packages/eslint-plugin/src/rules/allowed-imports.ts
var TEXO_ALLOWED_IMPORTS = [
  "@texo/ui",
  "@texo/ai-elements",
  "@texo/markdown",
  "@tabler/icons-react",
  "@mantine/core",
  "@mantine/hooks",
  "@mantine/charts",
  "@mantine/dates",
  "@mantine/notifications",
  "@mantine/modals",
  "@mantine/spotlight",
  "@mantine/dropzone",
  "@mantine/carousel",
  "@mantine/form",
  "react"
];
var allowedImports = createRule({
  name: "allowed-imports",
  meta: {
    type: "problem",
    docs: {
      description: "Only import Texo UI, Mantine, Tabler icons, React and the app API client."
    },
    schema: [
      {
        type: "object",
        properties: {
          api: { type: "array", items: { type: "string" } },
          allowRelative: { type: "boolean" },
          extra: { type: "array", items: { type: "string" } }
        },
        additionalProperties: false
      }
    ],
    messages: {
      notAllowed: "'{{specifier}}' is not allowed here. Import only from: {{allowed}}.",
      dynamicImport: "Dynamic import() is not allowed. Use a static import from: {{allowed}}.",
      require: "require() is not allowed. Use a static import from: {{allowed}}."
    }
  },
  defaultOptions: [{ api: [], allowRelative: true, extra: [] }],
  create(context, [options]) {
    const allowRelative = options.allowRelative ?? true;
    const allowed = new Set([
      ...TEXO_ALLOWED_IMPORTS,
      ...options.api ?? [],
      ...options.extra ?? []
    ]);
    const allowedText = [
      ...allowed,
      ...allowRelative ? ["relative files (./, ../)"] : []
    ].join(", ");
    const check = (source) => {
      const specifier = source.value;
      const relative = specifier === "." || specifier === ".." || specifier.startsWith("./") || specifier.startsWith("../");
      if (allowed.has(specifier) || allowRelative && relative)
        return;
      context.report({
        node: source,
        messageId: "notAllowed",
        data: { specifier, allowed: allowedText }
      });
    };
    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => {
        if (node.source)
          check(node.source);
      },
      ExportAllDeclaration: (node) => check(node.source),
      TSImportEqualsDeclaration: (node) => {
        if (node.moduleReference.type === "TSExternalModuleReference") {
          context.report({
            node,
            messageId: "require",
            data: { allowed: allowedText }
          });
        }
      },
      ImportExpression: (node) => context.report({
        node,
        messageId: "dynamicImport",
        data: { allowed: allowedText }
      }),
      CallExpression: (node) => {
        if (node.callee.type === "Identifier" && node.callee.name === "require") {
          context.report({
            node,
            messageId: "require",
            data: { allowed: allowedText }
          });
        }
      }
    };
  }
});

// packages/eslint-plugin/src/rules/no-foreign-network.ts
var NETWORK_CLASSES = table(["XMLHttpRequest", "WebSocket", "EventSource"]);
var GLOBAL_OBJECTS = table(["window", "globalThis", "self"]);
function globalName(node) {
  if (node.type === "Identifier")
    return node.name;
  if (node.type === "MemberExpression" && !node.computed && node.object.type === "Identifier" && has(GLOBAL_OBJECTS, node.object.name) && node.property.type === "Identifier") {
    return node.property.name;
  }
  return;
}
function isSameOriginPath(node) {
  const text = node?.type === "Literal" && typeof node.value === "string" ? node.value : node?.type === "TemplateLiteral" ? node.quasis[0]?.value.cooked ?? "" : undefined;
  return text !== undefined && text.startsWith("/") && !text.startsWith("//") && !text.startsWith("/\\");
}
var noForeignNetwork = createRule({
  name: "no-foreign-network",
  meta: {
    type: "problem",
    docs: {
      description: "Data goes through the app API client: no fetch, XHR, sockets, beacons, popups or dynamic import()."
    },
    schema: [
      {
        type: "object",
        properties: { allowSameOriginFetch: { type: "boolean" } },
        additionalProperties: false
      }
    ],
    messages: {
      fetch: "fetch() is not allowed. Load and save data through the app API client.",
      networkClass: "{{name}} is not allowed. Load and save data through the app API client.",
      sendBeacon: "navigator.sendBeacon() is not allowed. Send data through the app API client.",
      windowOpen: "window.open() is not allowed. Link with an Anchor or Button component instead.",
      dynamicImport: "Dynamic import() is not allowed: it loads code at runtime. Use a static import."
    }
  },
  defaultOptions: [{ allowSameOriginFetch: false }],
  create(context, [options]) {
    return {
      ImportExpression: (node) => context.report({ node, messageId: "dynamicImport" }),
      NewExpression(node) {
        const name = globalName(node.callee);
        if (has(NETWORK_CLASSES, name))
          context.report({
            node,
            messageId: "networkClass",
            data: { name: String(name) }
          });
      },
      CallExpression(node) {
        const callee = node.callee;
        const name = globalName(callee);
        if (name === "fetch") {
          if (!(options.allowSameOriginFetch && isSameOriginPath(node.arguments[0])))
            context.report({ node, messageId: "fetch" });
          return;
        }
        if (name === "open" && callee.type === "MemberExpression") {
          context.report({ node, messageId: "windowOpen" });
          return;
        }
        if (callee.type === "MemberExpression" && callee.object.type === "Identifier" && callee.object.name === "navigator" && callee.property.type === "Identifier" && callee.property.name === "sendBeacon") {
          context.report({ node, messageId: "sendBeacon" });
        }
      }
    };
  }
});

// packages/eslint-plugin/src/rules/no-raw-colors.ts
var NAMED_COLORS = table(("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood " + "cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray " + "darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen " + "darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue " + "firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew " + "hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan " + "lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray " + "lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue " + "mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred " + "midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid " + "palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple " + "rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue " + "slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white " + "whitesmoke yellow yellowgreen").split(" "));
var COLOR_KEY = /color|background|border|outline|fill|stroke|shadow|caret|accent|^bg$/i;
var NON_COLOR_PROPS = table([
  "href",
  "to",
  "id",
  "key",
  "name",
  "value",
  "defaultValue",
  "placeholder",
  "label",
  "title",
  "alt"
]);
var HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i;
var HEX_ONLY = /^#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})$/i;
var COLOR_FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
var COLOR_FN_ONLY = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
var noRawColors = createRule({
  name: "no-raw-colors",
  meta: {
    type: "problem",
    docs: {
      description: "Use theme colors instead of hex, rgb()/hsl()/oklch() and CSS named colors."
    },
    schema: [],
    messages: {
      rawColor: `Raw color '{{value}}'. Use a theme color name (color="grape", c="dimmed", bg="teal.1") or var(--mantine-color-...) so the theme can restyle it.`
    }
  },
  defaultOptions: [],
  create(context) {
    const report = (node, value) => context.report({
      node,
      messageId: "rawColor",
      data: { value: value.length > 40 ? `${value.slice(0, 40)}...` : value }
    });
    const checkCss = (node, text, key) => {
      if (HEX.test(text) || COLOR_FN.test(text))
        return report(node, text);
      if (key && COLOR_KEY.test(key) && text.toLowerCase().split(/[\s,()]+/).some((word) => has(NAMED_COLORS, word))) {
        report(node, text);
      }
    };
    const checkValue = (node, text) => {
      const trimmed = text.trim();
      if (HEX_ONLY.test(trimmed) || COLOR_FN_ONLY.test(trimmed))
        report(node, text);
    };
    const checkLiteral = (node) => {
      const text = literalText(node);
      if (text === undefined || text === "")
        return;
      const where = literalContext(node);
      if (where.inPropAttr)
        return;
      if (where.inStyle)
        checkCss(node, text, where.cssKey);
      else if (where.directValue && where.cssKey && COLOR_KEY.test(where.cssKey))
        checkValue(node, text);
    };
    return {
      Literal: checkLiteral,
      TemplateLiteral: checkLiteral,
      JSXAttribute(node) {
        if (isStyleAttr(node) || has(NON_COLOR_PROPS, jsxAttrName(node)))
          return;
        for (const leaf of attrLeaves(node)) {
          if (typeof leaf.value === "string")
            checkValue(leaf.node, leaf.value);
        }
      }
    };
  }
});

// packages/eslint-plugin/src/rules/no-raw-html.ts
var FORBIDDEN_TAGS = table([
  "script",
  "iframe",
  "object",
  "embed",
  "link",
  "meta",
  "base",
  "style"
]);
var HTML_SINKS = table(["innerHTML", "outerHTML", "insertAdjacentHTML"]);
var ELEMENT_FACTORIES = table([
  "createElement",
  "jsx",
  "jsxs",
  "jsxDEV",
  "_jsx",
  "_jsxs"
]);
var noRawHtml = createRule({
  name: "no-raw-html",
  meta: {
    type: "problem",
    docs: {
      description: "Refuse raw HTML injection and script, iframe, embed, link, meta, base and style elements."
    },
    schema: [],
    messages: {
      dangerousHtml: "dangerouslySetInnerHTML is not allowed. Render text and Texo components instead.",
      forbiddenTag: "<{{tag}}> is not allowed in an app page. Use Texo components; data comes from the API client.",
      htmlSink: "{{name}} is not allowed. Render text and Texo components instead.",
      documentWrite: "document.{{name}}() is not allowed. Render with React and Texo components."
    }
  },
  defaultOptions: [],
  create(context) {
    const propName = (node) => node.property.type === "Identifier" && !node.computed ? node.property.name : node.property.type === "Literal" && typeof node.property.value === "string" ? node.property.value : undefined;
    return {
      JSXAttribute(node) {
        if (node.name.type === "JSXIdentifier" && node.name.name === "dangerouslySetInnerHTML") {
          context.report({ node, messageId: "dangerousHtml" });
        }
      },
      Property(node) {
        const key = node.key;
        if (!node.computed && key.type === "Identifier" && key.name === "dangerouslySetInnerHTML") {
          context.report({ node, messageId: "dangerousHtml" });
        }
      },
      JSXOpeningElement(node) {
        if (node.name.type === "JSXIdentifier" && has(FORBIDDEN_TAGS, node.name.name)) {
          context.report({
            node,
            messageId: "forbiddenTag",
            data: { tag: node.name.name }
          });
        }
      },
      CallExpression(node) {
        const callee = node.callee;
        const name = callee.type === "Identifier" ? callee.name : callee.type === "MemberExpression" ? propName(callee) : undefined;
        if (!has(ELEMENT_FACTORIES, name))
          return;
        const tag = node.arguments[0];
        if (tag?.type === "Literal" && typeof tag.value === "string" && has(FORBIDDEN_TAGS, tag.value.toLowerCase())) {
          context.report({
            node,
            messageId: "forbiddenTag",
            data: { tag: tag.value }
          });
        }
      },
      MemberExpression(node) {
        const name = propName(node);
        if (has(HTML_SINKS, name)) {
          context.report({
            node,
            messageId: "htmlSink",
            data: { name: String(name) }
          });
        } else if ((name === "write" || name === "writeln") && node.object.type === "Identifier" && node.object.name === "document") {
          context.report({ node, messageId: "documentWrite", data: { name } });
        }
      }
    };
  }
});

// packages/eslint-plugin/src/rules/no-raw-px.ts
var SPACING_PROPS = table([
  "m",
  "mt",
  "mb",
  "ml",
  "mr",
  "ms",
  "me",
  "mx",
  "my",
  "p",
  "pt",
  "pb",
  "pl",
  "pr",
  "ps",
  "pe",
  "px",
  "py",
  "gap",
  "rowGap",
  "columnGap",
  "spacing",
  "verticalSpacing",
  "horizontalSpacing"
]);
var SPACING_TOKENS = table(["2xs", "xs", "sm", "md", "lg", "xl"]);
var MARGIN_PROP = /^m[tblrsexy]?$/;
var FONT_SIZE_PROPS = table(["fz", "fs"]);
var FONT_SIZE_TOKENS = table([
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "inherit"
]);
var RADIUS_TOKENS = table(["xs", "sm", "md", "lg", "xl"]);
var UNITLESS_CSS = table([
  "zIndex",
  "opacity",
  "flex",
  "flexGrow",
  "flexShrink",
  "order",
  "fontWeight",
  "lineHeight",
  "zoom",
  "gridRow",
  "gridColumn",
  "gridRowStart",
  "gridRowEnd",
  "gridColumnStart",
  "gridColumnEnd",
  "aspectRatio",
  "animationIterationCount",
  "columnCount",
  "fillOpacity",
  "strokeOpacity",
  "scale",
  "lineClamp",
  "WebkitLineClamp"
]);
var RAW_UNIT = /(?:^|[^\w-])-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em)\b/i;
var noRawPx = createRule({
  name: "no-raw-px",
  meta: {
    type: "problem",
    docs: {
      description: "Use theme spacing, font size and radius tokens instead of pixel, rem and em values."
    },
    schema: [],
    messages: {
      spacingToken: "{{prop}}={{value}} is a raw size. Use a spacing token ('2xs', 'xs', 'sm', 'md', 'lg', 'xl') or 0.",
      fontSizeToken: "{{prop}}={{value}} is a raw font size. Use a size token ('xs', 'sm', 'md', 'lg', 'xl').",
      radiusToken: "radius={{value}} is a raw radius. Use a radius token ('xs', 'sm', 'md', 'lg', 'xl') or 0.",
      rawUnit: `'{{value}}' is a raw length. Use a Mantine prop with a token (gap="md", p="lg") or var(--mantine-spacing-...).`,
      rawNumber: '{{key}}: {{value}} is a raw pixel value. Use a token prop (p="md", gap="sm") or var(--mantine-spacing-...).'
    }
  },
  defaultOptions: [],
  create(context) {
    const isVar = (text) => text.trim().startsWith("var(");
    const checkToken = (node, prop, value, tokens, messageId, zeroAllowed) => {
      if (typeof value === "number") {
        if (zeroAllowed && value === 0)
          return;
      } else {
        const bare = value.trim();
        if (has(tokens, bare) || isVar(bare))
          return;
        if (zeroAllowed && bare === "0")
          return;
        if (messageId === "spacingToken" && has(tokens, bare.replace(/^-/, "")))
          return;
        if (messageId === "spacingToken" && bare === "auto" && MARGIN_PROP.test(prop))
          return;
      }
      context.report({
        node,
        messageId,
        data: {
          prop,
          value: typeof value === "number" ? `{${value}}` : `"${value}"`
        }
      });
    };
    const checkLiteral = (node) => {
      const where = literalContext(node);
      if (!where.inStyle)
        return;
      const text = literalText(node, "0");
      if (text !== undefined) {
        if (!isVar(text) && RAW_UNIT.test(text))
          context.report({ node, messageId: "rawUnit", data: { value: text } });
        return;
      }
      const parent = node.parent;
      const value = parent?.type === "UnaryExpression" ? undefined : numericValue(node);
      if (value !== undefined && value !== 0 && where.directValue && !has(UNITLESS_CSS, where.cssKey)) {
        context.report({
          node,
          messageId: "rawNumber",
          data: { key: where.cssKey ?? "value", value: String(value) }
        });
      }
    };
    return {
      Literal: checkLiteral,
      TemplateLiteral: checkLiteral,
      UnaryExpression(node) {
        const value = numericValue(node);
        if (value === undefined)
          return;
        const where = literalContext(node);
        if (where.inStyle && where.directValue && !has(UNITLESS_CSS, where.cssKey)) {
          context.report({
            node,
            messageId: "rawNumber",
            data: { key: where.cssKey ?? "value", value: String(value) }
          });
        }
      },
      JSXAttribute(node) {
        if (isStyleAttr(node))
          return;
        const prop = jsxAttrName(node);
        for (const { node: leaf, value } of attrLeaves(node, "0")) {
          if (has(SPACING_PROPS, prop))
            checkToken(leaf, prop, value, SPACING_TOKENS, "spacingToken", true);
          else if (has(FONT_SIZE_PROPS, prop))
            checkToken(leaf, prop, value, FONT_SIZE_TOKENS, "fontSizeToken", false);
          else if (prop === "radius")
            checkToken(leaf, prop, value, RADIUS_TOKENS, "radiusToken", true);
          else if (typeof value === "string" && !isVar(value) && RAW_UNIT.test(value)) {
            context.report({
              node: leaf,
              messageId: "rawUnit",
              data: { value }
            });
          }
        }
      }
    };
  }
});

// packages/eslint-plugin/src/index.ts
var execFileAsync = promisify(execFile);
var rules = {
  "allowed-imports": allowedImports,
  "no-raw-colors": noRawColors,
  "no-raw-px": noRawPx,
  "no-raw-html": noRawHtml,
  "no-foreign-network": noForeignNetwork
};
var plugin = {
  meta: { name: "@texo/eslint-plugin", version: "0.5.0" },
  rules,
  configs: {},
  recommended
};
function ruleSettings(options) {
  return {
    "texo/allowed-imports": ["error", { api: options.api }],
    "texo/no-raw-colors": "error",
    "texo/no-raw-px": "error",
    "texo/no-raw-html": "error",
    "texo/no-foreign-network": "error"
  };
}
function recommended(options = { api: [] }) {
  const {
    files = ["**/*.{ts,tsx}"],
    ignores,
    specifier = "@texo/eslint-plugin",
    ...lint
  } = options;
  return {
    jsPlugins: [{ name: "texo", specifier }],
    overrides: [
      {
        files,
        ...ignores ? { excludeFiles: ignores } : {},
        rules: ruleSettings(lint)
      },
      {
        files: [
          "**/theme.{ts,tsx}",
          "**/*.theme.{ts,tsx}",
          "**/theme/**/*.{ts,tsx}",
          "**/tokens/**/*.{ts,tsx}"
        ],
        rules: { "texo/no-raw-colors": "off", "texo/no-raw-px": "off" }
      }
    ]
  };
}
plugin.configs.recommended = recommended();

// packages/cli/src/init.ts
var DEFAULT_UI_SPEC = "github:webdevike/Texo#ui-v0.5.0";
var MANTINE = "9.9.1";
function packageJson(name, ui) {
  const mantine = [
    "carousel",
    "charts",
    "code-highlight",
    "core",
    "dates",
    "dropzone",
    "form",
    "hooks",
    "modals",
    "notifications",
    "spotlight"
  ];
  return {
    name,
    private: true,
    version: "0.0.0",
    type: "module",
    scripts: {
      dev: "vite",
      build: "tsc --noEmit && vite build",
      preview: "vite preview --port 4173 --strictPort",
      typecheck: "tsc --noEmit",
      lint: "oxlint",
      quality: "texo-quality http://localhost:4173",
      check: "npm run typecheck && npm run lint && texo theme && npm run build"
    },
    dependencies: {
      "@texo/ui": ui,
      ...Object.fromEntries(mantine.map((p) => [`@mantine/${p}`, MANTINE])),
      "@dnd-kit/core": "^6.3.1",
      "@dnd-kit/sortable": "^10.0.0",
      "@dnd-kit/utilities": "^3.2.2",
      "@tabler/icons-react": "^3.59.0",
      "@tanstack/react-virtual": "^3.14.11",
      dayjs: "^1.11.23",
      "embla-carousel": "^8.6.0",
      "embla-carousel-react": "^8.6.0",
      react: "^19.3.1",
      "react-dom": "^19.3.1",
      "react-markdown": "^10.1.0",
      recharts: "^3.11.3",
      "remark-gfm": "^4.0.1"
    },
    devDependencies: {
      "@types/react": "^19.3.4",
      "@types/react-dom": "^19.3.0",
      "@vitejs/plugin-react": "^6.3.1",
      oxlint: "^1.98.0",
      playwright: "^1.66.1",
      typescript: "~7.1.2",
      vite: "^8.4.4"
    }
  };
}
function oxlintConfig() {
  const config = {
    $schema: "./node_modules/oxlint/configuration_schema.json",
    ignorePatterns: ["dist"],
    categories: { correctness: "off" },
    ...recommended({
      api: [],
      files: ["src/**/*.{ts,tsx}"],
      ignores: ["src/main.tsx"],
      specifier: "@texo/ui/eslint"
    })
  };
  return `// Texo guardrails (Oxlint): only @texo/ui, @texo/ai-elements, @texo/markdown, Mantine, Tabler icons and your
// API client may be imported;
// no raw colors or pixel values (use theme tokens); no raw HTML, scripts or foreign network calls.
// Add your API client module to \`api\` (for example ["@acme/api"]).
// They cover everything under src/ except the app's bootstrap (src/main.tsx).
${JSON.stringify(config, null, 2)}
`;
}
var FILES = {
  "tsconfig.json": JSON.stringify({
    compilerOptions: {
      target: "es2022",
      module: "esnext",
      moduleResolution: "bundler",
      lib: ["es2023", "dom", "dom.iterable"],
      jsx: "react-jsx",
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      resolveJsonModule: true,
      types: ["vite/client"],
      paths: {
        "@texo/ai-elements": [
          "./node_modules/@texo/ui/dist/ai-elements/index.d.ts"
        ],
        "@texo/markdown": [
          "./node_modules/@texo/ui/dist/markdown/index.d.ts"
        ]
      }
    },
    include: ["src"]
  }, null, 2),
  "vite.config.ts": `import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // @texo/ui ships the AI packages as subpaths; pages import them by their own names (tsconfig.json too).
  resolve: {
    alias: [
      { find: /^@texo\\/ai-elements$/, replacement: '@texo/ui/ai-elements' },
      { find: /^@texo\\/markdown$/, replacement: '@texo/ui/markdown' },
    ],
  },
});
`,
  ".oxlintrc.json": oxlintConfig(),
  "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Texo app</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  "src/theme.json": `${JSON.stringify({ preset: "calm" }, null, 2)}
`,
  "src/main.tsx": `import { TexoThemeProvider, parseTokens, BaseContainer } from '@texo/ui';
import { createRoot } from 'react-dom/client';

import Home from './pages/Home';
import theme from './theme.json';

// The theme file holds tokens only ({ "preset": "fun", "primaryColor": "orange", ... }).
const tokens = parseTokens(theme);
if (!tokens.ok) throw new Error(\`src/theme.json: \${tokens.errors.join(' ')}\`);

createRoot(document.getElementById('root')!).render(
  <TexoThemeProvider tokens={tokens.tokens}>
    <BaseContainer size="lg" py="xl">
      <Home />
    </BaseContainer>
  </TexoThemeProvider>,
);
`,
  "src/pages/Home.tsx": `import { IconPlus } from '@tabler/icons-react';
import { BaseButton, TexoKpiRow, TexoPageShell, TexoSection, TexoTableView } from '@texo/ui';

const orders = [
  { id: 1, date: '2026-12-15', customer: 'Northwind Traders', status: 'Paid', total: 1840 },
  { id: 2, date: '2026-12-14', customer: 'Metro Express', status: 'Open', total: 920.5 },
  { id: 3, date: '2026-12-12', customer: 'Harbor Logistics', status: 'Paid', total: 2310 },
];

export default function Home() {
  return (
    <TexoPageShell
      title="Orders"
      description="Sample data. Replace it with your API client."
      actions={<BaseButton leftSection={<IconPlus size={16} />}>New order</BaseButton>}
    >
      <TexoKpiRow
        items={[
          { label: 'Revenue', value: 5070.5, format: 'currency', delta: 0.08 },
          { label: 'Open orders', value: 1, format: 'integer' },
        ]}
      />
      <TexoSection title="Recent orders" variant="plain">
        <TexoTableView
          rows={orders}
          noun="order"
          search={['customer']}
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'customer', label: 'Customer' },
            { key: 'status', label: 'Status' },
            { key: 'total', label: 'Total', format: 'currency' },
          ]}
        />
      </TexoSection>
    </TexoPageShell>
  );
}
`,
  "AGENTS.md": `# Building pages in this app

This app is built from Texo. Before writing or changing a page:

1. Read \`node_modules/@texo/ui/manifest.json\` (about 10k tokens): the rules, the theme tokens and
   every component with its purpose and key props. Then read
   \`node_modules/@texo/ui/components/<Name>.json\` for each component you use: full props, do/don't
   and a complete example. Use only what they list; do not guess props.
2. Pages live in \`src/pages/\` and import only \`@texo/ui\`, \`@texo/ai-elements\` (chat and agent UI),
   \`@texo/markdown\`, \`@tabler/icons-react\` and the app's API client. \`npm run lint\` enforces it
   (no raw colors or pixel values, no raw HTML, no fetch).
3. The look changes only through \`src/theme.json\` (tokens, schema in
   \`node_modules/@texo/ui/tokens.schema.json\`). "Make it fun" is \`{"preset": "fun"}\` plus copy.
4. Check before you finish: \`npm run check\`, then \`npm run preview\` and \`npm run quality\`
   (overlaps, clipped text, contrast, spacing) must report 0 errors.
`,
  "texo.json": `${JSON.stringify({ url: "http://localhost:5173" }, null, 2)}
`,
  ".gitignore": `node_modules
dist
.texo
`
};
function initApp(dir, options = {}) {
  const target = resolve(dir);
  if (existsSync(target) && readdirSync(target).length)
    throw new Error(`${target} is not empty`);
  const name = options.name ?? basename(target).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const files = {
    ...FILES,
    "package.json": `${JSON.stringify(packageJson(name, options.ui ?? DEFAULT_UI_SPEC), null, 2)}
`
  };
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(target, path)), { recursive: true });
    writeFileSync(join(target, path), content.endsWith(`
`) ? content : `${content}
`);
  }
  return Object.keys(files).sort();
}

// packages/cli/src/texo.mts
var [command, ...args] = process.argv.slice(2);
var flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args.splice(i, 2)[1] : undefined;
};
if (command === "init") {
  const ui = flag("ui") ?? DEFAULT_UI_SPEC;
  const name = flag("name");
  const [dir] = args;
  if (!dir) {
    console.error("usage: texo init <dir> [--ui <npm spec>] [--name <package name>]");
    process.exit(2);
  }
  try {
    const files = initApp(dir, { ui, name });
    console.log(`Created ${dir} (${files.length} files, @texo/ui ${ui}).
Next: cd ${dir} && npm install && npm run dev`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
} else if (command === "theme") {
  const file = args[0] ?? "src/theme.json";
  const result = parseTokens(JSON.parse(readFileSync(file, "utf8")));
  if (result.ok)
    console.log(`${file}: valid theme tokens`);
  else {
    console.error(`${file}:
  ${result.errors.join(`
  `)}`);
    process.exit(1);
  }
} else if (command === "dev") {
  const { spawn } = await import("node:child_process");
  const workspace = new URL("../../../apps/workspace/tools/texo.mts", import.meta.url).pathname;
  spawn(process.execPath, [workspace, "dev", ...args], { stdio: "inherit" }).on("exit", (code) => process.exit(code ?? 0));
} else {
  console.error("usage: texo init <dir> | texo theme [file] | texo dev [path]");
  process.exit(2);
}
