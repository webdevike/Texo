// packages/eslint-plugin/src/index.ts
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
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
var src_default = plugin;
async function lintSource(source, filename, options) {
  const [result] = await lintSources([{ source, filename }], options);
  return result;
}
async function lintSources(files, options) {
  const dir = await mkdtemp(join(tmpdir(), "texo-lint-"));
  try {
    const config = {
      plugins: [],
      categories: { correctness: "off" },
      jsPlugins: [{ name: "texo", specifier: fileURLToPath(import.meta.url) }],
      rules: ruleSettings(options)
    };
    await writeFile(join(dir, ".oxlintrc.json"), JSON.stringify(config));
    const paths = files.map((f, i) => `${i}/${basename(f.filename)}`);
    await Promise.all(files.map(async (f, i) => {
      await mkdir(join(dir, String(i)));
      await writeFile(join(dir, paths[i]), f.source);
    }));
    const report = JSON.parse(await oxlint(["--format", "json", ...paths], dir));
    const results = files.map(() => ({ ok: true, messages: [] }));
    for (const d of report.diagnostics) {
      const result = results[paths.indexOf(d.filename)];
      result.ok = false;
      result.messages.push({
        ruleId: d.code ? d.code.replace(/^(.+)\((.+)\)$/, "$1/$2") : null,
        line: d.labels?.[0]?.span.line ?? 1,
        column: d.labels?.[0]?.span.column ?? 1,
        message: d.message
      });
    }
    return results;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
async function oxlint(args, cwd) {
  const bin = join(dirname(createRequire(import.meta.url).resolve("oxlint/package.json")), "bin/oxlint");
  try {
    return (await execFileAsync(bin, args, { cwd, maxBuffer: 16 * 1024 * 1024 })).stdout;
  } catch (error) {
    const e = error;
    if (e.code === 1 && e.stdout)
      return e.stdout;
    throw new Error(`oxlint failed (${e.code}): ${e.stderr || e.message}`);
  }
}
export {
  TEXO_ALLOWED_IMPORTS,
  src_default as default,
  lintSource,
  lintSources,
  recommended,
  rules
};
