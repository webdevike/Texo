import { createRequire } from "node:module";
var __create = Object.create;
var __getProtoOf = Object.getPrototypeOf;
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toESMCache_node;
var __toESMCache_esm;
var __toESM = (mod, isNodeMode, target) => {
  var canCache = mod != null && typeof mod === "object";
  if (canCache) {
    var cache = isNodeMode ? __toESMCache_node ??= new WeakMap : __toESMCache_esm ??= new WeakMap;
    var cached = cache.get(mod);
    if (cached)
      return cached;
  }
  target = mod != null ? __create(__getProtoOf(mod)) : {};
  const to = isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
  if (mod && typeof mod === "object" || typeof mod === "function") {
    for (let key of __getOwnPropNames(mod))
      if (!__hasOwnProp.call(to, key))
        __defProp(to, key, {
          get: __accessProp.bind(mod, key),
          enumerable: true
        });
  }
  if (canCache)
    cache.set(mod, to);
  return to;
};
var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
var __require = /* @__PURE__ */ createRequire(import.meta.url);

// node_modules/.pnpm/eslint-visitor-keys@3.4.3/node_modules/eslint-visitor-keys/dist/eslint-visitor-keys.cjs
var require_eslint_visitor_keys = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  var KEYS = {
    ArrayExpression: [
      "elements"
    ],
    ArrayPattern: [
      "elements"
    ],
    ArrowFunctionExpression: [
      "params",
      "body"
    ],
    AssignmentExpression: [
      "left",
      "right"
    ],
    AssignmentPattern: [
      "left",
      "right"
    ],
    AwaitExpression: [
      "argument"
    ],
    BinaryExpression: [
      "left",
      "right"
    ],
    BlockStatement: [
      "body"
    ],
    BreakStatement: [
      "label"
    ],
    CallExpression: [
      "callee",
      "arguments"
    ],
    CatchClause: [
      "param",
      "body"
    ],
    ChainExpression: [
      "expression"
    ],
    ClassBody: [
      "body"
    ],
    ClassDeclaration: [
      "id",
      "superClass",
      "body"
    ],
    ClassExpression: [
      "id",
      "superClass",
      "body"
    ],
    ConditionalExpression: [
      "test",
      "consequent",
      "alternate"
    ],
    ContinueStatement: [
      "label"
    ],
    DebuggerStatement: [],
    DoWhileStatement: [
      "body",
      "test"
    ],
    EmptyStatement: [],
    ExperimentalRestProperty: [
      "argument"
    ],
    ExperimentalSpreadProperty: [
      "argument"
    ],
    ExportAllDeclaration: [
      "exported",
      "source"
    ],
    ExportDefaultDeclaration: [
      "declaration"
    ],
    ExportNamedDeclaration: [
      "declaration",
      "specifiers",
      "source"
    ],
    ExportSpecifier: [
      "exported",
      "local"
    ],
    ExpressionStatement: [
      "expression"
    ],
    ForInStatement: [
      "left",
      "right",
      "body"
    ],
    ForOfStatement: [
      "left",
      "right",
      "body"
    ],
    ForStatement: [
      "init",
      "test",
      "update",
      "body"
    ],
    FunctionDeclaration: [
      "id",
      "params",
      "body"
    ],
    FunctionExpression: [
      "id",
      "params",
      "body"
    ],
    Identifier: [],
    IfStatement: [
      "test",
      "consequent",
      "alternate"
    ],
    ImportDeclaration: [
      "specifiers",
      "source"
    ],
    ImportDefaultSpecifier: [
      "local"
    ],
    ImportExpression: [
      "source"
    ],
    ImportNamespaceSpecifier: [
      "local"
    ],
    ImportSpecifier: [
      "imported",
      "local"
    ],
    JSXAttribute: [
      "name",
      "value"
    ],
    JSXClosingElement: [
      "name"
    ],
    JSXClosingFragment: [],
    JSXElement: [
      "openingElement",
      "children",
      "closingElement"
    ],
    JSXEmptyExpression: [],
    JSXExpressionContainer: [
      "expression"
    ],
    JSXFragment: [
      "openingFragment",
      "children",
      "closingFragment"
    ],
    JSXIdentifier: [],
    JSXMemberExpression: [
      "object",
      "property"
    ],
    JSXNamespacedName: [
      "namespace",
      "name"
    ],
    JSXOpeningElement: [
      "name",
      "attributes"
    ],
    JSXOpeningFragment: [],
    JSXSpreadAttribute: [
      "argument"
    ],
    JSXSpreadChild: [
      "expression"
    ],
    JSXText: [],
    LabeledStatement: [
      "label",
      "body"
    ],
    Literal: [],
    LogicalExpression: [
      "left",
      "right"
    ],
    MemberExpression: [
      "object",
      "property"
    ],
    MetaProperty: [
      "meta",
      "property"
    ],
    MethodDefinition: [
      "key",
      "value"
    ],
    NewExpression: [
      "callee",
      "arguments"
    ],
    ObjectExpression: [
      "properties"
    ],
    ObjectPattern: [
      "properties"
    ],
    PrivateIdentifier: [],
    Program: [
      "body"
    ],
    Property: [
      "key",
      "value"
    ],
    PropertyDefinition: [
      "key",
      "value"
    ],
    RestElement: [
      "argument"
    ],
    ReturnStatement: [
      "argument"
    ],
    SequenceExpression: [
      "expressions"
    ],
    SpreadElement: [
      "argument"
    ],
    StaticBlock: [
      "body"
    ],
    Super: [],
    SwitchCase: [
      "test",
      "consequent"
    ],
    SwitchStatement: [
      "discriminant",
      "cases"
    ],
    TaggedTemplateExpression: [
      "tag",
      "quasi"
    ],
    TemplateElement: [],
    TemplateLiteral: [
      "quasis",
      "expressions"
    ],
    ThisExpression: [],
    ThrowStatement: [
      "argument"
    ],
    TryStatement: [
      "block",
      "handler",
      "finalizer"
    ],
    UnaryExpression: [
      "argument"
    ],
    UpdateExpression: [
      "argument"
    ],
    VariableDeclaration: [
      "declarations"
    ],
    VariableDeclarator: [
      "id",
      "init"
    ],
    WhileStatement: [
      "test",
      "body"
    ],
    WithStatement: [
      "object",
      "body"
    ],
    YieldExpression: [
      "argument"
    ]
  };
  var NODE_TYPES = Object.keys(KEYS);
  for (const type of NODE_TYPES) {
    Object.freeze(KEYS[type]);
  }
  Object.freeze(KEYS);
  var KEY_BLACKLIST = new Set([
    "parent",
    "leadingComments",
    "trailingComments"
  ]);
  function filterKey(key) {
    return !KEY_BLACKLIST.has(key) && key[0] !== "_";
  }
  function getKeys(node) {
    return Object.keys(node).filter(filterKey);
  }
  function unionWith(additionalKeys) {
    const retv = Object.assign({}, KEYS);
    for (const type of Object.keys(additionalKeys)) {
      if (Object.prototype.hasOwnProperty.call(retv, type)) {
        const keys = new Set(additionalKeys[type]);
        for (const key of retv[type]) {
          keys.add(key);
        }
        retv[type] = Object.freeze(Array.from(keys));
      } else {
        retv[type] = Object.freeze(Array.from(additionalKeys[type]));
      }
    }
    return Object.freeze(retv);
  }
  exports.KEYS = KEYS;
  exports.getKeys = getKeys;
  exports.unionWith = unionWith;
});

// node_modules/.pnpm/@eslint-community+eslint-utils@4.10.1_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0_/node_modules/@eslint-community/eslint-utils/index.js
var require_eslint_utils = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  var eslintVisitorKeys = require_eslint_visitor_keys();
  function getInnermostScope(initialScope, node) {
    const location = node.range[0];
    let scope = initialScope;
    let found = false;
    do {
      found = false;
      for (const childScope of scope.childScopes) {
        const range = childScope.block.range;
        if (range[0] <= location && location < range[1]) {
          scope = childScope;
          found = true;
          break;
        }
      }
    } while (found);
    return scope;
  }
  function findVariable(initialScope, nameOrNode) {
    let name = "";
    let scope = initialScope;
    if (typeof nameOrNode === "string") {
      name = nameOrNode;
    } else {
      name = nameOrNode.name;
      scope = getInnermostScope(scope, nameOrNode);
    }
    while (scope != null) {
      const variable = scope.set.get(name);
      if (variable != null) {
        return variable;
      }
      scope = scope.upper;
    }
    return null;
  }
  function negate(f) {
    return (token) => !f(token);
  }
  function isPunctuatorTokenWithValue(token, value) {
    return token.type === "Punctuator" && token.value === value;
  }
  function isArrowToken(token) {
    return isPunctuatorTokenWithValue(token, "=>");
  }
  function isCommaToken(token) {
    return isPunctuatorTokenWithValue(token, ",");
  }
  function isSemicolonToken(token) {
    return isPunctuatorTokenWithValue(token, ";");
  }
  function isColonToken(token) {
    return isPunctuatorTokenWithValue(token, ":");
  }
  function isOpeningParenToken(token) {
    return isPunctuatorTokenWithValue(token, "(");
  }
  function isClosingParenToken(token) {
    return isPunctuatorTokenWithValue(token, ")");
  }
  function isOpeningBracketToken(token) {
    return isPunctuatorTokenWithValue(token, "[");
  }
  function isClosingBracketToken(token) {
    return isPunctuatorTokenWithValue(token, "]");
  }
  function isOpeningBraceToken(token) {
    return isPunctuatorTokenWithValue(token, "{");
  }
  function isClosingBraceToken(token) {
    return isPunctuatorTokenWithValue(token, "}");
  }
  function isCommentToken(token) {
    return ["Block", "Line", "Shebang"].includes(token.type);
  }
  var isNotArrowToken = negate(isArrowToken);
  var isNotCommaToken = negate(isCommaToken);
  var isNotSemicolonToken = negate(isSemicolonToken);
  var isNotColonToken = negate(isColonToken);
  var isNotOpeningParenToken = negate(isOpeningParenToken);
  var isNotClosingParenToken = negate(isClosingParenToken);
  var isNotOpeningBracketToken = negate(isOpeningBracketToken);
  var isNotClosingBracketToken = negate(isClosingBracketToken);
  var isNotOpeningBraceToken = negate(isOpeningBraceToken);
  var isNotClosingBraceToken = negate(isClosingBraceToken);
  var isNotCommentToken = negate(isCommentToken);
  function getOpeningParenOfParams(node, sourceCode) {
    return node.id ? sourceCode.getTokenAfter(node.id, isOpeningParenToken) : sourceCode.getFirstToken(node, isOpeningParenToken);
  }
  function getFunctionHeadLocation(node, sourceCode) {
    const parent = node.parent;
    let start = null;
    let end = null;
    if (node.type === "ArrowFunctionExpression") {
      const arrowToken = sourceCode.getTokenBefore(node.body, isArrowToken);
      start = arrowToken.loc.start;
      end = arrowToken.loc.end;
    } else if (parent && (parent.type === "Property" || parent.type === "MethodDefinition" || parent.type === "PropertyDefinition")) {
      start = parent.loc.start;
      end = getOpeningParenOfParams(node, sourceCode).loc.start;
    } else {
      start = node.loc.start;
      end = getOpeningParenOfParams(node, sourceCode).loc.start;
    }
    return {
      start: { ...start },
      end: { ...end }
    };
  }
  var globalObject = typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {};
  var builtinNames = Object.freeze(new Set([
    "Array",
    "ArrayBuffer",
    "BigInt",
    "BigInt64Array",
    "BigUint64Array",
    "Boolean",
    "DataView",
    "Date",
    "decodeURI",
    "decodeURIComponent",
    "encodeURI",
    "encodeURIComponent",
    "escape",
    "Float32Array",
    "Float64Array",
    "Function",
    "Infinity",
    "Int16Array",
    "Int32Array",
    "Int8Array",
    "isFinite",
    "isNaN",
    "isPrototypeOf",
    "JSON",
    "Map",
    "Math",
    "NaN",
    "Number",
    "Object",
    "parseFloat",
    "parseInt",
    "Promise",
    "Proxy",
    "Reflect",
    "RegExp",
    "Set",
    "String",
    "Symbol",
    "Uint16Array",
    "Uint32Array",
    "Uint8Array",
    "Uint8ClampedArray",
    "undefined",
    "unescape",
    "WeakMap",
    "WeakSet"
  ]));
  var callAllowed = new Set([
    Array.isArray,
    Array.of,
    Array.prototype.at,
    Array.prototype.concat,
    Array.prototype.entries,
    Array.prototype.every,
    Array.prototype.filter,
    Array.prototype.find,
    Array.prototype.findIndex,
    Array.prototype.flat,
    Array.prototype.includes,
    Array.prototype.indexOf,
    Array.prototype.join,
    Array.prototype.keys,
    Array.prototype.lastIndexOf,
    Array.prototype.slice,
    Array.prototype.some,
    Array.prototype.toString,
    Array.prototype.values,
    typeof BigInt === "function" ? BigInt : undefined,
    Boolean,
    Date,
    Date.parse,
    decodeURI,
    decodeURIComponent,
    encodeURI,
    encodeURIComponent,
    escape,
    isFinite,
    isNaN,
    isPrototypeOf,
    Map,
    Map.prototype.entries,
    Map.prototype.get,
    Map.prototype.has,
    Map.prototype.keys,
    Map.prototype.values,
    ...Object.getOwnPropertyNames(Math).filter((k) => k !== "random").map((k) => Math[k]).filter((f) => typeof f === "function"),
    Number,
    Number.isFinite,
    Number.isNaN,
    Number.parseFloat,
    Number.parseInt,
    Number.prototype.toExponential,
    Number.prototype.toFixed,
    Number.prototype.toPrecision,
    Number.prototype.toString,
    Object,
    Object.entries,
    Object.is,
    Object.isExtensible,
    Object.isFrozen,
    Object.isSealed,
    Object.keys,
    Object.values,
    parseFloat,
    parseInt,
    RegExp,
    Set,
    Set.prototype.entries,
    Set.prototype.has,
    Set.prototype.keys,
    Set.prototype.values,
    String,
    String.fromCharCode,
    String.fromCodePoint,
    String.raw,
    String.prototype.at,
    String.prototype.charAt,
    String.prototype.charCodeAt,
    String.prototype.codePointAt,
    String.prototype.concat,
    String.prototype.endsWith,
    String.prototype.includes,
    String.prototype.indexOf,
    String.prototype.lastIndexOf,
    String.prototype.normalize,
    String.prototype.padEnd,
    String.prototype.padStart,
    String.prototype.slice,
    String.prototype.startsWith,
    String.prototype.substr,
    String.prototype.substring,
    String.prototype.toLowerCase,
    String.prototype.toString,
    String.prototype.toUpperCase,
    String.prototype.trim,
    String.prototype.trimEnd,
    String.prototype.trimLeft,
    String.prototype.trimRight,
    String.prototype.trimStart,
    Symbol.for,
    Symbol.keyFor,
    unescape
  ].filter((f) => typeof f === "function"));
  var callPassThrough = new Set([
    Object.freeze,
    Object.preventExtensions,
    Object.seal
  ]);
  var getterAllowed = [
    [Map, new Set(["size"])],
    [
      RegExp,
      new Set([
        "dotAll",
        "flags",
        "global",
        "hasIndices",
        "ignoreCase",
        "multiline",
        "source",
        "sticky",
        "unicode"
      ])
    ],
    [Set, new Set(["size"])]
  ];
  function getPropertyDescriptor(object, name) {
    let x = object;
    while ((typeof x === "object" || typeof x === "function") && x !== null) {
      const d = Object.getOwnPropertyDescriptor(x, name);
      if (d) {
        return d;
      }
      x = Object.getPrototypeOf(x);
    }
    return null;
  }
  function isGetter(object, name) {
    const d = getPropertyDescriptor(object, name);
    return d != null && d.get != null;
  }
  function getElementValues(nodeList, initialScope) {
    const valueList = [];
    for (let i = 0;i < nodeList.length; ++i) {
      const elementNode = nodeList[i];
      if (elementNode == null) {
        valueList.length = i + 1;
      } else if (elementNode.type === "SpreadElement") {
        const argument = getStaticValueR(elementNode.argument, initialScope);
        if (argument == null) {
          return null;
        }
        valueList.push(...argument.value);
      } else {
        const element = getStaticValueR(elementNode, initialScope);
        if (element == null) {
          return null;
        }
        valueList.push(element.value);
      }
    }
    return valueList;
  }
  function isBuiltinGlobal(variable) {
    return variable != null && variable.defs.length === 0 && builtinNames.has(variable.name) && variable.name in globalObject;
  }
  function canBeConsideredConst(variable) {
    if (variable.defs.length !== 1) {
      return false;
    }
    const def = variable.defs[0];
    return Boolean(def.parent && def.type === "Variable" && (def.parent.kind === "const" || isEffectivelyConst(variable)));
  }
  function isEffectivelyConst(variable) {
    const refs = variable.references;
    const inits = refs.filter((r) => r.init).length;
    const reads = refs.filter((r) => r.isReadOnly()).length;
    if (inits === 1 && reads + inits === refs.length) {
      return true;
    }
    return false;
  }
  function hasMutationInProperty(variable, initialScope) {
    for (const ref of variable.references) {
      let node = ref.identifier;
      while (node && node.parent && node.parent.type === "MemberExpression") {
        node = node.parent;
      }
      if (!node || !node.parent) {
        continue;
      }
      if (node.parent.type === "AssignmentExpression" && node.parent.left === node || node.parent.type === "UpdateExpression" && node.parent.argument === node) {
        return true;
      }
      if (node.parent.type === "CallExpression" && node.parent.callee === node && node.type === "MemberExpression") {
        const methodName = getStaticPropertyNameValue(node, initialScope);
        if (isNameOfMutationArrayMethod(methodName)) {
          return true;
        }
      }
    }
    return false;
    function isNameOfMutationArrayMethod(methodName) {
      if (methodName == null || methodName.value == null) {
        return false;
      }
      const name = methodName.value;
      return name === "copyWithin" || name === "fill" || name === "pop" || name === "push" || name === "reverse" || name === "shift" || name === "sort" || name === "splice" || name === "unshift";
    }
  }
  var operations = Object.freeze({
    ArrayExpression(node, initialScope) {
      const elements = getElementValues(node.elements, initialScope);
      return elements != null ? { value: elements } : null;
    },
    AssignmentExpression(node, initialScope) {
      if (node.operator === "=") {
        return getStaticValueR(node.right, initialScope);
      }
      return null;
    },
    BinaryExpression(node, initialScope) {
      if (node.operator === "in" || node.operator === "instanceof") {
        return null;
      }
      const left = getStaticValueR(node.left, initialScope);
      const right = getStaticValueR(node.right, initialScope);
      if (left != null && right != null) {
        switch (node.operator) {
          case "==":
            return { value: left.value == right.value };
          case "!=":
            return { value: left.value != right.value };
          case "===":
            return { value: left.value === right.value };
          case "!==":
            return { value: left.value !== right.value };
          case "<":
            return {
              value: left.value < right.value
            };
          case "<=":
            return {
              value: left.value <= right.value
            };
          case ">":
            return {
              value: left.value > right.value
            };
          case ">=":
            return {
              value: left.value >= right.value
            };
          case "<<":
            return {
              value: left.value << right.value
            };
          case ">>":
            return {
              value: left.value >> right.value
            };
          case ">>>":
            return {
              value: left.value >>> right.value
            };
          case "+":
            return {
              value: left.value + right.value
            };
          case "-":
            return {
              value: left.value - right.value
            };
          case "*":
            return {
              value: left.value * right.value
            };
          case "/":
            return {
              value: left.value / right.value
            };
          case "%":
            return {
              value: left.value % right.value
            };
          case "**":
            return {
              value: left.value ** right.value
            };
          case "|":
            return {
              value: left.value | right.value
            };
          case "^":
            return {
              value: left.value ^ right.value
            };
          case "&":
            return {
              value: left.value & right.value
            };
        }
      }
      return null;
    },
    CallExpression(node, initialScope) {
      const calleeNode = node.callee;
      const args = getElementValues(node.arguments, initialScope);
      if (args != null) {
        if (calleeNode.type === "MemberExpression") {
          if (calleeNode.property.type === "PrivateIdentifier") {
            return null;
          }
          const object = getStaticValueR(calleeNode.object, initialScope);
          if (object != null) {
            if (object.value == null && (object.optional || node.optional)) {
              return { value: undefined, optional: true };
            }
            const property = getStaticPropertyNameValue(calleeNode, initialScope);
            if (property != null) {
              const receiver = object.value;
              const methodName = property.value;
              if (callAllowed.has(receiver[methodName])) {
                return {
                  value: receiver[methodName](...args)
                };
              }
              if (callPassThrough.has(receiver[methodName])) {
                return { value: args[0] };
              }
            }
          }
        } else {
          const callee = getStaticValueR(calleeNode, initialScope);
          if (callee != null) {
            if (callee.value == null && node.optional) {
              return { value: undefined, optional: true };
            }
            const func = callee.value;
            if (callAllowed.has(func)) {
              return { value: func(...args) };
            }
            if (callPassThrough.has(func)) {
              return { value: args[0] };
            }
          }
        }
      }
      return null;
    },
    ConditionalExpression(node, initialScope) {
      const test = getStaticValueR(node.test, initialScope);
      if (test != null) {
        return test.value ? getStaticValueR(node.consequent, initialScope) : getStaticValueR(node.alternate, initialScope);
      }
      return null;
    },
    ExpressionStatement(node, initialScope) {
      return getStaticValueR(node.expression, initialScope);
    },
    Identifier(node, initialScope) {
      if (initialScope != null) {
        const variable = findVariable(initialScope, node);
        if (variable != null) {
          if (isBuiltinGlobal(variable)) {
            return { value: globalObject[variable.name] };
          }
          if (canBeConsideredConst(variable)) {
            const def = variable.defs[0];
            if (def.node.id.type === "Identifier") {
              const init = getStaticValueR(def.node.init, initialScope);
              if (init && typeof init.value === "object" && init.value !== null) {
                if (hasMutationInProperty(variable, initialScope)) {
                  return null;
                }
              }
              return init;
            }
          }
        }
      }
      return null;
    },
    Literal(node) {
      const literal = node;
      if ((literal.regex != null || literal.bigint != null) && literal.value == null) {
        return null;
      }
      return { value: literal.value };
    },
    LogicalExpression(node, initialScope) {
      const left = getStaticValueR(node.left, initialScope);
      if (left != null) {
        if (node.operator === "||" && Boolean(left.value) === true || node.operator === "&&" && Boolean(left.value) === false || node.operator === "??" && left.value != null) {
          return left;
        }
        const right = getStaticValueR(node.right, initialScope);
        if (right != null) {
          return right;
        }
      }
      return null;
    },
    MemberExpression(node, initialScope) {
      if (node.property.type === "PrivateIdentifier") {
        return null;
      }
      const object = getStaticValueR(node.object, initialScope);
      if (object != null) {
        if (object.value == null && (object.optional || node.optional)) {
          return { value: undefined, optional: true };
        }
        const property = getStaticPropertyNameValue(node, initialScope);
        if (property != null) {
          if (!isGetter(object.value, property.value)) {
            return {
              value: object.value[property.value]
            };
          }
          for (const [classFn, allowed] of getterAllowed) {
            if (object.value instanceof classFn && allowed.has(property.value)) {
              return {
                value: object.value[property.value]
              };
            }
          }
        }
      }
      return null;
    },
    ChainExpression(node, initialScope) {
      const expression = getStaticValueR(node.expression, initialScope);
      if (expression != null) {
        return { value: expression.value };
      }
      return null;
    },
    NewExpression(node, initialScope) {
      const callee = getStaticValueR(node.callee, initialScope);
      const args = getElementValues(node.arguments, initialScope);
      if (callee != null && args != null) {
        const Func = callee.value;
        if (callAllowed.has(Func)) {
          return { value: new Func(...args) };
        }
      }
      return null;
    },
    ObjectExpression(node, initialScope) {
      const object = {};
      for (const propertyNode of node.properties) {
        if (propertyNode.type === "Property") {
          if (propertyNode.kind !== "init") {
            return null;
          }
          const key = getStaticPropertyNameValue(propertyNode, initialScope);
          const value = getStaticValueR(propertyNode.value, initialScope);
          if (key == null || value == null) {
            return null;
          }
          object[key.value] = value.value;
        } else if (propertyNode.type === "SpreadElement" || propertyNode.type === "ExperimentalSpreadProperty") {
          const argument = getStaticValueR(propertyNode.argument, initialScope);
          if (argument == null) {
            return null;
          }
          Object.assign(object, argument.value);
        } else {
          return null;
        }
      }
      return { value: object };
    },
    SequenceExpression(node, initialScope) {
      const last = node.expressions[node.expressions.length - 1];
      return getStaticValueR(last, initialScope);
    },
    TaggedTemplateExpression(node, initialScope) {
      const tag = getStaticValueR(node.tag, initialScope);
      const expressions = getElementValues(node.quasi.expressions, initialScope);
      if (tag != null && expressions != null) {
        const func = tag.value;
        const strings = node.quasi.quasis.map((q) => q.value.cooked);
        strings.raw = node.quasi.quasis.map((q) => q.value.raw);
        if (func === String.raw) {
          return { value: func(strings, ...expressions) };
        }
      }
      return null;
    },
    TemplateLiteral(node, initialScope) {
      const expressions = getElementValues(node.expressions, initialScope);
      if (expressions != null) {
        let value = node.quasis[0].value.cooked;
        for (let i = 0;i < expressions.length; ++i) {
          value += expressions[i];
          value += node.quasis[i + 1].value.cooked;
        }
        return { value };
      }
      return null;
    },
    UnaryExpression(node, initialScope) {
      if (node.operator === "delete") {
        return null;
      }
      if (node.operator === "void") {
        return { value: undefined };
      }
      const arg = getStaticValueR(node.argument, initialScope);
      if (arg != null) {
        switch (node.operator) {
          case "-":
            return { value: -arg.value };
          case "+":
            return { value: +arg.value };
          case "!":
            return { value: !arg.value };
          case "~":
            return { value: ~arg.value };
          case "typeof":
            return { value: typeof arg.value };
        }
      }
      return null;
    },
    TSAsExpression(node, initialScope) {
      return getStaticValueR(node.expression, initialScope);
    },
    TSSatisfiesExpression(node, initialScope) {
      return getStaticValueR(node.expression, initialScope);
    },
    TSTypeAssertion(node, initialScope) {
      return getStaticValueR(node.expression, initialScope);
    },
    TSNonNullExpression(node, initialScope) {
      return getStaticValueR(node.expression, initialScope);
    },
    TSInstantiationExpression(node, initialScope) {
      return getStaticValueR(node.expression, initialScope);
    }
  });
  function getStaticValueR(node, initialScope) {
    if (node != null && Object.hasOwnProperty.call(operations, node.type)) {
      return operations[node.type](node, initialScope);
    }
    return null;
  }
  function getStaticPropertyNameValue(node, initialScope) {
    const nameNode = node.type === "Property" ? node.key : node.property;
    if (node.computed) {
      return getStaticValueR(nameNode, initialScope);
    }
    if (nameNode.type === "Identifier") {
      return { value: nameNode.name };
    }
    if (nameNode.type === "Literal") {
      if (nameNode.bigint) {
        return { value: nameNode.bigint };
      }
      return { value: String(nameNode.value) };
    }
    return null;
  }
  function getStaticValue(node, initialScope = null) {
    try {
      return getStaticValueR(node, initialScope);
    } catch (_error) {
      return null;
    }
  }
  function getStringIfConstant(node, initialScope = null) {
    if (node && node.type === "Literal" && node.value === null) {
      const literal = node;
      if (literal.regex) {
        return `/${literal.regex.pattern}/${literal.regex.flags}`;
      }
      if (literal.bigint) {
        return literal.bigint;
      }
    }
    const evaluated = getStaticValue(node, initialScope);
    if (evaluated) {
      try {
        return String(evaluated.value);
      } catch {}
    }
    return null;
  }
  function getPropertyName(node, initialScope) {
    switch (node.type) {
      case "MemberExpression":
        if (node.computed) {
          return getStringIfConstant(node.property, initialScope);
        }
        if (node.property.type === "PrivateIdentifier") {
          return null;
        }
        return node.property.name;
      case "Property":
      case "MethodDefinition":
      case "PropertyDefinition":
        if (node.computed) {
          return getStringIfConstant(node.key, initialScope);
        }
        if (node.key.type === "Literal") {
          return String(node.key.value);
        }
        if (node.key.type === "PrivateIdentifier") {
          return null;
        }
        return node.key.name;
    }
    return null;
  }
  function getFunctionNameWithKind(node, sourceCode) {
    const parent = node.parent;
    if (!parent) {
      return "";
    }
    const tokens = [];
    const isObjectMethod = parent.type === "Property" && parent.value === node;
    const isClassMethod = parent.type === "MethodDefinition" && parent.value === node;
    const isClassFieldMethod = parent.type === "PropertyDefinition" && parent.value === node;
    if (isClassMethod || isClassFieldMethod) {
      if (parent.static) {
        tokens.push("static");
      }
      if (parent.key.type === "PrivateIdentifier") {
        tokens.push("private");
      }
    }
    if (node.async) {
      tokens.push("async");
    }
    if (node.generator) {
      tokens.push("generator");
    }
    if (isObjectMethod || isClassMethod) {
      if (parent.kind === "constructor") {
        return "constructor";
      }
      if (parent.kind === "get") {
        tokens.push("getter");
      } else if (parent.kind === "set") {
        tokens.push("setter");
      } else {
        tokens.push("method");
      }
    } else if (isClassFieldMethod) {
      tokens.push("method");
    } else {
      if (node.type === "ArrowFunctionExpression") {
        tokens.push("arrow");
      }
      tokens.push("function");
    }
    if (isObjectMethod || isClassMethod || isClassFieldMethod) {
      if (parent.key.type === "PrivateIdentifier") {
        tokens.push(`#${parent.key.name}`);
      } else {
        const name = getPropertyName(parent);
        if (name) {
          tokens.push(`'${name}'`);
        } else if (sourceCode) {
          const keyText = sourceCode.getText(parent.key);
          if (!keyText.includes(`
`)) {
            tokens.push(`[${keyText}]`);
          }
        }
      }
    } else if (hasId(node)) {
      tokens.push(`'${node.id.name}'`);
    } else if (parent.type === "VariableDeclarator" && parent.id && parent.id.type === "Identifier") {
      tokens.push(`'${parent.id.name}'`);
    } else if ((parent.type === "AssignmentExpression" || parent.type === "AssignmentPattern") && parent.left && parent.left.type === "Identifier") {
      tokens.push(`'${parent.left.name}'`);
    } else if (parent.type === "ExportDefaultDeclaration" && parent.declaration === node) {
      tokens.push("'default'");
    }
    return tokens.join(" ");
  }
  function hasId(node) {
    return Boolean(node.id);
  }
  var typeConversionBinaryOps = Object.freeze(new Set([
    "==",
    "!=",
    "<",
    "<=",
    ">",
    ">=",
    "<<",
    ">>",
    ">>>",
    "+",
    "-",
    "*",
    "/",
    "%",
    "|",
    "^",
    "&",
    "in"
  ]));
  var typeConversionUnaryOps = Object.freeze(new Set(["-", "+", "!", "~"]));
  function isNode(x) {
    return x !== null && typeof x === "object" && typeof x.type === "string";
  }
  var visitor = Object.freeze(Object.assign(Object.create(null), {
    $visit(node, options, visitorKeys) {
      const { type } = node;
      if (typeof this[type] === "function") {
        return this[type](node, options, visitorKeys);
      }
      return this.$visitChildren(node, options, visitorKeys);
    },
    $visitChildren(node, options, visitorKeys) {
      const { type } = node;
      for (const key of visitorKeys[type] || eslintVisitorKeys.getKeys(node)) {
        const value = node[key];
        if (Array.isArray(value)) {
          for (const element of value) {
            if (isNode(element) && this.$visit(element, options, visitorKeys)) {
              return true;
            }
          }
        } else if (isNode(value) && this.$visit(value, options, visitorKeys)) {
          return true;
        }
      }
      return false;
    },
    ArrowFunctionExpression() {
      return false;
    },
    AssignmentExpression() {
      return true;
    },
    AwaitExpression() {
      return true;
    },
    BinaryExpression(node, options, visitorKeys) {
      if (options.considerImplicitTypeConversion && typeConversionBinaryOps.has(node.operator) && (node.left.type !== "Literal" || node.right.type !== "Literal")) {
        return true;
      }
      return this.$visitChildren(node, options, visitorKeys);
    },
    CallExpression() {
      return true;
    },
    FunctionExpression() {
      return false;
    },
    ImportExpression() {
      return true;
    },
    MemberExpression(node, options, visitorKeys) {
      if (options.considerGetters) {
        return true;
      }
      if (options.considerImplicitTypeConversion && node.computed && node.property.type !== "Literal") {
        return true;
      }
      return this.$visitChildren(node, options, visitorKeys);
    },
    MethodDefinition(node, options, visitorKeys) {
      if (options.considerImplicitTypeConversion && node.computed && node.key.type !== "Literal") {
        return true;
      }
      return this.$visitChildren(node, options, visitorKeys);
    },
    NewExpression() {
      return true;
    },
    Property(node, options, visitorKeys) {
      if (options.considerImplicitTypeConversion && node.computed && node.key.type !== "Literal") {
        return true;
      }
      return this.$visitChildren(node, options, visitorKeys);
    },
    PropertyDefinition(node, options, visitorKeys) {
      if (options.considerImplicitTypeConversion && node.computed && node.key.type !== "Literal") {
        return true;
      }
      return this.$visitChildren(node, options, visitorKeys);
    },
    UnaryExpression(node, options, visitorKeys) {
      if (node.operator === "delete") {
        return true;
      }
      if (options.considerImplicitTypeConversion && typeConversionUnaryOps.has(node.operator) && node.argument.type !== "Literal") {
        return true;
      }
      return this.$visitChildren(node, options, visitorKeys);
    },
    UpdateExpression() {
      return true;
    },
    YieldExpression() {
      return true;
    }
  }));
  function hasSideEffect(node, sourceCode, options = {}) {
    const { considerGetters = false, considerImplicitTypeConversion = false } = options;
    return visitor.$visit(node, { considerGetters, considerImplicitTypeConversion }, sourceCode.visitorKeys || eslintVisitorKeys.KEYS);
  }
  function getParentSyntaxParen(node, sourceCode) {
    const parent = node.parent;
    if (!parent) {
      return null;
    }
    switch (parent.type) {
      case "CallExpression":
      case "NewExpression":
        if (parent.arguments.length === 1 && parent.arguments[0] === node) {
          return sourceCode.getTokenAfter(parent.typeArguments || parent.typeParameters || parent.callee, isOpeningParenToken);
        }
        return null;
      case "DoWhileStatement":
        if (parent.test === node) {
          return sourceCode.getTokenAfter(parent.body, isOpeningParenToken);
        }
        return null;
      case "IfStatement":
      case "WhileStatement":
        if (parent.test === node) {
          return sourceCode.getFirstToken(parent, 1);
        }
        return null;
      case "ImportExpression":
        if (parent.source === node) {
          return sourceCode.getFirstToken(parent, 1);
        }
        return null;
      case "SwitchStatement":
        if (parent.discriminant === node) {
          return sourceCode.getFirstToken(parent, 1);
        }
        return null;
      case "WithStatement":
        if (parent.object === node) {
          return sourceCode.getFirstToken(parent, 1);
        }
        return null;
      default:
        return null;
    }
  }
  function isParenthesized(timesOrNode, nodeOrSourceCode, optionalSourceCode) {
    let times, node, sourceCode, maybeLeftParen, maybeRightParen;
    if (typeof timesOrNode === "number") {
      times = timesOrNode | 0;
      node = nodeOrSourceCode;
      sourceCode = optionalSourceCode;
      if (!(times >= 1)) {
        throw new TypeError("'times' should be a positive integer.");
      }
    } else {
      times = 1;
      node = timesOrNode;
      sourceCode = nodeOrSourceCode;
    }
    if (node == null || node.parent == null || node.parent.type === "CatchClause" && node.parent.param === node) {
      return false;
    }
    maybeLeftParen = maybeRightParen = node;
    do {
      maybeLeftParen = sourceCode.getTokenBefore(maybeLeftParen);
      maybeRightParen = sourceCode.getTokenAfter(maybeRightParen);
    } while (maybeLeftParen != null && maybeRightParen != null && isOpeningParenToken(maybeLeftParen) && isClosingParenToken(maybeRightParen) && maybeLeftParen !== getParentSyntaxParen(node, sourceCode) && --times > 0);
    return times === 0;
  }
  var placeholder = /\$(?:[$&`']|[1-9][0-9]?)/gu;
  var internal = new WeakMap;
  function isEscaped(str, index) {
    let escaped = false;
    for (let i = index - 1;i >= 0 && str.charCodeAt(i) === 92; --i) {
      escaped = !escaped;
    }
    return escaped;
  }
  function replaceS(matcher, str, replacement) {
    const chunks = [];
    let index = 0;
    function replacer(key, match) {
      switch (key) {
        case "$$":
          return "$";
        case "$&":
          return match[0];
        case "$`":
          return str.slice(0, match.index);
        case "$'":
          return str.slice(match.index + match[0].length);
        default: {
          const i = key.slice(1);
          if (i in match) {
            return match[i];
          }
          return key;
        }
      }
    }
    for (const match of matcher.execAll(str)) {
      chunks.push(str.slice(index, match.index));
      chunks.push(replacement.replace(placeholder, (key) => replacer(key, match)));
      index = match.index + match[0].length;
    }
    chunks.push(str.slice(index));
    return chunks.join("");
  }
  function replaceF(matcher, str, replace) {
    const chunks = [];
    let index = 0;
    for (const match of matcher.execAll(str)) {
      chunks.push(str.slice(index, match.index));
      chunks.push(String(replace(...match, match.index, match.input)));
      index = match.index + match[0].length;
    }
    chunks.push(str.slice(index));
    return chunks.join("");
  }

  class PatternMatcher {
    constructor(pattern, options = {}) {
      const { escaped = false } = options;
      if (!(pattern instanceof RegExp)) {
        throw new TypeError("'pattern' should be a RegExp instance.");
      }
      if (!pattern.flags.includes("g")) {
        throw new Error("'pattern' should contains 'g' flag.");
      }
      internal.set(this, {
        pattern: new RegExp(pattern.source, pattern.flags),
        escaped: Boolean(escaped)
      });
    }
    *execAll(str) {
      const { pattern, escaped } = internal.get(this);
      let match = null;
      let lastIndex = 0;
      pattern.lastIndex = 0;
      while ((match = pattern.exec(str)) != null) {
        if (escaped || !isEscaped(str, match.index)) {
          lastIndex = pattern.lastIndex;
          yield match;
          pattern.lastIndex = lastIndex;
        }
      }
    }
    test(str) {
      const it = this.execAll(str);
      const ret = it.next();
      return !ret.done;
    }
    [Symbol.replace](str, replacer) {
      return typeof replacer === "function" ? replaceF(this, String(str), replacer) : replaceS(this, String(str), String(replacer));
    }
  }
  var IMPORT_TYPE = /^(?:Import|Export(?:All|Default|Named))Declaration$/u;
  function isHasSource(node) {
    return IMPORT_TYPE.test(node.type) && node.source != null;
  }
  var has = Function.call.bind(Object.hasOwnProperty);
  var READ = Symbol("read");
  var CALL = Symbol("call");
  var CONSTRUCT = Symbol("construct");
  var ESM = Symbol("esm");
  var requireCall = { require: { [CALL]: true } };
  function isModifiedGlobal(variable) {
    return variable == null || variable.defs.length !== 0 || variable.references.some((r) => r.isWrite());
  }
  function isPassThrough(node) {
    const parent = node.parent;
    if (parent) {
      switch (parent.type) {
        case "ConditionalExpression":
          return parent.consequent === node || parent.alternate === node;
        case "LogicalExpression":
          return true;
        case "SequenceExpression":
          return parent.expressions[parent.expressions.length - 1] === node;
        case "ChainExpression":
          return true;
        case "TSAsExpression":
        case "TSSatisfiesExpression":
        case "TSTypeAssertion":
        case "TSNonNullExpression":
        case "TSInstantiationExpression":
          return true;
        default:
          return false;
      }
    }
    return false;
  }

  class ReferenceTracker {
    constructor(globalScope, options = {}) {
      const {
        mode = "strict",
        globalObjectNames = ["global", "globalThis", "self", "window"]
      } = options;
      this.variableStack = [];
      this.globalScope = globalScope;
      this.mode = mode;
      this.globalObjectNames = globalObjectNames.slice(0);
    }
    *iterateGlobalReferences(traceMap) {
      for (const key of Object.keys(traceMap)) {
        const nextTraceMap = traceMap[key];
        const path = [key];
        const variable = this.globalScope.set.get(key);
        if (isModifiedGlobal(variable)) {
          continue;
        }
        yield* this._iterateVariableReferences(variable, path, nextTraceMap, true);
      }
      for (const key of this.globalObjectNames) {
        const path = [];
        const variable = this.globalScope.set.get(key);
        if (isModifiedGlobal(variable)) {
          continue;
        }
        yield* this._iterateVariableReferences(variable, path, traceMap, false);
      }
    }
    *iterateCjsReferences(traceMap) {
      for (const { node } of this.iterateGlobalReferences(requireCall)) {
        const key = getStringIfConstant(node.arguments[0]);
        if (key == null || !has(traceMap, key)) {
          continue;
        }
        const nextTraceMap = traceMap[key];
        const path = [key];
        if (nextTraceMap[READ]) {
          yield {
            node,
            path,
            type: READ,
            info: nextTraceMap[READ]
          };
        }
        yield* this._iteratePropertyReferences(node, path, nextTraceMap);
      }
    }
    *iterateEsmReferences(traceMap) {
      const programNode = this.globalScope.block;
      for (const node of programNode.body) {
        if (!isHasSource(node)) {
          continue;
        }
        const moduleId = node.source.value;
        if (!has(traceMap, moduleId)) {
          continue;
        }
        const nextTraceMap = traceMap[moduleId];
        const path = [moduleId];
        if (nextTraceMap[READ]) {
          yield {
            node,
            path,
            type: READ,
            info: nextTraceMap[READ]
          };
        }
        if (node.type === "ExportAllDeclaration") {
          for (const key of Object.keys(nextTraceMap)) {
            const exportTraceMap = nextTraceMap[key];
            if (exportTraceMap[READ]) {
              yield {
                node,
                path: path.concat(key),
                type: READ,
                info: exportTraceMap[READ]
              };
            }
          }
        } else {
          for (const specifier of node.specifiers) {
            const esm = has(nextTraceMap, ESM);
            const it = this._iterateImportReferences(specifier, path, esm ? nextTraceMap : this.mode === "legacy" ? { default: nextTraceMap, ...nextTraceMap } : { default: nextTraceMap });
            if (esm) {
              yield* it;
            } else {
              for (const report of it) {
                report.path = report.path.filter(exceptDefault);
                if (report.path.length >= 2 || report.type !== READ) {
                  yield report;
                }
              }
            }
          }
        }
      }
    }
    *iteratePropertyReferences(node, traceMap) {
      yield* this._iteratePropertyReferences(node, [], traceMap);
    }
    *_iterateVariableReferences(variable, path, traceMap, shouldReport) {
      if (this.variableStack.includes(variable)) {
        return;
      }
      this.variableStack.push(variable);
      try {
        for (const reference of variable.references) {
          if (!reference.isRead()) {
            continue;
          }
          const node = reference.identifier;
          if (shouldReport && traceMap[READ]) {
            yield { node, path, type: READ, info: traceMap[READ] };
          }
          yield* this._iteratePropertyReferences(node, path, traceMap);
        }
      } finally {
        this.variableStack.pop();
      }
    }
    *_iteratePropertyReferences(rootNode, path, traceMap) {
      let node = rootNode;
      while (isPassThrough(node)) {
        node = node.parent;
      }
      const parent = node.parent;
      if (!parent) {
        return;
      }
      if (parent.type === "MemberExpression") {
        if (parent.object === node) {
          const key = getPropertyName(parent);
          if (key == null || !has(traceMap, key)) {
            return;
          }
          path = path.concat(key);
          const nextTraceMap = traceMap[key];
          if (nextTraceMap[READ]) {
            yield {
              node: parent,
              path,
              type: READ,
              info: nextTraceMap[READ]
            };
          }
          yield* this._iteratePropertyReferences(parent, path, nextTraceMap);
        }
        return;
      }
      if (parent.type === "CallExpression") {
        if (parent.callee === node && traceMap[CALL]) {
          yield { node: parent, path, type: CALL, info: traceMap[CALL] };
        }
        return;
      }
      if (parent.type === "NewExpression") {
        if (parent.callee === node && traceMap[CONSTRUCT]) {
          yield {
            node: parent,
            path,
            type: CONSTRUCT,
            info: traceMap[CONSTRUCT]
          };
        }
        return;
      }
      if (parent.type === "AssignmentExpression") {
        if (parent.right === node) {
          yield* this._iterateLhsReferences(parent.left, path, traceMap);
          yield* this._iteratePropertyReferences(parent, path, traceMap);
        }
        return;
      }
      if (parent.type === "AssignmentPattern") {
        if (parent.right === node) {
          yield* this._iterateLhsReferences(parent.left, path, traceMap);
        }
        return;
      }
      if (parent.type === "VariableDeclarator") {
        if (parent.init === node) {
          yield* this._iterateLhsReferences(parent.id, path, traceMap);
        }
      }
    }
    *_iterateLhsReferences(patternNode, path, traceMap) {
      if (patternNode.type === "Identifier") {
        const variable = findVariable(this.globalScope, patternNode);
        if (variable != null) {
          yield* this._iterateVariableReferences(variable, path, traceMap, false);
        }
        return;
      }
      if (patternNode.type === "ObjectPattern") {
        for (const property of patternNode.properties) {
          const key = getPropertyName(property);
          if (key == null || !has(traceMap, key)) {
            continue;
          }
          const nextPath = path.concat(key);
          const nextTraceMap = traceMap[key];
          if (nextTraceMap[READ]) {
            yield {
              node: property,
              path: nextPath,
              type: READ,
              info: nextTraceMap[READ]
            };
          }
          yield* this._iterateLhsReferences(property.value, nextPath, nextTraceMap);
        }
        return;
      }
      if (patternNode.type === "AssignmentPattern") {
        yield* this._iterateLhsReferences(patternNode.left, path, traceMap);
      }
    }
    *_iterateImportReferences(specifierNode, path, traceMap) {
      const type = specifierNode.type;
      if (type === "ImportSpecifier" || type === "ImportDefaultSpecifier") {
        const key = type === "ImportDefaultSpecifier" ? "default" : specifierNode.imported.type === "Identifier" ? specifierNode.imported.name : specifierNode.imported.value;
        if (!has(traceMap, key)) {
          return;
        }
        path = path.concat(key);
        const nextTraceMap = traceMap[key];
        if (nextTraceMap[READ]) {
          yield {
            node: specifierNode,
            path,
            type: READ,
            info: nextTraceMap[READ]
          };
        }
        yield* this._iterateVariableReferences(findVariable(this.globalScope, specifierNode.local), path, nextTraceMap, false);
        return;
      }
      if (type === "ImportNamespaceSpecifier") {
        yield* this._iterateVariableReferences(findVariable(this.globalScope, specifierNode.local), path, traceMap, false);
        return;
      }
      if (type === "ExportSpecifier") {
        const key = specifierNode.local.type === "Identifier" ? specifierNode.local.name : specifierNode.local.value;
        if (!has(traceMap, key)) {
          return;
        }
        path = path.concat(key);
        const nextTraceMap = traceMap[key];
        if (nextTraceMap[READ]) {
          yield {
            node: specifierNode,
            path,
            type: READ,
            info: nextTraceMap[READ]
          };
        }
      }
    }
  }
  ReferenceTracker.READ = READ;
  ReferenceTracker.CALL = CALL;
  ReferenceTracker.CONSTRUCT = CONSTRUCT;
  ReferenceTracker.ESM = ESM;
  function exceptDefault(name, index) {
    return !(index === 1 && name === "default");
  }
  var index = {
    CALL,
    CONSTRUCT,
    ESM,
    findVariable,
    getFunctionHeadLocation,
    getFunctionNameWithKind,
    getInnermostScope,
    getPropertyName,
    getStaticValue,
    getStringIfConstant,
    hasSideEffect,
    isArrowToken,
    isClosingBraceToken,
    isClosingBracketToken,
    isClosingParenToken,
    isColonToken,
    isCommaToken,
    isCommentToken,
    isNotArrowToken,
    isNotClosingBraceToken,
    isNotClosingBracketToken,
    isNotClosingParenToken,
    isNotColonToken,
    isNotCommaToken,
    isNotCommentToken,
    isNotOpeningBraceToken,
    isNotOpeningBracketToken,
    isNotOpeningParenToken,
    isNotSemicolonToken,
    isOpeningBraceToken,
    isOpeningBracketToken,
    isOpeningParenToken,
    isParenthesized,
    isSemicolonToken,
    PatternMatcher,
    READ,
    ReferenceTracker
  };
  exports.CALL = CALL;
  exports.CONSTRUCT = CONSTRUCT;
  exports.ESM = ESM;
  exports.PatternMatcher = PatternMatcher;
  exports.READ = READ;
  exports.ReferenceTracker = ReferenceTracker;
  exports.default = index;
  exports.findVariable = findVariable;
  exports.getFunctionHeadLocation = getFunctionHeadLocation;
  exports.getFunctionNameWithKind = getFunctionNameWithKind;
  exports.getInnermostScope = getInnermostScope;
  exports.getPropertyName = getPropertyName;
  exports.getStaticValue = getStaticValue;
  exports.getStringIfConstant = getStringIfConstant;
  exports.hasSideEffect = hasSideEffect;
  exports.isArrowToken = isArrowToken;
  exports.isClosingBraceToken = isClosingBraceToken;
  exports.isClosingBracketToken = isClosingBracketToken;
  exports.isClosingParenToken = isClosingParenToken;
  exports.isColonToken = isColonToken;
  exports.isCommaToken = isCommaToken;
  exports.isCommentToken = isCommentToken;
  exports.isNotArrowToken = isNotArrowToken;
  exports.isNotClosingBraceToken = isNotClosingBraceToken;
  exports.isNotClosingBracketToken = isNotClosingBracketToken;
  exports.isNotClosingParenToken = isNotClosingParenToken;
  exports.isNotColonToken = isNotColonToken;
  exports.isNotCommaToken = isNotCommaToken;
  exports.isNotCommentToken = isNotCommentToken;
  exports.isNotOpeningBraceToken = isNotOpeningBraceToken;
  exports.isNotOpeningBracketToken = isNotOpeningBracketToken;
  exports.isNotOpeningParenToken = isNotOpeningParenToken;
  exports.isNotSemicolonToken = isNotSemicolonToken;
  exports.isOpeningBraceToken = isOpeningBraceToken;
  exports.isOpeningBracketToken = isOpeningBracketToken;
  exports.isOpeningParenToken = isOpeningParenToken;
  exports.isParenthesized = isParenthesized;
  exports.isSemicolonToken = isSemicolonToken;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ast-utils/eslint-utils/astUtilities.js
var require_astUtilities = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
  } : function(o, v) {
    o["default"] = v;
  });
  var __importStar = exports && exports.__importStar || function() {
    var ownKeys = function(o) {
      ownKeys = Object.getOwnPropertyNames || function(o) {
        var ar = [];
        for (var k in o)
          if (Object.prototype.hasOwnProperty.call(o, k))
            ar[ar.length] = k;
        return ar;
      };
      return ownKeys(o);
    };
    return function(mod) {
      if (mod && mod.__esModule)
        return mod;
      var result = {};
      if (mod != null) {
        for (var k = ownKeys(mod), i = 0;i < k.length; i++)
          if (k[i] !== "default")
            __createBinding(result, mod, k[i]);
      }
      __setModuleDefault(result, mod);
      return result;
    };
  }();
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.isParenthesized = exports.hasSideEffect = exports.getStringIfConstant = exports.getStaticValue = exports.getPropertyName = exports.getFunctionNameWithKind = exports.getFunctionHeadLocation = undefined;
  var eslintUtils = __importStar(require_eslint_utils());
  exports.getFunctionHeadLocation = eslintUtils.getFunctionHeadLocation;
  exports.getFunctionNameWithKind = eslintUtils.getFunctionNameWithKind;
  exports.getPropertyName = eslintUtils.getPropertyName;
  exports.getStaticValue = eslintUtils.getStaticValue;
  exports.getStringIfConstant = eslintUtils.getStringIfConstant;
  exports.hasSideEffect = eslintUtils.hasSideEffect;
  exports.isParenthesized = eslintUtils.isParenthesized;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ast-utils/eslint-utils/PatternMatcher.js
var require_PatternMatcher = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
  } : function(o, v) {
    o["default"] = v;
  });
  var __importStar = exports && exports.__importStar || function() {
    var ownKeys = function(o) {
      ownKeys = Object.getOwnPropertyNames || function(o) {
        var ar = [];
        for (var k in o)
          if (Object.prototype.hasOwnProperty.call(o, k))
            ar[ar.length] = k;
        return ar;
      };
      return ownKeys(o);
    };
    return function(mod) {
      if (mod && mod.__esModule)
        return mod;
      var result = {};
      if (mod != null) {
        for (var k = ownKeys(mod), i = 0;i < k.length; i++)
          if (k[i] !== "default")
            __createBinding(result, mod, k[i]);
      }
      __setModuleDefault(result, mod);
      return result;
    };
  }();
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.PatternMatcher = undefined;
  var eslintUtils = __importStar(require_eslint_utils());
  exports.PatternMatcher = eslintUtils.PatternMatcher;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ast-utils/eslint-utils/predicates.js
var require_predicates = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
  } : function(o, v) {
    o["default"] = v;
  });
  var __importStar = exports && exports.__importStar || function() {
    var ownKeys = function(o) {
      ownKeys = Object.getOwnPropertyNames || function(o) {
        var ar = [];
        for (var k in o)
          if (Object.prototype.hasOwnProperty.call(o, k))
            ar[ar.length] = k;
        return ar;
      };
      return ownKeys(o);
    };
    return function(mod) {
      if (mod && mod.__esModule)
        return mod;
      var result = {};
      if (mod != null) {
        for (var k = ownKeys(mod), i = 0;i < k.length; i++)
          if (k[i] !== "default")
            __createBinding(result, mod, k[i]);
      }
      __setModuleDefault(result, mod);
      return result;
    };
  }();
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.isNotSemicolonToken = exports.isSemicolonToken = exports.isNotOpeningParenToken = exports.isOpeningParenToken = exports.isNotOpeningBracketToken = exports.isOpeningBracketToken = exports.isNotOpeningBraceToken = exports.isOpeningBraceToken = exports.isNotCommentToken = exports.isCommentToken = exports.isNotCommaToken = exports.isCommaToken = exports.isNotColonToken = exports.isColonToken = exports.isNotClosingParenToken = exports.isClosingParenToken = exports.isNotClosingBracketToken = exports.isClosingBracketToken = exports.isNotClosingBraceToken = exports.isClosingBraceToken = exports.isNotArrowToken = exports.isArrowToken = undefined;
  var eslintUtils = __importStar(require_eslint_utils());
  exports.isArrowToken = eslintUtils.isArrowToken;
  exports.isNotArrowToken = eslintUtils.isNotArrowToken;
  exports.isClosingBraceToken = eslintUtils.isClosingBraceToken;
  exports.isNotClosingBraceToken = eslintUtils.isNotClosingBraceToken;
  exports.isClosingBracketToken = eslintUtils.isClosingBracketToken;
  exports.isNotClosingBracketToken = eslintUtils.isNotClosingBracketToken;
  exports.isClosingParenToken = eslintUtils.isClosingParenToken;
  exports.isNotClosingParenToken = eslintUtils.isNotClosingParenToken;
  exports.isColonToken = eslintUtils.isColonToken;
  exports.isNotColonToken = eslintUtils.isNotColonToken;
  exports.isCommaToken = eslintUtils.isCommaToken;
  exports.isNotCommaToken = eslintUtils.isNotCommaToken;
  exports.isCommentToken = eslintUtils.isCommentToken;
  exports.isNotCommentToken = eslintUtils.isNotCommentToken;
  exports.isOpeningBraceToken = eslintUtils.isOpeningBraceToken;
  exports.isNotOpeningBraceToken = eslintUtils.isNotOpeningBraceToken;
  exports.isOpeningBracketToken = eslintUtils.isOpeningBracketToken;
  exports.isNotOpeningBracketToken = eslintUtils.isNotOpeningBracketToken;
  exports.isOpeningParenToken = eslintUtils.isOpeningParenToken;
  exports.isNotOpeningParenToken = eslintUtils.isNotOpeningParenToken;
  exports.isSemicolonToken = eslintUtils.isSemicolonToken;
  exports.isNotSemicolonToken = eslintUtils.isNotSemicolonToken;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ast-utils/eslint-utils/ReferenceTracker.js
var require_ReferenceTracker = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
  } : function(o, v) {
    o["default"] = v;
  });
  var __importStar = exports && exports.__importStar || function() {
    var ownKeys = function(o) {
      ownKeys = Object.getOwnPropertyNames || function(o) {
        var ar = [];
        for (var k in o)
          if (Object.prototype.hasOwnProperty.call(o, k))
            ar[ar.length] = k;
        return ar;
      };
      return ownKeys(o);
    };
    return function(mod) {
      if (mod && mod.__esModule)
        return mod;
      var result = {};
      if (mod != null) {
        for (var k = ownKeys(mod), i = 0;i < k.length; i++)
          if (k[i] !== "default")
            __createBinding(result, mod, k[i]);
      }
      __setModuleDefault(result, mod);
      return result;
    };
  }();
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ReferenceTracker = undefined;
  var eslintUtils = __importStar(require_eslint_utils());
  var ReferenceTrackerREAD = eslintUtils.ReferenceTracker.READ;
  var ReferenceTrackerCALL = eslintUtils.ReferenceTracker.CALL;
  var ReferenceTrackerCONSTRUCT = eslintUtils.ReferenceTracker.CONSTRUCT;
  var ReferenceTrackerESM = eslintUtils.ReferenceTracker.ESM;
  exports.ReferenceTracker = eslintUtils.ReferenceTracker;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ast-utils/eslint-utils/scopeAnalysis.js
var require_scopeAnalysis = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
  } : function(o, v) {
    o["default"] = v;
  });
  var __importStar = exports && exports.__importStar || function() {
    var ownKeys = function(o) {
      ownKeys = Object.getOwnPropertyNames || function(o) {
        var ar = [];
        for (var k in o)
          if (Object.prototype.hasOwnProperty.call(o, k))
            ar[ar.length] = k;
        return ar;
      };
      return ownKeys(o);
    };
    return function(mod) {
      if (mod && mod.__esModule)
        return mod;
      var result = {};
      if (mod != null) {
        for (var k = ownKeys(mod), i = 0;i < k.length; i++)
          if (k[i] !== "default")
            __createBinding(result, mod, k[i]);
      }
      __setModuleDefault(result, mod);
      return result;
    };
  }();
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.getInnermostScope = exports.findVariable = undefined;
  var eslintUtils = __importStar(require_eslint_utils());
  exports.findVariable = eslintUtils.findVariable;
  exports.getInnermostScope = eslintUtils.getInnermostScope;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ast-utils/eslint-utils/index.js
var require_eslint_utils2 = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __exportStar = exports && exports.__exportStar || function(m, exports2) {
    for (var p in m)
      if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p))
        __createBinding(exports2, m, p);
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  __exportStar(require_astUtilities(), exports);
  __exportStar(require_PatternMatcher(), exports);
  __exportStar(require_predicates(), exports);
  __exportStar(require_ReferenceTracker(), exports);
  __exportStar(require_scopeAnalysis(), exports);
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ast-utils/helpers.js
var require_helpers = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.isNotTokenOfTypeWithConditions = exports.isNodeOfTypes = exports.isNodeOfType = undefined;
  exports.isNodeOfTypeWithConditions = isNodeOfTypeWithConditions;
  exports.isTokenOfTypeWithConditions = isTokenOfTypeWithConditions;
  var isNodeOfType = (nodeType) => (node) => node?.type === nodeType;
  exports.isNodeOfType = isNodeOfType;
  var isNodeOfTypes = (nodeTypes) => (node) => !!node && nodeTypes.includes(node.type);
  exports.isNodeOfTypes = isNodeOfTypes;
  function isNodeOfTypeWithConditions(nodeType, conditions) {
    const entries = Object.entries(conditions);
    return (node) => node?.type === nodeType && entries.every(([key, value]) => node[key] === value);
  }
  function isTokenOfTypeWithConditions(tokenType, conditions) {
    const entries = Object.entries(conditions);
    return (token) => token?.type === tokenType && entries.every(([key, value]) => token[key] === value);
  }
  var isNotTokenOfTypeWithConditions = (tokenType, conditions) => (token) => !isTokenOfTypeWithConditions(tokenType, conditions)(token);
  exports.isNotTokenOfTypeWithConditions = isNotTokenOfTypeWithConditions;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ast-utils/misc.js
var require_misc = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.LINEBREAK_MATCHER = undefined;
  exports.isTokenOnSameLine = isTokenOnSameLine;
  exports.LINEBREAK_MATCHER = /\r\n|[\r\n\u2028\u2029]/;
  function isTokenOnSameLine(left, right) {
    return left.loc.end.line === right.loc.start.line;
  }
});

// node_modules/.pnpm/@typescript-eslint+types@8.76.0/node_modules/@typescript-eslint/types/dist/generated/ast-spec.js
var require_ast_spec = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.AST_TOKEN_TYPES = exports.AST_NODE_TYPES = undefined;
  var AST_NODE_TYPES;
  (function(AST_NODE_TYPES) {
    AST_NODE_TYPES["AccessorProperty"] = "AccessorProperty";
    AST_NODE_TYPES["ArrayExpression"] = "ArrayExpression";
    AST_NODE_TYPES["ArrayPattern"] = "ArrayPattern";
    AST_NODE_TYPES["ArrowFunctionExpression"] = "ArrowFunctionExpression";
    AST_NODE_TYPES["AssignmentExpression"] = "AssignmentExpression";
    AST_NODE_TYPES["AssignmentPattern"] = "AssignmentPattern";
    AST_NODE_TYPES["AwaitExpression"] = "AwaitExpression";
    AST_NODE_TYPES["BinaryExpression"] = "BinaryExpression";
    AST_NODE_TYPES["BlockStatement"] = "BlockStatement";
    AST_NODE_TYPES["BreakStatement"] = "BreakStatement";
    AST_NODE_TYPES["CallExpression"] = "CallExpression";
    AST_NODE_TYPES["CatchClause"] = "CatchClause";
    AST_NODE_TYPES["ChainExpression"] = "ChainExpression";
    AST_NODE_TYPES["ClassBody"] = "ClassBody";
    AST_NODE_TYPES["ClassDeclaration"] = "ClassDeclaration";
    AST_NODE_TYPES["ClassExpression"] = "ClassExpression";
    AST_NODE_TYPES["ConditionalExpression"] = "ConditionalExpression";
    AST_NODE_TYPES["ContinueStatement"] = "ContinueStatement";
    AST_NODE_TYPES["DebuggerStatement"] = "DebuggerStatement";
    AST_NODE_TYPES["Decorator"] = "Decorator";
    AST_NODE_TYPES["DoWhileStatement"] = "DoWhileStatement";
    AST_NODE_TYPES["EmptyStatement"] = "EmptyStatement";
    AST_NODE_TYPES["ExportAllDeclaration"] = "ExportAllDeclaration";
    AST_NODE_TYPES["ExportDefaultDeclaration"] = "ExportDefaultDeclaration";
    AST_NODE_TYPES["ExportNamedDeclaration"] = "ExportNamedDeclaration";
    AST_NODE_TYPES["ExportSpecifier"] = "ExportSpecifier";
    AST_NODE_TYPES["ExpressionStatement"] = "ExpressionStatement";
    AST_NODE_TYPES["ForInStatement"] = "ForInStatement";
    AST_NODE_TYPES["ForOfStatement"] = "ForOfStatement";
    AST_NODE_TYPES["ForStatement"] = "ForStatement";
    AST_NODE_TYPES["FunctionDeclaration"] = "FunctionDeclaration";
    AST_NODE_TYPES["FunctionExpression"] = "FunctionExpression";
    AST_NODE_TYPES["Identifier"] = "Identifier";
    AST_NODE_TYPES["IfStatement"] = "IfStatement";
    AST_NODE_TYPES["ImportAttribute"] = "ImportAttribute";
    AST_NODE_TYPES["ImportDeclaration"] = "ImportDeclaration";
    AST_NODE_TYPES["ImportDefaultSpecifier"] = "ImportDefaultSpecifier";
    AST_NODE_TYPES["ImportExpression"] = "ImportExpression";
    AST_NODE_TYPES["ImportNamespaceSpecifier"] = "ImportNamespaceSpecifier";
    AST_NODE_TYPES["ImportSpecifier"] = "ImportSpecifier";
    AST_NODE_TYPES["JSXAttribute"] = "JSXAttribute";
    AST_NODE_TYPES["JSXClosingElement"] = "JSXClosingElement";
    AST_NODE_TYPES["JSXClosingFragment"] = "JSXClosingFragment";
    AST_NODE_TYPES["JSXElement"] = "JSXElement";
    AST_NODE_TYPES["JSXEmptyExpression"] = "JSXEmptyExpression";
    AST_NODE_TYPES["JSXExpressionContainer"] = "JSXExpressionContainer";
    AST_NODE_TYPES["JSXFragment"] = "JSXFragment";
    AST_NODE_TYPES["JSXIdentifier"] = "JSXIdentifier";
    AST_NODE_TYPES["JSXMemberExpression"] = "JSXMemberExpression";
    AST_NODE_TYPES["JSXNamespacedName"] = "JSXNamespacedName";
    AST_NODE_TYPES["JSXOpeningElement"] = "JSXOpeningElement";
    AST_NODE_TYPES["JSXOpeningFragment"] = "JSXOpeningFragment";
    AST_NODE_TYPES["JSXSpreadAttribute"] = "JSXSpreadAttribute";
    AST_NODE_TYPES["JSXSpreadChild"] = "JSXSpreadChild";
    AST_NODE_TYPES["JSXText"] = "JSXText";
    AST_NODE_TYPES["LabeledStatement"] = "LabeledStatement";
    AST_NODE_TYPES["Literal"] = "Literal";
    AST_NODE_TYPES["LogicalExpression"] = "LogicalExpression";
    AST_NODE_TYPES["MemberExpression"] = "MemberExpression";
    AST_NODE_TYPES["MetaProperty"] = "MetaProperty";
    AST_NODE_TYPES["MethodDefinition"] = "MethodDefinition";
    AST_NODE_TYPES["NewExpression"] = "NewExpression";
    AST_NODE_TYPES["ObjectExpression"] = "ObjectExpression";
    AST_NODE_TYPES["ObjectPattern"] = "ObjectPattern";
    AST_NODE_TYPES["PrivateIdentifier"] = "PrivateIdentifier";
    AST_NODE_TYPES["Program"] = "Program";
    AST_NODE_TYPES["Property"] = "Property";
    AST_NODE_TYPES["PropertyDefinition"] = "PropertyDefinition";
    AST_NODE_TYPES["RestElement"] = "RestElement";
    AST_NODE_TYPES["ReturnStatement"] = "ReturnStatement";
    AST_NODE_TYPES["SequenceExpression"] = "SequenceExpression";
    AST_NODE_TYPES["SpreadElement"] = "SpreadElement";
    AST_NODE_TYPES["StaticBlock"] = "StaticBlock";
    AST_NODE_TYPES["Super"] = "Super";
    AST_NODE_TYPES["SwitchCase"] = "SwitchCase";
    AST_NODE_TYPES["SwitchStatement"] = "SwitchStatement";
    AST_NODE_TYPES["TaggedTemplateExpression"] = "TaggedTemplateExpression";
    AST_NODE_TYPES["TemplateElement"] = "TemplateElement";
    AST_NODE_TYPES["TemplateLiteral"] = "TemplateLiteral";
    AST_NODE_TYPES["ThisExpression"] = "ThisExpression";
    AST_NODE_TYPES["ThrowStatement"] = "ThrowStatement";
    AST_NODE_TYPES["TryStatement"] = "TryStatement";
    AST_NODE_TYPES["UnaryExpression"] = "UnaryExpression";
    AST_NODE_TYPES["UpdateExpression"] = "UpdateExpression";
    AST_NODE_TYPES["VariableDeclaration"] = "VariableDeclaration";
    AST_NODE_TYPES["VariableDeclarator"] = "VariableDeclarator";
    AST_NODE_TYPES["WhileStatement"] = "WhileStatement";
    AST_NODE_TYPES["WithStatement"] = "WithStatement";
    AST_NODE_TYPES["YieldExpression"] = "YieldExpression";
    AST_NODE_TYPES["TSAbstractAccessorProperty"] = "TSAbstractAccessorProperty";
    AST_NODE_TYPES["TSAbstractKeyword"] = "TSAbstractKeyword";
    AST_NODE_TYPES["TSAbstractMethodDefinition"] = "TSAbstractMethodDefinition";
    AST_NODE_TYPES["TSAbstractPropertyDefinition"] = "TSAbstractPropertyDefinition";
    AST_NODE_TYPES["TSAnyKeyword"] = "TSAnyKeyword";
    AST_NODE_TYPES["TSArrayType"] = "TSArrayType";
    AST_NODE_TYPES["TSAsExpression"] = "TSAsExpression";
    AST_NODE_TYPES["TSAsyncKeyword"] = "TSAsyncKeyword";
    AST_NODE_TYPES["TSBigIntKeyword"] = "TSBigIntKeyword";
    AST_NODE_TYPES["TSBooleanKeyword"] = "TSBooleanKeyword";
    AST_NODE_TYPES["TSCallSignatureDeclaration"] = "TSCallSignatureDeclaration";
    AST_NODE_TYPES["TSClassImplements"] = "TSClassImplements";
    AST_NODE_TYPES["TSConditionalType"] = "TSConditionalType";
    AST_NODE_TYPES["TSConstructorType"] = "TSConstructorType";
    AST_NODE_TYPES["TSConstructSignatureDeclaration"] = "TSConstructSignatureDeclaration";
    AST_NODE_TYPES["TSDeclareFunction"] = "TSDeclareFunction";
    AST_NODE_TYPES["TSDeclareKeyword"] = "TSDeclareKeyword";
    AST_NODE_TYPES["TSEmptyBodyFunctionExpression"] = "TSEmptyBodyFunctionExpression";
    AST_NODE_TYPES["TSEnumBody"] = "TSEnumBody";
    AST_NODE_TYPES["TSEnumDeclaration"] = "TSEnumDeclaration";
    AST_NODE_TYPES["TSEnumMember"] = "TSEnumMember";
    AST_NODE_TYPES["TSExportAssignment"] = "TSExportAssignment";
    AST_NODE_TYPES["TSExportKeyword"] = "TSExportKeyword";
    AST_NODE_TYPES["TSExternalModuleReference"] = "TSExternalModuleReference";
    AST_NODE_TYPES["TSFunctionType"] = "TSFunctionType";
    AST_NODE_TYPES["TSImportEqualsDeclaration"] = "TSImportEqualsDeclaration";
    AST_NODE_TYPES["TSImportType"] = "TSImportType";
    AST_NODE_TYPES["TSIndexedAccessType"] = "TSIndexedAccessType";
    AST_NODE_TYPES["TSIndexSignature"] = "TSIndexSignature";
    AST_NODE_TYPES["TSInferType"] = "TSInferType";
    AST_NODE_TYPES["TSInstantiationExpression"] = "TSInstantiationExpression";
    AST_NODE_TYPES["TSInterfaceBody"] = "TSInterfaceBody";
    AST_NODE_TYPES["TSInterfaceDeclaration"] = "TSInterfaceDeclaration";
    AST_NODE_TYPES["TSInterfaceHeritage"] = "TSInterfaceHeritage";
    AST_NODE_TYPES["TSIntersectionType"] = "TSIntersectionType";
    AST_NODE_TYPES["TSIntrinsicKeyword"] = "TSIntrinsicKeyword";
    AST_NODE_TYPES["TSLiteralType"] = "TSLiteralType";
    AST_NODE_TYPES["TSMappedType"] = "TSMappedType";
    AST_NODE_TYPES["TSMethodSignature"] = "TSMethodSignature";
    AST_NODE_TYPES["TSModuleBlock"] = "TSModuleBlock";
    AST_NODE_TYPES["TSModuleDeclaration"] = "TSModuleDeclaration";
    AST_NODE_TYPES["TSNamedTupleMember"] = "TSNamedTupleMember";
    AST_NODE_TYPES["TSNamespaceExportDeclaration"] = "TSNamespaceExportDeclaration";
    AST_NODE_TYPES["TSNeverKeyword"] = "TSNeverKeyword";
    AST_NODE_TYPES["TSNonNullExpression"] = "TSNonNullExpression";
    AST_NODE_TYPES["TSNullKeyword"] = "TSNullKeyword";
    AST_NODE_TYPES["TSNumberKeyword"] = "TSNumberKeyword";
    AST_NODE_TYPES["TSObjectKeyword"] = "TSObjectKeyword";
    AST_NODE_TYPES["TSOptionalType"] = "TSOptionalType";
    AST_NODE_TYPES["TSParameterProperty"] = "TSParameterProperty";
    AST_NODE_TYPES["TSPrivateKeyword"] = "TSPrivateKeyword";
    AST_NODE_TYPES["TSPropertySignature"] = "TSPropertySignature";
    AST_NODE_TYPES["TSProtectedKeyword"] = "TSProtectedKeyword";
    AST_NODE_TYPES["TSPublicKeyword"] = "TSPublicKeyword";
    AST_NODE_TYPES["TSQualifiedName"] = "TSQualifiedName";
    AST_NODE_TYPES["TSReadonlyKeyword"] = "TSReadonlyKeyword";
    AST_NODE_TYPES["TSRestType"] = "TSRestType";
    AST_NODE_TYPES["TSSatisfiesExpression"] = "TSSatisfiesExpression";
    AST_NODE_TYPES["TSStaticKeyword"] = "TSStaticKeyword";
    AST_NODE_TYPES["TSStringKeyword"] = "TSStringKeyword";
    AST_NODE_TYPES["TSSymbolKeyword"] = "TSSymbolKeyword";
    AST_NODE_TYPES["TSTemplateLiteralType"] = "TSTemplateLiteralType";
    AST_NODE_TYPES["TSThisType"] = "TSThisType";
    AST_NODE_TYPES["TSTupleType"] = "TSTupleType";
    AST_NODE_TYPES["TSTypeAliasDeclaration"] = "TSTypeAliasDeclaration";
    AST_NODE_TYPES["TSTypeAnnotation"] = "TSTypeAnnotation";
    AST_NODE_TYPES["TSTypeAssertion"] = "TSTypeAssertion";
    AST_NODE_TYPES["TSTypeLiteral"] = "TSTypeLiteral";
    AST_NODE_TYPES["TSTypeOperator"] = "TSTypeOperator";
    AST_NODE_TYPES["TSTypeParameter"] = "TSTypeParameter";
    AST_NODE_TYPES["TSTypeParameterDeclaration"] = "TSTypeParameterDeclaration";
    AST_NODE_TYPES["TSTypeParameterInstantiation"] = "TSTypeParameterInstantiation";
    AST_NODE_TYPES["TSTypePredicate"] = "TSTypePredicate";
    AST_NODE_TYPES["TSTypeQuery"] = "TSTypeQuery";
    AST_NODE_TYPES["TSTypeReference"] = "TSTypeReference";
    AST_NODE_TYPES["TSUndefinedKeyword"] = "TSUndefinedKeyword";
    AST_NODE_TYPES["TSUnionType"] = "TSUnionType";
    AST_NODE_TYPES["TSUnknownKeyword"] = "TSUnknownKeyword";
    AST_NODE_TYPES["TSVoidKeyword"] = "TSVoidKeyword";
  })(AST_NODE_TYPES || (exports.AST_NODE_TYPES = AST_NODE_TYPES = {}));
  var AST_TOKEN_TYPES;
  (function(AST_TOKEN_TYPES) {
    AST_TOKEN_TYPES["Boolean"] = "Boolean";
    AST_TOKEN_TYPES["Identifier"] = "Identifier";
    AST_TOKEN_TYPES["JSXIdentifier"] = "JSXIdentifier";
    AST_TOKEN_TYPES["PrivateIdentifier"] = "PrivateIdentifier";
    AST_TOKEN_TYPES["JSXText"] = "JSXText";
    AST_TOKEN_TYPES["Keyword"] = "Keyword";
    AST_TOKEN_TYPES["Null"] = "Null";
    AST_TOKEN_TYPES["Numeric"] = "Numeric";
    AST_TOKEN_TYPES["Punctuator"] = "Punctuator";
    AST_TOKEN_TYPES["RegularExpression"] = "RegularExpression";
    AST_TOKEN_TYPES["String"] = "String";
    AST_TOKEN_TYPES["Template"] = "Template";
    AST_TOKEN_TYPES["Block"] = "Block";
    AST_TOKEN_TYPES["Line"] = "Line";
  })(AST_TOKEN_TYPES || (exports.AST_TOKEN_TYPES = AST_TOKEN_TYPES = {}));
});

// node_modules/.pnpm/@typescript-eslint+types@8.76.0/node_modules/@typescript-eslint/types/dist/lib.js
var require_lib = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+types@8.76.0/node_modules/@typescript-eslint/types/dist/parser-options.js
var require_parser_options = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+types@8.76.0/node_modules/@typescript-eslint/types/dist/ts-estree.js
var require_ts_estree = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
  } : function(o, v) {
    o["default"] = v;
  });
  var __importStar = exports && exports.__importStar || function() {
    var ownKeys = function(o) {
      ownKeys = Object.getOwnPropertyNames || function(o) {
        var ar = [];
        for (var k in o)
          if (Object.prototype.hasOwnProperty.call(o, k))
            ar[ar.length] = k;
        return ar;
      };
      return ownKeys(o);
    };
    return function(mod) {
      if (mod && mod.__esModule)
        return mod;
      var result = {};
      if (mod != null) {
        for (var k = ownKeys(mod), i = 0;i < k.length; i++)
          if (k[i] !== "default")
            __createBinding(result, mod, k[i]);
      }
      __setModuleDefault(result, mod);
      return result;
    };
  }();
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TSESTree = undefined;
  exports.TSESTree = __importStar(require_ast_spec());
});

// node_modules/.pnpm/@typescript-eslint+types@8.76.0/node_modules/@typescript-eslint/types/dist/index.js
var require_dist = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __exportStar = exports && exports.__exportStar || function(m, exports2) {
    for (var p in m)
      if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p))
        __createBinding(exports2, m, p);
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.AST_TOKEN_TYPES = exports.AST_NODE_TYPES = undefined;
  var ast_spec_1 = require_ast_spec();
  Object.defineProperty(exports, "AST_NODE_TYPES", { enumerable: true, get: function() {
    return ast_spec_1.AST_NODE_TYPES;
  } });
  Object.defineProperty(exports, "AST_TOKEN_TYPES", { enumerable: true, get: function() {
    return ast_spec_1.AST_TOKEN_TYPES;
  } });
  __exportStar(require_lib(), exports);
  __exportStar(require_parser_options(), exports);
  __exportStar(require_ts_estree(), exports);
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-estree.js
var require_ts_estree2 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TSESTree = exports.AST_TOKEN_TYPES = exports.AST_NODE_TYPES = undefined;
  var types_1 = require_dist();
  Object.defineProperty(exports, "AST_NODE_TYPES", { enumerable: true, get: function() {
    return types_1.AST_NODE_TYPES;
  } });
  Object.defineProperty(exports, "AST_TOKEN_TYPES", { enumerable: true, get: function() {
    return types_1.AST_TOKEN_TYPES;
  } });
  Object.defineProperty(exports, "TSESTree", { enumerable: true, get: function() {
    return types_1.TSESTree;
  } });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ast-utils/predicates.js
var require_predicates2 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.isLoop = exports.isImportKeyword = exports.isTypeKeyword = exports.isAwaitKeyword = exports.isAwaitExpression = exports.isIdentifier = exports.isConstructor = exports.isClassOrTypeElement = exports.isTSConstructorType = exports.isTSFunctionType = exports.isFunctionOrFunctionType = exports.isFunctionType = exports.isFunction = exports.isVariableDeclarator = exports.isTypeAssertion = exports.isLogicalOrOperator = exports.isOptionalCallExpression = exports.isNotNonNullAssertionPunctuator = exports.isNonNullAssertionPunctuator = exports.isNotOptionalChainPunctuator = exports.isOptionalChainPunctuator = undefined;
  exports.isSetter = isSetter;
  var ts_estree_1 = require_ts_estree2();
  var helpers_1 = require_helpers();
  exports.isOptionalChainPunctuator = (0, helpers_1.isTokenOfTypeWithConditions)(ts_estree_1.AST_TOKEN_TYPES.Punctuator, { value: "?." });
  exports.isNotOptionalChainPunctuator = (0, helpers_1.isNotTokenOfTypeWithConditions)(ts_estree_1.AST_TOKEN_TYPES.Punctuator, { value: "?." });
  exports.isNonNullAssertionPunctuator = (0, helpers_1.isTokenOfTypeWithConditions)(ts_estree_1.AST_TOKEN_TYPES.Punctuator, { value: "!" });
  exports.isNotNonNullAssertionPunctuator = (0, helpers_1.isNotTokenOfTypeWithConditions)(ts_estree_1.AST_TOKEN_TYPES.Punctuator, { value: "!" });
  exports.isOptionalCallExpression = (0, helpers_1.isNodeOfTypeWithConditions)(ts_estree_1.AST_NODE_TYPES.CallExpression, { optional: true });
  exports.isLogicalOrOperator = (0, helpers_1.isNodeOfTypeWithConditions)(ts_estree_1.AST_NODE_TYPES.LogicalExpression, { operator: "||" });
  exports.isTypeAssertion = (0, helpers_1.isNodeOfTypes)([
    ts_estree_1.AST_NODE_TYPES.TSAsExpression,
    ts_estree_1.AST_NODE_TYPES.TSTypeAssertion
  ]);
  exports.isVariableDeclarator = (0, helpers_1.isNodeOfType)(ts_estree_1.AST_NODE_TYPES.VariableDeclarator);
  var functionTypes = [
    ts_estree_1.AST_NODE_TYPES.ArrowFunctionExpression,
    ts_estree_1.AST_NODE_TYPES.FunctionDeclaration,
    ts_estree_1.AST_NODE_TYPES.FunctionExpression
  ];
  exports.isFunction = (0, helpers_1.isNodeOfTypes)(functionTypes);
  var functionTypeTypes = [
    ts_estree_1.AST_NODE_TYPES.TSCallSignatureDeclaration,
    ts_estree_1.AST_NODE_TYPES.TSConstructorType,
    ts_estree_1.AST_NODE_TYPES.TSConstructSignatureDeclaration,
    ts_estree_1.AST_NODE_TYPES.TSDeclareFunction,
    ts_estree_1.AST_NODE_TYPES.TSEmptyBodyFunctionExpression,
    ts_estree_1.AST_NODE_TYPES.TSFunctionType,
    ts_estree_1.AST_NODE_TYPES.TSMethodSignature
  ];
  exports.isFunctionType = (0, helpers_1.isNodeOfTypes)(functionTypeTypes);
  exports.isFunctionOrFunctionType = (0, helpers_1.isNodeOfTypes)([
    ...functionTypes,
    ...functionTypeTypes
  ]);
  exports.isTSFunctionType = (0, helpers_1.isNodeOfType)(ts_estree_1.AST_NODE_TYPES.TSFunctionType);
  exports.isTSConstructorType = (0, helpers_1.isNodeOfType)(ts_estree_1.AST_NODE_TYPES.TSConstructorType);
  exports.isClassOrTypeElement = (0, helpers_1.isNodeOfTypes)([
    ts_estree_1.AST_NODE_TYPES.PropertyDefinition,
    ts_estree_1.AST_NODE_TYPES.FunctionExpression,
    ts_estree_1.AST_NODE_TYPES.MethodDefinition,
    ts_estree_1.AST_NODE_TYPES.TSAbstractPropertyDefinition,
    ts_estree_1.AST_NODE_TYPES.TSAbstractMethodDefinition,
    ts_estree_1.AST_NODE_TYPES.TSEmptyBodyFunctionExpression,
    ts_estree_1.AST_NODE_TYPES.TSIndexSignature,
    ts_estree_1.AST_NODE_TYPES.TSCallSignatureDeclaration,
    ts_estree_1.AST_NODE_TYPES.TSConstructSignatureDeclaration,
    ts_estree_1.AST_NODE_TYPES.TSMethodSignature,
    ts_estree_1.AST_NODE_TYPES.TSPropertySignature
  ]);
  exports.isConstructor = (0, helpers_1.isNodeOfTypeWithConditions)(ts_estree_1.AST_NODE_TYPES.MethodDefinition, { kind: "constructor" });
  function isSetter(node) {
    return !!node && (node.type === ts_estree_1.AST_NODE_TYPES.MethodDefinition || node.type === ts_estree_1.AST_NODE_TYPES.Property) && node.kind === "set";
  }
  exports.isIdentifier = (0, helpers_1.isNodeOfType)(ts_estree_1.AST_NODE_TYPES.Identifier);
  exports.isAwaitExpression = (0, helpers_1.isNodeOfType)(ts_estree_1.AST_NODE_TYPES.AwaitExpression);
  exports.isAwaitKeyword = (0, helpers_1.isTokenOfTypeWithConditions)(ts_estree_1.AST_TOKEN_TYPES.Identifier, { value: "await" });
  exports.isTypeKeyword = (0, helpers_1.isTokenOfTypeWithConditions)(ts_estree_1.AST_TOKEN_TYPES.Identifier, { value: "type" });
  exports.isImportKeyword = (0, helpers_1.isTokenOfTypeWithConditions)(ts_estree_1.AST_TOKEN_TYPES.Keyword, { value: "import" });
  exports.isLoop = (0, helpers_1.isNodeOfTypes)([
    ts_estree_1.AST_NODE_TYPES.DoWhileStatement,
    ts_estree_1.AST_NODE_TYPES.ForStatement,
    ts_estree_1.AST_NODE_TYPES.ForInStatement,
    ts_estree_1.AST_NODE_TYPES.ForOfStatement,
    ts_estree_1.AST_NODE_TYPES.WhileStatement
  ]);
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ast-utils/index.js
var require_ast_utils = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __exportStar = exports && exports.__exportStar || function(m, exports2) {
    for (var p in m)
      if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p))
        __createBinding(exports2, m, p);
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  __exportStar(require_eslint_utils2(), exports);
  __exportStar(require_helpers(), exports);
  __exportStar(require_misc(), exports);
  __exportStar(require_predicates2(), exports);
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/eslint-utils/deepMerge.js
var require_deepMerge = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.isObjectNotArray = isObjectNotArray;
  exports.deepMerge = deepMerge;
  function isObjectNotArray(obj) {
    return typeof obj === "object" && obj != null && !Array.isArray(obj);
  }
  function deepMerge(first = {}, second = {}) {
    const keys = new Set([...Object.keys(first), ...Object.keys(second)]);
    return Object.fromEntries([...keys].map((key) => {
      const firstHasKey = key in first;
      const secondHasKey = key in second;
      const firstValue = first[key];
      const secondValue = second[key];
      let value;
      if (firstHasKey && secondHasKey) {
        if (isObjectNotArray(firstValue) && isObjectNotArray(secondValue)) {
          value = deepMerge(firstValue, secondValue);
        } else {
          value = secondValue;
        }
      } else if (firstHasKey) {
        value = firstValue;
      } else {
        value = secondValue;
      }
      return [key, value];
    }));
  }
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/eslint-utils/applyDefault.js
var require_applyDefault = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.applyDefault = applyDefault;
  var deepMerge_1 = require_deepMerge();
  function applyDefault(defaultOptions, userOptions) {
    const options = structuredClone(defaultOptions);
    if (userOptions == null) {
      return options;
    }
    options.forEach((opt, i) => {
      if (userOptions[i] !== undefined) {
        const userOpt = userOptions[i];
        if ((0, deepMerge_1.isObjectNotArray)(userOpt) && (0, deepMerge_1.isObjectNotArray)(opt)) {
          options[i] = (0, deepMerge_1.deepMerge)(opt, userOpt);
        } else {
          options[i] = userOpt;
        }
      }
    });
    return options;
  }
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/eslint-utils/parserSeemsToBeTSESLint.js
var require_parserSeemsToBeTSESLint = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.parserSeemsToBeTSESLint = parserSeemsToBeTSESLint;
  function parserSeemsToBeTSESLint(parser) {
    return !!parser && /(?:typescript-eslint|\.\.)[\w/\\]*parser/.test(parser);
  }
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/eslint-utils/getParserServices.js
var require_getParserServices = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.getParserServices = getParserServices;
  var parserSeemsToBeTSESLint_1 = require_parserSeemsToBeTSESLint();
  var ERROR_MESSAGE_REQUIRES_PARSER_SERVICES = "You have used a rule which requires type information, but don't have parserOptions set to generate type information for this file. See https://tseslint.com/typed-linting for enabling linting with type information.";
  var ERROR_MESSAGE_UNKNOWN_PARSER = 'Note: detected a parser other than @typescript-eslint/parser. Make sure the parser is configured to forward "parserOptions.project" to @typescript-eslint/parser.';
  function getParserServices(context, allowWithoutFullTypeInformation = false) {
    const parser = context.parserPath || context.languageOptions.parser?.meta?.name;
    if (context.sourceCode.parserServices?.esTreeNodeToTSNodeMap == null || context.sourceCode.parserServices.tsNodeToESTreeNodeMap == null) {
      throwError(parser);
    }
    if (context.sourceCode.parserServices.program == null && !allowWithoutFullTypeInformation) {
      throwError(parser);
    }
    return context.sourceCode.parserServices;
  }
  function throwError(parser) {
    const messages = [
      ERROR_MESSAGE_REQUIRES_PARSER_SERVICES,
      `Parser: ${parser || "(unknown)"}`,
      !(0, parserSeemsToBeTSESLint_1.parserSeemsToBeTSESLint)(parser) && ERROR_MESSAGE_UNKNOWN_PARSER
    ].filter(Boolean);
    throw new Error(messages.join(`
`));
  }
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/eslint-utils/InferTypesFromRule.js
var require_InferTypesFromRule = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/eslint-utils/nullThrows.js
var require_nullThrows = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.NullThrowsReasons = undefined;
  exports.nullThrows = nullThrows;
  exports.NullThrowsReasons = {
    MissingParent: "Expected node to have a parent.",
    MissingToken: (token, thing) => `Expected to find a ${token} for the ${thing}.`
  };
  function nullThrows(value, message) {
    if (value == null) {
      throw new Error(`Non-null Assertion Failed: ${message}`);
    }
    return value;
  }
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/eslint-utils/RuleCreator.js
var require_RuleCreator = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.RuleCreator = RuleCreator;
  var applyDefault_1 = require_applyDefault();
  function RuleCreator(urlCreator) {
    return function createNamedRule({ meta, name, ...rule }) {
      const ruleWithDocs = createRule({
        meta: {
          ...meta,
          docs: {
            ...meta.docs,
            url: urlCreator(name)
          }
        },
        name,
        ...rule
      });
      return ruleWithDocs;
    };
  }
  function createRule({
    create,
    defaultOptions,
    meta,
    name
  }) {
    const resolvedDefaultOptions = meta.defaultOptions ?? defaultOptions ?? [];
    return {
      create(context) {
        const optionsWithDefault = (0, applyDefault_1.applyDefault)(resolvedDefaultOptions, context.options);
        return create(context, optionsWithDefault);
      },
      defaultOptions,
      meta,
      name
    };
  }
  RuleCreator.withoutDocs = function withoutDocs(args) {
    return createRule(args);
  };
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/eslint-utils/index.js
var require_eslint_utils3 = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __exportStar = exports && exports.__exportStar || function(m, exports2) {
    for (var p in m)
      if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p))
        __createBinding(exports2, m, p);
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  __exportStar(require_applyDefault(), exports);
  __exportStar(require_deepMerge(), exports);
  __exportStar(require_getParserServices(), exports);
  __exportStar(require_InferTypesFromRule(), exports);
  __exportStar(require_nullThrows(), exports);
  __exportStar(require_RuleCreator(), exports);
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/json-schema.js
var require_json_schema = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/AST.js
var require_AST = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/Config.js
var require_Config = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/eslint/FlatESLint.js
var require_FlatESLint = __commonJS(function(exports) {
  var __importDefault = exports && exports.__importDefault || function(mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.FlatESLint = undefined;
  var eslint_1 = __require("eslint");
  var use_at_your_own_risk_1 = __importDefault(__require("eslint/use-at-your-own-risk"));

  class FlatESLint extends (use_at_your_own_risk_1.default.FlatESLint ?? eslint_1.ESLint) {
  }
  exports.FlatESLint = FlatESLint;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/eslint/LegacyESLint.js
var require_LegacyESLint = __commonJS(function(exports) {
  var __importDefault = exports && exports.__importDefault || function(mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.LegacyESLint = undefined;
  var eslint_1 = __require("eslint");
  var use_at_your_own_risk_1 = __importDefault(__require("eslint/use-at-your-own-risk"));
  function throwMissingLegacyESLintError() {
    throw new Error("LegacyESLint is not available with the current version of ESLint.");
  }

  class MissingLegacyESLint {
    static configType = "eslintrc";
    static version = eslint_1.ESLint.version;
    constructor() {
      throwMissingLegacyESLintError();
    }
    static getErrorResults() {
      throwMissingLegacyESLintError();
    }
    static outputFixes() {
      throwMissingLegacyESLintError();
    }
  }

  class LegacyESLint extends (use_at_your_own_risk_1.default.LegacyESLint ?? MissingLegacyESLint) {
  }
  exports.LegacyESLint = LegacyESLint;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/ESLint.js
var require_ESLint = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.LegacyESLint = exports.ESLint = exports.FlatESLint = undefined;
  var FlatESLint_1 = require_FlatESLint();
  Object.defineProperty(exports, "FlatESLint", { enumerable: true, get: function() {
    return FlatESLint_1.FlatESLint;
  } });
  var FlatESLint_2 = require_FlatESLint();
  Object.defineProperty(exports, "ESLint", { enumerable: true, get: function() {
    return FlatESLint_2.FlatESLint;
  } });
  var LegacyESLint_1 = require_LegacyESLint();
  Object.defineProperty(exports, "LegacyESLint", { enumerable: true, get: function() {
    return LegacyESLint_1.LegacyESLint;
  } });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/Linter.js
var require_Linter = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.Linter = undefined;
  var eslint_1 = __require("eslint");

  class Linter extends eslint_1.Linter {
  }
  exports.Linter = Linter;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/Parser.js
var require_Parser = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/ParserOptions.js
var require_ParserOptions = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/Processor.js
var require_Processor = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/Rule.js
var require_Rule = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/RuleTester.js
var require_RuleTester = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.RuleTester = undefined;
  var eslint_1 = __require("eslint");

  class RuleTester extends eslint_1.RuleTester {
  }
  exports.RuleTester = RuleTester;
});

// node_modules/.pnpm/eslint-visitor-keys@5.0.1/node_modules/eslint-visitor-keys/dist/eslint-visitor-keys.cjs
var require_eslint_visitor_keys2 = __commonJS(function(exports) {
  var KEYS = {
    ArrayExpression: ["elements"],
    ArrayPattern: ["elements"],
    ArrowFunctionExpression: ["params", "body"],
    AssignmentExpression: ["left", "right"],
    AssignmentPattern: ["left", "right"],
    AwaitExpression: ["argument"],
    BinaryExpression: ["left", "right"],
    BlockStatement: ["body"],
    BreakStatement: ["label"],
    CallExpression: ["callee", "arguments"],
    CatchClause: ["param", "body"],
    ChainExpression: ["expression"],
    ClassBody: ["body"],
    ClassDeclaration: ["id", "superClass", "body"],
    ClassExpression: ["id", "superClass", "body"],
    ConditionalExpression: ["test", "consequent", "alternate"],
    ContinueStatement: ["label"],
    DebuggerStatement: [],
    DoWhileStatement: ["body", "test"],
    EmptyStatement: [],
    ExperimentalRestProperty: ["argument"],
    ExperimentalSpreadProperty: ["argument"],
    ExportAllDeclaration: ["exported", "source", "attributes"],
    ExportDefaultDeclaration: ["declaration"],
    ExportNamedDeclaration: [
      "declaration",
      "specifiers",
      "source",
      "attributes"
    ],
    ExportSpecifier: ["local", "exported"],
    ExpressionStatement: ["expression"],
    ForInStatement: ["left", "right", "body"],
    ForOfStatement: ["left", "right", "body"],
    ForStatement: ["init", "test", "update", "body"],
    FunctionDeclaration: ["id", "params", "body"],
    FunctionExpression: ["id", "params", "body"],
    Identifier: [],
    IfStatement: ["test", "consequent", "alternate"],
    ImportAttribute: ["key", "value"],
    ImportDeclaration: ["specifiers", "source", "attributes"],
    ImportDefaultSpecifier: ["local"],
    ImportExpression: ["source", "options"],
    ImportNamespaceSpecifier: ["local"],
    ImportSpecifier: ["imported", "local"],
    JSXAttribute: ["name", "value"],
    JSXClosingElement: ["name"],
    JSXClosingFragment: [],
    JSXElement: ["openingElement", "children", "closingElement"],
    JSXEmptyExpression: [],
    JSXExpressionContainer: ["expression"],
    JSXFragment: ["openingFragment", "children", "closingFragment"],
    JSXIdentifier: [],
    JSXMemberExpression: ["object", "property"],
    JSXNamespacedName: ["namespace", "name"],
    JSXOpeningElement: ["name", "attributes"],
    JSXOpeningFragment: [],
    JSXSpreadAttribute: ["argument"],
    JSXSpreadChild: ["expression"],
    JSXText: [],
    LabeledStatement: ["label", "body"],
    Literal: [],
    LogicalExpression: ["left", "right"],
    MemberExpression: ["object", "property"],
    MetaProperty: ["meta", "property"],
    MethodDefinition: ["key", "value"],
    NewExpression: ["callee", "arguments"],
    ObjectExpression: ["properties"],
    ObjectPattern: ["properties"],
    PrivateIdentifier: [],
    Program: ["body"],
    Property: ["key", "value"],
    PropertyDefinition: ["key", "value"],
    RestElement: ["argument"],
    ReturnStatement: ["argument"],
    SequenceExpression: ["expressions"],
    SpreadElement: ["argument"],
    StaticBlock: ["body"],
    Super: [],
    SwitchCase: ["test", "consequent"],
    SwitchStatement: ["discriminant", "cases"],
    TaggedTemplateExpression: ["tag", "quasi"],
    TemplateElement: [],
    TemplateLiteral: ["quasis", "expressions"],
    ThisExpression: [],
    ThrowStatement: ["argument"],
    TryStatement: ["block", "handler", "finalizer"],
    UnaryExpression: ["argument"],
    UpdateExpression: ["argument"],
    VariableDeclaration: ["declarations"],
    VariableDeclarator: ["id", "init"],
    WhileStatement: ["test", "body"],
    WithStatement: ["object", "body"],
    YieldExpression: ["argument"]
  };
  var NODE_TYPES = Object.keys(KEYS);
  for (const type of NODE_TYPES) {
    Object.freeze(KEYS[type]);
  }
  Object.freeze(KEYS);
  var KEY_BLACKLIST = new Set([
    "parent",
    "leadingComments",
    "trailingComments"
  ]);
  function filterKey(key) {
    return !KEY_BLACKLIST.has(key) && key[0] !== "_";
  }
  function getKeys(node) {
    return Object.keys(node).filter(filterKey);
  }
  function unionWith(additionalKeys) {
    const retv = Object.assign({}, KEYS);
    for (const type of Object.keys(additionalKeys)) {
      if (Object.hasOwn(retv, type)) {
        const keys = new Set(additionalKeys[type]);
        for (const key of retv[type]) {
          keys.add(key);
        }
        retv[type] = Object.freeze(Array.from(keys));
      } else {
        retv[type] = Object.freeze(Array.from(additionalKeys[type]));
      }
    }
    return Object.freeze(retv);
  }
  exports.KEYS = KEYS;
  exports.getKeys = getKeys;
  exports.unionWith = unionWith;
});

// node_modules/.pnpm/@typescript-eslint+visitor-keys@8.76.0/node_modules/@typescript-eslint/visitor-keys/dist/get-keys.js
var require_get_keys = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.getKeys = undefined;
  var eslint_visitor_keys_1 = require_eslint_visitor_keys2();
  exports.getKeys = eslint_visitor_keys_1.getKeys;
});

// node_modules/.pnpm/@typescript-eslint+visitor-keys@8.76.0/node_modules/@typescript-eslint/visitor-keys/dist/visitor-keys.js
var require_visitor_keys = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
  } : function(o, v) {
    o["default"] = v;
  });
  var __importStar = exports && exports.__importStar || function() {
    var ownKeys = function(o) {
      ownKeys = Object.getOwnPropertyNames || function(o) {
        var ar = [];
        for (var k in o)
          if (Object.prototype.hasOwnProperty.call(o, k))
            ar[ar.length] = k;
        return ar;
      };
      return ownKeys(o);
    };
    return function(mod) {
      if (mod && mod.__esModule)
        return mod;
      var result = {};
      if (mod != null) {
        for (var k = ownKeys(mod), i = 0;i < k.length; i++)
          if (k[i] !== "default")
            __createBinding(result, mod, k[i]);
      }
      __setModuleDefault(result, mod);
      return result;
    };
  }();
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.visitorKeys = undefined;
  var eslintVisitorKeys = __importStar(require_eslint_visitor_keys2());
  var SharedVisitorKeys = (() => {
    const FunctionType = ["typeParameters", "params", "returnType"];
    const AnonymousFunction = [...FunctionType, "body"];
    const AbstractPropertyDefinition = [
      "decorators",
      "key",
      "typeAnnotation"
    ];
    return {
      AbstractPropertyDefinition: ["decorators", "key", "typeAnnotation"],
      AnonymousFunction,
      AsExpression: ["expression", "typeAnnotation"],
      ClassDeclaration: [
        "decorators",
        "id",
        "typeParameters",
        "superClass",
        "superTypeArguments",
        "implements",
        "body"
      ],
      Function: ["id", ...AnonymousFunction],
      FunctionType,
      PropertyDefinition: [...AbstractPropertyDefinition, "value"]
    };
  })();
  var additionalKeys = {
    AccessorProperty: SharedVisitorKeys.PropertyDefinition,
    ArrayPattern: ["decorators", "elements", "typeAnnotation"],
    ArrowFunctionExpression: SharedVisitorKeys.AnonymousFunction,
    AssignmentPattern: ["decorators", "left", "right", "typeAnnotation"],
    CallExpression: ["callee", "typeArguments", "arguments"],
    ClassDeclaration: SharedVisitorKeys.ClassDeclaration,
    ClassExpression: SharedVisitorKeys.ClassDeclaration,
    Decorator: ["expression"],
    ExportAllDeclaration: ["exported", "source", "attributes"],
    ExportNamedDeclaration: ["declaration", "specifiers", "source", "attributes"],
    FunctionDeclaration: SharedVisitorKeys.Function,
    FunctionExpression: SharedVisitorKeys.Function,
    Identifier: ["decorators", "typeAnnotation"],
    ImportAttribute: ["key", "value"],
    ImportDeclaration: ["specifiers", "source", "attributes"],
    ImportExpression: ["source", "options"],
    JSXClosingFragment: [],
    JSXOpeningElement: ["name", "typeArguments", "attributes"],
    JSXOpeningFragment: [],
    JSXSpreadChild: ["expression"],
    MethodDefinition: ["decorators", "key", "value"],
    NewExpression: ["callee", "typeArguments", "arguments"],
    ObjectPattern: ["decorators", "properties", "typeAnnotation"],
    PropertyDefinition: SharedVisitorKeys.PropertyDefinition,
    RestElement: ["decorators", "argument", "typeAnnotation"],
    StaticBlock: ["body"],
    TaggedTemplateExpression: ["tag", "typeArguments", "quasi"],
    TSAbstractAccessorProperty: SharedVisitorKeys.AbstractPropertyDefinition,
    TSAbstractKeyword: [],
    TSAbstractMethodDefinition: ["key", "value"],
    TSAbstractPropertyDefinition: SharedVisitorKeys.AbstractPropertyDefinition,
    TSAnyKeyword: [],
    TSArrayType: ["elementType"],
    TSAsExpression: SharedVisitorKeys.AsExpression,
    TSAsyncKeyword: [],
    TSBigIntKeyword: [],
    TSBooleanKeyword: [],
    TSCallSignatureDeclaration: SharedVisitorKeys.FunctionType,
    TSClassImplements: ["expression", "typeArguments"],
    TSConditionalType: ["checkType", "extendsType", "trueType", "falseType"],
    TSConstructorType: SharedVisitorKeys.FunctionType,
    TSConstructSignatureDeclaration: SharedVisitorKeys.FunctionType,
    TSDeclareFunction: SharedVisitorKeys.Function,
    TSDeclareKeyword: [],
    TSEmptyBodyFunctionExpression: ["id", ...SharedVisitorKeys.FunctionType],
    TSEnumBody: ["members"],
    TSEnumDeclaration: ["id", "body"],
    TSEnumMember: ["id", "initializer"],
    TSExportAssignment: ["expression"],
    TSExportKeyword: [],
    TSExternalModuleReference: ["expression"],
    TSFunctionType: SharedVisitorKeys.FunctionType,
    TSImportEqualsDeclaration: ["id", "moduleReference"],
    TSImportType: ["source", "options", "qualifier", "typeArguments"],
    TSIndexedAccessType: ["objectType", "indexType"],
    TSIndexSignature: ["parameters", "typeAnnotation"],
    TSInferType: ["typeParameter"],
    TSInstantiationExpression: ["expression", "typeArguments"],
    TSInterfaceBody: ["body"],
    TSInterfaceDeclaration: ["id", "typeParameters", "extends", "body"],
    TSInterfaceHeritage: ["expression", "typeArguments"],
    TSIntersectionType: ["types"],
    TSIntrinsicKeyword: [],
    TSLiteralType: ["literal"],
    TSMappedType: ["key", "constraint", "nameType", "typeAnnotation"],
    TSMethodSignature: ["key", "typeParameters", "params", "returnType"],
    TSModuleBlock: ["body"],
    TSModuleDeclaration: ["id", "body"],
    TSNamedTupleMember: ["label", "elementType"],
    TSNamespaceExportDeclaration: ["id"],
    TSNeverKeyword: [],
    TSNonNullExpression: ["expression"],
    TSNullKeyword: [],
    TSNumberKeyword: [],
    TSObjectKeyword: [],
    TSOptionalType: ["typeAnnotation"],
    TSParameterProperty: ["decorators", "parameter"],
    TSPrivateKeyword: [],
    TSPropertySignature: ["key", "typeAnnotation"],
    TSProtectedKeyword: [],
    TSPublicKeyword: [],
    TSQualifiedName: ["left", "right"],
    TSReadonlyKeyword: [],
    TSRestType: ["typeAnnotation"],
    TSSatisfiesExpression: SharedVisitorKeys.AsExpression,
    TSStaticKeyword: [],
    TSStringKeyword: [],
    TSSymbolKeyword: [],
    TSTemplateLiteralType: ["quasis", "types"],
    TSThisType: [],
    TSTupleType: ["elementTypes"],
    TSTypeAliasDeclaration: ["id", "typeParameters", "typeAnnotation"],
    TSTypeAnnotation: ["typeAnnotation"],
    TSTypeAssertion: ["typeAnnotation", "expression"],
    TSTypeLiteral: ["members"],
    TSTypeOperator: ["typeAnnotation"],
    TSTypeParameter: ["name", "constraint", "default"],
    TSTypeParameterDeclaration: ["params"],
    TSTypeParameterInstantiation: ["params"],
    TSTypePredicate: ["parameterName", "typeAnnotation"],
    TSTypeQuery: ["exprName", "typeArguments"],
    TSTypeReference: ["typeName", "typeArguments"],
    TSUndefinedKeyword: [],
    TSUnionType: ["types"],
    TSUnknownKeyword: [],
    TSVoidKeyword: []
  };
  exports.visitorKeys = eslintVisitorKeys.unionWith(additionalKeys);
});

// node_modules/.pnpm/@typescript-eslint+visitor-keys@8.76.0/node_modules/@typescript-eslint/visitor-keys/dist/index.js
var require_dist2 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.visitorKeys = exports.getKeys = undefined;
  var get_keys_1 = require_get_keys();
  Object.defineProperty(exports, "getKeys", { enumerable: true, get: function() {
    return get_keys_1.getKeys;
  } });
  var visitor_keys_1 = require_visitor_keys();
  Object.defineProperty(exports, "visitorKeys", { enumerable: true, get: function() {
    return visitor_keys_1.visitorKeys;
  } });
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/assert.js
var require_assert = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.assert = assert;
  function assert(value, message) {
    if (value == null) {
      throw new Error(message);
    }
  }
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/ID.js
var require_ID = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.createIdGenerator = createIdGenerator;
  exports.resetIds = resetIds;
  var ID_CACHE = new Map;
  var NEXT_KEY = 0;
  function createIdGenerator() {
    const key = NEXT_KEY += 1;
    ID_CACHE.set(key, 0);
    return () => {
      const current = ID_CACHE.get(key) ?? 0;
      const next = current + 1;
      ID_CACHE.set(key, next);
      return next;
    };
  }
  function resetIds() {
    ID_CACHE.clear();
  }
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/DefinitionBase.js
var require_DefinitionBase = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.DefinitionBase = undefined;
  var ID_1 = require_ID();
  var generator = (0, ID_1.createIdGenerator)();

  class DefinitionBase {
    $id = generator();
    type;
    name;
    node;
    parent;
    constructor(type, name, node, parent) {
      this.type = type;
      this.name = name;
      this.node = node;
      this.parent = parent;
    }
  }
  exports.DefinitionBase = DefinitionBase;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/DefinitionType.js
var require_DefinitionType = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.DefinitionType = undefined;
  var DefinitionType;
  (function(DefinitionType) {
    DefinitionType["CatchClause"] = "CatchClause";
    DefinitionType["ClassName"] = "ClassName";
    DefinitionType["FunctionName"] = "FunctionName";
    DefinitionType["ImplicitGlobalVariable"] = "ImplicitGlobalVariable";
    DefinitionType["ImportBinding"] = "ImportBinding";
    DefinitionType["Parameter"] = "Parameter";
    DefinitionType["TSEnumName"] = "TSEnumName";
    DefinitionType["TSEnumMember"] = "TSEnumMemberName";
    DefinitionType["TSModuleName"] = "TSModuleName";
    DefinitionType["Type"] = "Type";
    DefinitionType["Variable"] = "Variable";
  })(DefinitionType || (exports.DefinitionType = DefinitionType = {}));
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/CatchClauseDefinition.js
var require_CatchClauseDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.CatchClauseDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class CatchClauseDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = false;
    isVariableDefinition = true;
    constructor(name, node) {
      super(DefinitionType_1.DefinitionType.CatchClause, name, node, null);
    }
  }
  exports.CatchClauseDefinition = CatchClauseDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/ClassNameDefinition.js
var require_ClassNameDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ClassNameDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class ClassNameDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = true;
    isVariableDefinition = true;
    constructor(name, node) {
      super(DefinitionType_1.DefinitionType.ClassName, name, node, null);
    }
  }
  exports.ClassNameDefinition = ClassNameDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/Definition.js
var require_Definition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/FunctionNameDefinition.js
var require_FunctionNameDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.FunctionNameDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class FunctionNameDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = false;
    isVariableDefinition = true;
    constructor(name, node) {
      super(DefinitionType_1.DefinitionType.FunctionName, name, node, null);
    }
  }
  exports.FunctionNameDefinition = FunctionNameDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/ImplicitGlobalVariableDefinition.js
var require_ImplicitGlobalVariableDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ImplicitGlobalVariableDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class ImplicitGlobalVariableDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = false;
    isVariableDefinition = true;
    constructor(name, node) {
      super(DefinitionType_1.DefinitionType.ImplicitGlobalVariable, name, node, null);
    }
  }
  exports.ImplicitGlobalVariableDefinition = ImplicitGlobalVariableDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/ImportBindingDefinition.js
var require_ImportBindingDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ImportBindingDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class ImportBindingDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = true;
    isVariableDefinition = true;
    constructor(name, node, decl) {
      super(DefinitionType_1.DefinitionType.ImportBinding, name, node, decl);
    }
  }
  exports.ImportBindingDefinition = ImportBindingDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/ParameterDefinition.js
var require_ParameterDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ParameterDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class ParameterDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = false;
    isVariableDefinition = true;
    rest;
    constructor(name, node, rest) {
      super(DefinitionType_1.DefinitionType.Parameter, name, node, null);
      this.rest = rest;
    }
  }
  exports.ParameterDefinition = ParameterDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/TSEnumMemberDefinition.js
var require_TSEnumMemberDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TSEnumMemberDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class TSEnumMemberDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = true;
    isVariableDefinition = true;
    constructor(name, node) {
      super(DefinitionType_1.DefinitionType.TSEnumMember, name, node, null);
    }
  }
  exports.TSEnumMemberDefinition = TSEnumMemberDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/TSEnumNameDefinition.js
var require_TSEnumNameDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TSEnumNameDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class TSEnumNameDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = true;
    isVariableDefinition = true;
    constructor(name, node) {
      super(DefinitionType_1.DefinitionType.TSEnumName, name, node, null);
    }
  }
  exports.TSEnumNameDefinition = TSEnumNameDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/TSModuleNameDefinition.js
var require_TSModuleNameDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TSModuleNameDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class TSModuleNameDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = true;
    isVariableDefinition = true;
    constructor(name, node) {
      super(DefinitionType_1.DefinitionType.TSModuleName, name, node, null);
    }
  }
  exports.TSModuleNameDefinition = TSModuleNameDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/TypeDefinition.js
var require_TypeDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TypeDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class TypeDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = true;
    isVariableDefinition = false;
    constructor(name, node) {
      super(DefinitionType_1.DefinitionType.Type, name, node, null);
    }
  }
  exports.TypeDefinition = TypeDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/VariableDefinition.js
var require_VariableDefinition = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.VariableDefinition = undefined;
  var DefinitionBase_1 = require_DefinitionBase();
  var DefinitionType_1 = require_DefinitionType();

  class VariableDefinition extends DefinitionBase_1.DefinitionBase {
    isTypeDefinition = false;
    isVariableDefinition = true;
    constructor(name, node, decl) {
      super(DefinitionType_1.DefinitionType.Variable, name, node, decl);
    }
  }
  exports.VariableDefinition = VariableDefinition;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/definition/index.js
var require_definition = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __exportStar = exports && exports.__exportStar || function(m, exports2) {
    for (var p in m)
      if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p))
        __createBinding(exports2, m, p);
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  __exportStar(require_CatchClauseDefinition(), exports);
  __exportStar(require_ClassNameDefinition(), exports);
  __exportStar(require_Definition(), exports);
  __exportStar(require_DefinitionType(), exports);
  __exportStar(require_FunctionNameDefinition(), exports);
  __exportStar(require_ImplicitGlobalVariableDefinition(), exports);
  __exportStar(require_ImportBindingDefinition(), exports);
  __exportStar(require_ParameterDefinition(), exports);
  __exportStar(require_TSEnumMemberDefinition(), exports);
  __exportStar(require_TSEnumNameDefinition(), exports);
  __exportStar(require_TSModuleNameDefinition(), exports);
  __exportStar(require_TypeDefinition(), exports);
  __exportStar(require_VariableDefinition(), exports);
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/base-config.js
var require_base_config = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TYPE_VALUE = exports.VALUE = exports.TYPE = undefined;
  exports.TYPE = Object.freeze({
    eslintImplicitGlobalSetting: "readonly",
    isTypeVariable: true,
    isValueVariable: false
  });
  exports.VALUE = Object.freeze({
    eslintImplicitGlobalSetting: "readonly",
    isTypeVariable: false,
    isValueVariable: true
  });
  exports.TYPE_VALUE = Object.freeze({
    eslintImplicitGlobalSetting: "readonly",
    isTypeVariable: true,
    isValueVariable: true
  });
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/decorators.js
var require_decorators = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.decorators = undefined;
  var base_config_1 = require_base_config();
  exports.decorators = {
    libs: [],
    variables: [
      ["ClassMemberDecoratorContext", base_config_1.TYPE],
      ["DecoratorContext", base_config_1.TYPE],
      ["DecoratorMetadataObject", base_config_1.TYPE],
      ["DecoratorMetadata", base_config_1.TYPE],
      ["ClassDecoratorContext", base_config_1.TYPE],
      ["ClassMethodDecoratorContext", base_config_1.TYPE],
      ["ClassGetterDecoratorContext", base_config_1.TYPE],
      ["ClassSetterDecoratorContext", base_config_1.TYPE],
      ["ClassAccessorDecoratorContext", base_config_1.TYPE],
      ["ClassAccessorDecoratorTarget", base_config_1.TYPE],
      ["ClassAccessorDecoratorResult", base_config_1.TYPE],
      ["ClassFieldDecoratorContext", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/decorators.legacy.js
var require_decorators_legacy = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.decorators_legacy = undefined;
  var base_config_1 = require_base_config();
  exports.decorators_legacy = {
    libs: [],
    variables: [
      ["ClassDecorator", base_config_1.TYPE],
      ["PropertyDecorator", base_config_1.TYPE],
      ["MethodDecorator", base_config_1.TYPE],
      ["ParameterDecorator", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es5.js
var require_es5 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es5 = undefined;
  var base_config_1 = require_base_config();
  var decorators_1 = require_decorators();
  var decorators_legacy_1 = require_decorators_legacy();
  exports.es5 = {
    libs: [decorators_1.decorators, decorators_legacy_1.decorators_legacy],
    variables: [
      ["Symbol", base_config_1.TYPE],
      ["PropertyKey", base_config_1.TYPE],
      ["PropertyDescriptor", base_config_1.TYPE],
      ["PropertyDescriptorMap", base_config_1.TYPE],
      ["Object", base_config_1.TYPE_VALUE],
      ["ObjectConstructor", base_config_1.TYPE],
      ["Function", base_config_1.TYPE_VALUE],
      ["FunctionConstructor", base_config_1.TYPE],
      ["ThisParameterType", base_config_1.TYPE],
      ["OmitThisParameter", base_config_1.TYPE],
      ["CallableFunction", base_config_1.TYPE],
      ["NewableFunction", base_config_1.TYPE],
      ["IArguments", base_config_1.TYPE],
      ["String", base_config_1.TYPE_VALUE],
      ["StringConstructor", base_config_1.TYPE],
      ["Boolean", base_config_1.TYPE_VALUE],
      ["BooleanConstructor", base_config_1.TYPE],
      ["Number", base_config_1.TYPE_VALUE],
      ["NumberConstructor", base_config_1.TYPE],
      ["TemplateStringsArray", base_config_1.TYPE],
      ["ImportMeta", base_config_1.TYPE],
      ["ImportCallOptions", base_config_1.TYPE],
      ["ImportAssertions", base_config_1.TYPE],
      ["ImportAttributes", base_config_1.TYPE],
      ["Math", base_config_1.TYPE_VALUE],
      ["Date", base_config_1.TYPE_VALUE],
      ["DateConstructor", base_config_1.TYPE],
      ["RegExpMatchArray", base_config_1.TYPE],
      ["RegExpExecArray", base_config_1.TYPE],
      ["RegExp", base_config_1.TYPE_VALUE],
      ["RegExpConstructor", base_config_1.TYPE],
      ["Error", base_config_1.TYPE_VALUE],
      ["ErrorConstructor", base_config_1.TYPE],
      ["EvalError", base_config_1.TYPE_VALUE],
      ["EvalErrorConstructor", base_config_1.TYPE],
      ["RangeError", base_config_1.TYPE_VALUE],
      ["RangeErrorConstructor", base_config_1.TYPE],
      ["ReferenceError", base_config_1.TYPE_VALUE],
      ["ReferenceErrorConstructor", base_config_1.TYPE],
      ["SyntaxError", base_config_1.TYPE_VALUE],
      ["SyntaxErrorConstructor", base_config_1.TYPE],
      ["TypeError", base_config_1.TYPE_VALUE],
      ["TypeErrorConstructor", base_config_1.TYPE],
      ["URIError", base_config_1.TYPE_VALUE],
      ["URIErrorConstructor", base_config_1.TYPE],
      ["JSON", base_config_1.TYPE_VALUE],
      ["ReadonlyArray", base_config_1.TYPE],
      ["ConcatArray", base_config_1.TYPE],
      ["Array", base_config_1.TYPE_VALUE],
      ["ArrayConstructor", base_config_1.TYPE],
      ["TypedPropertyDescriptor", base_config_1.TYPE],
      ["PromiseConstructorLike", base_config_1.TYPE],
      ["PromiseLike", base_config_1.TYPE],
      ["Promise", base_config_1.TYPE],
      ["Awaited", base_config_1.TYPE],
      ["ArrayLike", base_config_1.TYPE],
      ["Partial", base_config_1.TYPE],
      ["Required", base_config_1.TYPE],
      ["Readonly", base_config_1.TYPE],
      ["Pick", base_config_1.TYPE],
      ["Record", base_config_1.TYPE],
      ["Exclude", base_config_1.TYPE],
      ["Extract", base_config_1.TYPE],
      ["Omit", base_config_1.TYPE],
      ["NonNullable", base_config_1.TYPE],
      ["Parameters", base_config_1.TYPE],
      ["ConstructorParameters", base_config_1.TYPE],
      ["ReturnType", base_config_1.TYPE],
      ["InstanceType", base_config_1.TYPE],
      ["Uppercase", base_config_1.TYPE],
      ["Lowercase", base_config_1.TYPE],
      ["Capitalize", base_config_1.TYPE],
      ["Uncapitalize", base_config_1.TYPE],
      ["NoInfer", base_config_1.TYPE],
      ["ThisType", base_config_1.TYPE],
      ["WeakKeyTypes", base_config_1.TYPE],
      ["WeakKey", base_config_1.TYPE],
      ["ArrayBuffer", base_config_1.TYPE_VALUE],
      ["ArrayBufferTypes", base_config_1.TYPE],
      ["ArrayBufferLike", base_config_1.TYPE],
      ["ArrayBufferConstructor", base_config_1.TYPE],
      ["ArrayBufferView", base_config_1.TYPE],
      ["DataView", base_config_1.TYPE_VALUE],
      ["DataViewConstructor", base_config_1.TYPE],
      ["Int8Array", base_config_1.TYPE_VALUE],
      ["Int8ArrayConstructor", base_config_1.TYPE],
      ["Uint8Array", base_config_1.TYPE_VALUE],
      ["Uint8ArrayConstructor", base_config_1.TYPE],
      ["Uint8ClampedArray", base_config_1.TYPE_VALUE],
      ["Uint8ClampedArrayConstructor", base_config_1.TYPE],
      ["Int16Array", base_config_1.TYPE_VALUE],
      ["Int16ArrayConstructor", base_config_1.TYPE],
      ["Uint16Array", base_config_1.TYPE_VALUE],
      ["Uint16ArrayConstructor", base_config_1.TYPE],
      ["Int32Array", base_config_1.TYPE_VALUE],
      ["Int32ArrayConstructor", base_config_1.TYPE],
      ["Uint32Array", base_config_1.TYPE_VALUE],
      ["Uint32ArrayConstructor", base_config_1.TYPE],
      ["Float32Array", base_config_1.TYPE_VALUE],
      ["Float32ArrayConstructor", base_config_1.TYPE],
      ["Float64Array", base_config_1.TYPE_VALUE],
      ["Float64ArrayConstructor", base_config_1.TYPE],
      ["Intl", base_config_1.TYPE_VALUE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.collection.js
var require_es2015_collection = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2015_collection = undefined;
  var base_config_1 = require_base_config();
  exports.es2015_collection = {
    libs: [],
    variables: [
      ["Map", base_config_1.TYPE_VALUE],
      ["MapConstructor", base_config_1.TYPE],
      ["ReadonlyMap", base_config_1.TYPE],
      ["WeakMap", base_config_1.TYPE_VALUE],
      ["WeakMapConstructor", base_config_1.TYPE],
      ["Set", base_config_1.TYPE_VALUE],
      ["SetConstructor", base_config_1.TYPE],
      ["ReadonlySet", base_config_1.TYPE],
      ["WeakSet", base_config_1.TYPE_VALUE],
      ["WeakSetConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.core.js
var require_es2015_core = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2015_core = undefined;
  var base_config_1 = require_base_config();
  exports.es2015_core = {
    libs: [],
    variables: [
      ["Array", base_config_1.TYPE],
      ["ArrayConstructor", base_config_1.TYPE],
      ["DateConstructor", base_config_1.TYPE],
      ["Function", base_config_1.TYPE],
      ["Math", base_config_1.TYPE],
      ["NumberConstructor", base_config_1.TYPE],
      ["ObjectConstructor", base_config_1.TYPE],
      ["ReadonlyArray", base_config_1.TYPE],
      ["RegExp", base_config_1.TYPE],
      ["RegExpConstructor", base_config_1.TYPE],
      ["String", base_config_1.TYPE],
      ["StringConstructor", base_config_1.TYPE],
      ["Int8Array", base_config_1.TYPE],
      ["Uint8Array", base_config_1.TYPE],
      ["Uint8ClampedArray", base_config_1.TYPE],
      ["Int16Array", base_config_1.TYPE],
      ["Uint16Array", base_config_1.TYPE],
      ["Int32Array", base_config_1.TYPE],
      ["Uint32Array", base_config_1.TYPE],
      ["Float32Array", base_config_1.TYPE],
      ["Float64Array", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.symbol.js
var require_es2015_symbol = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2015_symbol = undefined;
  var base_config_1 = require_base_config();
  exports.es2015_symbol = {
    libs: [],
    variables: [["SymbolConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js
var require_es2015_iterable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2015_iterable = undefined;
  var base_config_1 = require_base_config();
  var es2015_symbol_1 = require_es2015_symbol();
  exports.es2015_iterable = {
    libs: [es2015_symbol_1.es2015_symbol],
    variables: [
      ["SymbolConstructor", base_config_1.TYPE],
      ["IteratorYieldResult", base_config_1.TYPE],
      ["IteratorReturnResult", base_config_1.TYPE],
      ["IteratorResult", base_config_1.TYPE],
      ["Iterator", base_config_1.TYPE],
      ["Iterable", base_config_1.TYPE],
      ["IterableIterator", base_config_1.TYPE],
      ["IteratorObject", base_config_1.TYPE],
      ["BuiltinIteratorReturn", base_config_1.TYPE],
      ["ArrayIterator", base_config_1.TYPE],
      ["Array", base_config_1.TYPE],
      ["ArrayConstructor", base_config_1.TYPE],
      ["ReadonlyArray", base_config_1.TYPE],
      ["IArguments", base_config_1.TYPE],
      ["MapIterator", base_config_1.TYPE],
      ["Map", base_config_1.TYPE],
      ["ReadonlyMap", base_config_1.TYPE],
      ["MapConstructor", base_config_1.TYPE],
      ["WeakMap", base_config_1.TYPE],
      ["WeakMapConstructor", base_config_1.TYPE],
      ["SetIterator", base_config_1.TYPE],
      ["Set", base_config_1.TYPE],
      ["ReadonlySet", base_config_1.TYPE],
      ["SetConstructor", base_config_1.TYPE],
      ["WeakSet", base_config_1.TYPE],
      ["WeakSetConstructor", base_config_1.TYPE],
      ["Promise", base_config_1.TYPE],
      ["PromiseConstructor", base_config_1.TYPE],
      ["StringIterator", base_config_1.TYPE],
      ["String", base_config_1.TYPE],
      ["Int8Array", base_config_1.TYPE],
      ["Int8ArrayConstructor", base_config_1.TYPE],
      ["Uint8Array", base_config_1.TYPE],
      ["Uint8ArrayConstructor", base_config_1.TYPE],
      ["Uint8ClampedArray", base_config_1.TYPE],
      ["Uint8ClampedArrayConstructor", base_config_1.TYPE],
      ["Int16Array", base_config_1.TYPE],
      ["Int16ArrayConstructor", base_config_1.TYPE],
      ["Uint16Array", base_config_1.TYPE],
      ["Uint16ArrayConstructor", base_config_1.TYPE],
      ["Int32Array", base_config_1.TYPE],
      ["Int32ArrayConstructor", base_config_1.TYPE],
      ["Uint32Array", base_config_1.TYPE],
      ["Uint32ArrayConstructor", base_config_1.TYPE],
      ["Float32Array", base_config_1.TYPE],
      ["Float32ArrayConstructor", base_config_1.TYPE],
      ["Float64Array", base_config_1.TYPE],
      ["Float64ArrayConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.generator.js
var require_es2015_generator = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2015_generator = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  exports.es2015_generator = {
    libs: [es2015_iterable_1.es2015_iterable],
    variables: [
      ["Generator", base_config_1.TYPE],
      ["GeneratorFunction", base_config_1.TYPE],
      ["GeneratorFunctionConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.promise.js
var require_es2015_promise = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2015_promise = undefined;
  var base_config_1 = require_base_config();
  exports.es2015_promise = {
    libs: [],
    variables: [["PromiseConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.proxy.js
var require_es2015_proxy = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2015_proxy = undefined;
  var base_config_1 = require_base_config();
  exports.es2015_proxy = {
    libs: [],
    variables: [
      ["ProxyHandler", base_config_1.TYPE],
      ["ProxyConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.reflect.js
var require_es2015_reflect = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2015_reflect = undefined;
  var base_config_1 = require_base_config();
  exports.es2015_reflect = {
    libs: [],
    variables: [["Reflect", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.symbol.wellknown.js
var require_es2015_symbol_wellknown = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2015_symbol_wellknown = undefined;
  var base_config_1 = require_base_config();
  var es2015_symbol_1 = require_es2015_symbol();
  exports.es2015_symbol_wellknown = {
    libs: [es2015_symbol_1.es2015_symbol],
    variables: [
      ["SymbolConstructor", base_config_1.TYPE],
      ["Symbol", base_config_1.TYPE],
      ["Array", base_config_1.TYPE],
      ["ReadonlyArray", base_config_1.TYPE],
      ["Date", base_config_1.TYPE],
      ["Map", base_config_1.TYPE],
      ["WeakMap", base_config_1.TYPE],
      ["Set", base_config_1.TYPE],
      ["WeakSet", base_config_1.TYPE],
      ["JSON", base_config_1.TYPE],
      ["Function", base_config_1.TYPE],
      ["GeneratorFunction", base_config_1.TYPE],
      ["Math", base_config_1.TYPE],
      ["Promise", base_config_1.TYPE],
      ["PromiseConstructor", base_config_1.TYPE],
      ["RegExp", base_config_1.TYPE],
      ["RegExpConstructor", base_config_1.TYPE],
      ["String", base_config_1.TYPE],
      ["ArrayBuffer", base_config_1.TYPE],
      ["DataView", base_config_1.TYPE],
      ["Int8Array", base_config_1.TYPE],
      ["Uint8Array", base_config_1.TYPE],
      ["Uint8ClampedArray", base_config_1.TYPE],
      ["Int16Array", base_config_1.TYPE],
      ["Uint16Array", base_config_1.TYPE],
      ["Int32Array", base_config_1.TYPE],
      ["Uint32Array", base_config_1.TYPE],
      ["Float32Array", base_config_1.TYPE],
      ["Float64Array", base_config_1.TYPE],
      ["ArrayConstructor", base_config_1.TYPE],
      ["MapConstructor", base_config_1.TYPE],
      ["SetConstructor", base_config_1.TYPE],
      ["ArrayBufferConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.js
var require_es2015 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2015 = undefined;
  var es5_1 = require_es5();
  var es2015_collection_1 = require_es2015_collection();
  var es2015_core_1 = require_es2015_core();
  var es2015_generator_1 = require_es2015_generator();
  var es2015_iterable_1 = require_es2015_iterable();
  var es2015_promise_1 = require_es2015_promise();
  var es2015_proxy_1 = require_es2015_proxy();
  var es2015_reflect_1 = require_es2015_reflect();
  var es2015_symbol_1 = require_es2015_symbol();
  var es2015_symbol_wellknown_1 = require_es2015_symbol_wellknown();
  exports.es2015 = {
    libs: [
      es5_1.es5,
      es2015_core_1.es2015_core,
      es2015_collection_1.es2015_collection,
      es2015_iterable_1.es2015_iterable,
      es2015_generator_1.es2015_generator,
      es2015_promise_1.es2015_promise,
      es2015_proxy_1.es2015_proxy,
      es2015_reflect_1.es2015_reflect,
      es2015_symbol_1.es2015_symbol,
      es2015_symbol_wellknown_1.es2015_symbol_wellknown
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2018.asynciterable.js
var require_es2018_asynciterable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2018_asynciterable = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  var es2015_symbol_1 = require_es2015_symbol();
  exports.es2018_asynciterable = {
    libs: [es2015_symbol_1.es2015_symbol, es2015_iterable_1.es2015_iterable],
    variables: [
      ["SymbolConstructor", base_config_1.TYPE],
      ["AsyncIterator", base_config_1.TYPE],
      ["AsyncIterable", base_config_1.TYPE],
      ["AsyncIterableIterator", base_config_1.TYPE],
      ["AsyncIteratorObject", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/dom.js
var require_dom = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.dom = undefined;
  var base_config_1 = require_base_config();
  var es2015_1 = require_es2015();
  var es2018_asynciterable_1 = require_es2018_asynciterable();
  exports.dom = {
    libs: [es2015_1.es2015, es2018_asynciterable_1.es2018_asynciterable],
    variables: [
      ["AacEncoderConfig", base_config_1.TYPE],
      ["AddEventListenerOptions", base_config_1.TYPE],
      ["AddressErrors", base_config_1.TYPE],
      ["AesCbcParams", base_config_1.TYPE],
      ["AesCtrParams", base_config_1.TYPE],
      ["AesDerivedKeyParams", base_config_1.TYPE],
      ["AesGcmParams", base_config_1.TYPE],
      ["AesKeyAlgorithm", base_config_1.TYPE],
      ["AesKeyGenParams", base_config_1.TYPE],
      ["Algorithm", base_config_1.TYPE],
      ["AllAcceptedCredentialsOptions", base_config_1.TYPE],
      ["AnalyserOptions", base_config_1.TYPE],
      ["AnimationEventInit", base_config_1.TYPE],
      ["AnimationPlaybackEventInit", base_config_1.TYPE],
      ["AssignedNodesOptions", base_config_1.TYPE],
      ["AudioBufferOptions", base_config_1.TYPE],
      ["AudioBufferSourceOptions", base_config_1.TYPE],
      ["AudioConfiguration", base_config_1.TYPE],
      ["AudioContextOptions", base_config_1.TYPE],
      ["AudioDataCopyToOptions", base_config_1.TYPE],
      ["AudioDataInit", base_config_1.TYPE],
      ["AudioDecoderConfig", base_config_1.TYPE],
      ["AudioDecoderInit", base_config_1.TYPE],
      ["AudioDecoderSupport", base_config_1.TYPE],
      ["AudioEncoderConfig", base_config_1.TYPE],
      ["AudioEncoderInit", base_config_1.TYPE],
      ["AudioEncoderSupport", base_config_1.TYPE],
      ["AudioNodeOptions", base_config_1.TYPE],
      ["AudioProcessingEventInit", base_config_1.TYPE],
      ["AudioTimestamp", base_config_1.TYPE],
      ["AudioWorkletNodeOptions", base_config_1.TYPE],
      ["AuthenticationExtensionsClientInputs", base_config_1.TYPE],
      ["AuthenticationExtensionsClientInputsJSON", base_config_1.TYPE],
      ["AuthenticationExtensionsClientOutputs", base_config_1.TYPE],
      ["AuthenticationExtensionsClientOutputsJSON", base_config_1.TYPE],
      ["AuthenticationExtensionsLargeBlobInputs", base_config_1.TYPE],
      ["AuthenticationExtensionsLargeBlobInputsJSON", base_config_1.TYPE],
      ["AuthenticationExtensionsLargeBlobOutputs", base_config_1.TYPE],
      ["AuthenticationExtensionsLargeBlobOutputsJSON", base_config_1.TYPE],
      ["AuthenticationExtensionsPRFInputs", base_config_1.TYPE],
      ["AuthenticationExtensionsPRFInputsJSON", base_config_1.TYPE],
      ["AuthenticationExtensionsPRFOutputs", base_config_1.TYPE],
      ["AuthenticationExtensionsPRFOutputsJSON", base_config_1.TYPE],
      ["AuthenticationExtensionsPRFValues", base_config_1.TYPE],
      ["AuthenticationExtensionsPRFValuesJSON", base_config_1.TYPE],
      ["AuthenticationResponseJSON", base_config_1.TYPE],
      ["AuthenticatorAssertionResponseJSON", base_config_1.TYPE],
      ["AuthenticatorAttestationResponseJSON", base_config_1.TYPE],
      ["AuthenticatorSelectionCriteria", base_config_1.TYPE],
      ["AvcEncoderConfig", base_config_1.TYPE],
      ["BiquadFilterOptions", base_config_1.TYPE],
      ["BlobEventInit", base_config_1.TYPE],
      ["BlobPropertyBag", base_config_1.TYPE],
      ["CSSMatrixComponentOptions", base_config_1.TYPE],
      ["CSSNumericType", base_config_1.TYPE],
      ["CSSStyleSheetInit", base_config_1.TYPE],
      ["CacheQueryOptions", base_config_1.TYPE],
      ["CanvasRenderingContext2DSettings", base_config_1.TYPE],
      ["CaretPositionFromPointOptions", base_config_1.TYPE],
      ["ChannelMergerOptions", base_config_1.TYPE],
      ["ChannelSplitterOptions", base_config_1.TYPE],
      ["CheckVisibilityOptions", base_config_1.TYPE],
      ["ClientQueryOptions", base_config_1.TYPE],
      ["ClipboardEventInit", base_config_1.TYPE],
      ["ClipboardItemOptions", base_config_1.TYPE],
      ["CloseEventInit", base_config_1.TYPE],
      ["CommandEventInit", base_config_1.TYPE],
      ["CompositionEventInit", base_config_1.TYPE],
      ["ComputedEffectTiming", base_config_1.TYPE],
      ["ComputedKeyframe", base_config_1.TYPE],
      ["ConstantSourceOptions", base_config_1.TYPE],
      ["ConstrainBooleanOrDOMStringParameters", base_config_1.TYPE],
      ["ConstrainBooleanParameters", base_config_1.TYPE],
      ["ConstrainDOMStringParameters", base_config_1.TYPE],
      ["ConstrainDoubleRange", base_config_1.TYPE],
      ["ConstrainULongRange", base_config_1.TYPE],
      ["ContentVisibilityAutoStateChangeEventInit", base_config_1.TYPE],
      ["ConvolverOptions", base_config_1.TYPE],
      ["CookieChangeEventInit", base_config_1.TYPE],
      ["CookieInit", base_config_1.TYPE],
      ["CookieListItem", base_config_1.TYPE],
      ["CookieStoreDeleteOptions", base_config_1.TYPE],
      ["CookieStoreGetOptions", base_config_1.TYPE],
      ["CredentialCreationOptions", base_config_1.TYPE],
      ["CredentialPropertiesOutput", base_config_1.TYPE],
      ["CredentialRequestOptions", base_config_1.TYPE],
      ["CryptoKeyPair", base_config_1.TYPE],
      ["CurrentUserDetailsOptions", base_config_1.TYPE],
      ["CustomEventInit", base_config_1.TYPE],
      ["DOMMatrix2DInit", base_config_1.TYPE],
      ["DOMMatrixInit", base_config_1.TYPE],
      ["DOMPointInit", base_config_1.TYPE],
      ["DOMQuadInit", base_config_1.TYPE],
      ["DOMRectInit", base_config_1.TYPE],
      ["DelayOptions", base_config_1.TYPE],
      ["DeviceMotionEventAccelerationInit", base_config_1.TYPE],
      ["DeviceMotionEventInit", base_config_1.TYPE],
      ["DeviceMotionEventRotationRateInit", base_config_1.TYPE],
      ["DeviceOrientationEventInit", base_config_1.TYPE],
      ["DisplayMediaStreamOptions", base_config_1.TYPE],
      ["DocumentTimelineOptions", base_config_1.TYPE],
      ["DoubleRange", base_config_1.TYPE],
      ["DragEventInit", base_config_1.TYPE],
      ["DynamicsCompressorOptions", base_config_1.TYPE],
      ["EcKeyAlgorithm", base_config_1.TYPE],
      ["EcKeyGenParams", base_config_1.TYPE],
      ["EcKeyImportParams", base_config_1.TYPE],
      ["EcdhKeyDeriveParams", base_config_1.TYPE],
      ["EcdsaParams", base_config_1.TYPE],
      ["EffectTiming", base_config_1.TYPE],
      ["ElementCreationOptions", base_config_1.TYPE],
      ["ElementDefinitionOptions", base_config_1.TYPE],
      ["EncodedAudioChunkInit", base_config_1.TYPE],
      ["EncodedAudioChunkMetadata", base_config_1.TYPE],
      ["EncodedVideoChunkInit", base_config_1.TYPE],
      ["EncodedVideoChunkMetadata", base_config_1.TYPE],
      ["ErrorEventInit", base_config_1.TYPE],
      ["EventInit", base_config_1.TYPE],
      ["EventListenerOptions", base_config_1.TYPE],
      ["EventModifierInit", base_config_1.TYPE],
      ["EventSourceInit", base_config_1.TYPE],
      ["FilePropertyBag", base_config_1.TYPE],
      ["FileSystemCreateWritableOptions", base_config_1.TYPE],
      ["FileSystemFlags", base_config_1.TYPE],
      ["FileSystemGetDirectoryOptions", base_config_1.TYPE],
      ["FileSystemGetFileOptions", base_config_1.TYPE],
      ["FileSystemRemoveOptions", base_config_1.TYPE],
      ["FocusEventInit", base_config_1.TYPE],
      ["FocusOptions", base_config_1.TYPE],
      ["FontFaceDescriptors", base_config_1.TYPE],
      ["FontFaceSetLoadEventInit", base_config_1.TYPE],
      ["FormDataEventInit", base_config_1.TYPE],
      ["FullscreenOptions", base_config_1.TYPE],
      ["GPUBindGroupDescriptor", base_config_1.TYPE],
      ["GPUBindGroupEntry", base_config_1.TYPE],
      ["GPUBindGroupLayoutDescriptor", base_config_1.TYPE],
      ["GPUBindGroupLayoutEntry", base_config_1.TYPE],
      ["GPUBlendComponent", base_config_1.TYPE],
      ["GPUBlendState", base_config_1.TYPE],
      ["GPUBufferBinding", base_config_1.TYPE],
      ["GPUBufferBindingLayout", base_config_1.TYPE],
      ["GPUBufferDescriptor", base_config_1.TYPE],
      ["GPUCanvasConfiguration", base_config_1.TYPE],
      ["GPUCanvasToneMapping", base_config_1.TYPE],
      ["GPUColorDict", base_config_1.TYPE],
      ["GPUColorTargetState", base_config_1.TYPE],
      ["GPUCommandBufferDescriptor", base_config_1.TYPE],
      ["GPUCommandEncoderDescriptor", base_config_1.TYPE],
      ["GPUComputePassDescriptor", base_config_1.TYPE],
      ["GPUComputePassTimestampWrites", base_config_1.TYPE],
      ["GPUComputePipelineDescriptor", base_config_1.TYPE],
      ["GPUCopyExternalImageDestInfo", base_config_1.TYPE],
      ["GPUCopyExternalImageSourceInfo", base_config_1.TYPE],
      ["GPUDepthStencilState", base_config_1.TYPE],
      ["GPUDeviceDescriptor", base_config_1.TYPE],
      ["GPUExtent3DDict", base_config_1.TYPE],
      ["GPUExternalTextureBindingLayout", base_config_1.TYPE],
      ["GPUExternalTextureDescriptor", base_config_1.TYPE],
      ["GPUFragmentState", base_config_1.TYPE],
      ["GPUMultisampleState", base_config_1.TYPE],
      ["GPUObjectDescriptorBase", base_config_1.TYPE],
      ["GPUOrigin2DDict", base_config_1.TYPE],
      ["GPUOrigin3DDict", base_config_1.TYPE],
      ["GPUPipelineDescriptorBase", base_config_1.TYPE],
      ["GPUPipelineErrorInit", base_config_1.TYPE],
      ["GPUPipelineLayoutDescriptor", base_config_1.TYPE],
      ["GPUPrimitiveState", base_config_1.TYPE],
      ["GPUProgrammableStage", base_config_1.TYPE],
      ["GPUQuerySetDescriptor", base_config_1.TYPE],
      ["GPUQueueDescriptor", base_config_1.TYPE],
      ["GPURenderBundleDescriptor", base_config_1.TYPE],
      ["GPURenderBundleEncoderDescriptor", base_config_1.TYPE],
      ["GPURenderPassColorAttachment", base_config_1.TYPE],
      ["GPURenderPassDepthStencilAttachment", base_config_1.TYPE],
      ["GPURenderPassDescriptor", base_config_1.TYPE],
      ["GPURenderPassLayout", base_config_1.TYPE],
      ["GPURenderPassTimestampWrites", base_config_1.TYPE],
      ["GPURenderPipelineDescriptor", base_config_1.TYPE],
      ["GPURequestAdapterOptions", base_config_1.TYPE],
      ["GPUSamplerBindingLayout", base_config_1.TYPE],
      ["GPUSamplerDescriptor", base_config_1.TYPE],
      ["GPUShaderModuleDescriptor", base_config_1.TYPE],
      ["GPUStencilFaceState", base_config_1.TYPE],
      ["GPUStorageTextureBindingLayout", base_config_1.TYPE],
      ["GPUTexelCopyBufferInfo", base_config_1.TYPE],
      ["GPUTexelCopyBufferLayout", base_config_1.TYPE],
      ["GPUTexelCopyTextureInfo", base_config_1.TYPE],
      ["GPUTextureBindingLayout", base_config_1.TYPE],
      ["GPUTextureDescriptor", base_config_1.TYPE],
      ["GPUTextureViewDescriptor", base_config_1.TYPE],
      ["GPUUncapturedErrorEventInit", base_config_1.TYPE],
      ["GPUVertexAttribute", base_config_1.TYPE],
      ["GPUVertexBufferLayout", base_config_1.TYPE],
      ["GPUVertexState", base_config_1.TYPE],
      ["GainOptions", base_config_1.TYPE],
      ["GamepadEffectParameters", base_config_1.TYPE],
      ["GamepadEventInit", base_config_1.TYPE],
      ["GetAnimationsOptions", base_config_1.TYPE],
      ["GetComposedRangesOptions", base_config_1.TYPE],
      ["GetHTMLOptions", base_config_1.TYPE],
      ["GetNotificationOptions", base_config_1.TYPE],
      ["GetRootNodeOptions", base_config_1.TYPE],
      ["HashChangeEventInit", base_config_1.TYPE],
      ["HkdfParams", base_config_1.TYPE],
      ["HmacImportParams", base_config_1.TYPE],
      ["HmacKeyAlgorithm", base_config_1.TYPE],
      ["HmacKeyGenParams", base_config_1.TYPE],
      ["IDBDatabaseInfo", base_config_1.TYPE],
      ["IDBIndexParameters", base_config_1.TYPE],
      ["IDBObjectStoreParameters", base_config_1.TYPE],
      ["IDBTransactionOptions", base_config_1.TYPE],
      ["IDBVersionChangeEventInit", base_config_1.TYPE],
      ["IIRFilterOptions", base_config_1.TYPE],
      ["IdleRequestOptions", base_config_1.TYPE],
      ["ImageBitmapOptions", base_config_1.TYPE],
      ["ImageBitmapRenderingContextSettings", base_config_1.TYPE],
      ["ImageDataSettings", base_config_1.TYPE],
      ["ImageDecodeOptions", base_config_1.TYPE],
      ["ImageDecodeResult", base_config_1.TYPE],
      ["ImageDecoderInit", base_config_1.TYPE],
      ["ImageEncodeOptions", base_config_1.TYPE],
      ["ImportNodeOptions", base_config_1.TYPE],
      ["InputEventInit", base_config_1.TYPE],
      ["IntersectionObserverInit", base_config_1.TYPE],
      ["JsonWebKey", base_config_1.TYPE],
      ["KeyAlgorithm", base_config_1.TYPE],
      ["KeySystemTrackConfiguration", base_config_1.TYPE],
      ["KeyboardEventInit", base_config_1.TYPE],
      ["Keyframe", base_config_1.TYPE],
      ["KeyframeAnimationOptions", base_config_1.TYPE],
      ["KeyframeEffectOptions", base_config_1.TYPE],
      ["LockInfo", base_config_1.TYPE],
      ["LockManagerSnapshot", base_config_1.TYPE],
      ["LockOptions", base_config_1.TYPE],
      ["MIDIConnectionEventInit", base_config_1.TYPE],
      ["MIDIMessageEventInit", base_config_1.TYPE],
      ["MIDIOptions", base_config_1.TYPE],
      ["MediaCapabilitiesDecodingInfo", base_config_1.TYPE],
      ["MediaCapabilitiesEncodingInfo", base_config_1.TYPE],
      ["MediaCapabilitiesInfo", base_config_1.TYPE],
      ["MediaCapabilitiesKeySystemConfiguration", base_config_1.TYPE],
      ["MediaConfiguration", base_config_1.TYPE],
      ["MediaDecodingConfiguration", base_config_1.TYPE],
      ["MediaElementAudioSourceOptions", base_config_1.TYPE],
      ["MediaEncodingConfiguration", base_config_1.TYPE],
      ["MediaEncryptedEventInit", base_config_1.TYPE],
      ["MediaImage", base_config_1.TYPE],
      ["MediaKeyMessageEventInit", base_config_1.TYPE],
      ["MediaKeySystemConfiguration", base_config_1.TYPE],
      ["MediaKeySystemMediaCapability", base_config_1.TYPE],
      ["MediaKeysPolicy", base_config_1.TYPE],
      ["MediaMetadataInit", base_config_1.TYPE],
      ["MediaPositionState", base_config_1.TYPE],
      ["MediaQueryListEventInit", base_config_1.TYPE],
      ["MediaRecorderOptions", base_config_1.TYPE],
      ["MediaSessionActionDetails", base_config_1.TYPE],
      ["MediaSettingsRange", base_config_1.TYPE],
      ["MediaStreamAudioSourceOptions", base_config_1.TYPE],
      ["MediaStreamConstraints", base_config_1.TYPE],
      ["MediaStreamTrackEventInit", base_config_1.TYPE],
      ["MediaTrackCapabilities", base_config_1.TYPE],
      ["MediaTrackConstraintSet", base_config_1.TYPE],
      ["MediaTrackConstraints", base_config_1.TYPE],
      ["MediaTrackSettings", base_config_1.TYPE],
      ["MediaTrackSupportedConstraints", base_config_1.TYPE],
      ["MessageEventInit", base_config_1.TYPE],
      ["MouseEventInit", base_config_1.TYPE],
      ["MultiCacheQueryOptions", base_config_1.TYPE],
      ["MutationObserverInit", base_config_1.TYPE],
      ["NavigateEventInit", base_config_1.TYPE],
      ["NavigationCurrentEntryChangeEventInit", base_config_1.TYPE],
      ["NavigationInterceptOptions", base_config_1.TYPE],
      ["NavigationNavigateOptions", base_config_1.TYPE],
      ["NavigationOptions", base_config_1.TYPE],
      ["NavigationPreloadState", base_config_1.TYPE],
      ["NavigationReloadOptions", base_config_1.TYPE],
      ["NavigationResult", base_config_1.TYPE],
      ["NavigationUpdateCurrentEntryOptions", base_config_1.TYPE],
      ["NotificationOptions", base_config_1.TYPE],
      ["OfflineAudioCompletionEventInit", base_config_1.TYPE],
      ["OfflineAudioContextOptions", base_config_1.TYPE],
      ["OptionalEffectTiming", base_config_1.TYPE],
      ["OpusEncoderConfig", base_config_1.TYPE],
      ["OscillatorOptions", base_config_1.TYPE],
      ["PageRevealEventInit", base_config_1.TYPE],
      ["PageSwapEventInit", base_config_1.TYPE],
      ["PageTransitionEventInit", base_config_1.TYPE],
      ["PannerOptions", base_config_1.TYPE],
      ["PayerErrors", base_config_1.TYPE],
      ["PaymentCurrencyAmount", base_config_1.TYPE],
      ["PaymentDetailsBase", base_config_1.TYPE],
      ["PaymentDetailsInit", base_config_1.TYPE],
      ["PaymentDetailsModifier", base_config_1.TYPE],
      ["PaymentDetailsUpdate", base_config_1.TYPE],
      ["PaymentItem", base_config_1.TYPE],
      ["PaymentMethodChangeEventInit", base_config_1.TYPE],
      ["PaymentMethodData", base_config_1.TYPE],
      ["PaymentOptions", base_config_1.TYPE],
      ["PaymentRequestUpdateEventInit", base_config_1.TYPE],
      ["PaymentShippingOption", base_config_1.TYPE],
      ["PaymentValidationErrors", base_config_1.TYPE],
      ["Pbkdf2Params", base_config_1.TYPE],
      ["PerformanceMarkOptions", base_config_1.TYPE],
      ["PerformanceMeasureOptions", base_config_1.TYPE],
      ["PerformanceObserverInit", base_config_1.TYPE],
      ["PeriodicWaveConstraints", base_config_1.TYPE],
      ["PeriodicWaveOptions", base_config_1.TYPE],
      ["PermissionDescriptor", base_config_1.TYPE],
      ["PhotoCapabilities", base_config_1.TYPE],
      ["PhotoSettings", base_config_1.TYPE],
      ["PictureInPictureEventInit", base_config_1.TYPE],
      ["PlaneLayout", base_config_1.TYPE],
      ["PointerEventInit", base_config_1.TYPE],
      ["PointerLockOptions", base_config_1.TYPE],
      ["PopStateEventInit", base_config_1.TYPE],
      ["PositionOptions", base_config_1.TYPE],
      ["ProgressEventInit", base_config_1.TYPE],
      ["PromiseRejectionEventInit", base_config_1.TYPE],
      ["PropertyDefinition", base_config_1.TYPE],
      ["PropertyIndexedKeyframes", base_config_1.TYPE],
      ["PublicKeyCredentialCreationOptions", base_config_1.TYPE],
      ["PublicKeyCredentialCreationOptionsJSON", base_config_1.TYPE],
      ["PublicKeyCredentialDescriptor", base_config_1.TYPE],
      ["PublicKeyCredentialDescriptorJSON", base_config_1.TYPE],
      ["PublicKeyCredentialEntity", base_config_1.TYPE],
      ["PublicKeyCredentialParameters", base_config_1.TYPE],
      ["PublicKeyCredentialRequestOptions", base_config_1.TYPE],
      ["PublicKeyCredentialRequestOptionsJSON", base_config_1.TYPE],
      ["PublicKeyCredentialRpEntity", base_config_1.TYPE],
      ["PublicKeyCredentialUserEntity", base_config_1.TYPE],
      ["PublicKeyCredentialUserEntityJSON", base_config_1.TYPE],
      ["PushSubscriptionJSON", base_config_1.TYPE],
      ["PushSubscriptionOptionsInit", base_config_1.TYPE],
      ["QueuingStrategy", base_config_1.TYPE],
      ["QueuingStrategyInit", base_config_1.TYPE],
      ["RTCAnswerOptions", base_config_1.TYPE],
      ["RTCCertificateExpiration", base_config_1.TYPE],
      ["RTCConfiguration", base_config_1.TYPE],
      ["RTCDTMFToneChangeEventInit", base_config_1.TYPE],
      ["RTCDataChannelEventInit", base_config_1.TYPE],
      ["RTCDataChannelInit", base_config_1.TYPE],
      ["RTCDtlsFingerprint", base_config_1.TYPE],
      ["RTCEncodedAudioFrameMetadata", base_config_1.TYPE],
      ["RTCEncodedFrameMetadata", base_config_1.TYPE],
      ["RTCEncodedVideoFrameMetadata", base_config_1.TYPE],
      ["RTCErrorEventInit", base_config_1.TYPE],
      ["RTCErrorInit", base_config_1.TYPE],
      ["RTCIceCandidateInit", base_config_1.TYPE],
      ["RTCIceCandidatePairStats", base_config_1.TYPE],
      ["RTCIceServer", base_config_1.TYPE],
      ["RTCInboundRtpStreamStats", base_config_1.TYPE],
      ["RTCLocalIceCandidateInit", base_config_1.TYPE],
      ["RTCLocalSessionDescriptionInit", base_config_1.TYPE],
      ["RTCOfferAnswerOptions", base_config_1.TYPE],
      ["RTCOfferOptions", base_config_1.TYPE],
      ["RTCOutboundRtpStreamStats", base_config_1.TYPE],
      ["RTCPeerConnectionIceErrorEventInit", base_config_1.TYPE],
      ["RTCPeerConnectionIceEventInit", base_config_1.TYPE],
      ["RTCReceivedRtpStreamStats", base_config_1.TYPE],
      ["RTCRtcpParameters", base_config_1.TYPE],
      ["RTCRtpCapabilities", base_config_1.TYPE],
      ["RTCRtpCodec", base_config_1.TYPE],
      ["RTCRtpCodecParameters", base_config_1.TYPE],
      ["RTCRtpCodingParameters", base_config_1.TYPE],
      ["RTCRtpContributingSource", base_config_1.TYPE],
      ["RTCRtpEncodingParameters", base_config_1.TYPE],
      ["RTCRtpHeaderExtensionCapability", base_config_1.TYPE],
      ["RTCRtpHeaderExtensionParameters", base_config_1.TYPE],
      ["RTCRtpParameters", base_config_1.TYPE],
      ["RTCRtpReceiveParameters", base_config_1.TYPE],
      ["RTCRtpSendParameters", base_config_1.TYPE],
      ["RTCRtpStreamStats", base_config_1.TYPE],
      ["RTCRtpSynchronizationSource", base_config_1.TYPE],
      ["RTCRtpTransceiverInit", base_config_1.TYPE],
      ["RTCSentRtpStreamStats", base_config_1.TYPE],
      ["RTCSessionDescriptionInit", base_config_1.TYPE],
      ["RTCSetParameterOptions", base_config_1.TYPE],
      ["RTCStats", base_config_1.TYPE],
      ["RTCTrackEventInit", base_config_1.TYPE],
      ["RTCTransportStats", base_config_1.TYPE],
      ["ReadableStreamBYOBReaderReadOptions", base_config_1.TYPE],
      ["ReadableStreamGetReaderOptions", base_config_1.TYPE],
      ["ReadableStreamIteratorOptions", base_config_1.TYPE],
      ["ReadableStreamReadDoneResult", base_config_1.TYPE],
      ["ReadableStreamReadValueResult", base_config_1.TYPE],
      ["ReadableWritablePair", base_config_1.TYPE],
      ["RegistrationOptions", base_config_1.TYPE],
      ["RegistrationResponseJSON", base_config_1.TYPE],
      ["Report", base_config_1.TYPE],
      ["ReportBody", base_config_1.TYPE],
      ["ReportingObserverOptions", base_config_1.TYPE],
      ["RequestInit", base_config_1.TYPE],
      ["ResizeObserverOptions", base_config_1.TYPE],
      ["ResponseInit", base_config_1.TYPE],
      ["RsaHashedImportParams", base_config_1.TYPE],
      ["RsaHashedKeyAlgorithm", base_config_1.TYPE],
      ["RsaHashedKeyGenParams", base_config_1.TYPE],
      ["RsaKeyAlgorithm", base_config_1.TYPE],
      ["RsaKeyGenParams", base_config_1.TYPE],
      ["RsaOaepParams", base_config_1.TYPE],
      ["RsaOtherPrimesInfo", base_config_1.TYPE],
      ["RsaPssParams", base_config_1.TYPE],
      ["SVGBoundingBoxOptions", base_config_1.TYPE],
      ["SanitizerAttributeNamespace", base_config_1.TYPE],
      ["SanitizerConfig", base_config_1.TYPE],
      ["SanitizerElementNamespace", base_config_1.TYPE],
      ["SanitizerElementNamespaceWithAttributes", base_config_1.TYPE],
      ["SchedulerPostTaskOptions", base_config_1.TYPE],
      ["ScrollIntoViewOptions", base_config_1.TYPE],
      ["ScrollOptions", base_config_1.TYPE],
      ["ScrollTimelineOptions", base_config_1.TYPE],
      ["ScrollToOptions", base_config_1.TYPE],
      ["SecurityPolicyViolationEventInit", base_config_1.TYPE],
      ["ShadowRootInit", base_config_1.TYPE],
      ["ShareData", base_config_1.TYPE],
      ["ShowPopoverOptions", base_config_1.TYPE],
      ["SpeechRecognitionErrorEventInit", base_config_1.TYPE],
      ["SpeechRecognitionEventInit", base_config_1.TYPE],
      ["SpeechSynthesisErrorEventInit", base_config_1.TYPE],
      ["SpeechSynthesisEventInit", base_config_1.TYPE],
      ["StartViewTransitionOptions", base_config_1.TYPE],
      ["StaticRangeInit", base_config_1.TYPE],
      ["StereoPannerOptions", base_config_1.TYPE],
      ["StorageEstimate", base_config_1.TYPE],
      ["StorageEventInit", base_config_1.TYPE],
      ["StreamPipeOptions", base_config_1.TYPE],
      ["StructuredSerializeOptions", base_config_1.TYPE],
      ["SubmitEventInit", base_config_1.TYPE],
      ["SvcOutputMetadata", base_config_1.TYPE],
      ["TaskControllerInit", base_config_1.TYPE],
      ["TaskPriorityChangeEventInit", base_config_1.TYPE],
      ["TaskSignalAnyInit", base_config_1.TYPE],
      ["TextDecodeOptions", base_config_1.TYPE],
      ["TextDecoderOptions", base_config_1.TYPE],
      ["TextEncoderEncodeIntoResult", base_config_1.TYPE],
      ["TimelineRangeOffset", base_config_1.TYPE],
      ["ToggleEventInit", base_config_1.TYPE],
      ["TogglePopoverOptions", base_config_1.TYPE],
      ["TouchEventInit", base_config_1.TYPE],
      ["TouchInit", base_config_1.TYPE],
      ["TrackEventInit", base_config_1.TYPE],
      ["Transformer", base_config_1.TYPE],
      ["TransitionEventInit", base_config_1.TYPE],
      ["UIEventInit", base_config_1.TYPE],
      ["ULongRange", base_config_1.TYPE],
      ["URLPatternComponentResult", base_config_1.TYPE],
      ["URLPatternInit", base_config_1.TYPE],
      ["URLPatternOptions", base_config_1.TYPE],
      ["URLPatternResult", base_config_1.TYPE],
      ["UnderlyingByteSource", base_config_1.TYPE],
      ["UnderlyingDefaultSource", base_config_1.TYPE],
      ["UnderlyingSink", base_config_1.TYPE],
      ["UnderlyingSource", base_config_1.TYPE],
      ["UnknownCredentialOptions", base_config_1.TYPE],
      ["ValidityStateFlags", base_config_1.TYPE],
      ["VideoColorSpaceInit", base_config_1.TYPE],
      ["VideoConfiguration", base_config_1.TYPE],
      ["VideoDecoderConfig", base_config_1.TYPE],
      ["VideoDecoderInit", base_config_1.TYPE],
      ["VideoDecoderSupport", base_config_1.TYPE],
      ["VideoEncoderConfig", base_config_1.TYPE],
      ["VideoEncoderEncodeOptions", base_config_1.TYPE],
      ["VideoEncoderEncodeOptionsForAvc", base_config_1.TYPE],
      ["VideoEncoderInit", base_config_1.TYPE],
      ["VideoEncoderSupport", base_config_1.TYPE],
      ["VideoFrameBufferInit", base_config_1.TYPE],
      ["VideoFrameCallbackMetadata", base_config_1.TYPE],
      ["VideoFrameCopyToOptions", base_config_1.TYPE],
      ["VideoFrameInit", base_config_1.TYPE],
      ["ViewTimelineOptions", base_config_1.TYPE],
      ["WaveShaperOptions", base_config_1.TYPE],
      ["WebGLContextAttributes", base_config_1.TYPE],
      ["WebGLContextEventInit", base_config_1.TYPE],
      ["WebTransportCloseInfo", base_config_1.TYPE],
      ["WebTransportErrorOptions", base_config_1.TYPE],
      ["WebTransportHash", base_config_1.TYPE],
      ["WebTransportOptions", base_config_1.TYPE],
      ["WebTransportSendOptions", base_config_1.TYPE],
      ["WebTransportSendStreamOptions", base_config_1.TYPE],
      ["WheelEventInit", base_config_1.TYPE],
      ["WindowPostMessageOptions", base_config_1.TYPE],
      ["WorkerOptions", base_config_1.TYPE],
      ["WorkletOptions", base_config_1.TYPE],
      ["WriteParams", base_config_1.TYPE],
      ["NodeFilter", base_config_1.TYPE_VALUE],
      ["XPathNSResolver", base_config_1.TYPE],
      ["ANGLE_instanced_arrays", base_config_1.TYPE],
      ["ARIAMixin", base_config_1.TYPE],
      ["AbortController", base_config_1.TYPE_VALUE],
      ["AbortSignalEventMap", base_config_1.TYPE],
      ["AbortSignal", base_config_1.TYPE_VALUE],
      ["AbstractRange", base_config_1.TYPE_VALUE],
      ["AbstractWorkerEventMap", base_config_1.TYPE],
      ["AbstractWorker", base_config_1.TYPE],
      ["AnalyserNode", base_config_1.TYPE_VALUE],
      ["Animatable", base_config_1.TYPE],
      ["AnimationEventMap", base_config_1.TYPE],
      ["Animation", base_config_1.TYPE_VALUE],
      ["AnimationEffect", base_config_1.TYPE_VALUE],
      ["AnimationEvent", base_config_1.TYPE_VALUE],
      ["AnimationFrameProvider", base_config_1.TYPE],
      ["AnimationPlaybackEvent", base_config_1.TYPE_VALUE],
      ["AnimationTimeline", base_config_1.TYPE_VALUE],
      ["Attr", base_config_1.TYPE_VALUE],
      ["AudioBuffer", base_config_1.TYPE_VALUE],
      ["AudioBufferSourceNode", base_config_1.TYPE_VALUE],
      ["AudioContext", base_config_1.TYPE_VALUE],
      ["AudioData", base_config_1.TYPE_VALUE],
      ["AudioDecoderEventMap", base_config_1.TYPE],
      ["AudioDecoder", base_config_1.TYPE_VALUE],
      ["AudioDestinationNode", base_config_1.TYPE_VALUE],
      ["AudioEncoderEventMap", base_config_1.TYPE],
      ["AudioEncoder", base_config_1.TYPE_VALUE],
      ["AudioListener", base_config_1.TYPE_VALUE],
      ["AudioNode", base_config_1.TYPE_VALUE],
      ["AudioParam", base_config_1.TYPE_VALUE],
      ["AudioParamMap", base_config_1.TYPE_VALUE],
      ["AudioProcessingEvent", base_config_1.TYPE_VALUE],
      ["AudioScheduledSourceNodeEventMap", base_config_1.TYPE],
      ["AudioScheduledSourceNode", base_config_1.TYPE_VALUE],
      ["AudioWorklet", base_config_1.TYPE_VALUE],
      ["AudioWorkletNodeEventMap", base_config_1.TYPE],
      ["AudioWorkletNode", base_config_1.TYPE_VALUE],
      ["AuthenticatorAssertionResponse", base_config_1.TYPE_VALUE],
      ["AuthenticatorAttestationResponse", base_config_1.TYPE_VALUE],
      ["AuthenticatorResponse", base_config_1.TYPE_VALUE],
      ["BarProp", base_config_1.TYPE_VALUE],
      ["BaseAudioContextEventMap", base_config_1.TYPE],
      ["BaseAudioContext", base_config_1.TYPE_VALUE],
      ["BeforeUnloadEvent", base_config_1.TYPE_VALUE],
      ["BiquadFilterNode", base_config_1.TYPE_VALUE],
      ["Blob", base_config_1.TYPE_VALUE],
      ["BlobEvent", base_config_1.TYPE_VALUE],
      ["Body", base_config_1.TYPE],
      ["BroadcastChannelEventMap", base_config_1.TYPE],
      ["BroadcastChannel", base_config_1.TYPE_VALUE],
      ["ByteLengthQueuingStrategy", base_config_1.TYPE_VALUE],
      ["CDATASection", base_config_1.TYPE_VALUE],
      ["CSSAnimation", base_config_1.TYPE_VALUE],
      ["CSSConditionRule", base_config_1.TYPE_VALUE],
      ["CSSContainerRule", base_config_1.TYPE_VALUE],
      ["CSSCounterStyleRule", base_config_1.TYPE_VALUE],
      ["CSSFontFaceRule", base_config_1.TYPE_VALUE],
      ["CSSFontFeatureValuesRule", base_config_1.TYPE_VALUE],
      ["CSSFontPaletteValuesRule", base_config_1.TYPE_VALUE],
      ["CSSGroupingRule", base_config_1.TYPE_VALUE],
      ["CSSImageValue", base_config_1.TYPE_VALUE],
      ["CSSImportRule", base_config_1.TYPE_VALUE],
      ["CSSKeyframeRule", base_config_1.TYPE_VALUE],
      ["CSSKeyframesRule", base_config_1.TYPE_VALUE],
      ["CSSKeywordValue", base_config_1.TYPE_VALUE],
      ["CSSLayerBlockRule", base_config_1.TYPE_VALUE],
      ["CSSLayerStatementRule", base_config_1.TYPE_VALUE],
      ["CSSMathClamp", base_config_1.TYPE_VALUE],
      ["CSSMathInvert", base_config_1.TYPE_VALUE],
      ["CSSMathMax", base_config_1.TYPE_VALUE],
      ["CSSMathMin", base_config_1.TYPE_VALUE],
      ["CSSMathNegate", base_config_1.TYPE_VALUE],
      ["CSSMathProduct", base_config_1.TYPE_VALUE],
      ["CSSMathSum", base_config_1.TYPE_VALUE],
      ["CSSMathValue", base_config_1.TYPE_VALUE],
      ["CSSMatrixComponent", base_config_1.TYPE_VALUE],
      ["CSSMediaRule", base_config_1.TYPE_VALUE],
      ["CSSNamespaceRule", base_config_1.TYPE_VALUE],
      ["CSSNestedDeclarations", base_config_1.TYPE_VALUE],
      ["CSSNumericArray", base_config_1.TYPE_VALUE],
      ["CSSNumericValue", base_config_1.TYPE_VALUE],
      ["CSSPageDescriptors", base_config_1.TYPE_VALUE],
      ["CSSPageRule", base_config_1.TYPE_VALUE],
      ["CSSPerspective", base_config_1.TYPE_VALUE],
      ["CSSPositionTryDescriptors", base_config_1.TYPE_VALUE],
      ["CSSPositionTryRule", base_config_1.TYPE_VALUE],
      ["CSSPropertyRule", base_config_1.TYPE_VALUE],
      ["CSSRotate", base_config_1.TYPE_VALUE],
      ["CSSRule", base_config_1.TYPE_VALUE],
      ["CSSRuleList", base_config_1.TYPE_VALUE],
      ["CSSScale", base_config_1.TYPE_VALUE],
      ["CSSScopeRule", base_config_1.TYPE_VALUE],
      ["CSSSkew", base_config_1.TYPE_VALUE],
      ["CSSSkewX", base_config_1.TYPE_VALUE],
      ["CSSSkewY", base_config_1.TYPE_VALUE],
      ["CSSStartingStyleRule", base_config_1.TYPE_VALUE],
      ["CSSStyleDeclarationBase", base_config_1.TYPE],
      ["CSSStyleDeclaration", base_config_1.TYPE_VALUE],
      ["CSSStyleProperties", base_config_1.TYPE_VALUE],
      ["CSSStyleRule", base_config_1.TYPE_VALUE],
      ["CSSStyleSheet", base_config_1.TYPE_VALUE],
      ["CSSStyleValue", base_config_1.TYPE_VALUE],
      ["CSSSupportsRule", base_config_1.TYPE_VALUE],
      ["CSSTransformComponent", base_config_1.TYPE_VALUE],
      ["CSSTransformValue", base_config_1.TYPE_VALUE],
      ["CSSTransition", base_config_1.TYPE_VALUE],
      ["CSSTranslate", base_config_1.TYPE_VALUE],
      ["CSSUnitValue", base_config_1.TYPE_VALUE],
      ["CSSUnparsedValue", base_config_1.TYPE_VALUE],
      ["CSSVariableReferenceValue", base_config_1.TYPE_VALUE],
      ["CSSViewTransitionRule", base_config_1.TYPE_VALUE],
      ["Cache", base_config_1.TYPE_VALUE],
      ["CacheStorage", base_config_1.TYPE_VALUE],
      ["CanvasCaptureMediaStreamTrack", base_config_1.TYPE_VALUE],
      ["CanvasCompositing", base_config_1.TYPE],
      ["CanvasDrawImage", base_config_1.TYPE],
      ["CanvasDrawPath", base_config_1.TYPE],
      ["CanvasFillStrokeStyles", base_config_1.TYPE],
      ["CanvasFilters", base_config_1.TYPE],
      ["CanvasGradient", base_config_1.TYPE_VALUE],
      ["CanvasImageData", base_config_1.TYPE],
      ["CanvasImageSmoothing", base_config_1.TYPE],
      ["CanvasPath", base_config_1.TYPE],
      ["CanvasPathDrawingStyles", base_config_1.TYPE],
      ["CanvasPattern", base_config_1.TYPE_VALUE],
      ["CanvasRect", base_config_1.TYPE],
      ["CanvasRenderingContext2D", base_config_1.TYPE_VALUE],
      ["CanvasSettings", base_config_1.TYPE],
      ["CanvasShadowStyles", base_config_1.TYPE],
      ["CanvasState", base_config_1.TYPE],
      ["CanvasText", base_config_1.TYPE],
      ["CanvasTextDrawingStyles", base_config_1.TYPE],
      ["CanvasTransform", base_config_1.TYPE],
      ["CanvasUserInterface", base_config_1.TYPE],
      ["CaretPosition", base_config_1.TYPE_VALUE],
      ["ChannelMergerNode", base_config_1.TYPE_VALUE],
      ["ChannelSplitterNode", base_config_1.TYPE_VALUE],
      ["CharacterData", base_config_1.TYPE_VALUE],
      ["ChildNode", base_config_1.TYPE],
      ["ClientRect", base_config_1.TYPE],
      ["Clipboard", base_config_1.TYPE_VALUE],
      ["ClipboardEvent", base_config_1.TYPE_VALUE],
      ["ClipboardItem", base_config_1.TYPE_VALUE],
      ["CloseEvent", base_config_1.TYPE_VALUE],
      ["CommandEvent", base_config_1.TYPE_VALUE],
      ["Comment", base_config_1.TYPE_VALUE],
      ["CompositionEvent", base_config_1.TYPE_VALUE],
      ["CompressionStream", base_config_1.TYPE_VALUE],
      ["ConstantSourceNode", base_config_1.TYPE_VALUE],
      ["ContentVisibilityAutoStateChangeEvent", base_config_1.TYPE_VALUE],
      ["ConvolverNode", base_config_1.TYPE_VALUE],
      ["CookieChangeEvent", base_config_1.TYPE_VALUE],
      ["CookieStoreEventMap", base_config_1.TYPE],
      ["CookieStore", base_config_1.TYPE_VALUE],
      ["CookieStoreManager", base_config_1.TYPE_VALUE],
      ["CountQueuingStrategy", base_config_1.TYPE_VALUE],
      ["Credential", base_config_1.TYPE_VALUE],
      ["CredentialsContainer", base_config_1.TYPE_VALUE],
      ["Crypto", base_config_1.TYPE_VALUE],
      ["CryptoKey", base_config_1.TYPE_VALUE],
      ["CustomElementRegistry", base_config_1.TYPE_VALUE],
      ["CustomEvent", base_config_1.TYPE_VALUE],
      ["CustomStateSet", base_config_1.TYPE_VALUE],
      ["DOMException", base_config_1.TYPE_VALUE],
      ["DOMImplementation", base_config_1.TYPE_VALUE],
      ["DOMMatrix", base_config_1.TYPE_VALUE],
      ["SVGMatrix", base_config_1.TYPE_VALUE],
      ["WebKitCSSMatrix", base_config_1.TYPE_VALUE],
      ["DOMMatrixReadOnly", base_config_1.TYPE_VALUE],
      ["DOMParser", base_config_1.TYPE_VALUE],
      ["DOMPoint", base_config_1.TYPE_VALUE],
      ["SVGPoint", base_config_1.TYPE_VALUE],
      ["DOMPointReadOnly", base_config_1.TYPE_VALUE],
      ["DOMQuad", base_config_1.TYPE_VALUE],
      ["DOMRect", base_config_1.TYPE_VALUE],
      ["SVGRect", base_config_1.TYPE_VALUE],
      ["DOMRectList", base_config_1.TYPE_VALUE],
      ["DOMRectReadOnly", base_config_1.TYPE_VALUE],
      ["DOMStringList", base_config_1.TYPE_VALUE],
      ["DOMStringMap", base_config_1.TYPE_VALUE],
      ["DOMTokenList", base_config_1.TYPE_VALUE],
      ["DataTransfer", base_config_1.TYPE_VALUE],
      ["DataTransferItem", base_config_1.TYPE_VALUE],
      ["DataTransferItemList", base_config_1.TYPE_VALUE],
      ["DecompressionStream", base_config_1.TYPE_VALUE],
      ["DelayNode", base_config_1.TYPE_VALUE],
      ["DeviceMotionEvent", base_config_1.TYPE_VALUE],
      ["DeviceMotionEventAcceleration", base_config_1.TYPE],
      ["DeviceMotionEventRotationRate", base_config_1.TYPE],
      ["DeviceOrientationEvent", base_config_1.TYPE_VALUE],
      ["DigitalCredential", base_config_1.TYPE_VALUE],
      ["DocumentEventMap", base_config_1.TYPE],
      ["Document", base_config_1.TYPE_VALUE],
      ["DocumentFragment", base_config_1.TYPE_VALUE],
      ["DocumentOrShadowRoot", base_config_1.TYPE],
      ["DocumentTimeline", base_config_1.TYPE_VALUE],
      ["DocumentType", base_config_1.TYPE_VALUE],
      ["DragEvent", base_config_1.TYPE_VALUE],
      ["DynamicsCompressorNode", base_config_1.TYPE_VALUE],
      ["EXT_blend_minmax", base_config_1.TYPE],
      ["EXT_color_buffer_float", base_config_1.TYPE],
      ["EXT_color_buffer_half_float", base_config_1.TYPE],
      ["EXT_float_blend", base_config_1.TYPE],
      ["EXT_frag_depth", base_config_1.TYPE],
      ["EXT_sRGB", base_config_1.TYPE],
      ["EXT_shader_texture_lod", base_config_1.TYPE],
      ["EXT_texture_compression_bptc", base_config_1.TYPE],
      ["EXT_texture_compression_rgtc", base_config_1.TYPE],
      ["EXT_texture_filter_anisotropic", base_config_1.TYPE],
      ["EXT_texture_norm16", base_config_1.TYPE],
      ["ElementEventMap", base_config_1.TYPE],
      ["Element", base_config_1.TYPE_VALUE],
      ["ElementCSSInlineStyle", base_config_1.TYPE],
      ["ElementContentEditable", base_config_1.TYPE],
      ["ElementInternals", base_config_1.TYPE_VALUE],
      ["EncodedAudioChunk", base_config_1.TYPE_VALUE],
      ["EncodedVideoChunk", base_config_1.TYPE_VALUE],
      ["ErrorEvent", base_config_1.TYPE_VALUE],
      ["Event", base_config_1.TYPE_VALUE],
      ["EventCounts", base_config_1.TYPE_VALUE],
      ["EventListener", base_config_1.TYPE],
      ["EventListenerObject", base_config_1.TYPE],
      ["EventSourceEventMap", base_config_1.TYPE],
      ["EventSource", base_config_1.TYPE_VALUE],
      ["EventTarget", base_config_1.TYPE_VALUE],
      ["External", base_config_1.TYPE_VALUE],
      ["File", base_config_1.TYPE_VALUE],
      ["FileList", base_config_1.TYPE_VALUE],
      ["FileReaderEventMap", base_config_1.TYPE],
      ["FileReader", base_config_1.TYPE_VALUE],
      ["FileSystem", base_config_1.TYPE_VALUE],
      ["FileSystemDirectoryEntry", base_config_1.TYPE_VALUE],
      ["FileSystemDirectoryHandle", base_config_1.TYPE_VALUE],
      ["FileSystemDirectoryReader", base_config_1.TYPE_VALUE],
      ["FileSystemEntry", base_config_1.TYPE_VALUE],
      ["FileSystemFileEntry", base_config_1.TYPE_VALUE],
      ["FileSystemFileHandle", base_config_1.TYPE_VALUE],
      ["FileSystemHandle", base_config_1.TYPE_VALUE],
      ["FileSystemWritableFileStream", base_config_1.TYPE_VALUE],
      ["FocusEvent", base_config_1.TYPE_VALUE],
      ["FontFace", base_config_1.TYPE_VALUE],
      ["FontFaceSetEventMap", base_config_1.TYPE],
      ["FontFaceSet", base_config_1.TYPE_VALUE],
      ["FontFaceSetLoadEvent", base_config_1.TYPE_VALUE],
      ["FontFaceSource", base_config_1.TYPE],
      ["FormData", base_config_1.TYPE_VALUE],
      ["FormDataEvent", base_config_1.TYPE_VALUE],
      ["FragmentDirective", base_config_1.TYPE_VALUE],
      ["GPU", base_config_1.TYPE_VALUE],
      ["GPUAdapter", base_config_1.TYPE_VALUE],
      ["GPUAdapterInfo", base_config_1.TYPE_VALUE],
      ["GPUBindGroup", base_config_1.TYPE_VALUE],
      ["GPUBindGroupLayout", base_config_1.TYPE_VALUE],
      ["GPUBindingCommandsMixin", base_config_1.TYPE],
      ["GPUBuffer", base_config_1.TYPE_VALUE],
      ["GPUCanvasContext", base_config_1.TYPE_VALUE],
      ["GPUCommandBuffer", base_config_1.TYPE_VALUE],
      ["GPUCommandEncoder", base_config_1.TYPE_VALUE],
      ["GPUCompilationInfo", base_config_1.TYPE_VALUE],
      ["GPUCompilationMessage", base_config_1.TYPE_VALUE],
      ["GPUComputePassEncoder", base_config_1.TYPE_VALUE],
      ["GPUComputePipeline", base_config_1.TYPE_VALUE],
      ["GPUDebugCommandsMixin", base_config_1.TYPE],
      ["GPUDeviceEventMap", base_config_1.TYPE],
      ["GPUDevice", base_config_1.TYPE_VALUE],
      ["GPUDeviceLostInfo", base_config_1.TYPE_VALUE],
      ["GPUError", base_config_1.TYPE_VALUE],
      ["GPUExternalTexture", base_config_1.TYPE_VALUE],
      ["GPUInternalError", base_config_1.TYPE_VALUE],
      ["GPUObjectBase", base_config_1.TYPE],
      ["GPUOutOfMemoryError", base_config_1.TYPE_VALUE],
      ["GPUPipelineBase", base_config_1.TYPE],
      ["GPUPipelineError", base_config_1.TYPE_VALUE],
      ["GPUPipelineLayout", base_config_1.TYPE_VALUE],
      ["GPUQuerySet", base_config_1.TYPE_VALUE],
      ["GPUQueue", base_config_1.TYPE_VALUE],
      ["GPURenderBundle", base_config_1.TYPE_VALUE],
      ["GPURenderBundleEncoder", base_config_1.TYPE_VALUE],
      ["GPURenderCommandsMixin", base_config_1.TYPE],
      ["GPURenderPassEncoder", base_config_1.TYPE_VALUE],
      ["GPURenderPipeline", base_config_1.TYPE_VALUE],
      ["GPUSampler", base_config_1.TYPE_VALUE],
      ["GPUShaderModule", base_config_1.TYPE_VALUE],
      ["GPUSupportedFeatures", base_config_1.TYPE_VALUE],
      ["GPUSupportedLimits", base_config_1.TYPE_VALUE],
      ["GPUTexture", base_config_1.TYPE_VALUE],
      ["GPUTextureView", base_config_1.TYPE_VALUE],
      ["GPUUncapturedErrorEvent", base_config_1.TYPE_VALUE],
      ["GPUValidationError", base_config_1.TYPE_VALUE],
      ["GainNode", base_config_1.TYPE_VALUE],
      ["Gamepad", base_config_1.TYPE_VALUE],
      ["GamepadButton", base_config_1.TYPE_VALUE],
      ["GamepadEvent", base_config_1.TYPE_VALUE],
      ["GamepadHapticActuator", base_config_1.TYPE_VALUE],
      ["GenericTransformStream", base_config_1.TYPE],
      ["Geolocation", base_config_1.TYPE_VALUE],
      ["GeolocationCoordinates", base_config_1.TYPE_VALUE],
      ["GeolocationPosition", base_config_1.TYPE_VALUE],
      ["GeolocationPositionError", base_config_1.TYPE_VALUE],
      ["GlobalEventHandlersEventMap", base_config_1.TYPE],
      ["GlobalEventHandlers", base_config_1.TYPE],
      ["HTMLAllCollection", base_config_1.TYPE_VALUE],
      ["HTMLAnchorElement", base_config_1.TYPE_VALUE],
      ["HTMLAreaElement", base_config_1.TYPE_VALUE],
      ["HTMLAudioElement", base_config_1.TYPE_VALUE],
      ["HTMLBRElement", base_config_1.TYPE_VALUE],
      ["HTMLBaseElement", base_config_1.TYPE_VALUE],
      ["HTMLBodyElementEventMap", base_config_1.TYPE],
      ["HTMLBodyElement", base_config_1.TYPE_VALUE],
      ["HTMLButtonElement", base_config_1.TYPE_VALUE],
      ["HTMLCanvasElement", base_config_1.TYPE_VALUE],
      ["HTMLCollectionBase", base_config_1.TYPE],
      ["HTMLCollection", base_config_1.TYPE_VALUE],
      ["HTMLCollectionOf", base_config_1.TYPE],
      ["HTMLDListElement", base_config_1.TYPE_VALUE],
      ["HTMLDataElement", base_config_1.TYPE_VALUE],
      ["HTMLDataListElement", base_config_1.TYPE_VALUE],
      ["HTMLDetailsElement", base_config_1.TYPE_VALUE],
      ["HTMLDialogElement", base_config_1.TYPE_VALUE],
      ["HTMLDirectoryElement", base_config_1.TYPE_VALUE],
      ["HTMLDivElement", base_config_1.TYPE_VALUE],
      ["HTMLDocument", base_config_1.TYPE_VALUE],
      ["HTMLElementEventMap", base_config_1.TYPE],
      ["HTMLElement", base_config_1.TYPE_VALUE],
      ["HTMLEmbedElement", base_config_1.TYPE_VALUE],
      ["HTMLFieldSetElement", base_config_1.TYPE_VALUE],
      ["HTMLFontElement", base_config_1.TYPE_VALUE],
      ["HTMLFormControlsCollection", base_config_1.TYPE_VALUE],
      ["HTMLFormElement", base_config_1.TYPE_VALUE],
      ["HTMLFrameElement", base_config_1.TYPE_VALUE],
      ["HTMLFrameSetElementEventMap", base_config_1.TYPE],
      ["HTMLFrameSetElement", base_config_1.TYPE_VALUE],
      ["HTMLHRElement", base_config_1.TYPE_VALUE],
      ["HTMLHeadElement", base_config_1.TYPE_VALUE],
      ["HTMLHeadingElement", base_config_1.TYPE_VALUE],
      ["HTMLHtmlElement", base_config_1.TYPE_VALUE],
      ["HTMLHyperlinkElementUtils", base_config_1.TYPE],
      ["HTMLIFrameElement", base_config_1.TYPE_VALUE],
      ["HTMLImageElement", base_config_1.TYPE_VALUE],
      ["HTMLInputElement", base_config_1.TYPE_VALUE],
      ["HTMLLIElement", base_config_1.TYPE_VALUE],
      ["HTMLLabelElement", base_config_1.TYPE_VALUE],
      ["HTMLLegendElement", base_config_1.TYPE_VALUE],
      ["HTMLLinkElement", base_config_1.TYPE_VALUE],
      ["HTMLMapElement", base_config_1.TYPE_VALUE],
      ["HTMLMarqueeElement", base_config_1.TYPE_VALUE],
      ["HTMLMediaElementEventMap", base_config_1.TYPE],
      ["HTMLMediaElement", base_config_1.TYPE_VALUE],
      ["HTMLMenuElement", base_config_1.TYPE_VALUE],
      ["HTMLMetaElement", base_config_1.TYPE_VALUE],
      ["HTMLMeterElement", base_config_1.TYPE_VALUE],
      ["HTMLModElement", base_config_1.TYPE_VALUE],
      ["HTMLOListElement", base_config_1.TYPE_VALUE],
      ["HTMLObjectElement", base_config_1.TYPE_VALUE],
      ["HTMLOptGroupElement", base_config_1.TYPE_VALUE],
      ["HTMLOptionElement", base_config_1.TYPE_VALUE],
      ["HTMLOptionsCollection", base_config_1.TYPE_VALUE],
      ["HTMLOrSVGElement", base_config_1.TYPE],
      ["HTMLOutputElement", base_config_1.TYPE_VALUE],
      ["HTMLParagraphElement", base_config_1.TYPE_VALUE],
      ["HTMLParamElement", base_config_1.TYPE_VALUE],
      ["HTMLPictureElement", base_config_1.TYPE_VALUE],
      ["HTMLPreElement", base_config_1.TYPE_VALUE],
      ["HTMLProgressElement", base_config_1.TYPE_VALUE],
      ["HTMLQuoteElement", base_config_1.TYPE_VALUE],
      ["HTMLScriptElement", base_config_1.TYPE_VALUE],
      ["HTMLSelectElement", base_config_1.TYPE_VALUE],
      ["HTMLSlotElement", base_config_1.TYPE_VALUE],
      ["HTMLSourceElement", base_config_1.TYPE_VALUE],
      ["HTMLSpanElement", base_config_1.TYPE_VALUE],
      ["HTMLStyleElement", base_config_1.TYPE_VALUE],
      ["HTMLTableCaptionElement", base_config_1.TYPE_VALUE],
      ["HTMLTableCellElement", base_config_1.TYPE_VALUE],
      ["HTMLTableColElement", base_config_1.TYPE_VALUE],
      ["HTMLTableDataCellElement", base_config_1.TYPE],
      ["HTMLTableElement", base_config_1.TYPE_VALUE],
      ["HTMLTableHeaderCellElement", base_config_1.TYPE],
      ["HTMLTableRowElement", base_config_1.TYPE_VALUE],
      ["HTMLTableSectionElement", base_config_1.TYPE_VALUE],
      ["HTMLTemplateElement", base_config_1.TYPE_VALUE],
      ["HTMLTextAreaElement", base_config_1.TYPE_VALUE],
      ["HTMLTimeElement", base_config_1.TYPE_VALUE],
      ["HTMLTitleElement", base_config_1.TYPE_VALUE],
      ["HTMLTrackElement", base_config_1.TYPE_VALUE],
      ["HTMLUListElement", base_config_1.TYPE_VALUE],
      ["HTMLUnknownElement", base_config_1.TYPE_VALUE],
      ["HTMLVideoElementEventMap", base_config_1.TYPE],
      ["HTMLVideoElement", base_config_1.TYPE_VALUE],
      ["HashChangeEvent", base_config_1.TYPE_VALUE],
      ["Headers", base_config_1.TYPE_VALUE],
      ["Highlight", base_config_1.TYPE_VALUE],
      ["HighlightRegistry", base_config_1.TYPE_VALUE],
      ["History", base_config_1.TYPE_VALUE],
      ["IDBCursor", base_config_1.TYPE_VALUE],
      ["IDBCursorWithValue", base_config_1.TYPE_VALUE],
      ["IDBDatabaseEventMap", base_config_1.TYPE],
      ["IDBDatabase", base_config_1.TYPE_VALUE],
      ["IDBFactory", base_config_1.TYPE_VALUE],
      ["IDBIndex", base_config_1.TYPE_VALUE],
      ["IDBKeyRange", base_config_1.TYPE_VALUE],
      ["IDBObjectStore", base_config_1.TYPE_VALUE],
      ["IDBOpenDBRequestEventMap", base_config_1.TYPE],
      ["IDBOpenDBRequest", base_config_1.TYPE_VALUE],
      ["IDBRequestEventMap", base_config_1.TYPE],
      ["IDBRequest", base_config_1.TYPE_VALUE],
      ["IDBTransactionEventMap", base_config_1.TYPE],
      ["IDBTransaction", base_config_1.TYPE_VALUE],
      ["IDBVersionChangeEvent", base_config_1.TYPE_VALUE],
      ["IIRFilterNode", base_config_1.TYPE_VALUE],
      ["IdleDeadline", base_config_1.TYPE_VALUE],
      ["ImageBitmap", base_config_1.TYPE_VALUE],
      ["ImageBitmapRenderingContext", base_config_1.TYPE_VALUE],
      ["ImageCapture", base_config_1.TYPE_VALUE],
      ["ImageData", base_config_1.TYPE_VALUE],
      ["ImageDecoder", base_config_1.TYPE_VALUE],
      ["ImageTrack", base_config_1.TYPE_VALUE],
      ["ImageTrackList", base_config_1.TYPE_VALUE],
      ["ImportMeta", base_config_1.TYPE],
      ["InputDeviceInfo", base_config_1.TYPE_VALUE],
      ["InputEvent", base_config_1.TYPE_VALUE],
      ["IntersectionObserver", base_config_1.TYPE_VALUE],
      ["IntersectionObserverEntry", base_config_1.TYPE_VALUE],
      ["KHR_parallel_shader_compile", base_config_1.TYPE],
      ["KeyboardEvent", base_config_1.TYPE_VALUE],
      ["KeyframeEffect", base_config_1.TYPE_VALUE],
      ["LargestContentfulPaint", base_config_1.TYPE_VALUE],
      ["LinkStyle", base_config_1.TYPE],
      ["Location", base_config_1.TYPE_VALUE],
      ["Lock", base_config_1.TYPE_VALUE],
      ["LockManager", base_config_1.TYPE_VALUE],
      ["MIDIAccessEventMap", base_config_1.TYPE],
      ["MIDIAccess", base_config_1.TYPE_VALUE],
      ["MIDIConnectionEvent", base_config_1.TYPE_VALUE],
      ["MIDIInputEventMap", base_config_1.TYPE],
      ["MIDIInput", base_config_1.TYPE_VALUE],
      ["MIDIInputMap", base_config_1.TYPE_VALUE],
      ["MIDIMessageEvent", base_config_1.TYPE_VALUE],
      ["MIDIOutput", base_config_1.TYPE_VALUE],
      ["MIDIOutputMap", base_config_1.TYPE_VALUE],
      ["MIDIPortEventMap", base_config_1.TYPE],
      ["MIDIPort", base_config_1.TYPE_VALUE],
      ["MathMLElementEventMap", base_config_1.TYPE],
      ["MathMLElement", base_config_1.TYPE_VALUE],
      ["MediaCapabilities", base_config_1.TYPE_VALUE],
      ["MediaDeviceInfo", base_config_1.TYPE_VALUE],
      ["MediaDevicesEventMap", base_config_1.TYPE],
      ["MediaDevices", base_config_1.TYPE_VALUE],
      ["MediaElementAudioSourceNode", base_config_1.TYPE_VALUE],
      ["MediaEncryptedEvent", base_config_1.TYPE_VALUE],
      ["MediaError", base_config_1.TYPE_VALUE],
      ["MediaKeyMessageEvent", base_config_1.TYPE_VALUE],
      ["MediaKeySessionEventMap", base_config_1.TYPE],
      ["MediaKeySession", base_config_1.TYPE_VALUE],
      ["MediaKeyStatusMap", base_config_1.TYPE_VALUE],
      ["MediaKeySystemAccess", base_config_1.TYPE_VALUE],
      ["MediaKeys", base_config_1.TYPE_VALUE],
      ["MediaList", base_config_1.TYPE_VALUE],
      ["MediaMetadata", base_config_1.TYPE_VALUE],
      ["MediaQueryListEventMap", base_config_1.TYPE],
      ["MediaQueryList", base_config_1.TYPE_VALUE],
      ["MediaQueryListEvent", base_config_1.TYPE_VALUE],
      ["MediaRecorderEventMap", base_config_1.TYPE],
      ["MediaRecorder", base_config_1.TYPE_VALUE],
      ["MediaSession", base_config_1.TYPE_VALUE],
      ["MediaSourceEventMap", base_config_1.TYPE],
      ["MediaSource", base_config_1.TYPE_VALUE],
      ["MediaSourceHandle", base_config_1.TYPE_VALUE],
      ["MediaStreamEventMap", base_config_1.TYPE],
      ["MediaStream", base_config_1.TYPE_VALUE],
      ["MediaStreamAudioDestinationNode", base_config_1.TYPE_VALUE],
      ["MediaStreamAudioSourceNode", base_config_1.TYPE_VALUE],
      ["MediaStreamTrackEventMap", base_config_1.TYPE],
      ["MediaStreamTrack", base_config_1.TYPE_VALUE],
      ["MediaStreamTrackEvent", base_config_1.TYPE_VALUE],
      ["MessageChannel", base_config_1.TYPE_VALUE],
      ["MessageEvent", base_config_1.TYPE_VALUE],
      ["MessageEventTargetEventMap", base_config_1.TYPE],
      ["MessageEventTarget", base_config_1.TYPE],
      ["MessagePortEventMap", base_config_1.TYPE],
      ["MessagePort", base_config_1.TYPE_VALUE],
      ["MimeType", base_config_1.TYPE_VALUE],
      ["MimeTypeArray", base_config_1.TYPE_VALUE],
      ["MouseEvent", base_config_1.TYPE_VALUE],
      ["MutationObserver", base_config_1.TYPE_VALUE],
      ["MutationRecord", base_config_1.TYPE_VALUE],
      ["NamedNodeMap", base_config_1.TYPE_VALUE],
      ["NavigateEvent", base_config_1.TYPE_VALUE],
      ["NavigationEventMap", base_config_1.TYPE],
      ["Navigation", base_config_1.TYPE_VALUE],
      ["NavigationActivation", base_config_1.TYPE_VALUE],
      ["NavigationCurrentEntryChangeEvent", base_config_1.TYPE_VALUE],
      ["NavigationDestination", base_config_1.TYPE_VALUE],
      ["NavigationHistoryEntryEventMap", base_config_1.TYPE],
      ["NavigationHistoryEntry", base_config_1.TYPE_VALUE],
      ["NavigationPrecommitController", base_config_1.TYPE_VALUE],
      ["NavigationPreloadManager", base_config_1.TYPE_VALUE],
      ["NavigationTransition", base_config_1.TYPE_VALUE],
      ["Navigator", base_config_1.TYPE_VALUE],
      ["NavigatorAutomationInformation", base_config_1.TYPE],
      ["NavigatorBadge", base_config_1.TYPE],
      ["NavigatorConcurrentHardware", base_config_1.TYPE],
      ["NavigatorContentUtils", base_config_1.TYPE],
      ["NavigatorCookies", base_config_1.TYPE],
      ["NavigatorGPU", base_config_1.TYPE],
      ["NavigatorID", base_config_1.TYPE],
      ["NavigatorLanguage", base_config_1.TYPE],
      ["NavigatorLocks", base_config_1.TYPE],
      ["NavigatorLogin", base_config_1.TYPE_VALUE],
      ["NavigatorOnLine", base_config_1.TYPE],
      ["NavigatorPlugins", base_config_1.TYPE],
      ["NavigatorStorage", base_config_1.TYPE],
      ["Node", base_config_1.TYPE_VALUE],
      ["NodeIterator", base_config_1.TYPE_VALUE],
      ["NodeList", base_config_1.TYPE_VALUE],
      ["NodeListOf", base_config_1.TYPE],
      ["NonDocumentTypeChildNode", base_config_1.TYPE],
      ["NonElementParentNode", base_config_1.TYPE],
      ["NotificationEventMap", base_config_1.TYPE],
      ["Notification", base_config_1.TYPE_VALUE],
      ["OES_draw_buffers_indexed", base_config_1.TYPE],
      ["OES_element_index_uint", base_config_1.TYPE],
      ["OES_fbo_render_mipmap", base_config_1.TYPE],
      ["OES_standard_derivatives", base_config_1.TYPE],
      ["OES_texture_float", base_config_1.TYPE],
      ["OES_texture_float_linear", base_config_1.TYPE],
      ["OES_texture_half_float", base_config_1.TYPE],
      ["OES_texture_half_float_linear", base_config_1.TYPE],
      ["OES_vertex_array_object", base_config_1.TYPE],
      ["OVR_multiview2", base_config_1.TYPE],
      ["OfflineAudioCompletionEvent", base_config_1.TYPE_VALUE],
      ["OfflineAudioContextEventMap", base_config_1.TYPE],
      ["OfflineAudioContext", base_config_1.TYPE_VALUE],
      ["OffscreenCanvasEventMap", base_config_1.TYPE],
      ["OffscreenCanvas", base_config_1.TYPE_VALUE],
      ["OffscreenCanvasRenderingContext2D", base_config_1.TYPE_VALUE],
      ["OscillatorNode", base_config_1.TYPE_VALUE],
      ["OverconstrainedError", base_config_1.TYPE_VALUE],
      ["PageRevealEvent", base_config_1.TYPE_VALUE],
      ["PageSwapEvent", base_config_1.TYPE_VALUE],
      ["PageTransitionEvent", base_config_1.TYPE_VALUE],
      ["PaintTimingMixin", base_config_1.TYPE],
      ["PannerNode", base_config_1.TYPE_VALUE],
      ["ParentNode", base_config_1.TYPE],
      ["Path2D", base_config_1.TYPE_VALUE],
      ["PaymentAddress", base_config_1.TYPE_VALUE],
      ["PaymentMethodChangeEvent", base_config_1.TYPE_VALUE],
      ["PaymentRequestEventMap", base_config_1.TYPE],
      ["PaymentRequest", base_config_1.TYPE_VALUE],
      ["PaymentRequestUpdateEvent", base_config_1.TYPE_VALUE],
      ["PaymentResponseEventMap", base_config_1.TYPE],
      ["PaymentResponse", base_config_1.TYPE_VALUE],
      ["PerformanceEventMap", base_config_1.TYPE],
      ["Performance", base_config_1.TYPE_VALUE],
      ["PerformanceEntry", base_config_1.TYPE_VALUE],
      ["PerformanceEventTiming", base_config_1.TYPE_VALUE],
      ["PerformanceMark", base_config_1.TYPE_VALUE],
      ["PerformanceMeasure", base_config_1.TYPE_VALUE],
      ["PerformanceNavigation", base_config_1.TYPE_VALUE],
      ["PerformanceNavigationTiming", base_config_1.TYPE_VALUE],
      ["PerformanceObserver", base_config_1.TYPE_VALUE],
      ["PerformanceObserverEntryList", base_config_1.TYPE_VALUE],
      ["PerformancePaintTiming", base_config_1.TYPE_VALUE],
      ["PerformanceResourceTiming", base_config_1.TYPE_VALUE],
      ["PerformanceServerTiming", base_config_1.TYPE_VALUE],
      ["PerformanceTiming", base_config_1.TYPE_VALUE],
      ["PeriodicWave", base_config_1.TYPE_VALUE],
      ["PermissionStatusEventMap", base_config_1.TYPE],
      ["PermissionStatus", base_config_1.TYPE_VALUE],
      ["Permissions", base_config_1.TYPE_VALUE],
      ["PictureInPictureEvent", base_config_1.TYPE_VALUE],
      ["PictureInPictureWindowEventMap", base_config_1.TYPE],
      ["PictureInPictureWindow", base_config_1.TYPE_VALUE],
      ["Plugin", base_config_1.TYPE_VALUE],
      ["PluginArray", base_config_1.TYPE_VALUE],
      ["PointerEvent", base_config_1.TYPE_VALUE],
      ["PopStateEvent", base_config_1.TYPE_VALUE],
      ["PopoverTargetAttributes", base_config_1.TYPE],
      ["ProcessingInstruction", base_config_1.TYPE_VALUE],
      ["ProgressEvent", base_config_1.TYPE_VALUE],
      ["PromiseRejectionEvent", base_config_1.TYPE_VALUE],
      ["PublicKeyCredential", base_config_1.TYPE_VALUE],
      ["PushManager", base_config_1.TYPE_VALUE],
      ["PushManagerAttribute", base_config_1.TYPE],
      ["PushSubscription", base_config_1.TYPE_VALUE],
      ["PushSubscriptionOptions", base_config_1.TYPE_VALUE],
      ["RTCCertificate", base_config_1.TYPE_VALUE],
      ["RTCDTMFSenderEventMap", base_config_1.TYPE],
      ["RTCDTMFSender", base_config_1.TYPE_VALUE],
      ["RTCDTMFToneChangeEvent", base_config_1.TYPE_VALUE],
      ["RTCDataChannelEventMap", base_config_1.TYPE],
      ["RTCDataChannel", base_config_1.TYPE_VALUE],
      ["RTCDataChannelEvent", base_config_1.TYPE_VALUE],
      ["RTCDtlsTransportEventMap", base_config_1.TYPE],
      ["RTCDtlsTransport", base_config_1.TYPE_VALUE],
      ["RTCEncodedAudioFrame", base_config_1.TYPE_VALUE],
      ["RTCEncodedVideoFrame", base_config_1.TYPE_VALUE],
      ["RTCError", base_config_1.TYPE_VALUE],
      ["RTCErrorEvent", base_config_1.TYPE_VALUE],
      ["RTCIceCandidate", base_config_1.TYPE_VALUE],
      ["RTCIceCandidatePair", base_config_1.TYPE],
      ["RTCIceTransportEventMap", base_config_1.TYPE],
      ["RTCIceTransport", base_config_1.TYPE_VALUE],
      ["RTCPeerConnectionEventMap", base_config_1.TYPE],
      ["RTCPeerConnection", base_config_1.TYPE_VALUE],
      ["RTCPeerConnectionIceErrorEvent", base_config_1.TYPE_VALUE],
      ["RTCPeerConnectionIceEvent", base_config_1.TYPE_VALUE],
      ["RTCRtpReceiver", base_config_1.TYPE_VALUE],
      ["RTCRtpScriptTransform", base_config_1.TYPE_VALUE],
      ["RTCRtpSender", base_config_1.TYPE_VALUE],
      ["RTCRtpTransceiver", base_config_1.TYPE_VALUE],
      ["RTCSctpTransportEventMap", base_config_1.TYPE],
      ["RTCSctpTransport", base_config_1.TYPE_VALUE],
      ["RTCSessionDescription", base_config_1.TYPE_VALUE],
      ["RTCStatsReport", base_config_1.TYPE_VALUE],
      ["RTCTrackEvent", base_config_1.TYPE_VALUE],
      ["RadioNodeList", base_config_1.TYPE_VALUE],
      ["Range", base_config_1.TYPE_VALUE],
      ["ReadableByteStreamController", base_config_1.TYPE_VALUE],
      ["ReadableStream", base_config_1.TYPE_VALUE],
      ["ReadableStreamBYOBReader", base_config_1.TYPE_VALUE],
      ["ReadableStreamBYOBRequest", base_config_1.TYPE_VALUE],
      ["ReadableStreamDefaultController", base_config_1.TYPE_VALUE],
      ["ReadableStreamDefaultReader", base_config_1.TYPE_VALUE],
      ["ReadableStreamGenericReader", base_config_1.TYPE],
      ["RemotePlaybackEventMap", base_config_1.TYPE],
      ["RemotePlayback", base_config_1.TYPE_VALUE],
      ["ReportingObserver", base_config_1.TYPE_VALUE],
      ["Request", base_config_1.TYPE_VALUE],
      ["ResizeObserver", base_config_1.TYPE_VALUE],
      ["ResizeObserverEntry", base_config_1.TYPE_VALUE],
      ["ResizeObserverSize", base_config_1.TYPE_VALUE],
      ["Response", base_config_1.TYPE_VALUE],
      ["SVGAElement", base_config_1.TYPE_VALUE],
      ["SVGAngle", base_config_1.TYPE_VALUE],
      ["SVGAnimateElement", base_config_1.TYPE_VALUE],
      ["SVGAnimateMotionElement", base_config_1.TYPE_VALUE],
      ["SVGAnimateTransformElement", base_config_1.TYPE_VALUE],
      ["SVGAnimatedAngle", base_config_1.TYPE_VALUE],
      ["SVGAnimatedBoolean", base_config_1.TYPE_VALUE],
      ["SVGAnimatedEnumeration", base_config_1.TYPE_VALUE],
      ["SVGAnimatedInteger", base_config_1.TYPE_VALUE],
      ["SVGAnimatedLength", base_config_1.TYPE_VALUE],
      ["SVGAnimatedLengthList", base_config_1.TYPE_VALUE],
      ["SVGAnimatedNumber", base_config_1.TYPE_VALUE],
      ["SVGAnimatedNumberList", base_config_1.TYPE_VALUE],
      ["SVGAnimatedPoints", base_config_1.TYPE],
      ["SVGAnimatedPreserveAspectRatio", base_config_1.TYPE_VALUE],
      ["SVGAnimatedRect", base_config_1.TYPE_VALUE],
      ["SVGAnimatedString", base_config_1.TYPE_VALUE],
      ["SVGAnimatedTransformList", base_config_1.TYPE_VALUE],
      ["SVGAnimationElement", base_config_1.TYPE_VALUE],
      ["SVGCircleElement", base_config_1.TYPE_VALUE],
      ["SVGClipPathElement", base_config_1.TYPE_VALUE],
      ["SVGComponentTransferFunctionElement", base_config_1.TYPE_VALUE],
      ["SVGDefsElement", base_config_1.TYPE_VALUE],
      ["SVGDescElement", base_config_1.TYPE_VALUE],
      ["SVGElementEventMap", base_config_1.TYPE],
      ["SVGElement", base_config_1.TYPE_VALUE],
      ["SVGEllipseElement", base_config_1.TYPE_VALUE],
      ["SVGFEBlendElement", base_config_1.TYPE_VALUE],
      ["SVGFEColorMatrixElement", base_config_1.TYPE_VALUE],
      ["SVGFEComponentTransferElement", base_config_1.TYPE_VALUE],
      ["SVGFECompositeElement", base_config_1.TYPE_VALUE],
      ["SVGFEConvolveMatrixElement", base_config_1.TYPE_VALUE],
      ["SVGFEDiffuseLightingElement", base_config_1.TYPE_VALUE],
      ["SVGFEDisplacementMapElement", base_config_1.TYPE_VALUE],
      ["SVGFEDistantLightElement", base_config_1.TYPE_VALUE],
      ["SVGFEDropShadowElement", base_config_1.TYPE_VALUE],
      ["SVGFEFloodElement", base_config_1.TYPE_VALUE],
      ["SVGFEFuncAElement", base_config_1.TYPE_VALUE],
      ["SVGFEFuncBElement", base_config_1.TYPE_VALUE],
      ["SVGFEFuncGElement", base_config_1.TYPE_VALUE],
      ["SVGFEFuncRElement", base_config_1.TYPE_VALUE],
      ["SVGFEGaussianBlurElement", base_config_1.TYPE_VALUE],
      ["SVGFEImageElement", base_config_1.TYPE_VALUE],
      ["SVGFEMergeElement", base_config_1.TYPE_VALUE],
      ["SVGFEMergeNodeElement", base_config_1.TYPE_VALUE],
      ["SVGFEMorphologyElement", base_config_1.TYPE_VALUE],
      ["SVGFEOffsetElement", base_config_1.TYPE_VALUE],
      ["SVGFEPointLightElement", base_config_1.TYPE_VALUE],
      ["SVGFESpecularLightingElement", base_config_1.TYPE_VALUE],
      ["SVGFESpotLightElement", base_config_1.TYPE_VALUE],
      ["SVGFETileElement", base_config_1.TYPE_VALUE],
      ["SVGFETurbulenceElement", base_config_1.TYPE_VALUE],
      ["SVGFilterElement", base_config_1.TYPE_VALUE],
      ["SVGFilterPrimitiveStandardAttributes", base_config_1.TYPE],
      ["SVGFitToViewBox", base_config_1.TYPE],
      ["SVGForeignObjectElement", base_config_1.TYPE_VALUE],
      ["SVGGElement", base_config_1.TYPE_VALUE],
      ["SVGGeometryElement", base_config_1.TYPE_VALUE],
      ["SVGGradientElement", base_config_1.TYPE_VALUE],
      ["SVGGraphicsElement", base_config_1.TYPE_VALUE],
      ["SVGImageElement", base_config_1.TYPE_VALUE],
      ["SVGLength", base_config_1.TYPE_VALUE],
      ["SVGLengthList", base_config_1.TYPE_VALUE],
      ["SVGLineElement", base_config_1.TYPE_VALUE],
      ["SVGLinearGradientElement", base_config_1.TYPE_VALUE],
      ["SVGMPathElement", base_config_1.TYPE_VALUE],
      ["SVGMarkerElement", base_config_1.TYPE_VALUE],
      ["SVGMaskElement", base_config_1.TYPE_VALUE],
      ["SVGMetadataElement", base_config_1.TYPE_VALUE],
      ["SVGNumber", base_config_1.TYPE_VALUE],
      ["SVGNumberList", base_config_1.TYPE_VALUE],
      ["SVGPathElement", base_config_1.TYPE_VALUE],
      ["SVGPatternElement", base_config_1.TYPE_VALUE],
      ["SVGPointList", base_config_1.TYPE_VALUE],
      ["SVGPolygonElement", base_config_1.TYPE_VALUE],
      ["SVGPolylineElement", base_config_1.TYPE_VALUE],
      ["SVGPreserveAspectRatio", base_config_1.TYPE_VALUE],
      ["SVGRadialGradientElement", base_config_1.TYPE_VALUE],
      ["SVGRectElement", base_config_1.TYPE_VALUE],
      ["SVGSVGElementEventMap", base_config_1.TYPE],
      ["SVGSVGElement", base_config_1.TYPE_VALUE],
      ["SVGScriptElement", base_config_1.TYPE_VALUE],
      ["SVGSetElement", base_config_1.TYPE_VALUE],
      ["SVGStopElement", base_config_1.TYPE_VALUE],
      ["SVGStringList", base_config_1.TYPE_VALUE],
      ["SVGStyleElement", base_config_1.TYPE_VALUE],
      ["SVGSwitchElement", base_config_1.TYPE_VALUE],
      ["SVGSymbolElement", base_config_1.TYPE_VALUE],
      ["SVGTSpanElement", base_config_1.TYPE_VALUE],
      ["SVGTests", base_config_1.TYPE],
      ["SVGTextContentElement", base_config_1.TYPE_VALUE],
      ["SVGTextElement", base_config_1.TYPE_VALUE],
      ["SVGTextPathElement", base_config_1.TYPE_VALUE],
      ["SVGTextPositioningElement", base_config_1.TYPE_VALUE],
      ["SVGTitleElement", base_config_1.TYPE_VALUE],
      ["SVGTransform", base_config_1.TYPE_VALUE],
      ["SVGTransformList", base_config_1.TYPE_VALUE],
      ["SVGURIReference", base_config_1.TYPE],
      ["SVGUnitTypes", base_config_1.TYPE_VALUE],
      ["SVGUseElement", base_config_1.TYPE_VALUE],
      ["SVGViewElement", base_config_1.TYPE_VALUE],
      ["Sanitizer", base_config_1.TYPE_VALUE],
      ["Scheduler", base_config_1.TYPE_VALUE],
      ["Screen", base_config_1.TYPE_VALUE],
      ["ScreenOrientationEventMap", base_config_1.TYPE],
      ["ScreenOrientation", base_config_1.TYPE_VALUE],
      ["ScriptProcessorNodeEventMap", base_config_1.TYPE],
      ["ScriptProcessorNode", base_config_1.TYPE_VALUE],
      ["ScrollTimeline", base_config_1.TYPE_VALUE],
      ["SecurityPolicyViolationEvent", base_config_1.TYPE_VALUE],
      ["Selection", base_config_1.TYPE_VALUE],
      ["ServiceWorkerEventMap", base_config_1.TYPE],
      ["ServiceWorker", base_config_1.TYPE_VALUE],
      ["ServiceWorkerContainerEventMap", base_config_1.TYPE],
      ["ServiceWorkerContainer", base_config_1.TYPE_VALUE],
      ["ServiceWorkerRegistrationEventMap", base_config_1.TYPE],
      ["ServiceWorkerRegistration", base_config_1.TYPE_VALUE],
      ["ShadowRootEventMap", base_config_1.TYPE],
      ["ShadowRoot", base_config_1.TYPE_VALUE],
      ["SharedWorker", base_config_1.TYPE_VALUE],
      ["Slottable", base_config_1.TYPE],
      ["SourceBufferEventMap", base_config_1.TYPE],
      ["SourceBuffer", base_config_1.TYPE_VALUE],
      ["SourceBufferListEventMap", base_config_1.TYPE],
      ["SourceBufferList", base_config_1.TYPE_VALUE],
      ["SpeechRecognitionAlternative", base_config_1.TYPE_VALUE],
      ["SpeechRecognitionErrorEvent", base_config_1.TYPE_VALUE],
      ["SpeechRecognitionEvent", base_config_1.TYPE_VALUE],
      ["SpeechRecognitionResult", base_config_1.TYPE_VALUE],
      ["SpeechRecognitionResultList", base_config_1.TYPE_VALUE],
      ["SpeechSynthesisEventMap", base_config_1.TYPE],
      ["SpeechSynthesis", base_config_1.TYPE_VALUE],
      ["SpeechSynthesisErrorEvent", base_config_1.TYPE_VALUE],
      ["SpeechSynthesisEvent", base_config_1.TYPE_VALUE],
      ["SpeechSynthesisUtteranceEventMap", base_config_1.TYPE],
      ["SpeechSynthesisUtterance", base_config_1.TYPE_VALUE],
      ["SpeechSynthesisVoice", base_config_1.TYPE_VALUE],
      ["StaticRange", base_config_1.TYPE_VALUE],
      ["StereoPannerNode", base_config_1.TYPE_VALUE],
      ["Storage", base_config_1.TYPE_VALUE],
      ["StorageEvent", base_config_1.TYPE_VALUE],
      ["StorageManager", base_config_1.TYPE_VALUE],
      ["StylePropertyMap", base_config_1.TYPE_VALUE],
      ["StylePropertyMapReadOnly", base_config_1.TYPE_VALUE],
      ["StyleSheet", base_config_1.TYPE_VALUE],
      ["StyleSheetList", base_config_1.TYPE_VALUE],
      ["SubmitEvent", base_config_1.TYPE_VALUE],
      ["SubtleCrypto", base_config_1.TYPE_VALUE],
      ["TaskController", base_config_1.TYPE_VALUE],
      ["TaskPriorityChangeEvent", base_config_1.TYPE_VALUE],
      ["TaskSignalEventMap", base_config_1.TYPE],
      ["TaskSignal", base_config_1.TYPE_VALUE],
      ["Text", base_config_1.TYPE_VALUE],
      ["TextDecoder", base_config_1.TYPE_VALUE],
      ["TextDecoderCommon", base_config_1.TYPE],
      ["TextDecoderStream", base_config_1.TYPE_VALUE],
      ["TextEncoder", base_config_1.TYPE_VALUE],
      ["TextEncoderCommon", base_config_1.TYPE],
      ["TextEncoderStream", base_config_1.TYPE_VALUE],
      ["TextEvent", base_config_1.TYPE_VALUE],
      ["TextMetrics", base_config_1.TYPE_VALUE],
      ["TextTrackEventMap", base_config_1.TYPE],
      ["TextTrack", base_config_1.TYPE_VALUE],
      ["TextTrackCueEventMap", base_config_1.TYPE],
      ["TextTrackCue", base_config_1.TYPE_VALUE],
      ["TextTrackCueList", base_config_1.TYPE_VALUE],
      ["TextTrackListEventMap", base_config_1.TYPE],
      ["TextTrackList", base_config_1.TYPE_VALUE],
      ["TimeRanges", base_config_1.TYPE_VALUE],
      ["ToggleEvent", base_config_1.TYPE_VALUE],
      ["Touch", base_config_1.TYPE_VALUE],
      ["TouchEvent", base_config_1.TYPE_VALUE],
      ["TouchList", base_config_1.TYPE_VALUE],
      ["TrackEvent", base_config_1.TYPE_VALUE],
      ["TransformStream", base_config_1.TYPE_VALUE],
      ["TransformStreamDefaultController", base_config_1.TYPE_VALUE],
      ["TransitionEvent", base_config_1.TYPE_VALUE],
      ["TreeWalker", base_config_1.TYPE_VALUE],
      ["UIEvent", base_config_1.TYPE_VALUE],
      ["URL", base_config_1.TYPE_VALUE],
      ["webkitURL", base_config_1.TYPE_VALUE],
      ["URLPattern", base_config_1.TYPE_VALUE],
      ["URLSearchParams", base_config_1.TYPE_VALUE],
      ["UserActivation", base_config_1.TYPE_VALUE],
      ["VTTCue", base_config_1.TYPE_VALUE],
      ["VTTRegion", base_config_1.TYPE_VALUE],
      ["ValidityState", base_config_1.TYPE_VALUE],
      ["VideoColorSpace", base_config_1.TYPE_VALUE],
      ["VideoDecoderEventMap", base_config_1.TYPE],
      ["VideoDecoder", base_config_1.TYPE_VALUE],
      ["VideoEncoderEventMap", base_config_1.TYPE],
      ["VideoEncoder", base_config_1.TYPE_VALUE],
      ["VideoFrame", base_config_1.TYPE_VALUE],
      ["VideoPlaybackQuality", base_config_1.TYPE_VALUE],
      ["ViewTimeline", base_config_1.TYPE_VALUE],
      ["ViewTransition", base_config_1.TYPE_VALUE],
      ["ViewTransitionTypeSet", base_config_1.TYPE_VALUE],
      ["VisualViewportEventMap", base_config_1.TYPE],
      ["VisualViewport", base_config_1.TYPE_VALUE],
      ["WEBGL_color_buffer_float", base_config_1.TYPE],
      ["WEBGL_compressed_texture_astc", base_config_1.TYPE],
      ["WEBGL_compressed_texture_etc", base_config_1.TYPE],
      ["WEBGL_compressed_texture_etc1", base_config_1.TYPE],
      ["WEBGL_compressed_texture_pvrtc", base_config_1.TYPE],
      ["WEBGL_compressed_texture_s3tc", base_config_1.TYPE],
      ["WEBGL_compressed_texture_s3tc_srgb", base_config_1.TYPE],
      ["WEBGL_debug_renderer_info", base_config_1.TYPE],
      ["WEBGL_debug_shaders", base_config_1.TYPE],
      ["WEBGL_depth_texture", base_config_1.TYPE],
      ["WEBGL_draw_buffers", base_config_1.TYPE],
      ["WEBGL_lose_context", base_config_1.TYPE],
      ["WEBGL_multi_draw", base_config_1.TYPE],
      ["WGSLLanguageFeatures", base_config_1.TYPE_VALUE],
      ["WakeLock", base_config_1.TYPE_VALUE],
      ["WakeLockSentinelEventMap", base_config_1.TYPE],
      ["WakeLockSentinel", base_config_1.TYPE_VALUE],
      ["WaveShaperNode", base_config_1.TYPE_VALUE],
      ["WebGL2RenderingContext", base_config_1.TYPE_VALUE],
      ["WebGL2RenderingContextBase", base_config_1.TYPE],
      ["WebGL2RenderingContextOverloads", base_config_1.TYPE],
      ["WebGLActiveInfo", base_config_1.TYPE_VALUE],
      ["WebGLBuffer", base_config_1.TYPE_VALUE],
      ["WebGLContextEvent", base_config_1.TYPE_VALUE],
      ["WebGLFramebuffer", base_config_1.TYPE_VALUE],
      ["WebGLProgram", base_config_1.TYPE_VALUE],
      ["WebGLQuery", base_config_1.TYPE_VALUE],
      ["WebGLRenderbuffer", base_config_1.TYPE_VALUE],
      ["WebGLRenderingContext", base_config_1.TYPE_VALUE],
      ["WebGLRenderingContextBase", base_config_1.TYPE],
      ["WebGLRenderingContextOverloads", base_config_1.TYPE],
      ["WebGLSampler", base_config_1.TYPE_VALUE],
      ["WebGLShader", base_config_1.TYPE_VALUE],
      ["WebGLShaderPrecisionFormat", base_config_1.TYPE_VALUE],
      ["WebGLSync", base_config_1.TYPE_VALUE],
      ["WebGLTexture", base_config_1.TYPE_VALUE],
      ["WebGLTransformFeedback", base_config_1.TYPE_VALUE],
      ["WebGLUniformLocation", base_config_1.TYPE_VALUE],
      ["WebGLVertexArrayObject", base_config_1.TYPE_VALUE],
      ["WebGLVertexArrayObjectOES", base_config_1.TYPE],
      ["WebSocketEventMap", base_config_1.TYPE],
      ["WebSocket", base_config_1.TYPE_VALUE],
      ["WebTransport", base_config_1.TYPE_VALUE],
      ["WebTransportBidirectionalStream", base_config_1.TYPE_VALUE],
      ["WebTransportDatagramDuplexStream", base_config_1.TYPE_VALUE],
      ["WebTransportError", base_config_1.TYPE_VALUE],
      ["WheelEvent", base_config_1.TYPE_VALUE],
      ["WindowEventMap", base_config_1.TYPE],
      ["Window", base_config_1.TYPE_VALUE],
      ["WindowEventHandlersEventMap", base_config_1.TYPE],
      ["WindowEventHandlers", base_config_1.TYPE],
      ["WindowLocalStorage", base_config_1.TYPE],
      ["WindowOrWorkerGlobalScope", base_config_1.TYPE],
      ["WindowSessionStorage", base_config_1.TYPE],
      ["WorkerEventMap", base_config_1.TYPE],
      ["Worker", base_config_1.TYPE_VALUE],
      ["Worklet", base_config_1.TYPE_VALUE],
      ["WritableStream", base_config_1.TYPE_VALUE],
      ["WritableStreamDefaultController", base_config_1.TYPE_VALUE],
      ["WritableStreamDefaultWriter", base_config_1.TYPE_VALUE],
      ["XMLDocument", base_config_1.TYPE_VALUE],
      ["XMLHttpRequestEventMap", base_config_1.TYPE],
      ["XMLHttpRequest", base_config_1.TYPE_VALUE],
      ["XMLHttpRequestEventTargetEventMap", base_config_1.TYPE],
      ["XMLHttpRequestEventTarget", base_config_1.TYPE_VALUE],
      ["XMLHttpRequestUpload", base_config_1.TYPE_VALUE],
      ["XMLSerializer", base_config_1.TYPE_VALUE],
      ["XPathEvaluator", base_config_1.TYPE_VALUE],
      ["XPathEvaluatorBase", base_config_1.TYPE],
      ["XPathExpression", base_config_1.TYPE_VALUE],
      ["XPathResult", base_config_1.TYPE_VALUE],
      ["XSLTProcessor", base_config_1.TYPE_VALUE],
      ["CSS", base_config_1.TYPE_VALUE],
      ["WebAssembly", base_config_1.TYPE_VALUE],
      ["Console", base_config_1.TYPE],
      ["AudioDataOutputCallback", base_config_1.TYPE],
      ["BlobCallback", base_config_1.TYPE],
      ["CustomElementConstructor", base_config_1.TYPE],
      ["DecodeErrorCallback", base_config_1.TYPE],
      ["DecodeSuccessCallback", base_config_1.TYPE],
      ["EncodedAudioChunkOutputCallback", base_config_1.TYPE],
      ["EncodedVideoChunkOutputCallback", base_config_1.TYPE],
      ["ErrorCallback", base_config_1.TYPE],
      ["FileCallback", base_config_1.TYPE],
      ["FileSystemEntriesCallback", base_config_1.TYPE],
      ["FileSystemEntryCallback", base_config_1.TYPE],
      ["FrameRequestCallback", base_config_1.TYPE],
      ["FunctionStringCallback", base_config_1.TYPE],
      ["IdleRequestCallback", base_config_1.TYPE],
      ["IntersectionObserverCallback", base_config_1.TYPE],
      ["LockGrantedCallback", base_config_1.TYPE],
      ["MediaSessionActionHandler", base_config_1.TYPE],
      ["MutationCallback", base_config_1.TYPE],
      ["NavigationInterceptHandler", base_config_1.TYPE],
      ["NavigationPrecommitHandler", base_config_1.TYPE],
      ["NotificationPermissionCallback", base_config_1.TYPE],
      ["OnBeforeUnloadEventHandlerNonNull", base_config_1.TYPE],
      ["OnErrorEventHandlerNonNull", base_config_1.TYPE],
      ["PerformanceObserverCallback", base_config_1.TYPE],
      ["PositionCallback", base_config_1.TYPE],
      ["PositionErrorCallback", base_config_1.TYPE],
      ["QueuingStrategySize", base_config_1.TYPE],
      ["RTCPeerConnectionErrorCallback", base_config_1.TYPE],
      ["RTCSessionDescriptionCallback", base_config_1.TYPE],
      ["RemotePlaybackAvailabilityCallback", base_config_1.TYPE],
      ["ReportingObserverCallback", base_config_1.TYPE],
      ["ResizeObserverCallback", base_config_1.TYPE],
      ["SchedulerPostTaskCallback", base_config_1.TYPE],
      ["TransformerFlushCallback", base_config_1.TYPE],
      ["TransformerStartCallback", base_config_1.TYPE],
      ["TransformerTransformCallback", base_config_1.TYPE],
      ["UnderlyingSinkAbortCallback", base_config_1.TYPE],
      ["UnderlyingSinkCloseCallback", base_config_1.TYPE],
      ["UnderlyingSinkStartCallback", base_config_1.TYPE],
      ["UnderlyingSinkWriteCallback", base_config_1.TYPE],
      ["UnderlyingSourceCancelCallback", base_config_1.TYPE],
      ["UnderlyingSourcePullCallback", base_config_1.TYPE],
      ["UnderlyingSourceStartCallback", base_config_1.TYPE],
      ["VideoFrameOutputCallback", base_config_1.TYPE],
      ["VideoFrameRequestCallback", base_config_1.TYPE],
      ["ViewTransitionUpdateCallback", base_config_1.TYPE],
      ["VoidFunction", base_config_1.TYPE],
      ["WebCodecsErrorCallback", base_config_1.TYPE],
      ["HTMLElementTagNameMap", base_config_1.TYPE],
      ["HTMLElementDeprecatedTagNameMap", base_config_1.TYPE],
      ["SVGElementTagNameMap", base_config_1.TYPE],
      ["MathMLElementTagNameMap", base_config_1.TYPE],
      ["ElementTagNameMap", base_config_1.TYPE],
      ["AlgorithmIdentifier", base_config_1.TYPE],
      ["AllowSharedBufferSource", base_config_1.TYPE],
      ["AutoFill", base_config_1.TYPE],
      ["AutoFillField", base_config_1.TYPE],
      ["AutoFillSection", base_config_1.TYPE],
      ["Base64URLString", base_config_1.TYPE],
      ["BigInteger", base_config_1.TYPE],
      ["BlobPart", base_config_1.TYPE],
      ["BodyInit", base_config_1.TYPE],
      ["BufferSource", base_config_1.TYPE],
      ["COSEAlgorithmIdentifier", base_config_1.TYPE],
      ["CSSKeywordish", base_config_1.TYPE],
      ["CSSNumberish", base_config_1.TYPE],
      ["CSSPerspectiveValue", base_config_1.TYPE],
      ["CSSUnparsedSegment", base_config_1.TYPE],
      ["CanvasImageSource", base_config_1.TYPE],
      ["ClipboardItemData", base_config_1.TYPE],
      ["ClipboardItems", base_config_1.TYPE],
      ["ConstrainBoolean", base_config_1.TYPE],
      ["ConstrainBooleanOrDOMString", base_config_1.TYPE],
      ["ConstrainDOMString", base_config_1.TYPE],
      ["ConstrainDouble", base_config_1.TYPE],
      ["ConstrainULong", base_config_1.TYPE],
      ["CookieList", base_config_1.TYPE],
      ["DOMHighResTimeStamp", base_config_1.TYPE],
      ["EpochTimeStamp", base_config_1.TYPE],
      ["EventListenerOrEventListenerObject", base_config_1.TYPE],
      ["FileSystemWriteChunkType", base_config_1.TYPE],
      ["Float32List", base_config_1.TYPE],
      ["FormDataEntryValue", base_config_1.TYPE],
      ["GLbitfield", base_config_1.TYPE],
      ["GLboolean", base_config_1.TYPE],
      ["GLclampf", base_config_1.TYPE],
      ["GLenum", base_config_1.TYPE],
      ["GLfloat", base_config_1.TYPE],
      ["GLint", base_config_1.TYPE],
      ["GLint64", base_config_1.TYPE],
      ["GLintptr", base_config_1.TYPE],
      ["GLsizei", base_config_1.TYPE],
      ["GLsizeiptr", base_config_1.TYPE],
      ["GLuint", base_config_1.TYPE],
      ["GLuint64", base_config_1.TYPE],
      ["GPUBindingResource", base_config_1.TYPE],
      ["GPUBufferDynamicOffset", base_config_1.TYPE],
      ["GPUBufferUsageFlags", base_config_1.TYPE],
      ["GPUColor", base_config_1.TYPE],
      ["GPUColorWriteFlags", base_config_1.TYPE],
      ["GPUCopyExternalImageSource", base_config_1.TYPE],
      ["GPUDepthBias", base_config_1.TYPE],
      ["GPUExtent3D", base_config_1.TYPE],
      ["GPUFlagsConstant", base_config_1.TYPE],
      ["GPUIndex32", base_config_1.TYPE],
      ["GPUIntegerCoordinate", base_config_1.TYPE],
      ["GPUIntegerCoordinateOut", base_config_1.TYPE],
      ["GPUMapModeFlags", base_config_1.TYPE],
      ["GPUOrigin2D", base_config_1.TYPE],
      ["GPUOrigin3D", base_config_1.TYPE],
      ["GPUPipelineConstantValue", base_config_1.TYPE],
      ["GPUSampleMask", base_config_1.TYPE],
      ["GPUShaderStageFlags", base_config_1.TYPE],
      ["GPUSignedOffset32", base_config_1.TYPE],
      ["GPUSize32", base_config_1.TYPE],
      ["GPUSize32Out", base_config_1.TYPE],
      ["GPUSize64", base_config_1.TYPE],
      ["GPUSize64Out", base_config_1.TYPE],
      ["GPUStencilValue", base_config_1.TYPE],
      ["GPUTextureUsageFlags", base_config_1.TYPE],
      ["HTMLOrSVGImageElement", base_config_1.TYPE],
      ["HTMLOrSVGScriptElement", base_config_1.TYPE],
      ["HashAlgorithmIdentifier", base_config_1.TYPE],
      ["HeadersInit", base_config_1.TYPE],
      ["IDBValidKey", base_config_1.TYPE],
      ["ImageBitmapSource", base_config_1.TYPE],
      ["ImageBufferSource", base_config_1.TYPE],
      ["ImageDataArray", base_config_1.TYPE],
      ["Int32List", base_config_1.TYPE],
      ["LineAndPositionSetting", base_config_1.TYPE],
      ["MediaProvider", base_config_1.TYPE],
      ["MessageEventSource", base_config_1.TYPE],
      ["MutationRecordType", base_config_1.TYPE],
      ["NamedCurve", base_config_1.TYPE],
      ["OffscreenRenderingContext", base_config_1.TYPE],
      ["OnBeforeUnloadEventHandler", base_config_1.TYPE],
      ["OnErrorEventHandler", base_config_1.TYPE],
      ["OptionalPostfixToken", base_config_1.TYPE],
      ["OptionalPrefixToken", base_config_1.TYPE],
      ["PerformanceEntryList", base_config_1.TYPE],
      ["PublicKeyCredentialClientCapabilities", base_config_1.TYPE],
      ["RTCRtpReceiverTransform", base_config_1.TYPE],
      ["RTCRtpSenderTransform", base_config_1.TYPE],
      ["ReadableStreamController", base_config_1.TYPE],
      ["ReadableStreamReadResult", base_config_1.TYPE],
      ["ReadableStreamReader", base_config_1.TYPE],
      ["RenderingContext", base_config_1.TYPE],
      ["ReportList", base_config_1.TYPE],
      ["RequestInfo", base_config_1.TYPE],
      ["SanitizerAttribute", base_config_1.TYPE],
      ["SanitizerElement", base_config_1.TYPE],
      ["SanitizerElementWithAttributes", base_config_1.TYPE],
      ["SelectionDirection", base_config_1.TYPE],
      ["TexImageSource", base_config_1.TYPE],
      ["TimerHandler", base_config_1.TYPE],
      ["Transferable", base_config_1.TYPE],
      ["URLPatternInput", base_config_1.TYPE],
      ["Uint32List", base_config_1.TYPE],
      ["VibratePattern", base_config_1.TYPE],
      ["WindowProxy", base_config_1.TYPE],
      ["XMLHttpRequestBodyInit", base_config_1.TYPE],
      ["AacBitstreamFormat", base_config_1.TYPE],
      ["AlignSetting", base_config_1.TYPE],
      ["AlphaOption", base_config_1.TYPE],
      ["AnimationPlayState", base_config_1.TYPE],
      ["AnimationReplaceState", base_config_1.TYPE],
      ["AppendMode", base_config_1.TYPE],
      ["AttestationConveyancePreference", base_config_1.TYPE],
      ["AudioContextLatencyCategory", base_config_1.TYPE],
      ["AudioContextState", base_config_1.TYPE],
      ["AudioSampleFormat", base_config_1.TYPE],
      ["AuthenticatorAttachment", base_config_1.TYPE],
      ["AuthenticatorTransport", base_config_1.TYPE],
      ["AutoFillAddressKind", base_config_1.TYPE],
      ["AutoFillBase", base_config_1.TYPE],
      ["AutoFillContactField", base_config_1.TYPE],
      ["AutoFillContactKind", base_config_1.TYPE],
      ["AutoFillCredentialField", base_config_1.TYPE],
      ["AutoFillNormalField", base_config_1.TYPE],
      ["AutoKeyword", base_config_1.TYPE],
      ["AutomationRate", base_config_1.TYPE],
      ["AvcBitstreamFormat", base_config_1.TYPE],
      ["BinaryType", base_config_1.TYPE],
      ["BiquadFilterType", base_config_1.TYPE],
      ["BitrateMode", base_config_1.TYPE],
      ["CSSMathOperator", base_config_1.TYPE],
      ["CSSNumericBaseType", base_config_1.TYPE],
      ["CanPlayTypeResult", base_config_1.TYPE],
      ["CanvasDirection", base_config_1.TYPE],
      ["CanvasFillRule", base_config_1.TYPE],
      ["CanvasFontKerning", base_config_1.TYPE],
      ["CanvasFontStretch", base_config_1.TYPE],
      ["CanvasFontVariantCaps", base_config_1.TYPE],
      ["CanvasLineCap", base_config_1.TYPE],
      ["CanvasLineJoin", base_config_1.TYPE],
      ["CanvasTextAlign", base_config_1.TYPE],
      ["CanvasTextBaseline", base_config_1.TYPE],
      ["CanvasTextRendering", base_config_1.TYPE],
      ["ChannelCountMode", base_config_1.TYPE],
      ["ChannelInterpretation", base_config_1.TYPE],
      ["ClientTypes", base_config_1.TYPE],
      ["CodecState", base_config_1.TYPE],
      ["ColorGamut", base_config_1.TYPE],
      ["ColorSpaceConversion", base_config_1.TYPE],
      ["CompositeOperation", base_config_1.TYPE],
      ["CompositeOperationOrAuto", base_config_1.TYPE],
      ["CompressionFormat", base_config_1.TYPE],
      ["CookieSameSite", base_config_1.TYPE],
      ["CredentialMediationRequirement", base_config_1.TYPE],
      ["DOMParserSupportedType", base_config_1.TYPE],
      ["DirectionSetting", base_config_1.TYPE],
      ["DisplayCaptureSurfaceType", base_config_1.TYPE],
      ["DistanceModelType", base_config_1.TYPE],
      ["DocumentReadyState", base_config_1.TYPE],
      ["DocumentVisibilityState", base_config_1.TYPE],
      ["EncodedAudioChunkType", base_config_1.TYPE],
      ["EncodedVideoChunkType", base_config_1.TYPE],
      ["EndOfStreamError", base_config_1.TYPE],
      ["EndingType", base_config_1.TYPE],
      ["FileSystemHandleKind", base_config_1.TYPE],
      ["FillLightMode", base_config_1.TYPE],
      ["FillMode", base_config_1.TYPE],
      ["FontDisplay", base_config_1.TYPE],
      ["FontFaceLoadStatus", base_config_1.TYPE],
      ["FontFaceSetLoadStatus", base_config_1.TYPE],
      ["FullscreenNavigationUI", base_config_1.TYPE],
      ["GPUAddressMode", base_config_1.TYPE],
      ["GPUAutoLayoutMode", base_config_1.TYPE],
      ["GPUBlendFactor", base_config_1.TYPE],
      ["GPUBlendOperation", base_config_1.TYPE],
      ["GPUBufferBindingType", base_config_1.TYPE],
      ["GPUBufferMapState", base_config_1.TYPE],
      ["GPUCanvasAlphaMode", base_config_1.TYPE],
      ["GPUCanvasToneMappingMode", base_config_1.TYPE],
      ["GPUCompareFunction", base_config_1.TYPE],
      ["GPUCompilationMessageType", base_config_1.TYPE],
      ["GPUCullMode", base_config_1.TYPE],
      ["GPUDeviceLostReason", base_config_1.TYPE],
      ["GPUErrorFilter", base_config_1.TYPE],
      ["GPUFeatureName", base_config_1.TYPE],
      ["GPUFilterMode", base_config_1.TYPE],
      ["GPUFrontFace", base_config_1.TYPE],
      ["GPUIndexFormat", base_config_1.TYPE],
      ["GPULoadOp", base_config_1.TYPE],
      ["GPUMipmapFilterMode", base_config_1.TYPE],
      ["GPUPipelineErrorReason", base_config_1.TYPE],
      ["GPUPowerPreference", base_config_1.TYPE],
      ["GPUPrimitiveTopology", base_config_1.TYPE],
      ["GPUQueryType", base_config_1.TYPE],
      ["GPUSamplerBindingType", base_config_1.TYPE],
      ["GPUStencilOperation", base_config_1.TYPE],
      ["GPUStorageTextureAccess", base_config_1.TYPE],
      ["GPUStoreOp", base_config_1.TYPE],
      ["GPUTextureAspect", base_config_1.TYPE],
      ["GPUTextureDimension", base_config_1.TYPE],
      ["GPUTextureFormat", base_config_1.TYPE],
      ["GPUTextureSampleType", base_config_1.TYPE],
      ["GPUTextureViewDimension", base_config_1.TYPE],
      ["GPUVertexFormat", base_config_1.TYPE],
      ["GPUVertexStepMode", base_config_1.TYPE],
      ["GamepadHapticEffectType", base_config_1.TYPE],
      ["GamepadHapticsResult", base_config_1.TYPE],
      ["GamepadMappingType", base_config_1.TYPE],
      ["GlobalCompositeOperation", base_config_1.TYPE],
      ["HardwareAcceleration", base_config_1.TYPE],
      ["HdrMetadataType", base_config_1.TYPE],
      ["HighlightType", base_config_1.TYPE],
      ["IDBCursorDirection", base_config_1.TYPE],
      ["IDBRequestReadyState", base_config_1.TYPE],
      ["IDBTransactionDurability", base_config_1.TYPE],
      ["IDBTransactionMode", base_config_1.TYPE],
      ["ImageDataPixelFormat", base_config_1.TYPE],
      ["ImageOrientation", base_config_1.TYPE],
      ["ImageSmoothingQuality", base_config_1.TYPE],
      ["InsertPosition", base_config_1.TYPE],
      ["IterationCompositeOperation", base_config_1.TYPE],
      ["KeyFormat", base_config_1.TYPE],
      ["KeyType", base_config_1.TYPE],
      ["KeyUsage", base_config_1.TYPE],
      ["LatencyMode", base_config_1.TYPE],
      ["LineAlignSetting", base_config_1.TYPE],
      ["LockMode", base_config_1.TYPE],
      ["LoginStatus", base_config_1.TYPE],
      ["MIDIPortConnectionState", base_config_1.TYPE],
      ["MIDIPortDeviceState", base_config_1.TYPE],
      ["MIDIPortType", base_config_1.TYPE],
      ["MediaDecodingType", base_config_1.TYPE],
      ["MediaDeviceKind", base_config_1.TYPE],
      ["MediaEncodingType", base_config_1.TYPE],
      ["MediaKeyMessageType", base_config_1.TYPE],
      ["MediaKeySessionClosedReason", base_config_1.TYPE],
      ["MediaKeySessionType", base_config_1.TYPE],
      ["MediaKeyStatus", base_config_1.TYPE],
      ["MediaKeysRequirement", base_config_1.TYPE],
      ["MediaSessionAction", base_config_1.TYPE],
      ["MediaSessionPlaybackState", base_config_1.TYPE],
      ["MediaStreamTrackState", base_config_1.TYPE],
      ["NavigationFocusReset", base_config_1.TYPE],
      ["NavigationHistoryBehavior", base_config_1.TYPE],
      ["NavigationScrollBehavior", base_config_1.TYPE],
      ["NavigationTimingType", base_config_1.TYPE],
      ["NavigationType", base_config_1.TYPE],
      ["NotificationDirection", base_config_1.TYPE],
      ["NotificationPermission", base_config_1.TYPE],
      ["OffscreenRenderingContextId", base_config_1.TYPE],
      ["OpusBitstreamFormat", base_config_1.TYPE],
      ["OrientationLockType", base_config_1.TYPE],
      ["OrientationType", base_config_1.TYPE],
      ["OscillatorType", base_config_1.TYPE],
      ["OverSampleType", base_config_1.TYPE],
      ["PanningModelType", base_config_1.TYPE],
      ["PaymentComplete", base_config_1.TYPE],
      ["PaymentShippingType", base_config_1.TYPE],
      ["PermissionName", base_config_1.TYPE],
      ["PermissionState", base_config_1.TYPE],
      ["PlaybackDirection", base_config_1.TYPE],
      ["PositionAlignSetting", base_config_1.TYPE],
      ["PredefinedColorSpace", base_config_1.TYPE],
      ["PremultiplyAlpha", base_config_1.TYPE],
      ["PresentationStyle", base_config_1.TYPE],
      ["PublicKeyCredentialType", base_config_1.TYPE],
      ["PushEncryptionKeyName", base_config_1.TYPE],
      ["RTCBundlePolicy", base_config_1.TYPE],
      ["RTCDataChannelState", base_config_1.TYPE],
      ["RTCDegradationPreference", base_config_1.TYPE],
      ["RTCDtlsRole", base_config_1.TYPE],
      ["RTCDtlsTransportState", base_config_1.TYPE],
      ["RTCErrorDetailType", base_config_1.TYPE],
      ["RTCIceCandidateType", base_config_1.TYPE],
      ["RTCIceComponent", base_config_1.TYPE],
      ["RTCIceConnectionState", base_config_1.TYPE],
      ["RTCIceGathererState", base_config_1.TYPE],
      ["RTCIceGatheringState", base_config_1.TYPE],
      ["RTCIceProtocol", base_config_1.TYPE],
      ["RTCIceRole", base_config_1.TYPE],
      ["RTCIceTcpCandidateType", base_config_1.TYPE],
      ["RTCIceTransportPolicy", base_config_1.TYPE],
      ["RTCIceTransportState", base_config_1.TYPE],
      ["RTCPeerConnectionState", base_config_1.TYPE],
      ["RTCPriorityType", base_config_1.TYPE],
      ["RTCQualityLimitationReason", base_config_1.TYPE],
      ["RTCRtcpMuxPolicy", base_config_1.TYPE],
      ["RTCRtpTransceiverDirection", base_config_1.TYPE],
      ["RTCSctpTransportState", base_config_1.TYPE],
      ["RTCSdpType", base_config_1.TYPE],
      ["RTCSignalingState", base_config_1.TYPE],
      ["RTCStatsIceCandidatePairState", base_config_1.TYPE],
      ["RTCStatsType", base_config_1.TYPE],
      ["ReadableStreamReaderMode", base_config_1.TYPE],
      ["ReadableStreamType", base_config_1.TYPE],
      ["ReadyState", base_config_1.TYPE],
      ["RecordingState", base_config_1.TYPE],
      ["RedEyeReduction", base_config_1.TYPE],
      ["ReferrerPolicy", base_config_1.TYPE],
      ["RemotePlaybackState", base_config_1.TYPE],
      ["RequestCache", base_config_1.TYPE],
      ["RequestCredentials", base_config_1.TYPE],
      ["RequestDestination", base_config_1.TYPE],
      ["RequestMode", base_config_1.TYPE],
      ["RequestPriority", base_config_1.TYPE],
      ["RequestRedirect", base_config_1.TYPE],
      ["ResidentKeyRequirement", base_config_1.TYPE],
      ["ResizeObserverBoxOptions", base_config_1.TYPE],
      ["ResizeQuality", base_config_1.TYPE],
      ["ResponseType", base_config_1.TYPE],
      ["SanitizerPresets", base_config_1.TYPE],
      ["ScrollAxis", base_config_1.TYPE],
      ["ScrollBehavior", base_config_1.TYPE],
      ["ScrollLogicalPosition", base_config_1.TYPE],
      ["ScrollRestoration", base_config_1.TYPE],
      ["ScrollSetting", base_config_1.TYPE],
      ["SecurityPolicyViolationEventDisposition", base_config_1.TYPE],
      ["SelectionMode", base_config_1.TYPE],
      ["ServiceWorkerState", base_config_1.TYPE],
      ["ServiceWorkerUpdateViaCache", base_config_1.TYPE],
      ["ShadowRootMode", base_config_1.TYPE],
      ["SlotAssignmentMode", base_config_1.TYPE],
      ["SpeechRecognitionErrorCode", base_config_1.TYPE],
      ["SpeechSynthesisErrorCode", base_config_1.TYPE],
      ["TaskPriority", base_config_1.TYPE],
      ["TextTrackKind", base_config_1.TYPE],
      ["TextTrackMode", base_config_1.TYPE],
      ["TouchType", base_config_1.TYPE],
      ["TransferFunction", base_config_1.TYPE],
      ["UserVerificationRequirement", base_config_1.TYPE],
      ["VideoColorPrimaries", base_config_1.TYPE],
      ["VideoEncoderBitrateMode", base_config_1.TYPE],
      ["VideoFacingModeEnum", base_config_1.TYPE],
      ["VideoMatrixCoefficients", base_config_1.TYPE],
      ["VideoPixelFormat", base_config_1.TYPE],
      ["VideoTransferCharacteristics", base_config_1.TYPE],
      ["WakeLockType", base_config_1.TYPE],
      ["WebGLPowerPreference", base_config_1.TYPE],
      ["WebTransportCongestionControl", base_config_1.TYPE],
      ["WebTransportErrorSource", base_config_1.TYPE],
      ["WorkerType", base_config_1.TYPE],
      ["WriteCommandType", base_config_1.TYPE],
      ["XMLHttpRequestResponseType", base_config_1.TYPE],
      ["FormDataIterator", base_config_1.TYPE],
      ["HeadersIterator", base_config_1.TYPE],
      ["MediaKeyStatusMapIterator", base_config_1.TYPE],
      ["StylePropertyMapReadOnlyIterator", base_config_1.TYPE],
      ["URLSearchParamsIterator", base_config_1.TYPE],
      ["FileSystemDirectoryHandleAsyncIterator", base_config_1.TYPE],
      ["ReadableStreamAsyncIterator", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/dom.asynciterable.js
var require_dom_asynciterable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.dom_asynciterable = undefined;
  exports.dom_asynciterable = {
    libs: [],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/dom.iterable.js
var require_dom_iterable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.dom_iterable = undefined;
  exports.dom_iterable = {
    libs: [],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es6.js
var require_es6 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es6 = undefined;
  var es5_1 = require_es5();
  var es2015_collection_1 = require_es2015_collection();
  var es2015_core_1 = require_es2015_core();
  var es2015_generator_1 = require_es2015_generator();
  var es2015_iterable_1 = require_es2015_iterable();
  var es2015_promise_1 = require_es2015_promise();
  var es2015_proxy_1 = require_es2015_proxy();
  var es2015_reflect_1 = require_es2015_reflect();
  var es2015_symbol_1 = require_es2015_symbol();
  var es2015_symbol_wellknown_1 = require_es2015_symbol_wellknown();
  exports.es6 = {
    libs: [
      es5_1.es5,
      es2015_core_1.es2015_core,
      es2015_collection_1.es2015_collection,
      es2015_iterable_1.es2015_iterable,
      es2015_generator_1.es2015_generator,
      es2015_promise_1.es2015_promise,
      es2015_proxy_1.es2015_proxy,
      es2015_reflect_1.es2015_reflect,
      es2015_symbol_1.es2015_symbol,
      es2015_symbol_wellknown_1.es2015_symbol_wellknown
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2016.array.include.js
var require_es2016_array_include = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2016_array_include = undefined;
  var base_config_1 = require_base_config();
  exports.es2016_array_include = {
    libs: [],
    variables: [
      ["Array", base_config_1.TYPE],
      ["ReadonlyArray", base_config_1.TYPE],
      ["Int8Array", base_config_1.TYPE],
      ["Uint8Array", base_config_1.TYPE],
      ["Uint8ClampedArray", base_config_1.TYPE],
      ["Int16Array", base_config_1.TYPE],
      ["Uint16Array", base_config_1.TYPE],
      ["Int32Array", base_config_1.TYPE],
      ["Uint32Array", base_config_1.TYPE],
      ["Float32Array", base_config_1.TYPE],
      ["Float64Array", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2016.intl.js
var require_es2016_intl = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2016_intl = undefined;
  var base_config_1 = require_base_config();
  exports.es2016_intl = {
    libs: [],
    variables: [["Intl", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es7.js
var require_es7 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es7 = undefined;
  var es2015_1 = require_es2015();
  var es2016_array_include_1 = require_es2016_array_include();
  var es2016_intl_1 = require_es2016_intl();
  exports.es7 = {
    libs: [es2015_1.es2015, es2016_array_include_1.es2016_array_include, es2016_intl_1.es2016_intl],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2016.js
var require_es2016 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2016 = undefined;
  var es2015_1 = require_es2015();
  var es2016_array_include_1 = require_es2016_array_include();
  var es2016_intl_1 = require_es2016_intl();
  exports.es2016 = {
    libs: [es2015_1.es2015, es2016_array_include_1.es2016_array_include, es2016_intl_1.es2016_intl],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/scripthost.js
var require_scripthost = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.scripthost = undefined;
  var base_config_1 = require_base_config();
  exports.scripthost = {
    libs: [],
    variables: [
      ["ActiveXObject", base_config_1.TYPE_VALUE],
      ["ITextWriter", base_config_1.TYPE],
      ["TextStreamBase", base_config_1.TYPE],
      ["TextStreamWriter", base_config_1.TYPE],
      ["TextStreamReader", base_config_1.TYPE],
      ["SafeArray", base_config_1.TYPE_VALUE],
      ["Enumerator", base_config_1.TYPE_VALUE],
      ["EnumeratorConstructor", base_config_1.TYPE],
      ["VBArray", base_config_1.TYPE_VALUE],
      ["VBArrayConstructor", base_config_1.TYPE],
      ["VarDate", base_config_1.TYPE_VALUE],
      ["DateConstructor", base_config_1.TYPE],
      ["Date", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/webworker.importscripts.js
var require_webworker_importscripts = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.webworker_importscripts = undefined;
  exports.webworker_importscripts = {
    libs: [],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2016.full.js
var require_es2016_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2016_full = undefined;
  var dom_1 = require_dom();
  var dom_iterable_1 = require_dom_iterable();
  var es2016_1 = require_es2016();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.es2016_full = {
    libs: [es2016_1.es2016, dom_1.dom, webworker_importscripts_1.webworker_importscripts, scripthost_1.scripthost, dom_iterable_1.dom_iterable],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2017.arraybuffer.js
var require_es2017_arraybuffer = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2017_arraybuffer = undefined;
  var base_config_1 = require_base_config();
  exports.es2017_arraybuffer = {
    libs: [],
    variables: [["ArrayBufferConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2017.date.js
var require_es2017_date = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2017_date = undefined;
  var base_config_1 = require_base_config();
  exports.es2017_date = {
    libs: [],
    variables: [["DateConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2017.intl.js
var require_es2017_intl = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2017_intl = undefined;
  var base_config_1 = require_base_config();
  exports.es2017_intl = {
    libs: [],
    variables: [["Intl", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2017.object.js
var require_es2017_object = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2017_object = undefined;
  var base_config_1 = require_base_config();
  exports.es2017_object = {
    libs: [],
    variables: [["ObjectConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2017.sharedmemory.js
var require_es2017_sharedmemory = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2017_sharedmemory = undefined;
  var base_config_1 = require_base_config();
  var es2015_symbol_1 = require_es2015_symbol();
  var es2015_symbol_wellknown_1 = require_es2015_symbol_wellknown();
  exports.es2017_sharedmemory = {
    libs: [es2015_symbol_1.es2015_symbol, es2015_symbol_wellknown_1.es2015_symbol_wellknown],
    variables: [
      ["SharedArrayBuffer", base_config_1.TYPE_VALUE],
      ["SharedArrayBufferConstructor", base_config_1.TYPE],
      ["ArrayBufferTypes", base_config_1.TYPE],
      ["Atomics", base_config_1.TYPE_VALUE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2017.string.js
var require_es2017_string = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2017_string = undefined;
  var base_config_1 = require_base_config();
  exports.es2017_string = {
    libs: [],
    variables: [["String", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2017.typedarrays.js
var require_es2017_typedarrays = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2017_typedarrays = undefined;
  var base_config_1 = require_base_config();
  exports.es2017_typedarrays = {
    libs: [],
    variables: [
      ["Int8ArrayConstructor", base_config_1.TYPE],
      ["Uint8ArrayConstructor", base_config_1.TYPE],
      ["Uint8ClampedArrayConstructor", base_config_1.TYPE],
      ["Int16ArrayConstructor", base_config_1.TYPE],
      ["Uint16ArrayConstructor", base_config_1.TYPE],
      ["Int32ArrayConstructor", base_config_1.TYPE],
      ["Uint32ArrayConstructor", base_config_1.TYPE],
      ["Float32ArrayConstructor", base_config_1.TYPE],
      ["Float64ArrayConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2017.js
var require_es2017 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2017 = undefined;
  var es2016_1 = require_es2016();
  var es2017_arraybuffer_1 = require_es2017_arraybuffer();
  var es2017_date_1 = require_es2017_date();
  var es2017_intl_1 = require_es2017_intl();
  var es2017_object_1 = require_es2017_object();
  var es2017_sharedmemory_1 = require_es2017_sharedmemory();
  var es2017_string_1 = require_es2017_string();
  var es2017_typedarrays_1 = require_es2017_typedarrays();
  exports.es2017 = {
    libs: [
      es2016_1.es2016,
      es2017_arraybuffer_1.es2017_arraybuffer,
      es2017_date_1.es2017_date,
      es2017_intl_1.es2017_intl,
      es2017_object_1.es2017_object,
      es2017_sharedmemory_1.es2017_sharedmemory,
      es2017_string_1.es2017_string,
      es2017_typedarrays_1.es2017_typedarrays
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2017.full.js
var require_es2017_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2017_full = undefined;
  var dom_1 = require_dom();
  var dom_iterable_1 = require_dom_iterable();
  var es2017_1 = require_es2017();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.es2017_full = {
    libs: [es2017_1.es2017, dom_1.dom, webworker_importscripts_1.webworker_importscripts, scripthost_1.scripthost, dom_iterable_1.dom_iterable],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2018.asyncgenerator.js
var require_es2018_asyncgenerator = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2018_asyncgenerator = undefined;
  var base_config_1 = require_base_config();
  var es2018_asynciterable_1 = require_es2018_asynciterable();
  exports.es2018_asyncgenerator = {
    libs: [es2018_asynciterable_1.es2018_asynciterable],
    variables: [
      ["AsyncGenerator", base_config_1.TYPE],
      ["AsyncGeneratorFunction", base_config_1.TYPE],
      ["AsyncGeneratorFunctionConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2018.intl.js
var require_es2018_intl = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2018_intl = undefined;
  var base_config_1 = require_base_config();
  exports.es2018_intl = {
    libs: [],
    variables: [["Intl", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2018.promise.js
var require_es2018_promise = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2018_promise = undefined;
  var base_config_1 = require_base_config();
  exports.es2018_promise = {
    libs: [],
    variables: [["Promise", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2018.regexp.js
var require_es2018_regexp = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2018_regexp = undefined;
  var base_config_1 = require_base_config();
  exports.es2018_regexp = {
    libs: [],
    variables: [
      ["RegExpMatchArray", base_config_1.TYPE],
      ["RegExpExecArray", base_config_1.TYPE],
      ["RegExp", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2018.js
var require_es2018 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2018 = undefined;
  var es2017_1 = require_es2017();
  var es2018_asyncgenerator_1 = require_es2018_asyncgenerator();
  var es2018_asynciterable_1 = require_es2018_asynciterable();
  var es2018_intl_1 = require_es2018_intl();
  var es2018_promise_1 = require_es2018_promise();
  var es2018_regexp_1 = require_es2018_regexp();
  exports.es2018 = {
    libs: [
      es2017_1.es2017,
      es2018_asynciterable_1.es2018_asynciterable,
      es2018_asyncgenerator_1.es2018_asyncgenerator,
      es2018_promise_1.es2018_promise,
      es2018_regexp_1.es2018_regexp,
      es2018_intl_1.es2018_intl
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2018.full.js
var require_es2018_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2018_full = undefined;
  var dom_1 = require_dom();
  var dom_asynciterable_1 = require_dom_asynciterable();
  var dom_iterable_1 = require_dom_iterable();
  var es2018_1 = require_es2018();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.es2018_full = {
    libs: [
      es2018_1.es2018,
      dom_1.dom,
      webworker_importscripts_1.webworker_importscripts,
      scripthost_1.scripthost,
      dom_iterable_1.dom_iterable,
      dom_asynciterable_1.dom_asynciterable
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2019.array.js
var require_es2019_array = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2019_array = undefined;
  var base_config_1 = require_base_config();
  exports.es2019_array = {
    libs: [],
    variables: [
      ["FlatArray", base_config_1.TYPE],
      ["ReadonlyArray", base_config_1.TYPE],
      ["Array", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2019.intl.js
var require_es2019_intl = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2019_intl = undefined;
  var base_config_1 = require_base_config();
  exports.es2019_intl = {
    libs: [],
    variables: [["Intl", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2019.object.js
var require_es2019_object = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2019_object = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  exports.es2019_object = {
    libs: [es2015_iterable_1.es2015_iterable],
    variables: [["ObjectConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2019.string.js
var require_es2019_string = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2019_string = undefined;
  var base_config_1 = require_base_config();
  exports.es2019_string = {
    libs: [],
    variables: [["String", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2019.symbol.js
var require_es2019_symbol = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2019_symbol = undefined;
  var base_config_1 = require_base_config();
  exports.es2019_symbol = {
    libs: [],
    variables: [["Symbol", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2019.js
var require_es2019 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2019 = undefined;
  var es2018_1 = require_es2018();
  var es2019_array_1 = require_es2019_array();
  var es2019_intl_1 = require_es2019_intl();
  var es2019_object_1 = require_es2019_object();
  var es2019_string_1 = require_es2019_string();
  var es2019_symbol_1 = require_es2019_symbol();
  exports.es2019 = {
    libs: [
      es2018_1.es2018,
      es2019_array_1.es2019_array,
      es2019_object_1.es2019_object,
      es2019_string_1.es2019_string,
      es2019_symbol_1.es2019_symbol,
      es2019_intl_1.es2019_intl
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2019.full.js
var require_es2019_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2019_full = undefined;
  var dom_1 = require_dom();
  var dom_asynciterable_1 = require_dom_asynciterable();
  var dom_iterable_1 = require_dom_iterable();
  var es2019_1 = require_es2019();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.es2019_full = {
    libs: [
      es2019_1.es2019,
      dom_1.dom,
      webworker_importscripts_1.webworker_importscripts,
      scripthost_1.scripthost,
      dom_iterable_1.dom_iterable,
      dom_asynciterable_1.dom_asynciterable
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2020.intl.js
var require_es2020_intl = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2020_intl = undefined;
  var base_config_1 = require_base_config();
  var es2018_intl_1 = require_es2018_intl();
  exports.es2020_intl = {
    libs: [es2018_intl_1.es2018_intl],
    variables: [["Intl", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2020.bigint.js
var require_es2020_bigint = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2020_bigint = undefined;
  var base_config_1 = require_base_config();
  var es2020_intl_1 = require_es2020_intl();
  exports.es2020_bigint = {
    libs: [es2020_intl_1.es2020_intl],
    variables: [
      ["BigIntToLocaleStringOptions", base_config_1.TYPE],
      ["BigInt", base_config_1.TYPE_VALUE],
      ["BigIntConstructor", base_config_1.TYPE],
      ["BigInt64Array", base_config_1.TYPE_VALUE],
      ["BigInt64ArrayConstructor", base_config_1.TYPE],
      ["BigUint64Array", base_config_1.TYPE_VALUE],
      ["BigUint64ArrayConstructor", base_config_1.TYPE],
      ["DataView", base_config_1.TYPE],
      ["Intl", base_config_1.TYPE_VALUE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2020.date.js
var require_es2020_date = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2020_date = undefined;
  var base_config_1 = require_base_config();
  var es2020_intl_1 = require_es2020_intl();
  exports.es2020_date = {
    libs: [es2020_intl_1.es2020_intl],
    variables: [["Date", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2020.number.js
var require_es2020_number = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2020_number = undefined;
  var base_config_1 = require_base_config();
  var es2020_intl_1 = require_es2020_intl();
  exports.es2020_number = {
    libs: [es2020_intl_1.es2020_intl],
    variables: [["Number", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2020.promise.js
var require_es2020_promise = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2020_promise = undefined;
  var base_config_1 = require_base_config();
  exports.es2020_promise = {
    libs: [],
    variables: [
      ["PromiseFulfilledResult", base_config_1.TYPE],
      ["PromiseRejectedResult", base_config_1.TYPE],
      ["PromiseSettledResult", base_config_1.TYPE],
      ["PromiseConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2020.sharedmemory.js
var require_es2020_sharedmemory = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2020_sharedmemory = undefined;
  var base_config_1 = require_base_config();
  var es2020_bigint_1 = require_es2020_bigint();
  exports.es2020_sharedmemory = {
    libs: [es2020_bigint_1.es2020_bigint],
    variables: [["Atomics", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2020.symbol.wellknown.js
var require_es2020_symbol_wellknown = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2020_symbol_wellknown = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  var es2015_symbol_1 = require_es2015_symbol();
  exports.es2020_symbol_wellknown = {
    libs: [es2015_iterable_1.es2015_iterable, es2015_symbol_1.es2015_symbol],
    variables: [
      ["SymbolConstructor", base_config_1.TYPE],
      ["RegExpStringIterator", base_config_1.TYPE],
      ["RegExp", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2020.string.js
var require_es2020_string = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2020_string = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  var es2020_intl_1 = require_es2020_intl();
  var es2020_symbol_wellknown_1 = require_es2020_symbol_wellknown();
  exports.es2020_string = {
    libs: [es2015_iterable_1.es2015_iterable, es2020_intl_1.es2020_intl, es2020_symbol_wellknown_1.es2020_symbol_wellknown],
    variables: [["String", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2020.js
var require_es2020 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2020 = undefined;
  var es2019_1 = require_es2019();
  var es2020_bigint_1 = require_es2020_bigint();
  var es2020_date_1 = require_es2020_date();
  var es2020_intl_1 = require_es2020_intl();
  var es2020_number_1 = require_es2020_number();
  var es2020_promise_1 = require_es2020_promise();
  var es2020_sharedmemory_1 = require_es2020_sharedmemory();
  var es2020_string_1 = require_es2020_string();
  var es2020_symbol_wellknown_1 = require_es2020_symbol_wellknown();
  exports.es2020 = {
    libs: [
      es2019_1.es2019,
      es2020_bigint_1.es2020_bigint,
      es2020_date_1.es2020_date,
      es2020_number_1.es2020_number,
      es2020_promise_1.es2020_promise,
      es2020_sharedmemory_1.es2020_sharedmemory,
      es2020_string_1.es2020_string,
      es2020_symbol_wellknown_1.es2020_symbol_wellknown,
      es2020_intl_1.es2020_intl
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2020.full.js
var require_es2020_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2020_full = undefined;
  var dom_1 = require_dom();
  var dom_asynciterable_1 = require_dom_asynciterable();
  var dom_iterable_1 = require_dom_iterable();
  var es2020_1 = require_es2020();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.es2020_full = {
    libs: [
      es2020_1.es2020,
      dom_1.dom,
      webworker_importscripts_1.webworker_importscripts,
      scripthost_1.scripthost,
      dom_iterable_1.dom_iterable,
      dom_asynciterable_1.dom_asynciterable
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2021.intl.js
var require_es2021_intl = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2021_intl = undefined;
  var base_config_1 = require_base_config();
  exports.es2021_intl = {
    libs: [],
    variables: [["Intl", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2021.promise.js
var require_es2021_promise = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2021_promise = undefined;
  var base_config_1 = require_base_config();
  exports.es2021_promise = {
    libs: [],
    variables: [
      ["AggregateError", base_config_1.TYPE_VALUE],
      ["AggregateErrorConstructor", base_config_1.TYPE],
      ["PromiseConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2021.string.js
var require_es2021_string = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2021_string = undefined;
  var base_config_1 = require_base_config();
  exports.es2021_string = {
    libs: [],
    variables: [["String", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2021.weakref.js
var require_es2021_weakref = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2021_weakref = undefined;
  var base_config_1 = require_base_config();
  var es2015_symbol_wellknown_1 = require_es2015_symbol_wellknown();
  exports.es2021_weakref = {
    libs: [es2015_symbol_wellknown_1.es2015_symbol_wellknown],
    variables: [
      ["WeakRef", base_config_1.TYPE_VALUE],
      ["WeakRefConstructor", base_config_1.TYPE],
      ["FinalizationRegistry", base_config_1.TYPE_VALUE],
      ["FinalizationRegistryConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2021.js
var require_es2021 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2021 = undefined;
  var es2020_1 = require_es2020();
  var es2021_intl_1 = require_es2021_intl();
  var es2021_promise_1 = require_es2021_promise();
  var es2021_string_1 = require_es2021_string();
  var es2021_weakref_1 = require_es2021_weakref();
  exports.es2021 = {
    libs: [es2020_1.es2020, es2021_promise_1.es2021_promise, es2021_string_1.es2021_string, es2021_weakref_1.es2021_weakref, es2021_intl_1.es2021_intl],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2021.full.js
var require_es2021_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2021_full = undefined;
  var dom_1 = require_dom();
  var dom_asynciterable_1 = require_dom_asynciterable();
  var dom_iterable_1 = require_dom_iterable();
  var es2021_1 = require_es2021();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.es2021_full = {
    libs: [
      es2021_1.es2021,
      dom_1.dom,
      webworker_importscripts_1.webworker_importscripts,
      scripthost_1.scripthost,
      dom_iterable_1.dom_iterable,
      dom_asynciterable_1.dom_asynciterable
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2022.array.js
var require_es2022_array = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2022_array = undefined;
  var base_config_1 = require_base_config();
  exports.es2022_array = {
    libs: [],
    variables: [
      ["Array", base_config_1.TYPE],
      ["ReadonlyArray", base_config_1.TYPE],
      ["Int8Array", base_config_1.TYPE],
      ["Uint8Array", base_config_1.TYPE],
      ["Uint8ClampedArray", base_config_1.TYPE],
      ["Int16Array", base_config_1.TYPE],
      ["Uint16Array", base_config_1.TYPE],
      ["Int32Array", base_config_1.TYPE],
      ["Uint32Array", base_config_1.TYPE],
      ["Float32Array", base_config_1.TYPE],
      ["Float64Array", base_config_1.TYPE],
      ["BigInt64Array", base_config_1.TYPE],
      ["BigUint64Array", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2022.error.js
var require_es2022_error = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2022_error = undefined;
  var base_config_1 = require_base_config();
  var es2021_promise_1 = require_es2021_promise();
  exports.es2022_error = {
    libs: [es2021_promise_1.es2021_promise],
    variables: [
      ["ErrorOptions", base_config_1.TYPE],
      ["Error", base_config_1.TYPE],
      ["ErrorConstructor", base_config_1.TYPE],
      ["EvalErrorConstructor", base_config_1.TYPE],
      ["RangeErrorConstructor", base_config_1.TYPE],
      ["ReferenceErrorConstructor", base_config_1.TYPE],
      ["SyntaxErrorConstructor", base_config_1.TYPE],
      ["TypeErrorConstructor", base_config_1.TYPE],
      ["URIErrorConstructor", base_config_1.TYPE],
      ["AggregateErrorConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2022.intl.js
var require_es2022_intl = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2022_intl = undefined;
  var base_config_1 = require_base_config();
  exports.es2022_intl = {
    libs: [],
    variables: [["Intl", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2022.object.js
var require_es2022_object = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2022_object = undefined;
  var base_config_1 = require_base_config();
  exports.es2022_object = {
    libs: [],
    variables: [["ObjectConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2022.regexp.js
var require_es2022_regexp = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2022_regexp = undefined;
  var base_config_1 = require_base_config();
  exports.es2022_regexp = {
    libs: [],
    variables: [
      ["RegExpMatchArray", base_config_1.TYPE],
      ["RegExpExecArray", base_config_1.TYPE],
      ["RegExpIndicesArray", base_config_1.TYPE],
      ["RegExp", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2022.string.js
var require_es2022_string = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2022_string = undefined;
  var base_config_1 = require_base_config();
  exports.es2022_string = {
    libs: [],
    variables: [["String", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2022.js
var require_es2022 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2022 = undefined;
  var es2021_1 = require_es2021();
  var es2022_array_1 = require_es2022_array();
  var es2022_error_1 = require_es2022_error();
  var es2022_intl_1 = require_es2022_intl();
  var es2022_object_1 = require_es2022_object();
  var es2022_regexp_1 = require_es2022_regexp();
  var es2022_string_1 = require_es2022_string();
  exports.es2022 = {
    libs: [
      es2021_1.es2021,
      es2022_array_1.es2022_array,
      es2022_error_1.es2022_error,
      es2022_intl_1.es2022_intl,
      es2022_object_1.es2022_object,
      es2022_regexp_1.es2022_regexp,
      es2022_string_1.es2022_string
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2022.full.js
var require_es2022_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2022_full = undefined;
  var dom_1 = require_dom();
  var dom_asynciterable_1 = require_dom_asynciterable();
  var dom_iterable_1 = require_dom_iterable();
  var es2022_1 = require_es2022();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.es2022_full = {
    libs: [
      es2022_1.es2022,
      dom_1.dom,
      webworker_importscripts_1.webworker_importscripts,
      scripthost_1.scripthost,
      dom_iterable_1.dom_iterable,
      dom_asynciterable_1.dom_asynciterable
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2022.sharedmemory.js
var require_es2022_sharedmemory = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2022_sharedmemory = undefined;
  var base_config_1 = require_base_config();
  var es2020_bigint_1 = require_es2020_bigint();
  exports.es2022_sharedmemory = {
    libs: [es2020_bigint_1.es2020_bigint],
    variables: [
      ["Atomics", base_config_1.TYPE],
      ["SharedArrayBuffer", base_config_1.TYPE],
      ["SharedArrayBufferConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2023.array.js
var require_es2023_array = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2023_array = undefined;
  var base_config_1 = require_base_config();
  exports.es2023_array = {
    libs: [],
    variables: [
      ["Array", base_config_1.TYPE],
      ["ReadonlyArray", base_config_1.TYPE],
      ["Int8Array", base_config_1.TYPE],
      ["Uint8Array", base_config_1.TYPE],
      ["Uint8ClampedArray", base_config_1.TYPE],
      ["Int16Array", base_config_1.TYPE],
      ["Uint16Array", base_config_1.TYPE],
      ["Int32Array", base_config_1.TYPE],
      ["Uint32Array", base_config_1.TYPE],
      ["Float32Array", base_config_1.TYPE],
      ["Float64Array", base_config_1.TYPE],
      ["BigInt64Array", base_config_1.TYPE],
      ["BigUint64Array", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2023.collection.js
var require_es2023_collection = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2023_collection = undefined;
  var base_config_1 = require_base_config();
  exports.es2023_collection = {
    libs: [],
    variables: [["WeakKeyTypes", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2023.intl.js
var require_es2023_intl = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2023_intl = undefined;
  var base_config_1 = require_base_config();
  exports.es2023_intl = {
    libs: [],
    variables: [["Intl", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2023.js
var require_es2023 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2023 = undefined;
  var es2022_1 = require_es2022();
  var es2023_array_1 = require_es2023_array();
  var es2023_collection_1 = require_es2023_collection();
  var es2023_intl_1 = require_es2023_intl();
  exports.es2023 = {
    libs: [es2022_1.es2022, es2023_array_1.es2023_array, es2023_collection_1.es2023_collection, es2023_intl_1.es2023_intl],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2023.full.js
var require_es2023_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2023_full = undefined;
  var dom_1 = require_dom();
  var dom_asynciterable_1 = require_dom_asynciterable();
  var dom_iterable_1 = require_dom_iterable();
  var es2023_1 = require_es2023();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.es2023_full = {
    libs: [
      es2023_1.es2023,
      dom_1.dom,
      webworker_importscripts_1.webworker_importscripts,
      scripthost_1.scripthost,
      dom_iterable_1.dom_iterable,
      dom_asynciterable_1.dom_asynciterable
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2024.arraybuffer.js
var require_es2024_arraybuffer = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2024_arraybuffer = undefined;
  var base_config_1 = require_base_config();
  exports.es2024_arraybuffer = {
    libs: [],
    variables: [
      ["ArrayBuffer", base_config_1.TYPE],
      ["ArrayBufferConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2024.collection.js
var require_es2024_collection = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2024_collection = undefined;
  var base_config_1 = require_base_config();
  exports.es2024_collection = {
    libs: [],
    variables: [["MapConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2024.object.js
var require_es2024_object = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2024_object = undefined;
  var base_config_1 = require_base_config();
  exports.es2024_object = {
    libs: [],
    variables: [["ObjectConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2024.promise.js
var require_es2024_promise = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2024_promise = undefined;
  var base_config_1 = require_base_config();
  exports.es2024_promise = {
    libs: [],
    variables: [
      ["PromiseWithResolvers", base_config_1.TYPE],
      ["PromiseConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2024.regexp.js
var require_es2024_regexp = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2024_regexp = undefined;
  var base_config_1 = require_base_config();
  exports.es2024_regexp = {
    libs: [],
    variables: [["RegExp", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2024.sharedmemory.js
var require_es2024_sharedmemory = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2024_sharedmemory = undefined;
  var base_config_1 = require_base_config();
  var es2020_bigint_1 = require_es2020_bigint();
  exports.es2024_sharedmemory = {
    libs: [es2020_bigint_1.es2020_bigint],
    variables: [
      ["Atomics", base_config_1.TYPE],
      ["SharedArrayBuffer", base_config_1.TYPE],
      ["SharedArrayBufferConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2024.string.js
var require_es2024_string = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2024_string = undefined;
  var base_config_1 = require_base_config();
  exports.es2024_string = {
    libs: [],
    variables: [["String", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2024.js
var require_es2024 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2024 = undefined;
  var es2023_1 = require_es2023();
  var es2024_arraybuffer_1 = require_es2024_arraybuffer();
  var es2024_collection_1 = require_es2024_collection();
  var es2024_object_1 = require_es2024_object();
  var es2024_promise_1 = require_es2024_promise();
  var es2024_regexp_1 = require_es2024_regexp();
  var es2024_sharedmemory_1 = require_es2024_sharedmemory();
  var es2024_string_1 = require_es2024_string();
  exports.es2024 = {
    libs: [
      es2023_1.es2023,
      es2024_arraybuffer_1.es2024_arraybuffer,
      es2024_collection_1.es2024_collection,
      es2024_object_1.es2024_object,
      es2024_promise_1.es2024_promise,
      es2024_regexp_1.es2024_regexp,
      es2024_sharedmemory_1.es2024_sharedmemory,
      es2024_string_1.es2024_string
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2024.full.js
var require_es2024_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2024_full = undefined;
  var dom_1 = require_dom();
  var dom_asynciterable_1 = require_dom_asynciterable();
  var dom_iterable_1 = require_dom_iterable();
  var es2024_1 = require_es2024();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.es2024_full = {
    libs: [
      es2024_1.es2024,
      dom_1.dom,
      webworker_importscripts_1.webworker_importscripts,
      scripthost_1.scripthost,
      dom_iterable_1.dom_iterable,
      dom_asynciterable_1.dom_asynciterable
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2025.collection.js
var require_es2025_collection = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2025_collection = undefined;
  var base_config_1 = require_base_config();
  var es2024_collection_1 = require_es2024_collection();
  exports.es2025_collection = {
    libs: [es2024_collection_1.es2024_collection],
    variables: [
      ["ReadonlySetLike", base_config_1.TYPE],
      ["Set", base_config_1.TYPE],
      ["ReadonlySet", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2025.float16.js
var require_es2025_float16 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2025_float16 = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  var es2015_symbol_1 = require_es2015_symbol();
  exports.es2025_float16 = {
    libs: [es2015_symbol_1.es2015_symbol, es2015_iterable_1.es2015_iterable],
    variables: [
      ["Float16Array", base_config_1.TYPE_VALUE],
      ["Float16ArrayConstructor", base_config_1.TYPE],
      ["Math", base_config_1.TYPE],
      ["DataView", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2025.intl.js
var require_es2025_intl = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2025_intl = undefined;
  var base_config_1 = require_base_config();
  var es2018_intl_1 = require_es2018_intl();
  exports.es2025_intl = {
    libs: [es2018_intl_1.es2018_intl],
    variables: [["Intl", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2025.iterator.js
var require_es2025_iterator = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2025_iterator = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  exports.es2025_iterator = {
    libs: [es2015_iterable_1.es2015_iterable],
    variables: [
      ["Iterator", base_config_1.TYPE_VALUE],
      ["IteratorObjectConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2025.promise.js
var require_es2025_promise = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2025_promise = undefined;
  var base_config_1 = require_base_config();
  exports.es2025_promise = {
    libs: [],
    variables: [["PromiseConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2025.regexp.js
var require_es2025_regexp = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2025_regexp = undefined;
  var base_config_1 = require_base_config();
  exports.es2025_regexp = {
    libs: [],
    variables: [["RegExpConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2025.js
var require_es2025 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2025 = undefined;
  var es2024_1 = require_es2024();
  var es2025_collection_1 = require_es2025_collection();
  var es2025_float16_1 = require_es2025_float16();
  var es2025_intl_1 = require_es2025_intl();
  var es2025_iterator_1 = require_es2025_iterator();
  var es2025_promise_1 = require_es2025_promise();
  var es2025_regexp_1 = require_es2025_regexp();
  exports.es2025 = {
    libs: [
      es2024_1.es2024,
      es2025_collection_1.es2025_collection,
      es2025_float16_1.es2025_float16,
      es2025_intl_1.es2025_intl,
      es2025_iterator_1.es2025_iterator,
      es2025_promise_1.es2025_promise,
      es2025_regexp_1.es2025_regexp
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/es2025.full.js
var require_es2025_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.es2025_full = undefined;
  var dom_1 = require_dom();
  var dom_asynciterable_1 = require_dom_asynciterable();
  var dom_iterable_1 = require_dom_iterable();
  var es2025_1 = require_es2025();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.es2025_full = {
    libs: [
      es2025_1.es2025,
      dom_1.dom,
      webworker_importscripts_1.webworker_importscripts,
      scripthost_1.scripthost,
      dom_iterable_1.dom_iterable,
      dom_asynciterable_1.dom_asynciterable
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.array.js
var require_esnext_array = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_array = undefined;
  var base_config_1 = require_base_config();
  exports.esnext_array = {
    libs: [],
    variables: [["ArrayConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.collection.js
var require_esnext_collection = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_collection = undefined;
  var base_config_1 = require_base_config();
  var es2025_collection_1 = require_es2025_collection();
  exports.esnext_collection = {
    libs: [es2025_collection_1.es2025_collection],
    variables: [
      ["Map", base_config_1.TYPE],
      ["WeakMap", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.temporal.js
var require_esnext_temporal = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_temporal = undefined;
  var base_config_1 = require_base_config();
  var es2015_symbol_wellknown_1 = require_es2015_symbol_wellknown();
  var es2020_intl_1 = require_es2020_intl();
  var es2025_intl_1 = require_es2025_intl();
  exports.esnext_temporal = {
    libs: [es2015_symbol_wellknown_1.es2015_symbol_wellknown, es2020_intl_1.es2020_intl, es2025_intl_1.es2025_intl],
    variables: [["Temporal", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.date.js
var require_esnext_date = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_date = undefined;
  var base_config_1 = require_base_config();
  var esnext_temporal_1 = require_esnext_temporal();
  exports.esnext_date = {
    libs: [esnext_temporal_1.esnext_temporal],
    variables: [["Date", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.decorators.js
var require_esnext_decorators = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_decorators = undefined;
  var base_config_1 = require_base_config();
  var decorators_1 = require_decorators();
  var es2015_symbol_1 = require_es2015_symbol();
  exports.esnext_decorators = {
    libs: [es2015_symbol_1.es2015_symbol, decorators_1.decorators],
    variables: [
      ["SymbolConstructor", base_config_1.TYPE],
      ["Function", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.disposable.js
var require_esnext_disposable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_disposable = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  var es2015_symbol_1 = require_es2015_symbol();
  var es2018_asynciterable_1 = require_es2018_asynciterable();
  exports.esnext_disposable = {
    libs: [es2015_symbol_1.es2015_symbol, es2015_iterable_1.es2015_iterable, es2018_asynciterable_1.es2018_asynciterable],
    variables: [
      ["SymbolConstructor", base_config_1.TYPE],
      ["Disposable", base_config_1.TYPE],
      ["AsyncDisposable", base_config_1.TYPE],
      ["SuppressedError", base_config_1.TYPE_VALUE],
      ["SuppressedErrorConstructor", base_config_1.TYPE],
      ["DisposableStack", base_config_1.TYPE_VALUE],
      ["DisposableStackConstructor", base_config_1.TYPE],
      ["AsyncDisposableStack", base_config_1.TYPE_VALUE],
      ["AsyncDisposableStackConstructor", base_config_1.TYPE],
      ["IteratorObject", base_config_1.TYPE],
      ["AsyncIteratorObject", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.error.js
var require_esnext_error = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_error = undefined;
  var base_config_1 = require_base_config();
  exports.esnext_error = {
    libs: [],
    variables: [["ErrorConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.intl.js
var require_esnext_intl = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_intl = undefined;
  var base_config_1 = require_base_config();
  var esnext_temporal_1 = require_esnext_temporal();
  exports.esnext_intl = {
    libs: [esnext_temporal_1.esnext_temporal],
    variables: [["Intl", base_config_1.TYPE_VALUE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.sharedmemory.js
var require_esnext_sharedmemory = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_sharedmemory = undefined;
  var base_config_1 = require_base_config();
  exports.esnext_sharedmemory = {
    libs: [],
    variables: [["Atomics", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.typedarrays.js
var require_esnext_typedarrays = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_typedarrays = undefined;
  var base_config_1 = require_base_config();
  exports.esnext_typedarrays = {
    libs: [],
    variables: [
      ["Uint8Array", base_config_1.TYPE],
      ["Uint8ArrayConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.js
var require_esnext = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext = undefined;
  var es2025_1 = require_es2025();
  var esnext_array_1 = require_esnext_array();
  var esnext_collection_1 = require_esnext_collection();
  var esnext_date_1 = require_esnext_date();
  var esnext_decorators_1 = require_esnext_decorators();
  var esnext_disposable_1 = require_esnext_disposable();
  var esnext_error_1 = require_esnext_error();
  var esnext_intl_1 = require_esnext_intl();
  var esnext_sharedmemory_1 = require_esnext_sharedmemory();
  var esnext_temporal_1 = require_esnext_temporal();
  var esnext_typedarrays_1 = require_esnext_typedarrays();
  exports.esnext = {
    libs: [
      es2025_1.es2025,
      esnext_intl_1.esnext_intl,
      esnext_collection_1.esnext_collection,
      esnext_decorators_1.esnext_decorators,
      esnext_disposable_1.esnext_disposable,
      esnext_array_1.esnext_array,
      esnext_error_1.esnext_error,
      esnext_sharedmemory_1.esnext_sharedmemory,
      esnext_typedarrays_1.esnext_typedarrays,
      esnext_temporal_1.esnext_temporal,
      esnext_date_1.esnext_date
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.asynciterable.js
var require_esnext_asynciterable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_asynciterable = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  var es2015_symbol_1 = require_es2015_symbol();
  exports.esnext_asynciterable = {
    libs: [es2015_symbol_1.es2015_symbol, es2015_iterable_1.es2015_iterable],
    variables: [
      ["SymbolConstructor", base_config_1.TYPE],
      ["AsyncIterator", base_config_1.TYPE],
      ["AsyncIterable", base_config_1.TYPE],
      ["AsyncIterableIterator", base_config_1.TYPE],
      ["AsyncIteratorObject", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.bigint.js
var require_esnext_bigint = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_bigint = undefined;
  var base_config_1 = require_base_config();
  var es2020_intl_1 = require_es2020_intl();
  exports.esnext_bigint = {
    libs: [es2020_intl_1.es2020_intl],
    variables: [
      ["BigIntToLocaleStringOptions", base_config_1.TYPE],
      ["BigInt", base_config_1.TYPE_VALUE],
      ["BigIntConstructor", base_config_1.TYPE],
      ["BigInt64Array", base_config_1.TYPE_VALUE],
      ["BigInt64ArrayConstructor", base_config_1.TYPE],
      ["BigUint64Array", base_config_1.TYPE_VALUE],
      ["BigUint64ArrayConstructor", base_config_1.TYPE],
      ["DataView", base_config_1.TYPE],
      ["Intl", base_config_1.TYPE_VALUE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.float16.js
var require_esnext_float16 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_float16 = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  var es2015_symbol_1 = require_es2015_symbol();
  exports.esnext_float16 = {
    libs: [es2015_symbol_1.es2015_symbol, es2015_iterable_1.es2015_iterable],
    variables: [
      ["Float16Array", base_config_1.TYPE_VALUE],
      ["Float16ArrayConstructor", base_config_1.TYPE],
      ["Math", base_config_1.TYPE],
      ["DataView", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.full.js
var require_esnext_full = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_full = undefined;
  var dom_1 = require_dom();
  var dom_asynciterable_1 = require_dom_asynciterable();
  var dom_iterable_1 = require_dom_iterable();
  var esnext_1 = require_esnext();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.esnext_full = {
    libs: [
      esnext_1.esnext,
      dom_1.dom,
      webworker_importscripts_1.webworker_importscripts,
      scripthost_1.scripthost,
      dom_iterable_1.dom_iterable,
      dom_asynciterable_1.dom_asynciterable
    ],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.iterator.js
var require_esnext_iterator = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_iterator = undefined;
  var base_config_1 = require_base_config();
  var es2015_iterable_1 = require_es2015_iterable();
  exports.esnext_iterator = {
    libs: [es2015_iterable_1.es2015_iterable],
    variables: [
      ["Iterator", base_config_1.TYPE_VALUE],
      ["IteratorObjectConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.object.js
var require_esnext_object = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_object = undefined;
  var base_config_1 = require_base_config();
  exports.esnext_object = {
    libs: [],
    variables: [["ObjectConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.promise.js
var require_esnext_promise = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_promise = undefined;
  var base_config_1 = require_base_config();
  exports.esnext_promise = {
    libs: [],
    variables: [["PromiseConstructor", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.regexp.js
var require_esnext_regexp = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_regexp = undefined;
  var base_config_1 = require_base_config();
  exports.esnext_regexp = {
    libs: [],
    variables: [["RegExp", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.string.js
var require_esnext_string = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_string = undefined;
  var base_config_1 = require_base_config();
  exports.esnext_string = {
    libs: [],
    variables: [["String", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.symbol.js
var require_esnext_symbol = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_symbol = undefined;
  var base_config_1 = require_base_config();
  exports.esnext_symbol = {
    libs: [],
    variables: [["Symbol", base_config_1.TYPE]]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/esnext.weakref.js
var require_esnext_weakref = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.esnext_weakref = undefined;
  var base_config_1 = require_base_config();
  var es2015_symbol_wellknown_1 = require_es2015_symbol_wellknown();
  exports.esnext_weakref = {
    libs: [es2015_symbol_wellknown_1.es2015_symbol_wellknown],
    variables: [
      ["WeakRef", base_config_1.TYPE_VALUE],
      ["WeakRefConstructor", base_config_1.TYPE],
      ["FinalizationRegistry", base_config_1.TYPE_VALUE],
      ["FinalizationRegistryConstructor", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/lib.js
var require_lib2 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.lib = undefined;
  var dom_1 = require_dom();
  var es5_1 = require_es5();
  var scripthost_1 = require_scripthost();
  var webworker_importscripts_1 = require_webworker_importscripts();
  exports.lib = {
    libs: [es5_1.es5, dom_1.dom, webworker_importscripts_1.webworker_importscripts, scripthost_1.scripthost],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/webworker.js
var require_webworker = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.webworker = undefined;
  var base_config_1 = require_base_config();
  var es2015_1 = require_es2015();
  var es2018_asynciterable_1 = require_es2018_asynciterable();
  exports.webworker = {
    libs: [es2015_1.es2015, es2018_asynciterable_1.es2018_asynciterable],
    variables: [
      ["AacEncoderConfig", base_config_1.TYPE],
      ["AddEventListenerOptions", base_config_1.TYPE],
      ["AesCbcParams", base_config_1.TYPE],
      ["AesCtrParams", base_config_1.TYPE],
      ["AesDerivedKeyParams", base_config_1.TYPE],
      ["AesGcmParams", base_config_1.TYPE],
      ["AesKeyAlgorithm", base_config_1.TYPE],
      ["AesKeyGenParams", base_config_1.TYPE],
      ["Algorithm", base_config_1.TYPE],
      ["AudioConfiguration", base_config_1.TYPE],
      ["AudioDataCopyToOptions", base_config_1.TYPE],
      ["AudioDataInit", base_config_1.TYPE],
      ["AudioDecoderConfig", base_config_1.TYPE],
      ["AudioDecoderInit", base_config_1.TYPE],
      ["AudioDecoderSupport", base_config_1.TYPE],
      ["AudioEncoderConfig", base_config_1.TYPE],
      ["AudioEncoderInit", base_config_1.TYPE],
      ["AudioEncoderSupport", base_config_1.TYPE],
      ["AvcEncoderConfig", base_config_1.TYPE],
      ["BlobPropertyBag", base_config_1.TYPE],
      ["CSSMatrixComponentOptions", base_config_1.TYPE],
      ["CSSNumericType", base_config_1.TYPE],
      ["CacheQueryOptions", base_config_1.TYPE],
      ["ClientQueryOptions", base_config_1.TYPE],
      ["CloseEventInit", base_config_1.TYPE],
      ["CookieInit", base_config_1.TYPE],
      ["CookieListItem", base_config_1.TYPE],
      ["CookieStoreDeleteOptions", base_config_1.TYPE],
      ["CookieStoreGetOptions", base_config_1.TYPE],
      ["CryptoKeyPair", base_config_1.TYPE],
      ["CustomEventInit", base_config_1.TYPE],
      ["DOMMatrix2DInit", base_config_1.TYPE],
      ["DOMMatrixInit", base_config_1.TYPE],
      ["DOMPointInit", base_config_1.TYPE],
      ["DOMQuadInit", base_config_1.TYPE],
      ["DOMRectInit", base_config_1.TYPE],
      ["EcKeyGenParams", base_config_1.TYPE],
      ["EcKeyImportParams", base_config_1.TYPE],
      ["EcdhKeyDeriveParams", base_config_1.TYPE],
      ["EcdsaParams", base_config_1.TYPE],
      ["EncodedAudioChunkInit", base_config_1.TYPE],
      ["EncodedAudioChunkMetadata", base_config_1.TYPE],
      ["EncodedVideoChunkInit", base_config_1.TYPE],
      ["EncodedVideoChunkMetadata", base_config_1.TYPE],
      ["ErrorEventInit", base_config_1.TYPE],
      ["EventInit", base_config_1.TYPE],
      ["EventListenerOptions", base_config_1.TYPE],
      ["EventSourceInit", base_config_1.TYPE],
      ["ExtendableCookieChangeEventInit", base_config_1.TYPE],
      ["ExtendableEventInit", base_config_1.TYPE],
      ["ExtendableMessageEventInit", base_config_1.TYPE],
      ["FetchEventInit", base_config_1.TYPE],
      ["FilePropertyBag", base_config_1.TYPE],
      ["FileSystemCreateWritableOptions", base_config_1.TYPE],
      ["FileSystemGetDirectoryOptions", base_config_1.TYPE],
      ["FileSystemGetFileOptions", base_config_1.TYPE],
      ["FileSystemReadWriteOptions", base_config_1.TYPE],
      ["FileSystemRemoveOptions", base_config_1.TYPE],
      ["FontFaceDescriptors", base_config_1.TYPE],
      ["FontFaceSetLoadEventInit", base_config_1.TYPE],
      ["GPUBindGroupDescriptor", base_config_1.TYPE],
      ["GPUBindGroupEntry", base_config_1.TYPE],
      ["GPUBindGroupLayoutDescriptor", base_config_1.TYPE],
      ["GPUBindGroupLayoutEntry", base_config_1.TYPE],
      ["GPUBlendComponent", base_config_1.TYPE],
      ["GPUBlendState", base_config_1.TYPE],
      ["GPUBufferBinding", base_config_1.TYPE],
      ["GPUBufferBindingLayout", base_config_1.TYPE],
      ["GPUBufferDescriptor", base_config_1.TYPE],
      ["GPUCanvasConfiguration", base_config_1.TYPE],
      ["GPUCanvasToneMapping", base_config_1.TYPE],
      ["GPUColorDict", base_config_1.TYPE],
      ["GPUColorTargetState", base_config_1.TYPE],
      ["GPUCommandBufferDescriptor", base_config_1.TYPE],
      ["GPUCommandEncoderDescriptor", base_config_1.TYPE],
      ["GPUComputePassDescriptor", base_config_1.TYPE],
      ["GPUComputePassTimestampWrites", base_config_1.TYPE],
      ["GPUComputePipelineDescriptor", base_config_1.TYPE],
      ["GPUCopyExternalImageDestInfo", base_config_1.TYPE],
      ["GPUCopyExternalImageSourceInfo", base_config_1.TYPE],
      ["GPUDepthStencilState", base_config_1.TYPE],
      ["GPUDeviceDescriptor", base_config_1.TYPE],
      ["GPUExtent3DDict", base_config_1.TYPE],
      ["GPUExternalTextureBindingLayout", base_config_1.TYPE],
      ["GPUExternalTextureDescriptor", base_config_1.TYPE],
      ["GPUFragmentState", base_config_1.TYPE],
      ["GPUMultisampleState", base_config_1.TYPE],
      ["GPUObjectDescriptorBase", base_config_1.TYPE],
      ["GPUOrigin2DDict", base_config_1.TYPE],
      ["GPUOrigin3DDict", base_config_1.TYPE],
      ["GPUPipelineDescriptorBase", base_config_1.TYPE],
      ["GPUPipelineErrorInit", base_config_1.TYPE],
      ["GPUPipelineLayoutDescriptor", base_config_1.TYPE],
      ["GPUPrimitiveState", base_config_1.TYPE],
      ["GPUProgrammableStage", base_config_1.TYPE],
      ["GPUQuerySetDescriptor", base_config_1.TYPE],
      ["GPUQueueDescriptor", base_config_1.TYPE],
      ["GPURenderBundleDescriptor", base_config_1.TYPE],
      ["GPURenderBundleEncoderDescriptor", base_config_1.TYPE],
      ["GPURenderPassColorAttachment", base_config_1.TYPE],
      ["GPURenderPassDepthStencilAttachment", base_config_1.TYPE],
      ["GPURenderPassDescriptor", base_config_1.TYPE],
      ["GPURenderPassLayout", base_config_1.TYPE],
      ["GPURenderPassTimestampWrites", base_config_1.TYPE],
      ["GPURenderPipelineDescriptor", base_config_1.TYPE],
      ["GPURequestAdapterOptions", base_config_1.TYPE],
      ["GPUSamplerBindingLayout", base_config_1.TYPE],
      ["GPUSamplerDescriptor", base_config_1.TYPE],
      ["GPUShaderModuleDescriptor", base_config_1.TYPE],
      ["GPUStencilFaceState", base_config_1.TYPE],
      ["GPUStorageTextureBindingLayout", base_config_1.TYPE],
      ["GPUTexelCopyBufferInfo", base_config_1.TYPE],
      ["GPUTexelCopyBufferLayout", base_config_1.TYPE],
      ["GPUTexelCopyTextureInfo", base_config_1.TYPE],
      ["GPUTextureBindingLayout", base_config_1.TYPE],
      ["GPUTextureDescriptor", base_config_1.TYPE],
      ["GPUTextureViewDescriptor", base_config_1.TYPE],
      ["GPUUncapturedErrorEventInit", base_config_1.TYPE],
      ["GPUVertexAttribute", base_config_1.TYPE],
      ["GPUVertexBufferLayout", base_config_1.TYPE],
      ["GPUVertexState", base_config_1.TYPE],
      ["GetNotificationOptions", base_config_1.TYPE],
      ["HkdfParams", base_config_1.TYPE],
      ["HmacImportParams", base_config_1.TYPE],
      ["HmacKeyGenParams", base_config_1.TYPE],
      ["IDBDatabaseInfo", base_config_1.TYPE],
      ["IDBIndexParameters", base_config_1.TYPE],
      ["IDBObjectStoreParameters", base_config_1.TYPE],
      ["IDBTransactionOptions", base_config_1.TYPE],
      ["IDBVersionChangeEventInit", base_config_1.TYPE],
      ["ImageBitmapOptions", base_config_1.TYPE],
      ["ImageBitmapRenderingContextSettings", base_config_1.TYPE],
      ["ImageDataSettings", base_config_1.TYPE],
      ["ImageDecodeOptions", base_config_1.TYPE],
      ["ImageDecodeResult", base_config_1.TYPE],
      ["ImageDecoderInit", base_config_1.TYPE],
      ["ImageEncodeOptions", base_config_1.TYPE],
      ["JsonWebKey", base_config_1.TYPE],
      ["KeyAlgorithm", base_config_1.TYPE],
      ["KeySystemTrackConfiguration", base_config_1.TYPE],
      ["LockInfo", base_config_1.TYPE],
      ["LockManagerSnapshot", base_config_1.TYPE],
      ["LockOptions", base_config_1.TYPE],
      ["MediaCapabilitiesDecodingInfo", base_config_1.TYPE],
      ["MediaCapabilitiesEncodingInfo", base_config_1.TYPE],
      ["MediaCapabilitiesInfo", base_config_1.TYPE],
      ["MediaCapabilitiesKeySystemConfiguration", base_config_1.TYPE],
      ["MediaConfiguration", base_config_1.TYPE],
      ["MediaDecodingConfiguration", base_config_1.TYPE],
      ["MediaEncodingConfiguration", base_config_1.TYPE],
      ["MediaStreamTrackProcessorInit", base_config_1.TYPE],
      ["MessageEventInit", base_config_1.TYPE],
      ["MultiCacheQueryOptions", base_config_1.TYPE],
      ["NavigationPreloadState", base_config_1.TYPE],
      ["NotificationEventInit", base_config_1.TYPE],
      ["NotificationOptions", base_config_1.TYPE],
      ["OpusEncoderConfig", base_config_1.TYPE],
      ["Pbkdf2Params", base_config_1.TYPE],
      ["PerformanceMarkOptions", base_config_1.TYPE],
      ["PerformanceMeasureOptions", base_config_1.TYPE],
      ["PerformanceObserverInit", base_config_1.TYPE],
      ["PermissionDescriptor", base_config_1.TYPE],
      ["PlaneLayout", base_config_1.TYPE],
      ["ProgressEventInit", base_config_1.TYPE],
      ["PromiseRejectionEventInit", base_config_1.TYPE],
      ["PushEventInit", base_config_1.TYPE],
      ["PushSubscriptionChangeEventInit", base_config_1.TYPE],
      ["PushSubscriptionJSON", base_config_1.TYPE],
      ["PushSubscriptionOptionsInit", base_config_1.TYPE],
      ["QueuingStrategy", base_config_1.TYPE],
      ["QueuingStrategyInit", base_config_1.TYPE],
      ["RTCEncodedAudioFrameMetadata", base_config_1.TYPE],
      ["RTCEncodedFrameMetadata", base_config_1.TYPE],
      ["RTCEncodedVideoFrameMetadata", base_config_1.TYPE],
      ["ReadableStreamBYOBReaderReadOptions", base_config_1.TYPE],
      ["ReadableStreamGetReaderOptions", base_config_1.TYPE],
      ["ReadableStreamIteratorOptions", base_config_1.TYPE],
      ["ReadableStreamReadDoneResult", base_config_1.TYPE],
      ["ReadableStreamReadValueResult", base_config_1.TYPE],
      ["ReadableWritablePair", base_config_1.TYPE],
      ["RegistrationOptions", base_config_1.TYPE],
      ["Report", base_config_1.TYPE],
      ["ReportBody", base_config_1.TYPE],
      ["ReportingObserverOptions", base_config_1.TYPE],
      ["RequestInit", base_config_1.TYPE],
      ["ResponseInit", base_config_1.TYPE],
      ["RsaHashedImportParams", base_config_1.TYPE],
      ["RsaHashedKeyGenParams", base_config_1.TYPE],
      ["RsaKeyGenParams", base_config_1.TYPE],
      ["RsaOaepParams", base_config_1.TYPE],
      ["RsaOtherPrimesInfo", base_config_1.TYPE],
      ["RsaPssParams", base_config_1.TYPE],
      ["SchedulerPostTaskOptions", base_config_1.TYPE],
      ["SecurityPolicyViolationEventInit", base_config_1.TYPE],
      ["StorageEstimate", base_config_1.TYPE],
      ["StreamPipeOptions", base_config_1.TYPE],
      ["StructuredSerializeOptions", base_config_1.TYPE],
      ["SvcOutputMetadata", base_config_1.TYPE],
      ["TaskControllerInit", base_config_1.TYPE],
      ["TaskPriorityChangeEventInit", base_config_1.TYPE],
      ["TaskSignalAnyInit", base_config_1.TYPE],
      ["TextDecodeOptions", base_config_1.TYPE],
      ["TextDecoderOptions", base_config_1.TYPE],
      ["TextEncoderEncodeIntoResult", base_config_1.TYPE],
      ["Transformer", base_config_1.TYPE],
      ["URLPatternComponentResult", base_config_1.TYPE],
      ["URLPatternInit", base_config_1.TYPE],
      ["URLPatternOptions", base_config_1.TYPE],
      ["URLPatternResult", base_config_1.TYPE],
      ["UnderlyingByteSource", base_config_1.TYPE],
      ["UnderlyingDefaultSource", base_config_1.TYPE],
      ["UnderlyingSink", base_config_1.TYPE],
      ["UnderlyingSource", base_config_1.TYPE],
      ["VideoColorSpaceInit", base_config_1.TYPE],
      ["VideoConfiguration", base_config_1.TYPE],
      ["VideoDecoderConfig", base_config_1.TYPE],
      ["VideoDecoderInit", base_config_1.TYPE],
      ["VideoDecoderSupport", base_config_1.TYPE],
      ["VideoEncoderConfig", base_config_1.TYPE],
      ["VideoEncoderEncodeOptions", base_config_1.TYPE],
      ["VideoEncoderEncodeOptionsForAvc", base_config_1.TYPE],
      ["VideoEncoderInit", base_config_1.TYPE],
      ["VideoEncoderSupport", base_config_1.TYPE],
      ["VideoFrameBufferInit", base_config_1.TYPE],
      ["VideoFrameCopyToOptions", base_config_1.TYPE],
      ["VideoFrameInit", base_config_1.TYPE],
      ["WebGLContextAttributes", base_config_1.TYPE],
      ["WebGLContextEventInit", base_config_1.TYPE],
      ["WebTransportCloseInfo", base_config_1.TYPE],
      ["WebTransportErrorOptions", base_config_1.TYPE],
      ["WebTransportHash", base_config_1.TYPE],
      ["WebTransportOptions", base_config_1.TYPE],
      ["WebTransportSendOptions", base_config_1.TYPE],
      ["WebTransportSendStreamOptions", base_config_1.TYPE],
      ["WorkerOptions", base_config_1.TYPE],
      ["WriteParams", base_config_1.TYPE],
      ["ANGLE_instanced_arrays", base_config_1.TYPE],
      ["AbortController", base_config_1.TYPE_VALUE],
      ["AbortSignalEventMap", base_config_1.TYPE],
      ["AbortSignal", base_config_1.TYPE_VALUE],
      ["AbstractWorkerEventMap", base_config_1.TYPE],
      ["AbstractWorker", base_config_1.TYPE],
      ["AnimationFrameProvider", base_config_1.TYPE],
      ["AudioData", base_config_1.TYPE_VALUE],
      ["AudioDecoderEventMap", base_config_1.TYPE],
      ["AudioDecoder", base_config_1.TYPE_VALUE],
      ["AudioEncoderEventMap", base_config_1.TYPE],
      ["AudioEncoder", base_config_1.TYPE_VALUE],
      ["Blob", base_config_1.TYPE_VALUE],
      ["Body", base_config_1.TYPE],
      ["BroadcastChannelEventMap", base_config_1.TYPE],
      ["BroadcastChannel", base_config_1.TYPE_VALUE],
      ["ByteLengthQueuingStrategy", base_config_1.TYPE_VALUE],
      ["CSSImageValue", base_config_1.TYPE_VALUE],
      ["CSSKeywordValue", base_config_1.TYPE_VALUE],
      ["CSSMathClamp", base_config_1.TYPE_VALUE],
      ["CSSMathInvert", base_config_1.TYPE_VALUE],
      ["CSSMathMax", base_config_1.TYPE_VALUE],
      ["CSSMathMin", base_config_1.TYPE_VALUE],
      ["CSSMathNegate", base_config_1.TYPE_VALUE],
      ["CSSMathProduct", base_config_1.TYPE_VALUE],
      ["CSSMathSum", base_config_1.TYPE_VALUE],
      ["CSSMathValue", base_config_1.TYPE_VALUE],
      ["CSSMatrixComponent", base_config_1.TYPE_VALUE],
      ["CSSNumericArray", base_config_1.TYPE_VALUE],
      ["CSSNumericValue", base_config_1.TYPE_VALUE],
      ["CSSPerspective", base_config_1.TYPE_VALUE],
      ["CSSRotate", base_config_1.TYPE_VALUE],
      ["CSSScale", base_config_1.TYPE_VALUE],
      ["CSSSkew", base_config_1.TYPE_VALUE],
      ["CSSSkewX", base_config_1.TYPE_VALUE],
      ["CSSSkewY", base_config_1.TYPE_VALUE],
      ["CSSStyleValue", base_config_1.TYPE_VALUE],
      ["CSSTransformComponent", base_config_1.TYPE_VALUE],
      ["CSSTransformValue", base_config_1.TYPE_VALUE],
      ["CSSTranslate", base_config_1.TYPE_VALUE],
      ["CSSUnitValue", base_config_1.TYPE_VALUE],
      ["CSSUnparsedValue", base_config_1.TYPE_VALUE],
      ["CSSVariableReferenceValue", base_config_1.TYPE_VALUE],
      ["Cache", base_config_1.TYPE_VALUE],
      ["CacheStorage", base_config_1.TYPE_VALUE],
      ["CanvasCompositing", base_config_1.TYPE],
      ["CanvasDrawImage", base_config_1.TYPE],
      ["CanvasDrawPath", base_config_1.TYPE],
      ["CanvasFillStrokeStyles", base_config_1.TYPE],
      ["CanvasFilters", base_config_1.TYPE],
      ["CanvasGradient", base_config_1.TYPE_VALUE],
      ["CanvasImageData", base_config_1.TYPE],
      ["CanvasImageSmoothing", base_config_1.TYPE],
      ["CanvasPath", base_config_1.TYPE],
      ["CanvasPathDrawingStyles", base_config_1.TYPE],
      ["CanvasPattern", base_config_1.TYPE_VALUE],
      ["CanvasRect", base_config_1.TYPE],
      ["CanvasShadowStyles", base_config_1.TYPE],
      ["CanvasState", base_config_1.TYPE],
      ["CanvasText", base_config_1.TYPE],
      ["CanvasTextDrawingStyles", base_config_1.TYPE],
      ["CanvasTransform", base_config_1.TYPE],
      ["Client", base_config_1.TYPE_VALUE],
      ["Clients", base_config_1.TYPE_VALUE],
      ["CloseEvent", base_config_1.TYPE_VALUE],
      ["CompressionStream", base_config_1.TYPE_VALUE],
      ["CookieStore", base_config_1.TYPE_VALUE],
      ["CookieStoreManager", base_config_1.TYPE_VALUE],
      ["CountQueuingStrategy", base_config_1.TYPE_VALUE],
      ["Crypto", base_config_1.TYPE_VALUE],
      ["CryptoKey", base_config_1.TYPE_VALUE],
      ["CustomEvent", base_config_1.TYPE_VALUE],
      ["DOMException", base_config_1.TYPE_VALUE],
      ["DOMMatrix", base_config_1.TYPE_VALUE],
      ["DOMMatrixReadOnly", base_config_1.TYPE_VALUE],
      ["DOMPoint", base_config_1.TYPE_VALUE],
      ["DOMPointReadOnly", base_config_1.TYPE_VALUE],
      ["DOMQuad", base_config_1.TYPE_VALUE],
      ["DOMRect", base_config_1.TYPE_VALUE],
      ["DOMRectReadOnly", base_config_1.TYPE_VALUE],
      ["DOMStringList", base_config_1.TYPE_VALUE],
      ["DecompressionStream", base_config_1.TYPE_VALUE],
      ["DedicatedWorkerGlobalScopeEventMap", base_config_1.TYPE],
      ["DedicatedWorkerGlobalScope", base_config_1.TYPE_VALUE],
      ["EXT_blend_minmax", base_config_1.TYPE],
      ["EXT_color_buffer_float", base_config_1.TYPE],
      ["EXT_color_buffer_half_float", base_config_1.TYPE],
      ["EXT_float_blend", base_config_1.TYPE],
      ["EXT_frag_depth", base_config_1.TYPE],
      ["EXT_sRGB", base_config_1.TYPE],
      ["EXT_shader_texture_lod", base_config_1.TYPE],
      ["EXT_texture_compression_bptc", base_config_1.TYPE],
      ["EXT_texture_compression_rgtc", base_config_1.TYPE],
      ["EXT_texture_filter_anisotropic", base_config_1.TYPE],
      ["EXT_texture_norm16", base_config_1.TYPE],
      ["EncodedAudioChunk", base_config_1.TYPE_VALUE],
      ["EncodedVideoChunk", base_config_1.TYPE_VALUE],
      ["ErrorEvent", base_config_1.TYPE_VALUE],
      ["Event", base_config_1.TYPE_VALUE],
      ["EventListener", base_config_1.TYPE],
      ["EventListenerObject", base_config_1.TYPE],
      ["EventSourceEventMap", base_config_1.TYPE],
      ["EventSource", base_config_1.TYPE_VALUE],
      ["EventTarget", base_config_1.TYPE_VALUE],
      ["ExtendableCookieChangeEvent", base_config_1.TYPE_VALUE],
      ["ExtendableEvent", base_config_1.TYPE_VALUE],
      ["ExtendableMessageEvent", base_config_1.TYPE_VALUE],
      ["FetchEvent", base_config_1.TYPE_VALUE],
      ["File", base_config_1.TYPE_VALUE],
      ["FileList", base_config_1.TYPE_VALUE],
      ["FileReaderEventMap", base_config_1.TYPE],
      ["FileReader", base_config_1.TYPE_VALUE],
      ["FileReaderSync", base_config_1.TYPE_VALUE],
      ["FileSystemDirectoryHandle", base_config_1.TYPE_VALUE],
      ["FileSystemFileHandle", base_config_1.TYPE_VALUE],
      ["FileSystemHandle", base_config_1.TYPE_VALUE],
      ["FileSystemSyncAccessHandle", base_config_1.TYPE_VALUE],
      ["FileSystemWritableFileStream", base_config_1.TYPE_VALUE],
      ["FontFace", base_config_1.TYPE_VALUE],
      ["FontFaceSetEventMap", base_config_1.TYPE],
      ["FontFaceSet", base_config_1.TYPE_VALUE],
      ["FontFaceSetLoadEvent", base_config_1.TYPE_VALUE],
      ["FontFaceSource", base_config_1.TYPE],
      ["FormData", base_config_1.TYPE_VALUE],
      ["GPU", base_config_1.TYPE_VALUE],
      ["GPUAdapter", base_config_1.TYPE_VALUE],
      ["GPUAdapterInfo", base_config_1.TYPE_VALUE],
      ["GPUBindGroup", base_config_1.TYPE_VALUE],
      ["GPUBindGroupLayout", base_config_1.TYPE_VALUE],
      ["GPUBindingCommandsMixin", base_config_1.TYPE],
      ["GPUBuffer", base_config_1.TYPE_VALUE],
      ["GPUCanvasContext", base_config_1.TYPE_VALUE],
      ["GPUCommandBuffer", base_config_1.TYPE_VALUE],
      ["GPUCommandEncoder", base_config_1.TYPE_VALUE],
      ["GPUCompilationInfo", base_config_1.TYPE_VALUE],
      ["GPUCompilationMessage", base_config_1.TYPE_VALUE],
      ["GPUComputePassEncoder", base_config_1.TYPE_VALUE],
      ["GPUComputePipeline", base_config_1.TYPE_VALUE],
      ["GPUDebugCommandsMixin", base_config_1.TYPE],
      ["GPUDeviceEventMap", base_config_1.TYPE],
      ["GPUDevice", base_config_1.TYPE_VALUE],
      ["GPUDeviceLostInfo", base_config_1.TYPE_VALUE],
      ["GPUError", base_config_1.TYPE_VALUE],
      ["GPUExternalTexture", base_config_1.TYPE_VALUE],
      ["GPUInternalError", base_config_1.TYPE_VALUE],
      ["GPUObjectBase", base_config_1.TYPE],
      ["GPUOutOfMemoryError", base_config_1.TYPE_VALUE],
      ["GPUPipelineBase", base_config_1.TYPE],
      ["GPUPipelineError", base_config_1.TYPE_VALUE],
      ["GPUPipelineLayout", base_config_1.TYPE_VALUE],
      ["GPUQuerySet", base_config_1.TYPE_VALUE],
      ["GPUQueue", base_config_1.TYPE_VALUE],
      ["GPURenderBundle", base_config_1.TYPE_VALUE],
      ["GPURenderBundleEncoder", base_config_1.TYPE_VALUE],
      ["GPURenderCommandsMixin", base_config_1.TYPE],
      ["GPURenderPassEncoder", base_config_1.TYPE_VALUE],
      ["GPURenderPipeline", base_config_1.TYPE_VALUE],
      ["GPUSampler", base_config_1.TYPE_VALUE],
      ["GPUShaderModule", base_config_1.TYPE_VALUE],
      ["GPUSupportedFeatures", base_config_1.TYPE_VALUE],
      ["GPUSupportedLimits", base_config_1.TYPE_VALUE],
      ["GPUTexture", base_config_1.TYPE_VALUE],
      ["GPUTextureView", base_config_1.TYPE_VALUE],
      ["GPUUncapturedErrorEvent", base_config_1.TYPE_VALUE],
      ["GPUValidationError", base_config_1.TYPE_VALUE],
      ["GenericTransformStream", base_config_1.TYPE],
      ["Headers", base_config_1.TYPE_VALUE],
      ["IDBCursor", base_config_1.TYPE_VALUE],
      ["IDBCursorWithValue", base_config_1.TYPE_VALUE],
      ["IDBDatabaseEventMap", base_config_1.TYPE],
      ["IDBDatabase", base_config_1.TYPE_VALUE],
      ["IDBFactory", base_config_1.TYPE_VALUE],
      ["IDBIndex", base_config_1.TYPE_VALUE],
      ["IDBKeyRange", base_config_1.TYPE_VALUE],
      ["IDBObjectStore", base_config_1.TYPE_VALUE],
      ["IDBOpenDBRequestEventMap", base_config_1.TYPE],
      ["IDBOpenDBRequest", base_config_1.TYPE_VALUE],
      ["IDBRequestEventMap", base_config_1.TYPE],
      ["IDBRequest", base_config_1.TYPE_VALUE],
      ["IDBTransactionEventMap", base_config_1.TYPE],
      ["IDBTransaction", base_config_1.TYPE_VALUE],
      ["IDBVersionChangeEvent", base_config_1.TYPE_VALUE],
      ["ImageBitmap", base_config_1.TYPE_VALUE],
      ["ImageBitmapRenderingContext", base_config_1.TYPE_VALUE],
      ["ImageData", base_config_1.TYPE_VALUE],
      ["ImageDecoder", base_config_1.TYPE_VALUE],
      ["ImageTrack", base_config_1.TYPE_VALUE],
      ["ImageTrackList", base_config_1.TYPE_VALUE],
      ["ImportMeta", base_config_1.TYPE],
      ["KHR_parallel_shader_compile", base_config_1.TYPE],
      ["Lock", base_config_1.TYPE_VALUE],
      ["LockManager", base_config_1.TYPE_VALUE],
      ["MediaCapabilities", base_config_1.TYPE_VALUE],
      ["MediaSourceHandle", base_config_1.TYPE_VALUE],
      ["MediaStreamTrackProcessor", base_config_1.TYPE_VALUE],
      ["MessageChannel", base_config_1.TYPE_VALUE],
      ["MessageEvent", base_config_1.TYPE_VALUE],
      ["MessageEventTargetEventMap", base_config_1.TYPE],
      ["MessageEventTarget", base_config_1.TYPE],
      ["MessagePortEventMap", base_config_1.TYPE],
      ["MessagePort", base_config_1.TYPE_VALUE],
      ["NavigationPreloadManager", base_config_1.TYPE_VALUE],
      ["NavigatorBadge", base_config_1.TYPE],
      ["NavigatorConcurrentHardware", base_config_1.TYPE],
      ["NavigatorGPU", base_config_1.TYPE],
      ["NavigatorID", base_config_1.TYPE],
      ["NavigatorLanguage", base_config_1.TYPE],
      ["NavigatorLocks", base_config_1.TYPE],
      ["NavigatorOnLine", base_config_1.TYPE],
      ["NavigatorStorage", base_config_1.TYPE],
      ["NotificationEventMap", base_config_1.TYPE],
      ["Notification", base_config_1.TYPE_VALUE],
      ["NotificationEvent", base_config_1.TYPE_VALUE],
      ["OES_draw_buffers_indexed", base_config_1.TYPE],
      ["OES_element_index_uint", base_config_1.TYPE],
      ["OES_fbo_render_mipmap", base_config_1.TYPE],
      ["OES_standard_derivatives", base_config_1.TYPE],
      ["OES_texture_float", base_config_1.TYPE],
      ["OES_texture_float_linear", base_config_1.TYPE],
      ["OES_texture_half_float", base_config_1.TYPE],
      ["OES_texture_half_float_linear", base_config_1.TYPE],
      ["OES_vertex_array_object", base_config_1.TYPE],
      ["OVR_multiview2", base_config_1.TYPE],
      ["OffscreenCanvasEventMap", base_config_1.TYPE],
      ["OffscreenCanvas", base_config_1.TYPE_VALUE],
      ["OffscreenCanvasRenderingContext2D", base_config_1.TYPE_VALUE],
      ["Path2D", base_config_1.TYPE_VALUE],
      ["PerformanceEventMap", base_config_1.TYPE],
      ["Performance", base_config_1.TYPE_VALUE],
      ["PerformanceEntry", base_config_1.TYPE_VALUE],
      ["PerformanceMark", base_config_1.TYPE_VALUE],
      ["PerformanceMeasure", base_config_1.TYPE_VALUE],
      ["PerformanceObserver", base_config_1.TYPE_VALUE],
      ["PerformanceObserverEntryList", base_config_1.TYPE_VALUE],
      ["PerformanceResourceTiming", base_config_1.TYPE_VALUE],
      ["PerformanceServerTiming", base_config_1.TYPE_VALUE],
      ["PermissionStatusEventMap", base_config_1.TYPE],
      ["PermissionStatus", base_config_1.TYPE_VALUE],
      ["Permissions", base_config_1.TYPE_VALUE],
      ["ProgressEvent", base_config_1.TYPE_VALUE],
      ["PromiseRejectionEvent", base_config_1.TYPE_VALUE],
      ["PushEvent", base_config_1.TYPE_VALUE],
      ["PushManager", base_config_1.TYPE_VALUE],
      ["PushManagerAttribute", base_config_1.TYPE],
      ["PushMessageData", base_config_1.TYPE_VALUE],
      ["PushSubscription", base_config_1.TYPE_VALUE],
      ["PushSubscriptionChangeEvent", base_config_1.TYPE_VALUE],
      ["PushSubscriptionOptions", base_config_1.TYPE_VALUE],
      ["RTCDataChannelEventMap", base_config_1.TYPE],
      ["RTCDataChannel", base_config_1.TYPE_VALUE],
      ["RTCEncodedAudioFrame", base_config_1.TYPE_VALUE],
      ["RTCEncodedVideoFrame", base_config_1.TYPE_VALUE],
      ["RTCRtpScriptTransformer", base_config_1.TYPE_VALUE],
      ["RTCTransformEvent", base_config_1.TYPE_VALUE],
      ["ReadableByteStreamController", base_config_1.TYPE_VALUE],
      ["ReadableStream", base_config_1.TYPE_VALUE],
      ["ReadableStreamBYOBReader", base_config_1.TYPE_VALUE],
      ["ReadableStreamBYOBRequest", base_config_1.TYPE_VALUE],
      ["ReadableStreamDefaultController", base_config_1.TYPE_VALUE],
      ["ReadableStreamDefaultReader", base_config_1.TYPE_VALUE],
      ["ReadableStreamGenericReader", base_config_1.TYPE],
      ["ReportingObserver", base_config_1.TYPE_VALUE],
      ["Request", base_config_1.TYPE_VALUE],
      ["Response", base_config_1.TYPE_VALUE],
      ["Scheduler", base_config_1.TYPE_VALUE],
      ["SecurityPolicyViolationEvent", base_config_1.TYPE_VALUE],
      ["ServiceWorkerEventMap", base_config_1.TYPE],
      ["ServiceWorker", base_config_1.TYPE_VALUE],
      ["ServiceWorkerContainerEventMap", base_config_1.TYPE],
      ["ServiceWorkerContainer", base_config_1.TYPE_VALUE],
      ["ServiceWorkerGlobalScopeEventMap", base_config_1.TYPE],
      ["ServiceWorkerGlobalScope", base_config_1.TYPE_VALUE],
      ["ServiceWorkerRegistrationEventMap", base_config_1.TYPE],
      ["ServiceWorkerRegistration", base_config_1.TYPE_VALUE],
      ["SharedWorkerGlobalScopeEventMap", base_config_1.TYPE],
      ["SharedWorkerGlobalScope", base_config_1.TYPE_VALUE],
      ["StorageManager", base_config_1.TYPE_VALUE],
      ["StylePropertyMapReadOnly", base_config_1.TYPE_VALUE],
      ["SubtleCrypto", base_config_1.TYPE_VALUE],
      ["TaskController", base_config_1.TYPE_VALUE],
      ["TaskPriorityChangeEvent", base_config_1.TYPE_VALUE],
      ["TaskSignalEventMap", base_config_1.TYPE],
      ["TaskSignal", base_config_1.TYPE_VALUE],
      ["TextDecoder", base_config_1.TYPE_VALUE],
      ["TextDecoderCommon", base_config_1.TYPE],
      ["TextDecoderStream", base_config_1.TYPE_VALUE],
      ["TextEncoder", base_config_1.TYPE_VALUE],
      ["TextEncoderCommon", base_config_1.TYPE],
      ["TextEncoderStream", base_config_1.TYPE_VALUE],
      ["TextMetrics", base_config_1.TYPE_VALUE],
      ["TransformStream", base_config_1.TYPE_VALUE],
      ["TransformStreamDefaultController", base_config_1.TYPE_VALUE],
      ["URL", base_config_1.TYPE_VALUE],
      ["URLPattern", base_config_1.TYPE_VALUE],
      ["URLSearchParams", base_config_1.TYPE_VALUE],
      ["VideoColorSpace", base_config_1.TYPE_VALUE],
      ["VideoDecoderEventMap", base_config_1.TYPE],
      ["VideoDecoder", base_config_1.TYPE_VALUE],
      ["VideoEncoderEventMap", base_config_1.TYPE],
      ["VideoEncoder", base_config_1.TYPE_VALUE],
      ["VideoFrame", base_config_1.TYPE_VALUE],
      ["WEBGL_color_buffer_float", base_config_1.TYPE],
      ["WEBGL_compressed_texture_astc", base_config_1.TYPE],
      ["WEBGL_compressed_texture_etc", base_config_1.TYPE],
      ["WEBGL_compressed_texture_etc1", base_config_1.TYPE],
      ["WEBGL_compressed_texture_pvrtc", base_config_1.TYPE],
      ["WEBGL_compressed_texture_s3tc", base_config_1.TYPE],
      ["WEBGL_compressed_texture_s3tc_srgb", base_config_1.TYPE],
      ["WEBGL_debug_renderer_info", base_config_1.TYPE],
      ["WEBGL_debug_shaders", base_config_1.TYPE],
      ["WEBGL_depth_texture", base_config_1.TYPE],
      ["WEBGL_draw_buffers", base_config_1.TYPE],
      ["WEBGL_lose_context", base_config_1.TYPE],
      ["WEBGL_multi_draw", base_config_1.TYPE],
      ["WGSLLanguageFeatures", base_config_1.TYPE_VALUE],
      ["WebGL2RenderingContext", base_config_1.TYPE_VALUE],
      ["WebGL2RenderingContextBase", base_config_1.TYPE],
      ["WebGL2RenderingContextOverloads", base_config_1.TYPE],
      ["WebGLActiveInfo", base_config_1.TYPE_VALUE],
      ["WebGLBuffer", base_config_1.TYPE_VALUE],
      ["WebGLContextEvent", base_config_1.TYPE_VALUE],
      ["WebGLFramebuffer", base_config_1.TYPE_VALUE],
      ["WebGLProgram", base_config_1.TYPE_VALUE],
      ["WebGLQuery", base_config_1.TYPE_VALUE],
      ["WebGLRenderbuffer", base_config_1.TYPE_VALUE],
      ["WebGLRenderingContext", base_config_1.TYPE_VALUE],
      ["WebGLRenderingContextBase", base_config_1.TYPE],
      ["WebGLRenderingContextOverloads", base_config_1.TYPE],
      ["WebGLSampler", base_config_1.TYPE_VALUE],
      ["WebGLShader", base_config_1.TYPE_VALUE],
      ["WebGLShaderPrecisionFormat", base_config_1.TYPE_VALUE],
      ["WebGLSync", base_config_1.TYPE_VALUE],
      ["WebGLTexture", base_config_1.TYPE_VALUE],
      ["WebGLTransformFeedback", base_config_1.TYPE_VALUE],
      ["WebGLUniformLocation", base_config_1.TYPE_VALUE],
      ["WebGLVertexArrayObject", base_config_1.TYPE_VALUE],
      ["WebGLVertexArrayObjectOES", base_config_1.TYPE],
      ["WebSocketEventMap", base_config_1.TYPE],
      ["WebSocket", base_config_1.TYPE_VALUE],
      ["WebTransport", base_config_1.TYPE_VALUE],
      ["WebTransportBidirectionalStream", base_config_1.TYPE_VALUE],
      ["WebTransportDatagramDuplexStream", base_config_1.TYPE_VALUE],
      ["WebTransportError", base_config_1.TYPE_VALUE],
      ["WindowClient", base_config_1.TYPE_VALUE],
      ["WindowOrWorkerGlobalScope", base_config_1.TYPE],
      ["WorkerEventMap", base_config_1.TYPE],
      ["Worker", base_config_1.TYPE_VALUE],
      ["WorkerGlobalScopeEventMap", base_config_1.TYPE],
      ["WorkerGlobalScope", base_config_1.TYPE_VALUE],
      ["WorkerLocation", base_config_1.TYPE_VALUE],
      ["WorkerNavigator", base_config_1.TYPE_VALUE],
      ["WritableStream", base_config_1.TYPE_VALUE],
      ["WritableStreamDefaultController", base_config_1.TYPE_VALUE],
      ["WritableStreamDefaultWriter", base_config_1.TYPE_VALUE],
      ["XMLHttpRequestEventMap", base_config_1.TYPE],
      ["XMLHttpRequest", base_config_1.TYPE_VALUE],
      ["XMLHttpRequestEventTargetEventMap", base_config_1.TYPE],
      ["XMLHttpRequestEventTarget", base_config_1.TYPE_VALUE],
      ["XMLHttpRequestUpload", base_config_1.TYPE_VALUE],
      ["WebAssembly", base_config_1.TYPE_VALUE],
      ["Console", base_config_1.TYPE],
      ["AudioDataOutputCallback", base_config_1.TYPE],
      ["EncodedAudioChunkOutputCallback", base_config_1.TYPE],
      ["EncodedVideoChunkOutputCallback", base_config_1.TYPE],
      ["FrameRequestCallback", base_config_1.TYPE],
      ["LockGrantedCallback", base_config_1.TYPE],
      ["OnErrorEventHandlerNonNull", base_config_1.TYPE],
      ["PerformanceObserverCallback", base_config_1.TYPE],
      ["QueuingStrategySize", base_config_1.TYPE],
      ["ReportingObserverCallback", base_config_1.TYPE],
      ["SchedulerPostTaskCallback", base_config_1.TYPE],
      ["TransformerFlushCallback", base_config_1.TYPE],
      ["TransformerStartCallback", base_config_1.TYPE],
      ["TransformerTransformCallback", base_config_1.TYPE],
      ["UnderlyingSinkAbortCallback", base_config_1.TYPE],
      ["UnderlyingSinkCloseCallback", base_config_1.TYPE],
      ["UnderlyingSinkStartCallback", base_config_1.TYPE],
      ["UnderlyingSinkWriteCallback", base_config_1.TYPE],
      ["UnderlyingSourceCancelCallback", base_config_1.TYPE],
      ["UnderlyingSourcePullCallback", base_config_1.TYPE],
      ["UnderlyingSourceStartCallback", base_config_1.TYPE],
      ["VideoFrameOutputCallback", base_config_1.TYPE],
      ["VoidFunction", base_config_1.TYPE],
      ["WebCodecsErrorCallback", base_config_1.TYPE],
      ["AlgorithmIdentifier", base_config_1.TYPE],
      ["AllowSharedBufferSource", base_config_1.TYPE],
      ["BigInteger", base_config_1.TYPE],
      ["BlobPart", base_config_1.TYPE],
      ["BodyInit", base_config_1.TYPE],
      ["BufferSource", base_config_1.TYPE],
      ["CSSKeywordish", base_config_1.TYPE],
      ["CSSNumberish", base_config_1.TYPE],
      ["CSSPerspectiveValue", base_config_1.TYPE],
      ["CSSUnparsedSegment", base_config_1.TYPE],
      ["CanvasImageSource", base_config_1.TYPE],
      ["CookieList", base_config_1.TYPE],
      ["DOMHighResTimeStamp", base_config_1.TYPE],
      ["EpochTimeStamp", base_config_1.TYPE],
      ["EventListenerOrEventListenerObject", base_config_1.TYPE],
      ["FileSystemWriteChunkType", base_config_1.TYPE],
      ["Float32List", base_config_1.TYPE],
      ["FormDataEntryValue", base_config_1.TYPE],
      ["GLbitfield", base_config_1.TYPE],
      ["GLboolean", base_config_1.TYPE],
      ["GLclampf", base_config_1.TYPE],
      ["GLenum", base_config_1.TYPE],
      ["GLfloat", base_config_1.TYPE],
      ["GLint", base_config_1.TYPE],
      ["GLint64", base_config_1.TYPE],
      ["GLintptr", base_config_1.TYPE],
      ["GLsizei", base_config_1.TYPE],
      ["GLsizeiptr", base_config_1.TYPE],
      ["GLuint", base_config_1.TYPE],
      ["GLuint64", base_config_1.TYPE],
      ["GPUBindingResource", base_config_1.TYPE],
      ["GPUBufferDynamicOffset", base_config_1.TYPE],
      ["GPUBufferUsageFlags", base_config_1.TYPE],
      ["GPUColor", base_config_1.TYPE],
      ["GPUColorWriteFlags", base_config_1.TYPE],
      ["GPUCopyExternalImageSource", base_config_1.TYPE],
      ["GPUDepthBias", base_config_1.TYPE],
      ["GPUExtent3D", base_config_1.TYPE],
      ["GPUFlagsConstant", base_config_1.TYPE],
      ["GPUIndex32", base_config_1.TYPE],
      ["GPUIntegerCoordinate", base_config_1.TYPE],
      ["GPUIntegerCoordinateOut", base_config_1.TYPE],
      ["GPUMapModeFlags", base_config_1.TYPE],
      ["GPUOrigin2D", base_config_1.TYPE],
      ["GPUOrigin3D", base_config_1.TYPE],
      ["GPUPipelineConstantValue", base_config_1.TYPE],
      ["GPUSampleMask", base_config_1.TYPE],
      ["GPUShaderStageFlags", base_config_1.TYPE],
      ["GPUSignedOffset32", base_config_1.TYPE],
      ["GPUSize32", base_config_1.TYPE],
      ["GPUSize32Out", base_config_1.TYPE],
      ["GPUSize64", base_config_1.TYPE],
      ["GPUSize64Out", base_config_1.TYPE],
      ["GPUStencilValue", base_config_1.TYPE],
      ["GPUTextureUsageFlags", base_config_1.TYPE],
      ["HashAlgorithmIdentifier", base_config_1.TYPE],
      ["HeadersInit", base_config_1.TYPE],
      ["IDBValidKey", base_config_1.TYPE],
      ["ImageBitmapSource", base_config_1.TYPE],
      ["ImageBufferSource", base_config_1.TYPE],
      ["ImageDataArray", base_config_1.TYPE],
      ["Int32List", base_config_1.TYPE],
      ["MessageEventSource", base_config_1.TYPE],
      ["NamedCurve", base_config_1.TYPE],
      ["OffscreenRenderingContext", base_config_1.TYPE],
      ["OnErrorEventHandler", base_config_1.TYPE],
      ["PerformanceEntryList", base_config_1.TYPE],
      ["PushMessageDataInit", base_config_1.TYPE],
      ["ReadableStreamController", base_config_1.TYPE],
      ["ReadableStreamReadResult", base_config_1.TYPE],
      ["ReadableStreamReader", base_config_1.TYPE],
      ["ReportList", base_config_1.TYPE],
      ["RequestInfo", base_config_1.TYPE],
      ["TexImageSource", base_config_1.TYPE],
      ["TimerHandler", base_config_1.TYPE],
      ["Transferable", base_config_1.TYPE],
      ["URLPatternInput", base_config_1.TYPE],
      ["Uint32List", base_config_1.TYPE],
      ["XMLHttpRequestBodyInit", base_config_1.TYPE],
      ["AacBitstreamFormat", base_config_1.TYPE],
      ["AlphaOption", base_config_1.TYPE],
      ["AudioSampleFormat", base_config_1.TYPE],
      ["AvcBitstreamFormat", base_config_1.TYPE],
      ["BinaryType", base_config_1.TYPE],
      ["BitrateMode", base_config_1.TYPE],
      ["CSSMathOperator", base_config_1.TYPE],
      ["CSSNumericBaseType", base_config_1.TYPE],
      ["CanvasDirection", base_config_1.TYPE],
      ["CanvasFillRule", base_config_1.TYPE],
      ["CanvasFontKerning", base_config_1.TYPE],
      ["CanvasFontStretch", base_config_1.TYPE],
      ["CanvasFontVariantCaps", base_config_1.TYPE],
      ["CanvasLineCap", base_config_1.TYPE],
      ["CanvasLineJoin", base_config_1.TYPE],
      ["CanvasTextAlign", base_config_1.TYPE],
      ["CanvasTextBaseline", base_config_1.TYPE],
      ["CanvasTextRendering", base_config_1.TYPE],
      ["ClientTypes", base_config_1.TYPE],
      ["CodecState", base_config_1.TYPE],
      ["ColorGamut", base_config_1.TYPE],
      ["ColorSpaceConversion", base_config_1.TYPE],
      ["CompressionFormat", base_config_1.TYPE],
      ["CookieSameSite", base_config_1.TYPE],
      ["DocumentVisibilityState", base_config_1.TYPE],
      ["EncodedAudioChunkType", base_config_1.TYPE],
      ["EncodedVideoChunkType", base_config_1.TYPE],
      ["EndingType", base_config_1.TYPE],
      ["FileSystemHandleKind", base_config_1.TYPE],
      ["FontDisplay", base_config_1.TYPE],
      ["FontFaceLoadStatus", base_config_1.TYPE],
      ["FontFaceSetLoadStatus", base_config_1.TYPE],
      ["FrameType", base_config_1.TYPE],
      ["GPUAddressMode", base_config_1.TYPE],
      ["GPUAutoLayoutMode", base_config_1.TYPE],
      ["GPUBlendFactor", base_config_1.TYPE],
      ["GPUBlendOperation", base_config_1.TYPE],
      ["GPUBufferBindingType", base_config_1.TYPE],
      ["GPUBufferMapState", base_config_1.TYPE],
      ["GPUCanvasAlphaMode", base_config_1.TYPE],
      ["GPUCanvasToneMappingMode", base_config_1.TYPE],
      ["GPUCompareFunction", base_config_1.TYPE],
      ["GPUCompilationMessageType", base_config_1.TYPE],
      ["GPUCullMode", base_config_1.TYPE],
      ["GPUDeviceLostReason", base_config_1.TYPE],
      ["GPUErrorFilter", base_config_1.TYPE],
      ["GPUFeatureName", base_config_1.TYPE],
      ["GPUFilterMode", base_config_1.TYPE],
      ["GPUFrontFace", base_config_1.TYPE],
      ["GPUIndexFormat", base_config_1.TYPE],
      ["GPULoadOp", base_config_1.TYPE],
      ["GPUMipmapFilterMode", base_config_1.TYPE],
      ["GPUPipelineErrorReason", base_config_1.TYPE],
      ["GPUPowerPreference", base_config_1.TYPE],
      ["GPUPrimitiveTopology", base_config_1.TYPE],
      ["GPUQueryType", base_config_1.TYPE],
      ["GPUSamplerBindingType", base_config_1.TYPE],
      ["GPUStencilOperation", base_config_1.TYPE],
      ["GPUStorageTextureAccess", base_config_1.TYPE],
      ["GPUStoreOp", base_config_1.TYPE],
      ["GPUTextureAspect", base_config_1.TYPE],
      ["GPUTextureDimension", base_config_1.TYPE],
      ["GPUTextureFormat", base_config_1.TYPE],
      ["GPUTextureSampleType", base_config_1.TYPE],
      ["GPUTextureViewDimension", base_config_1.TYPE],
      ["GPUVertexFormat", base_config_1.TYPE],
      ["GPUVertexStepMode", base_config_1.TYPE],
      ["GlobalCompositeOperation", base_config_1.TYPE],
      ["HardwareAcceleration", base_config_1.TYPE],
      ["HdrMetadataType", base_config_1.TYPE],
      ["IDBCursorDirection", base_config_1.TYPE],
      ["IDBRequestReadyState", base_config_1.TYPE],
      ["IDBTransactionDurability", base_config_1.TYPE],
      ["IDBTransactionMode", base_config_1.TYPE],
      ["ImageDataPixelFormat", base_config_1.TYPE],
      ["ImageOrientation", base_config_1.TYPE],
      ["ImageSmoothingQuality", base_config_1.TYPE],
      ["KeyFormat", base_config_1.TYPE],
      ["KeyType", base_config_1.TYPE],
      ["KeyUsage", base_config_1.TYPE],
      ["LatencyMode", base_config_1.TYPE],
      ["LockMode", base_config_1.TYPE],
      ["MediaDecodingType", base_config_1.TYPE],
      ["MediaEncodingType", base_config_1.TYPE],
      ["MediaKeysRequirement", base_config_1.TYPE],
      ["NotificationDirection", base_config_1.TYPE],
      ["NotificationPermission", base_config_1.TYPE],
      ["OffscreenRenderingContextId", base_config_1.TYPE],
      ["OpusBitstreamFormat", base_config_1.TYPE],
      ["PermissionName", base_config_1.TYPE],
      ["PermissionState", base_config_1.TYPE],
      ["PredefinedColorSpace", base_config_1.TYPE],
      ["PremultiplyAlpha", base_config_1.TYPE],
      ["PushEncryptionKeyName", base_config_1.TYPE],
      ["RTCDataChannelState", base_config_1.TYPE],
      ["ReadableStreamReaderMode", base_config_1.TYPE],
      ["ReadableStreamType", base_config_1.TYPE],
      ["ReferrerPolicy", base_config_1.TYPE],
      ["RequestCache", base_config_1.TYPE],
      ["RequestCredentials", base_config_1.TYPE],
      ["RequestDestination", base_config_1.TYPE],
      ["RequestMode", base_config_1.TYPE],
      ["RequestPriority", base_config_1.TYPE],
      ["RequestRedirect", base_config_1.TYPE],
      ["ResizeQuality", base_config_1.TYPE],
      ["ResponseType", base_config_1.TYPE],
      ["SecurityPolicyViolationEventDisposition", base_config_1.TYPE],
      ["ServiceWorkerState", base_config_1.TYPE],
      ["ServiceWorkerUpdateViaCache", base_config_1.TYPE],
      ["TaskPriority", base_config_1.TYPE],
      ["TransferFunction", base_config_1.TYPE],
      ["VideoColorPrimaries", base_config_1.TYPE],
      ["VideoEncoderBitrateMode", base_config_1.TYPE],
      ["VideoMatrixCoefficients", base_config_1.TYPE],
      ["VideoPixelFormat", base_config_1.TYPE],
      ["VideoTransferCharacteristics", base_config_1.TYPE],
      ["WebGLPowerPreference", base_config_1.TYPE],
      ["WebTransportCongestionControl", base_config_1.TYPE],
      ["WebTransportErrorSource", base_config_1.TYPE],
      ["WorkerType", base_config_1.TYPE],
      ["WriteCommandType", base_config_1.TYPE],
      ["XMLHttpRequestResponseType", base_config_1.TYPE],
      ["FormDataIterator", base_config_1.TYPE],
      ["HeadersIterator", base_config_1.TYPE],
      ["StylePropertyMapReadOnlyIterator", base_config_1.TYPE],
      ["URLSearchParamsIterator", base_config_1.TYPE],
      ["FileSystemDirectoryHandleAsyncIterator", base_config_1.TYPE],
      ["ReadableStreamAsyncIterator", base_config_1.TYPE]
    ]
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/webworker.asynciterable.js
var require_webworker_asynciterable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.webworker_asynciterable = undefined;
  exports.webworker_asynciterable = {
    libs: [],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/webworker.iterable.js
var require_webworker_iterable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.webworker_iterable = undefined;
  exports.webworker_iterable = {
    libs: [],
    variables: []
  };
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/lib/index.js
var require_lib3 = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.lib = undefined;
  var decorators_1 = require_decorators();
  var decorators_legacy_1 = require_decorators_legacy();
  var dom_1 = require_dom();
  var dom_asynciterable_1 = require_dom_asynciterable();
  var dom_iterable_1 = require_dom_iterable();
  var es5_1 = require_es5();
  var es6_1 = require_es6();
  var es7_1 = require_es7();
  var es2015_1 = require_es2015();
  var es2015_collection_1 = require_es2015_collection();
  var es2015_core_1 = require_es2015_core();
  var es2015_generator_1 = require_es2015_generator();
  var es2015_iterable_1 = require_es2015_iterable();
  var es2015_promise_1 = require_es2015_promise();
  var es2015_proxy_1 = require_es2015_proxy();
  var es2015_reflect_1 = require_es2015_reflect();
  var es2015_symbol_1 = require_es2015_symbol();
  var es2015_symbol_wellknown_1 = require_es2015_symbol_wellknown();
  var es2016_1 = require_es2016();
  var es2016_array_include_1 = require_es2016_array_include();
  var es2016_full_1 = require_es2016_full();
  var es2016_intl_1 = require_es2016_intl();
  var es2017_1 = require_es2017();
  var es2017_arraybuffer_1 = require_es2017_arraybuffer();
  var es2017_date_1 = require_es2017_date();
  var es2017_full_1 = require_es2017_full();
  var es2017_intl_1 = require_es2017_intl();
  var es2017_object_1 = require_es2017_object();
  var es2017_sharedmemory_1 = require_es2017_sharedmemory();
  var es2017_string_1 = require_es2017_string();
  var es2017_typedarrays_1 = require_es2017_typedarrays();
  var es2018_1 = require_es2018();
  var es2018_asyncgenerator_1 = require_es2018_asyncgenerator();
  var es2018_asynciterable_1 = require_es2018_asynciterable();
  var es2018_full_1 = require_es2018_full();
  var es2018_intl_1 = require_es2018_intl();
  var es2018_promise_1 = require_es2018_promise();
  var es2018_regexp_1 = require_es2018_regexp();
  var es2019_1 = require_es2019();
  var es2019_array_1 = require_es2019_array();
  var es2019_full_1 = require_es2019_full();
  var es2019_intl_1 = require_es2019_intl();
  var es2019_object_1 = require_es2019_object();
  var es2019_string_1 = require_es2019_string();
  var es2019_symbol_1 = require_es2019_symbol();
  var es2020_1 = require_es2020();
  var es2020_bigint_1 = require_es2020_bigint();
  var es2020_date_1 = require_es2020_date();
  var es2020_full_1 = require_es2020_full();
  var es2020_intl_1 = require_es2020_intl();
  var es2020_number_1 = require_es2020_number();
  var es2020_promise_1 = require_es2020_promise();
  var es2020_sharedmemory_1 = require_es2020_sharedmemory();
  var es2020_string_1 = require_es2020_string();
  var es2020_symbol_wellknown_1 = require_es2020_symbol_wellknown();
  var es2021_1 = require_es2021();
  var es2021_full_1 = require_es2021_full();
  var es2021_intl_1 = require_es2021_intl();
  var es2021_promise_1 = require_es2021_promise();
  var es2021_string_1 = require_es2021_string();
  var es2021_weakref_1 = require_es2021_weakref();
  var es2022_1 = require_es2022();
  var es2022_array_1 = require_es2022_array();
  var es2022_error_1 = require_es2022_error();
  var es2022_full_1 = require_es2022_full();
  var es2022_intl_1 = require_es2022_intl();
  var es2022_object_1 = require_es2022_object();
  var es2022_regexp_1 = require_es2022_regexp();
  var es2022_sharedmemory_1 = require_es2022_sharedmemory();
  var es2022_string_1 = require_es2022_string();
  var es2023_1 = require_es2023();
  var es2023_array_1 = require_es2023_array();
  var es2023_collection_1 = require_es2023_collection();
  var es2023_full_1 = require_es2023_full();
  var es2023_intl_1 = require_es2023_intl();
  var es2024_1 = require_es2024();
  var es2024_arraybuffer_1 = require_es2024_arraybuffer();
  var es2024_collection_1 = require_es2024_collection();
  var es2024_full_1 = require_es2024_full();
  var es2024_object_1 = require_es2024_object();
  var es2024_promise_1 = require_es2024_promise();
  var es2024_regexp_1 = require_es2024_regexp();
  var es2024_sharedmemory_1 = require_es2024_sharedmemory();
  var es2024_string_1 = require_es2024_string();
  var es2025_1 = require_es2025();
  var es2025_collection_1 = require_es2025_collection();
  var es2025_float16_1 = require_es2025_float16();
  var es2025_full_1 = require_es2025_full();
  var es2025_intl_1 = require_es2025_intl();
  var es2025_iterator_1 = require_es2025_iterator();
  var es2025_promise_1 = require_es2025_promise();
  var es2025_regexp_1 = require_es2025_regexp();
  var esnext_1 = require_esnext();
  var esnext_array_1 = require_esnext_array();
  var esnext_asynciterable_1 = require_esnext_asynciterable();
  var esnext_bigint_1 = require_esnext_bigint();
  var esnext_collection_1 = require_esnext_collection();
  var esnext_date_1 = require_esnext_date();
  var esnext_decorators_1 = require_esnext_decorators();
  var esnext_disposable_1 = require_esnext_disposable();
  var esnext_error_1 = require_esnext_error();
  var esnext_float16_1 = require_esnext_float16();
  var esnext_full_1 = require_esnext_full();
  var esnext_intl_1 = require_esnext_intl();
  var esnext_iterator_1 = require_esnext_iterator();
  var esnext_object_1 = require_esnext_object();
  var esnext_promise_1 = require_esnext_promise();
  var esnext_regexp_1 = require_esnext_regexp();
  var esnext_sharedmemory_1 = require_esnext_sharedmemory();
  var esnext_string_1 = require_esnext_string();
  var esnext_symbol_1 = require_esnext_symbol();
  var esnext_temporal_1 = require_esnext_temporal();
  var esnext_typedarrays_1 = require_esnext_typedarrays();
  var esnext_weakref_1 = require_esnext_weakref();
  var lib_1 = require_lib2();
  var scripthost_1 = require_scripthost();
  var webworker_1 = require_webworker();
  var webworker_asynciterable_1 = require_webworker_asynciterable();
  var webworker_importscripts_1 = require_webworker_importscripts();
  var webworker_iterable_1 = require_webworker_iterable();
  exports.lib = new Map([
    ["es5", es5_1.es5],
    ["es6", es6_1.es6],
    ["es2015", es2015_1.es2015],
    ["es7", es7_1.es7],
    ["es2016", es2016_1.es2016],
    ["es2017", es2017_1.es2017],
    ["es2018", es2018_1.es2018],
    ["es2019", es2019_1.es2019],
    ["es2020", es2020_1.es2020],
    ["es2021", es2021_1.es2021],
    ["es2022", es2022_1.es2022],
    ["es2023", es2023_1.es2023],
    ["es2024", es2024_1.es2024],
    ["es2025", es2025_1.es2025],
    ["esnext", esnext_1.esnext],
    ["dom", dom_1.dom],
    ["dom.iterable", dom_iterable_1.dom_iterable],
    ["dom.asynciterable", dom_asynciterable_1.dom_asynciterable],
    ["webworker", webworker_1.webworker],
    ["webworker.importscripts", webworker_importscripts_1.webworker_importscripts],
    ["webworker.iterable", webworker_iterable_1.webworker_iterable],
    ["webworker.asynciterable", webworker_asynciterable_1.webworker_asynciterable],
    ["scripthost", scripthost_1.scripthost],
    ["es2015.core", es2015_core_1.es2015_core],
    ["es2015.collection", es2015_collection_1.es2015_collection],
    ["es2015.generator", es2015_generator_1.es2015_generator],
    ["es2015.iterable", es2015_iterable_1.es2015_iterable],
    ["es2015.promise", es2015_promise_1.es2015_promise],
    ["es2015.proxy", es2015_proxy_1.es2015_proxy],
    ["es2015.reflect", es2015_reflect_1.es2015_reflect],
    ["es2015.symbol", es2015_symbol_1.es2015_symbol],
    ["es2015.symbol.wellknown", es2015_symbol_wellknown_1.es2015_symbol_wellknown],
    ["es2016.array.include", es2016_array_include_1.es2016_array_include],
    ["es2016.intl", es2016_intl_1.es2016_intl],
    ["es2017.arraybuffer", es2017_arraybuffer_1.es2017_arraybuffer],
    ["es2017.date", es2017_date_1.es2017_date],
    ["es2017.object", es2017_object_1.es2017_object],
    ["es2017.sharedmemory", es2017_sharedmemory_1.es2017_sharedmemory],
    ["es2017.string", es2017_string_1.es2017_string],
    ["es2017.intl", es2017_intl_1.es2017_intl],
    ["es2017.typedarrays", es2017_typedarrays_1.es2017_typedarrays],
    ["es2018.asyncgenerator", es2018_asyncgenerator_1.es2018_asyncgenerator],
    ["es2018.asynciterable", es2018_asynciterable_1.es2018_asynciterable],
    ["es2018.intl", es2018_intl_1.es2018_intl],
    ["es2018.promise", es2018_promise_1.es2018_promise],
    ["es2018.regexp", es2018_regexp_1.es2018_regexp],
    ["es2019.array", es2019_array_1.es2019_array],
    ["es2019.object", es2019_object_1.es2019_object],
    ["es2019.string", es2019_string_1.es2019_string],
    ["es2019.symbol", es2019_symbol_1.es2019_symbol],
    ["es2019.intl", es2019_intl_1.es2019_intl],
    ["es2020.bigint", es2020_bigint_1.es2020_bigint],
    ["es2020.date", es2020_date_1.es2020_date],
    ["es2020.promise", es2020_promise_1.es2020_promise],
    ["es2020.sharedmemory", es2020_sharedmemory_1.es2020_sharedmemory],
    ["es2020.string", es2020_string_1.es2020_string],
    ["es2020.symbol.wellknown", es2020_symbol_wellknown_1.es2020_symbol_wellknown],
    ["es2020.intl", es2020_intl_1.es2020_intl],
    ["es2020.number", es2020_number_1.es2020_number],
    ["es2021.promise", es2021_promise_1.es2021_promise],
    ["es2021.string", es2021_string_1.es2021_string],
    ["es2021.weakref", es2021_weakref_1.es2021_weakref],
    ["es2021.intl", es2021_intl_1.es2021_intl],
    ["es2022.array", es2022_array_1.es2022_array],
    ["es2022.error", es2022_error_1.es2022_error],
    ["es2022.intl", es2022_intl_1.es2022_intl],
    ["es2022.object", es2022_object_1.es2022_object],
    ["es2022.string", es2022_string_1.es2022_string],
    ["es2022.regexp", es2022_regexp_1.es2022_regexp],
    ["es2023.array", es2023_array_1.es2023_array],
    ["es2023.collection", es2023_collection_1.es2023_collection],
    ["es2023.intl", es2023_intl_1.es2023_intl],
    ["es2024.arraybuffer", es2024_arraybuffer_1.es2024_arraybuffer],
    ["es2024.collection", es2024_collection_1.es2024_collection],
    ["es2024.object", es2024_object_1.es2024_object],
    ["es2024.promise", es2024_promise_1.es2024_promise],
    ["es2024.regexp", es2024_regexp_1.es2024_regexp],
    ["es2024.sharedmemory", es2024_sharedmemory_1.es2024_sharedmemory],
    ["es2024.string", es2024_string_1.es2024_string],
    ["es2025.collection", es2025_collection_1.es2025_collection],
    ["es2025.float16", es2025_float16_1.es2025_float16],
    ["es2025.intl", es2025_intl_1.es2025_intl],
    ["es2025.iterator", es2025_iterator_1.es2025_iterator],
    ["es2025.promise", es2025_promise_1.es2025_promise],
    ["es2025.regexp", es2025_regexp_1.es2025_regexp],
    ["esnext.asynciterable", esnext_asynciterable_1.esnext_asynciterable],
    ["esnext.symbol", esnext_symbol_1.esnext_symbol],
    ["esnext.bigint", esnext_bigint_1.esnext_bigint],
    ["esnext.weakref", esnext_weakref_1.esnext_weakref],
    ["esnext.object", esnext_object_1.esnext_object],
    ["esnext.regexp", esnext_regexp_1.esnext_regexp],
    ["esnext.string", esnext_string_1.esnext_string],
    ["esnext.float16", esnext_float16_1.esnext_float16],
    ["esnext.iterator", esnext_iterator_1.esnext_iterator],
    ["esnext.promise", esnext_promise_1.esnext_promise],
    ["esnext.array", esnext_array_1.esnext_array],
    ["esnext.collection", esnext_collection_1.esnext_collection],
    ["esnext.date", esnext_date_1.esnext_date],
    ["esnext.decorators", esnext_decorators_1.esnext_decorators],
    ["esnext.disposable", esnext_disposable_1.esnext_disposable],
    ["esnext.error", esnext_error_1.esnext_error],
    ["esnext.intl", esnext_intl_1.esnext_intl],
    ["esnext.sharedmemory", esnext_sharedmemory_1.esnext_sharedmemory],
    ["esnext.temporal", esnext_temporal_1.esnext_temporal],
    ["esnext.typedarrays", esnext_typedarrays_1.esnext_typedarrays],
    ["decorators", decorators_1.decorators],
    ["decorators.legacy", decorators_legacy_1.decorators_legacy],
    ["es2016.full", es2016_full_1.es2016_full],
    ["es2017.full", es2017_full_1.es2017_full],
    ["es2018.full", es2018_full_1.es2018_full],
    ["es2019.full", es2019_full_1.es2019_full],
    ["es2020.full", es2020_full_1.es2020_full],
    ["es2021.full", es2021_full_1.es2021_full],
    ["es2022.full", es2022_full_1.es2022_full],
    ["es2023.full", es2023_full_1.es2023_full],
    ["es2024.full", es2024_full_1.es2024_full],
    ["es2025.full", es2025_full_1.es2025_full],
    ["esnext.full", esnext_full_1.esnext_full],
    ["es2022.sharedmemory", es2022_sharedmemory_1.es2022_sharedmemory],
    ["lib", lib_1.lib]
  ]);
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/referencer/Reference.js
var require_Reference = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.Reference = exports.ReferenceTypeFlag = exports.ReferenceFlag = undefined;
  var ID_1 = require_ID();
  var ReferenceFlag;
  (function(ReferenceFlag) {
    ReferenceFlag[ReferenceFlag["Read"] = 1] = "Read";
    ReferenceFlag[ReferenceFlag["Write"] = 2] = "Write";
    ReferenceFlag[ReferenceFlag["ReadWrite"] = 3] = "ReadWrite";
  })(ReferenceFlag || (exports.ReferenceFlag = ReferenceFlag = {}));
  var generator = (0, ID_1.createIdGenerator)();
  var ReferenceTypeFlag;
  (function(ReferenceTypeFlag) {
    ReferenceTypeFlag[ReferenceTypeFlag["Value"] = 1] = "Value";
    ReferenceTypeFlag[ReferenceTypeFlag["Type"] = 2] = "Type";
    ReferenceTypeFlag[ReferenceTypeFlag["TypeQualifiedName"] = 4] = "TypeQualifiedName";
  })(ReferenceTypeFlag || (exports.ReferenceTypeFlag = ReferenceTypeFlag = {}));

  class Reference {
    $id = generator();
    #flag;
    from;
    identifier;
    init;
    maybeImplicitGlobal;
    resolved;
    writeExpr;
    #referenceType;
    constructor(identifier, scope, flag, writeExpr, maybeImplicitGlobal, init, referenceType = ReferenceTypeFlag.Value) {
      this.identifier = identifier;
      this.from = scope;
      this.resolved = null;
      this.#flag = flag;
      if (this.isWrite()) {
        this.writeExpr = writeExpr;
        this.init = init;
      }
      this.maybeImplicitGlobal = maybeImplicitGlobal;
      this.#referenceType = referenceType;
    }
    get isTypeQualifiedNameReference() {
      return (this.#referenceType & ReferenceTypeFlag.TypeQualifiedName) !== 0;
    }
    get isTypeReference() {
      return (this.#referenceType & ReferenceTypeFlag.Type) !== 0;
    }
    get isValueReference() {
      return (this.#referenceType & ReferenceTypeFlag.Value) !== 0;
    }
    isWrite() {
      return !!(this.#flag & ReferenceFlag.Write);
    }
    isRead() {
      return !!(this.#flag & ReferenceFlag.Read);
    }
    isReadOnly() {
      return this.#flag === ReferenceFlag.Read;
    }
    isWriteOnly() {
      return this.#flag === ReferenceFlag.Write;
    }
    isReadWrite() {
      return this.#flag === ReferenceFlag.ReadWrite;
    }
  }
  exports.Reference = Reference;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/variable/VariableBase.js
var require_VariableBase = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.VariableBase = undefined;
  var ID_1 = require_ID();
  var generator = (0, ID_1.createIdGenerator)();

  class VariableBase {
    $id = generator();
    defs = [];
    eslintUsed = false;
    identifiers = [];
    name;
    references = [];
    scope;
    constructor(name, scope) {
      this.name = name;
      this.scope = scope;
    }
  }
  exports.VariableBase = VariableBase;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/variable/ESLintScopeVariable.js
var require_ESLintScopeVariable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ESLintScopeVariable = undefined;
  var VariableBase_1 = require_VariableBase();

  class ESLintScopeVariable extends VariableBase_1.VariableBase {
    writeable;
    eslintExplicitGlobal;
    eslintImplicitGlobalSetting;
    eslintExplicitGlobalComments;
  }
  exports.ESLintScopeVariable = ESLintScopeVariable;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/variable/ImplicitLibVariable.js
var require_ImplicitLibVariable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ImplicitLibVariable = undefined;
  var ESLintScopeVariable_1 = require_ESLintScopeVariable();

  class ImplicitLibVariable extends ESLintScopeVariable_1.ESLintScopeVariable {
    isTypeVariable;
    isValueVariable;
    constructor(scope, name, { eslintImplicitGlobalSetting, isTypeVariable, isValueVariable, writeable }) {
      super(name, scope);
      this.isTypeVariable = isTypeVariable ?? false;
      this.isValueVariable = isValueVariable ?? false;
      this.writeable = writeable ?? false;
      this.eslintImplicitGlobalSetting = eslintImplicitGlobalSetting ?? "readonly";
    }
  }
  exports.ImplicitLibVariable = ImplicitLibVariable;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/variable/Variable.js
var require_Variable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.Variable = undefined;
  var VariableBase_1 = require_VariableBase();

  class Variable extends VariableBase_1.VariableBase {
    get isTypeVariable() {
      if (this.defs.length === 0) {
        return true;
      }
      return this.defs.some((def) => def.isTypeDefinition);
    }
    get isValueVariable() {
      if (this.defs.length === 0) {
        return true;
      }
      return this.defs.some((def) => def.isVariableDefinition);
    }
  }
  exports.Variable = Variable;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/variable/index.js
var require_variable = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.Variable = exports.ImplicitLibVariable = exports.ESLintScopeVariable = undefined;
  var ESLintScopeVariable_1 = require_ESLintScopeVariable();
  Object.defineProperty(exports, "ESLintScopeVariable", { enumerable: true, get: function() {
    return ESLintScopeVariable_1.ESLintScopeVariable;
  } });
  var ImplicitLibVariable_1 = require_ImplicitLibVariable();
  Object.defineProperty(exports, "ImplicitLibVariable", { enumerable: true, get: function() {
    return ImplicitLibVariable_1.ImplicitLibVariable;
  } });
  var Variable_1 = require_Variable();
  Object.defineProperty(exports, "Variable", { enumerable: true, get: function() {
    return Variable_1.Variable;
  } });
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/ScopeType.js
var require_ScopeType = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ScopeType = undefined;
  var ScopeType;
  (function(ScopeType) {
    ScopeType["block"] = "block";
    ScopeType["catch"] = "catch";
    ScopeType["class"] = "class";
    ScopeType["classFieldInitializer"] = "class-field-initializer";
    ScopeType["classStaticBlock"] = "class-static-block";
    ScopeType["conditionalType"] = "conditionalType";
    ScopeType["for"] = "for";
    ScopeType["function"] = "function";
    ScopeType["functionExpressionName"] = "function-expression-name";
    ScopeType["functionType"] = "functionType";
    ScopeType["global"] = "global";
    ScopeType["mappedType"] = "mappedType";
    ScopeType["module"] = "module";
    ScopeType["switch"] = "switch";
    ScopeType["tsEnum"] = "tsEnum";
    ScopeType["tsModule"] = "tsModule";
    ScopeType["type"] = "type";
    ScopeType["with"] = "with";
  })(ScopeType || (exports.ScopeType = ScopeType = {}));
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/ScopeBase.js
var require_ScopeBase = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ScopeBase = undefined;
  var types_1 = require_dist();
  var assert_1 = require_assert();
  var definition_1 = require_definition();
  var ID_1 = require_ID();
  var Reference_1 = require_Reference();
  var variable_1 = require_variable();
  var ScopeType_1 = require_ScopeType();
  function isStrictScope(scope, block, isMethodDefinition) {
    let body;
    if (scope.upper?.isStrict) {
      return true;
    }
    if (isMethodDefinition) {
      return true;
    }
    if (scope.type === ScopeType_1.ScopeType.class || scope.type === ScopeType_1.ScopeType.conditionalType || scope.type === ScopeType_1.ScopeType.functionType || scope.type === ScopeType_1.ScopeType.mappedType || scope.type === ScopeType_1.ScopeType.module || scope.type === ScopeType_1.ScopeType.tsEnum || scope.type === ScopeType_1.ScopeType.tsModule || scope.type === ScopeType_1.ScopeType.type) {
      return true;
    }
    if (scope.type === ScopeType_1.ScopeType.block || scope.type === ScopeType_1.ScopeType.switch) {
      return false;
    }
    if (scope.type === ScopeType_1.ScopeType.function) {
      const functionBody = block;
      switch (functionBody.type) {
        case types_1.AST_NODE_TYPES.ArrowFunctionExpression:
          if (functionBody.body.type !== types_1.AST_NODE_TYPES.BlockStatement) {
            return false;
          }
          body = functionBody.body;
          break;
        case types_1.AST_NODE_TYPES.Program:
          body = functionBody;
          break;
        default:
          body = functionBody.body;
      }
      if (!body) {
        return false;
      }
    } else if (scope.type === ScopeType_1.ScopeType.global) {
      body = block;
    } else {
      return false;
    }
    for (const stmt of body.body) {
      if (stmt.type !== types_1.AST_NODE_TYPES.ExpressionStatement || stmt.directive == null) {
        break;
      }
      if (stmt.directive === "use strict") {
        return true;
      }
    }
    return false;
  }
  function registerScope(scopeManager, scope) {
    scopeManager.scopes.push(scope);
    const scopes = scopeManager.nodeToScope.get(scope.block);
    if (scopes) {
      scopes.push(scope);
    } else {
      scopeManager.nodeToScope.set(scope.block, [scope]);
    }
  }
  function isTypeQualifiedNameVariable(variable) {
    return variable.defs.length === 0 || variable.defs.some((def) => def.type === definition_1.DefinitionType.ImportBinding || def.type === definition_1.DefinitionType.TSEnumName || def.type === definition_1.DefinitionType.TSModuleName);
  }
  var generator = (0, ID_1.createIdGenerator)();
  var VARIABLE_SCOPE_TYPES = new Set([
    ScopeType_1.ScopeType.classFieldInitializer,
    ScopeType_1.ScopeType.classStaticBlock,
    ScopeType_1.ScopeType.function,
    ScopeType_1.ScopeType.global,
    ScopeType_1.ScopeType.module,
    ScopeType_1.ScopeType.tsModule
  ]);

  class ScopeBase {
    $id = generator();
    block;
    childScopes = [];
    #declaredVariables;
    #dynamic;
    functionExpressionScope = false;
    isStrict;
    leftToResolve = [];
    references = [];
    set = new Map;
    through = [];
    type;
    upper;
    variables = [];
    #dynamicCloseRef = (ref) => {
      let current = this;
      do {
        current.through.push(ref);
        current = current.upper;
      } while (current);
    };
    #staticCloseRef = (ref) => {
      const resolve = () => {
        const name = ref.identifier.name;
        const variable = this.set.get(name);
        if (!variable) {
          return false;
        }
        if (!this.isValidResolution(ref, variable)) {
          return false;
        }
        if (ref.isTypeQualifiedNameReference && !isTypeQualifiedNameVariable(variable)) {
          return false;
        }
        const isValidTypeReference = ref.isTypeReference && variable.isTypeVariable;
        const isValidValueReference = ref.isValueReference && variable.isValueVariable;
        if (!isValidTypeReference && !isValidValueReference) {
          return false;
        }
        variable.references.push(ref);
        ref.resolved = variable;
        return true;
      };
      if (!resolve()) {
        this.delegateToUpperScope(ref);
      }
    };
    variableScope;
    constructor(scopeManager, type, upperScope, block, isMethodDefinition) {
      const upperScopeAsScopeBase = upperScope;
      this.type = type;
      this.#dynamic = this.type === ScopeType_1.ScopeType.global || this.type === ScopeType_1.ScopeType.with;
      this.block = block;
      this.variableScope = this.isVariableScope() ? this : upperScopeAsScopeBase.variableScope;
      this.upper = upperScope;
      this.isStrict = isStrictScope(this, block, isMethodDefinition);
      upperScopeAsScopeBase?.childScopes.push(this);
      this.#declaredVariables = scopeManager.declaredVariables;
      registerScope(scopeManager, this);
    }
    isVariableScope() {
      return VARIABLE_SCOPE_TYPES.has(this.type);
    }
    close(_scopeManager) {
      const closeRef = this.shouldStaticallyClose() ? this.#staticCloseRef : this.#dynamicCloseRef;
      (0, assert_1.assert)(this.leftToResolve);
      this.leftToResolve.forEach((ref) => closeRef(ref));
      this.leftToResolve = null;
      return this.upper;
    }
    shouldStaticallyClose() {
      return !this.#dynamic || this.type === "global";
    }
    defineVariable(nameOrVariable, set, variables, node, def) {
      const name = typeof nameOrVariable === "string" ? nameOrVariable : nameOrVariable.name;
      let variable = set.get(name);
      if (!variable) {
        variable = typeof nameOrVariable === "string" ? new variable_1.Variable(name, this) : nameOrVariable;
        set.set(name, variable);
        variables.push(variable);
      }
      if (def) {
        variable.defs.push(def);
        this.addDeclaredVariablesOfNode(variable, def.node);
        this.addDeclaredVariablesOfNode(variable, def.parent);
      }
      if (node) {
        variable.identifiers.push(node);
      }
    }
    delegateToUpperScope(ref) {
      this.upper?.leftToResolve?.push(ref);
      this.through.push(ref);
    }
    isValidResolution(_ref, _variable) {
      return true;
    }
    addDeclaredVariablesOfNode(variable, node) {
      if (node == null) {
        return;
      }
      let variables = this.#declaredVariables.get(node);
      if (variables == null) {
        variables = [];
        this.#declaredVariables.set(node, variables);
      }
      if (!variables.includes(variable)) {
        variables.push(variable);
      }
    }
    defineIdentifier(node, def) {
      this.defineVariable(node.name, this.set, this.variables, node, def);
    }
    defineLiteralIdentifier(node, def) {
      this.defineVariable(node.value, this.set, this.variables, null, def);
    }
    referenceDualValueType(node) {
      const ref = new Reference_1.Reference(node, this, Reference_1.ReferenceFlag.Read, null, null, false, Reference_1.ReferenceTypeFlag.Type | Reference_1.ReferenceTypeFlag.Value);
      this.references.push(ref);
      this.leftToResolve?.push(ref);
    }
    referenceType(node) {
      const ref = new Reference_1.Reference(node, this, Reference_1.ReferenceFlag.Read, null, null, false, Reference_1.ReferenceTypeFlag.Type);
      this.references.push(ref);
      this.leftToResolve?.push(ref);
    }
    referenceTypeQualifiedName(node) {
      const ref = new Reference_1.Reference(node, this, Reference_1.ReferenceFlag.Read, null, null, false, Reference_1.ReferenceTypeFlag.Type | Reference_1.ReferenceTypeFlag.TypeQualifiedName);
      this.references.push(ref);
      this.leftToResolve?.push(ref);
    }
    referenceValue(node, assign = Reference_1.ReferenceFlag.Read, writeExpr, maybeImplicitGlobal, init = false) {
      const ref = new Reference_1.Reference(node, this, assign, writeExpr, maybeImplicitGlobal, init, Reference_1.ReferenceTypeFlag.Value);
      this.references.push(ref);
      this.leftToResolve?.push(ref);
    }
  }
  exports.ScopeBase = ScopeBase;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/BlockScope.js
var require_BlockScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.BlockScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class BlockScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.block, upperScope, block, false);
    }
  }
  exports.BlockScope = BlockScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/CatchScope.js
var require_CatchScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.CatchScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class CatchScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.catch, upperScope, block, false);
    }
  }
  exports.CatchScope = CatchScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/ClassFieldInitializerScope.js
var require_ClassFieldInitializerScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ClassFieldInitializerScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class ClassFieldInitializerScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.classFieldInitializer, upperScope, block, false);
    }
  }
  exports.ClassFieldInitializerScope = ClassFieldInitializerScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/ClassScope.js
var require_ClassScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ClassScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class ClassScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.class, upperScope, block, false);
    }
  }
  exports.ClassScope = ClassScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/ClassStaticBlockScope.js
var require_ClassStaticBlockScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ClassStaticBlockScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class ClassStaticBlockScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.classStaticBlock, upperScope, block, false);
    }
  }
  exports.ClassStaticBlockScope = ClassStaticBlockScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/ConditionalTypeScope.js
var require_ConditionalTypeScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ConditionalTypeScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class ConditionalTypeScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.conditionalType, upperScope, block, false);
    }
  }
  exports.ConditionalTypeScope = ConditionalTypeScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/ForScope.js
var require_ForScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ForScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class ForScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.for, upperScope, block, false);
    }
  }
  exports.ForScope = ForScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/FunctionExpressionNameScope.js
var require_FunctionExpressionNameScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.FunctionExpressionNameScope = undefined;
  var definition_1 = require_definition();
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class FunctionExpressionNameScope extends ScopeBase_1.ScopeBase {
    functionExpressionScope;
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.functionExpressionName, upperScope, block, false);
      if (block.id) {
        this.defineIdentifier(block.id, new definition_1.FunctionNameDefinition(block.id, block));
      }
      this.functionExpressionScope = true;
    }
  }
  exports.FunctionExpressionNameScope = FunctionExpressionNameScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/FunctionScope.js
var require_FunctionScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.FunctionScope = undefined;
  var types_1 = require_dist();
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class FunctionScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block, isMethodDefinition) {
      super(scopeManager, ScopeType_1.ScopeType.function, upperScope, block, isMethodDefinition);
      if (this.block.type !== types_1.AST_NODE_TYPES.ArrowFunctionExpression) {
        this.defineVariable("arguments", this.set, this.variables, null, null);
      }
    }
    isValidResolution(ref, variable) {
      if (this.block.type === types_1.AST_NODE_TYPES.Program) {
        return true;
      }
      const bodyStart = this.block.body?.range[0] ?? -1;
      return !(variable.scope === this && ref.identifier.range[0] < bodyStart && variable.defs.every((d) => d.name.range[0] >= bodyStart));
    }
  }
  exports.FunctionScope = FunctionScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/FunctionTypeScope.js
var require_FunctionTypeScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.FunctionTypeScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class FunctionTypeScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.functionType, upperScope, block, false);
    }
  }
  exports.FunctionTypeScope = FunctionTypeScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/GlobalScope.js
var require_GlobalScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.GlobalScope = undefined;
  var types_1 = require_dist();
  var assert_1 = require_assert();
  var ImplicitGlobalVariableDefinition_1 = require_ImplicitGlobalVariableDefinition();
  var variable_1 = require_variable();
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class GlobalScope extends ScopeBase_1.ScopeBase {
    implicit;
    constructor(scopeManager, block) {
      super(scopeManager, ScopeType_1.ScopeType.global, null, block, false);
      this.implicit = {
        leftToBeResolved: [],
        set: new Map,
        variables: []
      };
    }
    addVariables(names) {
      for (const name of names) {
        this.defineVariable(name, this.set, this.variables, null, null);
        this.implicit.set.delete(name);
      }
      const nameSet = new Set(names);
      for (const reference of this.through) {
        if (nameSet.has(reference.identifier.name)) {
          const variable = this.set.get(reference.identifier.name);
          (0, assert_1.assert)(variable, `Expected variable with name "${reference.identifier.name}" to be specified.`);
          reference.resolved = variable;
          variable.references.push(reference);
        }
      }
      this.through = this.through.filter((reference) => !nameSet.has(reference.identifier.name));
      this.implicit.variables = this.implicit.variables.filter((variable) => !nameSet.has(variable.name));
      this.implicit.leftToBeResolved = this.implicit.leftToBeResolved.filter((reference) => !nameSet.has(reference.identifier.name));
    }
    close(scopeManager) {
      (0, assert_1.assert)(this.leftToResolve);
      for (const ref of this.leftToResolve) {
        if (ref.maybeImplicitGlobal && !this.set.has(ref.identifier.name)) {
          const info = ref.maybeImplicitGlobal;
          const node = info.pattern;
          if (node.type === types_1.AST_NODE_TYPES.Identifier) {
            this.defineVariable(node.name, this.implicit.set, this.implicit.variables, node, new ImplicitGlobalVariableDefinition_1.ImplicitGlobalVariableDefinition(info.pattern, info.node));
          }
        }
      }
      this.implicit.leftToBeResolved = this.leftToResolve;
      super.close(scopeManager);
      this.implicit.leftToBeResolved = [...this.through];
      return null;
    }
    defineImplicitVariable(name, options) {
      this.defineVariable(new variable_1.ImplicitLibVariable(this, name, options), this.set, this.variables, null, null);
    }
  }
  exports.GlobalScope = GlobalScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/MappedTypeScope.js
var require_MappedTypeScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.MappedTypeScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class MappedTypeScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.mappedType, upperScope, block, false);
    }
  }
  exports.MappedTypeScope = MappedTypeScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/ModuleScope.js
var require_ModuleScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ModuleScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class ModuleScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.module, upperScope, block, false);
    }
  }
  exports.ModuleScope = ModuleScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/Scope.js
var require_Scope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/SwitchScope.js
var require_SwitchScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.SwitchScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class SwitchScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.switch, upperScope, block, false);
    }
  }
  exports.SwitchScope = SwitchScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/TSEnumScope.js
var require_TSEnumScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TSEnumScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class TSEnumScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.tsEnum, upperScope, block, false);
    }
  }
  exports.TSEnumScope = TSEnumScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/TSModuleScope.js
var require_TSModuleScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TSModuleScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class TSModuleScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.tsModule, upperScope, block, false);
    }
  }
  exports.TSModuleScope = TSModuleScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/TypeScope.js
var require_TypeScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TypeScope = undefined;
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class TypeScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.type, upperScope, block, false);
    }
  }
  exports.TypeScope = TypeScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/WithScope.js
var require_WithScope = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.WithScope = undefined;
  var assert_1 = require_assert();
  var ScopeBase_1 = require_ScopeBase();
  var ScopeType_1 = require_ScopeType();

  class WithScope extends ScopeBase_1.ScopeBase {
    constructor(scopeManager, upperScope, block) {
      super(scopeManager, ScopeType_1.ScopeType.with, upperScope, block, false);
    }
    close(scopeManager) {
      if (this.shouldStaticallyClose()) {
        return super.close(scopeManager);
      }
      (0, assert_1.assert)(this.leftToResolve);
      this.leftToResolve.forEach((ref) => this.delegateToUpperScope(ref));
      this.leftToResolve = null;
      return this.upper;
    }
  }
  exports.WithScope = WithScope;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/scope/index.js
var require_scope = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __exportStar = exports && exports.__exportStar || function(m, exports2) {
    for (var p in m)
      if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p))
        __createBinding(exports2, m, p);
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  __exportStar(require_BlockScope(), exports);
  __exportStar(require_CatchScope(), exports);
  __exportStar(require_ClassFieldInitializerScope(), exports);
  __exportStar(require_ClassScope(), exports);
  __exportStar(require_ClassStaticBlockScope(), exports);
  __exportStar(require_ConditionalTypeScope(), exports);
  __exportStar(require_ForScope(), exports);
  __exportStar(require_FunctionExpressionNameScope(), exports);
  __exportStar(require_FunctionScope(), exports);
  __exportStar(require_FunctionTypeScope(), exports);
  __exportStar(require_GlobalScope(), exports);
  __exportStar(require_MappedTypeScope(), exports);
  __exportStar(require_ModuleScope(), exports);
  __exportStar(require_Scope(), exports);
  __exportStar(require_ScopeType(), exports);
  __exportStar(require_SwitchScope(), exports);
  __exportStar(require_TSEnumScope(), exports);
  __exportStar(require_TSModuleScope(), exports);
  __exportStar(require_TypeScope(), exports);
  __exportStar(require_WithScope(), exports);
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/referencer/VisitorBase.js
var require_VisitorBase = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.VisitorBase = undefined;
  var visitor_keys_1 = require_dist2();
  function isObject(obj) {
    return typeof obj === "object" && obj != null;
  }
  function isNode(node) {
    return isObject(node) && typeof node.type === "string";
  }

  class VisitorBase {
    #childVisitorKeys;
    #visitChildrenEvenIfSelectorExists;
    constructor(options) {
      this.#childVisitorKeys = options.childVisitorKeys ?? visitor_keys_1.visitorKeys;
      this.#visitChildrenEvenIfSelectorExists = options.visitChildrenEvenIfSelectorExists ?? false;
    }
    visitChildren(node, excludeArr = []) {
      if (node?.type == null) {
        return;
      }
      const exclude = new Set([...excludeArr, "parent"]);
      const children = this.#childVisitorKeys[node.type] ?? Object.keys(node);
      for (const key of children) {
        if (exclude.has(key)) {
          continue;
        }
        const child = node[key];
        if (!child) {
          continue;
        }
        if (Array.isArray(child)) {
          for (const subChild of child) {
            if (isNode(subChild)) {
              this.visit(subChild);
            }
          }
        } else if (isNode(child)) {
          this.visit(child);
        }
      }
    }
    visit(node) {
      if (node?.type == null) {
        return;
      }
      const visitor = this[node.type];
      if (visitor) {
        visitor.call(this, node);
        if (!this.#visitChildrenEvenIfSelectorExists) {
          return;
        }
      }
      this.visitChildren(node);
    }
  }
  exports.VisitorBase = VisitorBase;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/referencer/PatternVisitor.js
var require_PatternVisitor = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.PatternVisitor = undefined;
  var types_1 = require_dist();
  var VisitorBase_1 = require_VisitorBase();

  class PatternVisitor extends VisitorBase_1.VisitorBase {
    #assignments = [];
    #callback;
    #restElements = [];
    #rootPattern;
    rightHandNodes = [];
    constructor(options, rootPattern, callback) {
      super(options);
      this.#rootPattern = rootPattern;
      this.#callback = callback;
    }
    static isPattern(node) {
      const nodeType = node.type;
      return nodeType === types_1.AST_NODE_TYPES.Identifier || nodeType === types_1.AST_NODE_TYPES.ObjectPattern || nodeType === types_1.AST_NODE_TYPES.ArrayPattern || nodeType === types_1.AST_NODE_TYPES.SpreadElement || nodeType === types_1.AST_NODE_TYPES.RestElement || nodeType === types_1.AST_NODE_TYPES.AssignmentPattern;
    }
    ArrayExpression(node) {
      node.elements.forEach(this.visit, this);
    }
    ArrayPattern(pattern) {
      for (const element of pattern.elements) {
        this.visit(element);
      }
    }
    AssignmentExpression(node) {
      this.#assignments.push(node);
      this.visit(node.left);
      this.rightHandNodes.push(node.right);
      this.#assignments.pop();
    }
    AssignmentPattern(pattern) {
      this.#assignments.push(pattern);
      this.visit(pattern.left);
      this.rightHandNodes.push(pattern.right);
      this.#assignments.pop();
    }
    CallExpression(node) {
      node.arguments.forEach((a) => {
        this.rightHandNodes.push(a);
      });
      this.visit(node.callee);
    }
    Decorator() {}
    Identifier(pattern) {
      const lastRestElement = this.#restElements.at(-1);
      this.#callback(pattern, {
        assignments: this.#assignments,
        rest: lastRestElement?.argument === pattern,
        topLevel: pattern === this.#rootPattern
      });
    }
    MemberExpression(node) {
      if (node.computed) {
        this.rightHandNodes.push(node.property);
      }
      this.rightHandNodes.push(node.object);
    }
    Property(property) {
      if (property.computed) {
        this.rightHandNodes.push(property.key);
      }
      this.visit(property.value);
    }
    RestElement(pattern) {
      this.#restElements.push(pattern);
      this.visit(pattern.argument);
      this.#restElements.pop();
    }
    SpreadElement(node) {
      this.visit(node.argument);
    }
    TSTypeAnnotation() {}
  }
  exports.PatternVisitor = PatternVisitor;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/referencer/Visitor.js
var require_Visitor = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.VisitorBase = exports.Visitor = undefined;
  var PatternVisitor_1 = require_PatternVisitor();
  var VisitorBase_1 = require_VisitorBase();

  class Visitor extends VisitorBase_1.VisitorBase {
    #options;
    constructor(optionsOrVisitor) {
      super(optionsOrVisitor instanceof Visitor ? optionsOrVisitor.#options : optionsOrVisitor);
      this.#options = optionsOrVisitor instanceof Visitor ? optionsOrVisitor.#options : optionsOrVisitor;
    }
    visitPattern(node, callback, options = { processRightHandNodes: false }) {
      const visitor = new PatternVisitor_1.PatternVisitor(this.#options, node, callback);
      visitor.visit(node);
      if (options.processRightHandNodes) {
        visitor.rightHandNodes.forEach(this.visit, this);
      }
    }
  }
  exports.Visitor = Visitor;
  var VisitorBase_2 = require_VisitorBase();
  Object.defineProperty(exports, "VisitorBase", { enumerable: true, get: function() {
    return VisitorBase_2.VisitorBase;
  } });
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/referencer/TypeVisitor.js
var require_TypeVisitor = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TypeVisitor = undefined;
  var types_1 = require_dist();
  var definition_1 = require_definition();
  var scope_1 = require_scope();
  var Visitor_1 = require_Visitor();

  class TypeVisitor extends Visitor_1.Visitor {
    #referencer;
    constructor(referencer) {
      super(referencer);
      this.#referencer = referencer;
    }
    static visit(referencer, node) {
      const typeReferencer = new TypeVisitor(referencer);
      typeReferencer.visit(node);
    }
    visitFunctionType(node) {
      this.#referencer.scopeManager.nestFunctionTypeScope(node);
      this.visit(node.typeParameters);
      for (const param of node.params) {
        let didVisitAnnotation = false;
        this.visitPattern(param, (pattern, info) => {
          this.#referencer.currentScope().defineIdentifier(pattern, new definition_1.ParameterDefinition(pattern, node, info.rest));
          if (pattern.typeAnnotation) {
            this.visit(pattern.typeAnnotation);
            didVisitAnnotation = true;
          }
        });
        if (!didVisitAnnotation && "typeAnnotation" in param) {
          this.visit(param.typeAnnotation);
        }
      }
      this.visit(node.returnType);
      this.#referencer.close(node);
    }
    visitPropertyKey(node) {
      if (!node.computed) {
        return;
      }
      this.#referencer.visit(node.key);
    }
    Identifier(node) {
      this.#referencer.currentScope().referenceType(node);
    }
    MemberExpression(node) {
      if (node.object.type === types_1.AST_NODE_TYPES.Identifier) {
        this.#referencer.currentScope().referenceTypeQualifiedName(node.object);
      } else {
        this.visit(node.object);
      }
    }
    TSCallSignatureDeclaration(node) {
      this.visitFunctionType(node);
    }
    TSConditionalType(node) {
      this.#referencer.scopeManager.nestConditionalTypeScope(node);
      this.visitChildren(node, ["falseType"]);
      this.#referencer.close(node);
      this.visit(node.falseType);
    }
    TSConstructorType(node) {
      this.visitFunctionType(node);
    }
    TSConstructSignatureDeclaration(node) {
      this.visitFunctionType(node);
    }
    TSFunctionType(node) {
      this.visitFunctionType(node);
    }
    TSImportType(node) {
      this.visit(node.typeArguments);
    }
    TSIndexSignature(node) {
      for (const param of node.parameters) {
        if (param.type === types_1.AST_NODE_TYPES.Identifier) {
          this.visit(param.typeAnnotation);
        }
      }
      this.visit(node.typeAnnotation);
    }
    TSInferType(node) {
      const typeParameter = node.typeParameter;
      let scope = this.#referencer.currentScope();
      if (scope.type === scope_1.ScopeType.functionType || scope.type === scope_1.ScopeType.mappedType) {
        let currentScope = scope.upper;
        while (currentScope) {
          if (currentScope.type === scope_1.ScopeType.functionType || currentScope.type === scope_1.ScopeType.mappedType) {
            currentScope = currentScope.upper;
            continue;
          }
          if (currentScope.type === scope_1.ScopeType.conditionalType) {
            scope = currentScope;
            break;
          }
          break;
        }
      }
      scope.defineIdentifier(typeParameter.name, new definition_1.TypeDefinition(typeParameter.name, typeParameter));
      this.visit(typeParameter.constraint);
    }
    TSInterfaceDeclaration(node) {
      this.#referencer.currentScope().defineIdentifier(node.id, new definition_1.TypeDefinition(node.id, node));
      if (node.typeParameters) {
        this.#referencer.scopeManager.nestTypeScope(node);
        this.visit(node.typeParameters);
      }
      node.extends.forEach(this.visit, this);
      this.visit(node.body);
      if (node.typeParameters) {
        this.#referencer.close(node);
      }
    }
    TSMappedType(node) {
      this.#referencer.scopeManager.nestMappedTypeScope(node);
      this.#referencer.currentScope().defineIdentifier(node.key, new definition_1.TypeDefinition(node.key, node));
      this.visit(node.constraint);
      this.visit(node.nameType);
      this.visit(node.typeAnnotation);
      this.#referencer.close(node);
    }
    TSMethodSignature(node) {
      this.visitPropertyKey(node);
      this.visitFunctionType(node);
    }
    TSNamedTupleMember(node) {
      this.visit(node.elementType);
    }
    TSPropertySignature(node) {
      this.visitPropertyKey(node);
      this.visit(node.typeAnnotation);
    }
    TSQualifiedName(node) {
      if (node.left.type === types_1.AST_NODE_TYPES.Identifier) {
        this.#referencer.currentScope().referenceTypeQualifiedName(node.left);
      } else {
        this.visit(node.left);
      }
    }
    TSTypeAliasDeclaration(node) {
      this.#referencer.currentScope().defineIdentifier(node.id, new definition_1.TypeDefinition(node.id, node));
      if (node.typeParameters) {
        this.#referencer.scopeManager.nestTypeScope(node);
        this.visit(node.typeParameters);
      }
      this.visit(node.typeAnnotation);
      if (node.typeParameters) {
        this.#referencer.close(node);
      }
    }
    TSTypeParameter(node) {
      this.#referencer.currentScope().defineIdentifier(node.name, new definition_1.TypeDefinition(node.name, node));
      this.visit(node.constraint);
      this.visit(node.default);
    }
    TSTypePredicate(node) {
      if (node.parameterName.type !== types_1.AST_NODE_TYPES.TSThisType) {
        this.#referencer.currentScope().referenceValue(node.parameterName);
      }
      this.visit(node.typeAnnotation);
    }
    TSTypeAnnotation(node) {
      this.visitChildren(node);
    }
    TSTypeQuery(node) {
      let entityName;
      if (node.exprName.type === types_1.AST_NODE_TYPES.TSQualifiedName) {
        let iter = node.exprName;
        while (iter.left.type === types_1.AST_NODE_TYPES.TSQualifiedName) {
          iter = iter.left;
        }
        entityName = iter.left;
      } else {
        entityName = node.exprName;
        if (node.exprName.type === types_1.AST_NODE_TYPES.TSImportType) {
          this.visit(node.exprName);
        }
      }
      if (entityName.type === types_1.AST_NODE_TYPES.Identifier) {
        this.#referencer.currentScope().referenceValue(entityName);
      }
      this.visit(node.typeArguments);
    }
  }
  exports.TypeVisitor = TypeVisitor;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/referencer/ClassVisitor.js
var require_ClassVisitor = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ClassVisitor = undefined;
  var types_1 = require_dist();
  var definition_1 = require_definition();
  var TypeVisitor_1 = require_TypeVisitor();
  var Visitor_1 = require_Visitor();

  class ClassVisitor extends Visitor_1.Visitor {
    #referencer;
    constructor(referencer) {
      super(referencer);
      this.#referencer = referencer;
    }
    static visit(referencer, node) {
      const classVisitor = new ClassVisitor(referencer);
      classVisitor.visitClass(node);
    }
    visit(node) {
      if (node && node.type in this) {
        super.visit(node);
      } else {
        this.#referencer.visit(node);
      }
    }
    visitClass(node) {
      if (node.type === types_1.AST_NODE_TYPES.ClassDeclaration && node.id) {
        this.#referencer.currentScope().defineIdentifier(node.id, new definition_1.ClassNameDefinition(node.id, node));
      }
      node.decorators.forEach((d) => this.#referencer.visit(d));
      this.#referencer.scopeManager.nestClassScope(node);
      if (node.id) {
        this.#referencer.currentScope().defineIdentifier(node.id, new definition_1.ClassNameDefinition(node.id, node));
      }
      this.#referencer.visit(node.superClass);
      this.visitType(node.typeParameters);
      this.visitType(node.superTypeArguments);
      node.implements.forEach((imp) => this.visitType(imp));
      this.visit(node.body);
      this.#referencer.close(node);
    }
    visitFunctionParameterTypeAnnotation(node) {
      switch (node.type) {
        case types_1.AST_NODE_TYPES.AssignmentPattern:
          this.visitType(node.left.typeAnnotation);
          break;
        case types_1.AST_NODE_TYPES.TSParameterProperty:
          this.visitFunctionParameterTypeAnnotation(node.parameter);
          break;
        default:
          this.visitType(node.typeAnnotation);
      }
    }
    visitMethod(node) {
      if (node.computed) {
        this.#referencer.visit(node.key);
      }
      if (node.value.type === types_1.AST_NODE_TYPES.FunctionExpression) {
        this.visitMethodFunction(node.value);
      } else {
        this.#referencer.visit(node.value);
      }
      node.decorators.forEach((d) => this.#referencer.visit(d));
    }
    visitMethodFunction(node) {
      if (node.id) {
        this.#referencer.scopeManager.nestFunctionExpressionNameScope(node);
      }
      node.params.forEach((param) => {
        param.decorators.forEach((d) => this.visit(d));
      });
      this.#referencer.scopeManager.nestFunctionScope(node, true);
      for (const param of node.params) {
        this.visitPattern(param, (pattern, info) => {
          this.#referencer.currentScope().defineIdentifier(pattern, new definition_1.ParameterDefinition(pattern, node, info.rest));
          this.#referencer.referencingDefaultValue(pattern, info.assignments, null, true);
        }, { processRightHandNodes: true });
        this.visitFunctionParameterTypeAnnotation(param);
      }
      this.visitType(node.returnType);
      this.visitType(node.typeParameters);
      this.#referencer.visitChildren(node.body);
      this.#referencer.close(node);
    }
    visitPropertyBase(node) {
      if (node.computed) {
        this.#referencer.visit(node.key);
      }
      if (node.value) {
        if (node.type === types_1.AST_NODE_TYPES.PropertyDefinition || node.type === types_1.AST_NODE_TYPES.AccessorProperty) {
          this.#referencer.scopeManager.nestClassFieldInitializerScope(node.value);
        }
        this.#referencer.visit(node.value);
        if (node.type === types_1.AST_NODE_TYPES.PropertyDefinition || node.type === types_1.AST_NODE_TYPES.AccessorProperty) {
          this.#referencer.close(node.value);
        }
      }
      node.decorators.forEach((d) => this.#referencer.visit(d));
    }
    visitPropertyDefinition(node) {
      this.visitPropertyBase(node);
      this.visitType(node.typeAnnotation);
    }
    visitType(node) {
      if (!node) {
        return;
      }
      TypeVisitor_1.TypeVisitor.visit(this.#referencer, node);
    }
    AccessorProperty(node) {
      this.visitPropertyDefinition(node);
    }
    ClassBody(node) {
      this.visitChildren(node);
    }
    Identifier(node) {
      this.#referencer.visit(node);
    }
    MethodDefinition(node) {
      this.visitMethod(node);
    }
    PrivateIdentifier() {}
    PropertyDefinition(node) {
      this.visitPropertyDefinition(node);
    }
    StaticBlock(node) {
      this.#referencer.scopeManager.nestClassStaticBlockScope(node);
      node.body.forEach((b) => this.visit(b));
      this.#referencer.close(node);
    }
    TSAbstractAccessorProperty(node) {
      this.visitPropertyDefinition(node);
    }
    TSAbstractMethodDefinition(node) {
      this.visitPropertyBase(node);
    }
    TSAbstractPropertyDefinition(node) {
      this.visitPropertyDefinition(node);
    }
    TSIndexSignature(node) {
      this.visitType(node);
    }
  }
  exports.ClassVisitor = ClassVisitor;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/referencer/ExportVisitor.js
var require_ExportVisitor = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ExportVisitor = undefined;
  var types_1 = require_dist();
  var Visitor_1 = require_Visitor();

  class ExportVisitor extends Visitor_1.Visitor {
    #exportNode;
    #referencer;
    constructor(node, referencer) {
      super(referencer);
      this.#exportNode = node;
      this.#referencer = referencer;
    }
    static visit(referencer, node) {
      const exportReferencer = new ExportVisitor(node, referencer);
      exportReferencer.visit(node);
    }
    ExportDefaultDeclaration(node) {
      if (node.declaration.type === types_1.AST_NODE_TYPES.Identifier) {
        this.visit(node.declaration);
      }
    }
    ExportNamedDeclaration(node) {
      if (node.source) {
        return;
      }
      if (!node.declaration) {
        this.visitChildren(node);
      }
    }
    ExportSpecifier(node) {
      if (node.exportKind === "type" && node.local.type === types_1.AST_NODE_TYPES.Identifier) {
        this.#referencer.currentScope().referenceType(node.local);
      } else {
        this.visit(node.local);
      }
    }
    Identifier(node) {
      if (this.#exportNode.exportKind === "type") {
        this.#referencer.currentScope().referenceType(node);
      } else {
        this.#referencer.currentScope().referenceDualValueType(node);
      }
    }
  }
  exports.ExportVisitor = ExportVisitor;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/referencer/ImportVisitor.js
var require_ImportVisitor = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ImportVisitor = undefined;
  var definition_1 = require_definition();
  var Visitor_1 = require_Visitor();

  class ImportVisitor extends Visitor_1.Visitor {
    #declaration;
    #referencer;
    constructor(declaration, referencer) {
      super(referencer);
      this.#declaration = declaration;
      this.#referencer = referencer;
    }
    static visit(referencer, declaration) {
      const importReferencer = new ImportVisitor(declaration, referencer);
      importReferencer.visit(declaration);
    }
    ImportDefaultSpecifier(node) {
      const local = node.local;
      this.visitImport(local, node);
    }
    ImportNamespaceSpecifier(node) {
      const local = node.local;
      this.visitImport(local, node);
    }
    ImportSpecifier(node) {
      const local = node.local;
      this.visitImport(local, node);
    }
    visitImport(id, specifier) {
      this.#referencer.currentScope().defineIdentifier(id, new definition_1.ImportBindingDefinition(id, specifier, this.#declaration));
    }
  }
  exports.ImportVisitor = ImportVisitor;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/referencer/Referencer.js
var require_Referencer = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.Referencer = undefined;
  var types_1 = require_dist();
  var assert_1 = require_assert();
  var definition_1 = require_definition();
  var lib_1 = require_lib3();
  var ClassVisitor_1 = require_ClassVisitor();
  var ExportVisitor_1 = require_ExportVisitor();
  var ImportVisitor_1 = require_ImportVisitor();
  var PatternVisitor_1 = require_PatternVisitor();
  var Reference_1 = require_Reference();
  var TypeVisitor_1 = require_TypeVisitor();
  var Visitor_1 = require_Visitor();

  class Referencer extends Visitor_1.Visitor {
    #hasReferencedJsxFactory = false;
    #hasReferencedJsxFragmentFactory = false;
    #jsxFragmentName;
    #jsxPragma;
    #lib;
    scopeManager;
    constructor(options, scopeManager) {
      super(options);
      this.scopeManager = scopeManager;
      this.#jsxPragma = options.jsxPragma;
      this.#jsxFragmentName = options.jsxFragmentName;
      this.#lib = options.lib;
    }
    populateGlobalsFromLib(globalScope) {
      const libs = this.resolveLibDefinitions();
      const variables = new Map;
      for (const lib of libs) {
        for (const [name, variable] of lib.variables) {
          const existing = variables.get(name);
          variables.set(name, existing ? {
            ...existing,
            isTypeVariable: existing.isTypeVariable || variable.isTypeVariable,
            isValueVariable: existing.isValueVariable || variable.isValueVariable
          } : variable);
        }
      }
      for (const [name, variable] of variables) {
        globalScope.defineImplicitVariable(name, variable);
      }
      globalScope.defineImplicitVariable("const", {
        eslintImplicitGlobalSetting: "readonly",
        isTypeVariable: true,
        isValueVariable: false
      });
    }
    resolveLibDefinitions() {
      const resolvedLibs = new Set;
      for (const lib2 of this.#lib) {
        const definition = lib_1.lib.get(lib2);
        if (!definition) {
          throw new Error(`Invalid value for lib provided: ${lib2}`);
        }
        resolvedLibs.add(definition);
      }
      for (const lib of resolvedLibs) {
        for (const dependency of lib.libs) {
          resolvedLibs.add(dependency);
        }
      }
      return resolvedLibs;
    }
    close(node) {
      while (this.currentScope(true) && node === this.currentScope().block) {
        this.scopeManager.currentScope = this.currentScope().close(this.scopeManager);
      }
    }
    currentScope(dontThrowOnNull) {
      if (!dontThrowOnNull) {
        (0, assert_1.assert)(this.scopeManager.currentScope, "Expected currentScope to exist. This usually happens when analyze() is called with an incomplete AST node instead of a complete Program node.");
      }
      return this.scopeManager.currentScope;
    }
    referencingDefaultValue(pattern, assignments, maybeImplicitGlobal, init) {
      assignments.forEach((assignment) => {
        this.currentScope().referenceValue(pattern, Reference_1.ReferenceFlag.Write, assignment.right, maybeImplicitGlobal, init);
      });
    }
    referenceInSomeUpperScope(name) {
      let scope = this.scopeManager.currentScope;
      while (scope) {
        const variable = scope.set.get(name);
        if (!variable) {
          scope = scope.upper;
          continue;
        }
        scope.referenceValue(variable.identifiers[0]);
        return true;
      }
      return false;
    }
    referenceJsxFragment() {
      if (this.#jsxFragmentName == null || this.#hasReferencedJsxFragmentFactory) {
        return;
      }
      this.#hasReferencedJsxFragmentFactory = this.referenceInSomeUpperScope(this.#jsxFragmentName);
    }
    referenceJsxPragma() {
      if (this.#jsxPragma == null || this.#hasReferencedJsxFactory) {
        return;
      }
      this.#hasReferencedJsxFactory = this.referenceInSomeUpperScope(this.#jsxPragma);
    }
    visitClass(node) {
      ClassVisitor_1.ClassVisitor.visit(this, node);
    }
    visitForIn(node) {
      if (node.left.type === types_1.AST_NODE_TYPES.VariableDeclaration && node.left.kind !== "var") {
        this.scopeManager.nestForScope(node);
      }
      if (node.left.type === types_1.AST_NODE_TYPES.VariableDeclaration) {
        this.visit(node.left);
        this.visitPattern(node.left.declarations[0].id, (pattern) => {
          this.currentScope().referenceValue(pattern, Reference_1.ReferenceFlag.Write, node.right, null, true);
        });
      } else {
        this.visitPattern(node.left, (pattern, info) => {
          const maybeImplicitGlobal = !this.currentScope().isStrict ? {
            node,
            pattern
          } : null;
          this.referencingDefaultValue(pattern, info.assignments, maybeImplicitGlobal, false);
          this.currentScope().referenceValue(pattern, Reference_1.ReferenceFlag.Write, node.right, maybeImplicitGlobal, false);
        }, { processRightHandNodes: true });
      }
      this.visit(node.right);
      this.visit(node.body);
      this.close(node);
    }
    visitFunction(node) {
      if (node.type === types_1.AST_NODE_TYPES.FunctionExpression) {
        if (node.id) {
          this.scopeManager.nestFunctionExpressionNameScope(node);
        }
      } else if (node.id) {
        this.currentScope().defineIdentifier(node.id, new definition_1.FunctionNameDefinition(node.id, node));
      }
      this.scopeManager.nestFunctionScope(node, false);
      for (const param of node.params) {
        this.visitPattern(param, (pattern, info) => {
          this.currentScope().defineIdentifier(pattern, new definition_1.ParameterDefinition(pattern, node, info.rest));
          this.referencingDefaultValue(pattern, info.assignments, null, true);
        }, { processRightHandNodes: true });
        this.visitFunctionParameterTypeAnnotation(param);
        param.decorators.forEach((d) => this.visit(d));
      }
      this.visitType(node.returnType);
      this.visitType(node.typeParameters);
      if (node.body) {
        if (node.body.type === types_1.AST_NODE_TYPES.BlockStatement) {
          this.visitChildren(node.body);
        } else {
          this.visit(node.body);
        }
      }
      this.close(node);
    }
    visitFunctionParameterTypeAnnotation(node) {
      switch (node.type) {
        case types_1.AST_NODE_TYPES.AssignmentPattern:
          this.visitType(node.left.typeAnnotation);
          break;
        case types_1.AST_NODE_TYPES.TSParameterProperty:
          this.visitFunctionParameterTypeAnnotation(node.parameter);
          break;
        default:
          this.visitType(node.typeAnnotation);
          break;
      }
    }
    visitJSXElement(node) {
      if (node.name.type === types_1.AST_NODE_TYPES.JSXIdentifier) {
        if (node.name.name[0].toUpperCase() === node.name.name[0] || node.name.name === "this") {
          this.visit(node.name);
        }
      } else {
        this.visit(node.name);
      }
    }
    visitProperty(node) {
      if (node.computed) {
        this.visit(node.key);
      }
      this.visit(node.value);
    }
    visitType(node) {
      if (!node) {
        return;
      }
      TypeVisitor_1.TypeVisitor.visit(this, node);
    }
    visitTypeAssertion(node) {
      this.visit(node.expression);
      this.visitType(node.typeAnnotation);
    }
    ArrowFunctionExpression(node) {
      this.visitFunction(node);
    }
    AssignmentExpression(node) {
      const left = this.visitExpressionTarget(node.left);
      if (PatternVisitor_1.PatternVisitor.isPattern(left)) {
        if (node.operator === "=") {
          this.visitPattern(left, (pattern, info) => {
            const maybeImplicitGlobal = !this.currentScope().isStrict ? {
              node,
              pattern
            } : null;
            this.referencingDefaultValue(pattern, info.assignments, maybeImplicitGlobal, false);
            this.currentScope().referenceValue(pattern, Reference_1.ReferenceFlag.Write, node.right, maybeImplicitGlobal, false);
          }, { processRightHandNodes: true });
        } else if (left.type === types_1.AST_NODE_TYPES.Identifier) {
          this.currentScope().referenceValue(left, Reference_1.ReferenceFlag.ReadWrite, node.right);
        }
      } else {
        this.visit(left);
      }
      this.visit(node.right);
    }
    BlockStatement(node) {
      this.scopeManager.nestBlockScope(node);
      this.visitChildren(node);
      this.close(node);
    }
    BreakStatement() {}
    CallExpression(node) {
      this.visitChildren(node, ["typeArguments"]);
      this.visitType(node.typeArguments);
    }
    CatchClause(node) {
      this.scopeManager.nestCatchScope(node);
      if (node.param) {
        this.visitPattern(node.param, (pattern, info) => {
          this.currentScope().defineIdentifier(pattern, new definition_1.CatchClauseDefinition(pattern, node));
          this.referencingDefaultValue(pattern, info.assignments, null, true);
        }, { processRightHandNodes: true });
      }
      this.visit(node.body);
      this.close(node);
    }
    ClassDeclaration(node) {
      this.visitClass(node);
    }
    ClassExpression(node) {
      this.visitClass(node);
    }
    ContinueStatement() {}
    ExportAllDeclaration() {}
    ExportDefaultDeclaration(node) {
      if (node.declaration.type === types_1.AST_NODE_TYPES.Identifier) {
        ExportVisitor_1.ExportVisitor.visit(this, node);
      } else {
        this.visit(node.declaration);
      }
    }
    ExportNamedDeclaration(node) {
      if (node.declaration) {
        this.visit(node.declaration);
      } else {
        ExportVisitor_1.ExportVisitor.visit(this, node);
      }
    }
    ForInStatement(node) {
      this.visitForIn(node);
    }
    ForOfStatement(node) {
      this.visitForIn(node);
    }
    ForStatement(node) {
      if (node.init?.type === types_1.AST_NODE_TYPES.VariableDeclaration && node.init.kind !== "var") {
        this.scopeManager.nestForScope(node);
      }
      this.visitChildren(node);
      this.close(node);
    }
    FunctionDeclaration(node) {
      this.visitFunction(node);
    }
    FunctionExpression(node) {
      this.visitFunction(node);
    }
    Identifier(node) {
      this.currentScope().referenceValue(node);
      this.visitType(node.typeAnnotation);
    }
    ImportAttribute() {}
    ImportDeclaration(node) {
      (0, assert_1.assert)(this.scopeManager.isModule(), "ImportDeclaration should appear when the mode is ES6 and in the module context.");
      ImportVisitor_1.ImportVisitor.visit(this, node);
    }
    JSXAttribute(node) {
      this.visit(node.value);
    }
    JSXClosingElement(node) {
      this.visitJSXElement(node);
    }
    JSXFragment(node) {
      this.referenceJsxPragma();
      this.referenceJsxFragment();
      this.visitChildren(node);
    }
    JSXIdentifier(node) {
      this.currentScope().referenceValue(node);
    }
    JSXMemberExpression(node) {
      if (node.object.type !== types_1.AST_NODE_TYPES.JSXIdentifier || node.object.name !== "this") {
        this.visit(node.object);
      }
    }
    JSXOpeningElement(node) {
      this.referenceJsxPragma();
      this.visitJSXElement(node);
      this.visitType(node.typeArguments);
      for (const attr of node.attributes) {
        this.visit(attr);
      }
    }
    LabeledStatement(node) {
      this.visit(node.body);
    }
    MemberExpression(node) {
      this.visit(node.object);
      if (node.computed) {
        this.visit(node.property);
      }
    }
    MetaProperty() {}
    NewExpression(node) {
      this.visitChildren(node, ["typeArguments"]);
      this.visitType(node.typeArguments);
    }
    PrivateIdentifier() {}
    Program(node) {
      const globalScope = this.scopeManager.nestGlobalScope(node);
      this.populateGlobalsFromLib(globalScope);
      if (this.scopeManager.isGlobalReturn()) {
        this.currentScope().isStrict = false;
        this.scopeManager.nestFunctionScope(node, false);
      }
      if (this.scopeManager.isModule()) {
        this.scopeManager.nestModuleScope(node);
      }
      if (this.scopeManager.isImpliedStrict()) {
        this.currentScope().isStrict = true;
      }
      this.visitChildren(node);
      this.close(node);
    }
    Property(node) {
      this.visitProperty(node);
    }
    SwitchStatement(node) {
      this.visit(node.discriminant);
      this.scopeManager.nestSwitchScope(node);
      for (const switchCase of node.cases) {
        this.visit(switchCase);
      }
      this.close(node);
    }
    TaggedTemplateExpression(node) {
      this.visit(node.tag);
      this.visit(node.quasi);
      this.visitType(node.typeArguments);
    }
    TSAsExpression(node) {
      this.visitTypeAssertion(node);
    }
    TSDeclareFunction(node) {
      this.visitFunction(node);
    }
    TSEmptyBodyFunctionExpression(node) {
      this.visitFunction(node);
    }
    TSEnumDeclaration(node) {
      this.currentScope().defineIdentifier(node.id, new definition_1.TSEnumNameDefinition(node.id, node));
      this.scopeManager.nestTSEnumScope(node);
      for (const member of node.body.members) {
        if (member.id.type === types_1.AST_NODE_TYPES.Literal && typeof member.id.value === "string") {
          const name = member.id;
          this.currentScope().defineLiteralIdentifier(name, new definition_1.TSEnumMemberDefinition(name, member));
        } else if (member.id.type === types_1.AST_NODE_TYPES.Identifier) {
          this.currentScope().defineIdentifier(member.id, new definition_1.TSEnumMemberDefinition(member.id, member));
        }
        this.visit(member.initializer);
      }
      this.close(node);
    }
    TSExportAssignment(node) {
      if (node.expression.type === types_1.AST_NODE_TYPES.Identifier) {
        this.currentScope().referenceDualValueType(node.expression);
      } else {
        this.visit(node.expression);
      }
    }
    TSImportEqualsDeclaration(node) {
      this.currentScope().defineIdentifier(node.id, new definition_1.ImportBindingDefinition(node.id, node, node));
      if (node.moduleReference.type === types_1.AST_NODE_TYPES.TSQualifiedName) {
        let moduleIdentifier = node.moduleReference.left;
        while (moduleIdentifier.type === types_1.AST_NODE_TYPES.TSQualifiedName) {
          moduleIdentifier = moduleIdentifier.left;
        }
        this.visit(moduleIdentifier);
      } else {
        this.visit(node.moduleReference);
      }
    }
    TSInstantiationExpression(node) {
      this.visitChildren(node, ["typeArguments"]);
      this.visitType(node.typeArguments);
    }
    TSInterfaceDeclaration(node) {
      this.visitType(node);
    }
    TSModuleDeclaration(node) {
      if (node.id.type === types_1.AST_NODE_TYPES.Identifier && node.kind !== "global") {
        this.currentScope().defineIdentifier(node.id, new definition_1.TSModuleNameDefinition(node.id, node));
      }
      this.scopeManager.nestTSModuleScope(node);
      this.visit(node.body);
      this.close(node);
    }
    TSSatisfiesExpression(node) {
      this.visitTypeAssertion(node);
    }
    TSTypeAliasDeclaration(node) {
      this.visitType(node);
    }
    TSTypeAssertion(node) {
      this.visitTypeAssertion(node);
    }
    UpdateExpression(node) {
      const argument = this.visitExpressionTarget(node.argument);
      if (PatternVisitor_1.PatternVisitor.isPattern(argument)) {
        this.visitPattern(argument, (pattern) => {
          this.currentScope().referenceValue(pattern, Reference_1.ReferenceFlag.ReadWrite, null);
        });
      } else {
        this.visitChildren(node);
      }
    }
    VariableDeclaration(node) {
      const variableTargetScope = node.kind === "var" ? this.currentScope().variableScope : this.currentScope();
      for (const decl of node.declarations) {
        const init = decl.init;
        this.visitPattern(decl.id, (pattern, info) => {
          variableTargetScope.defineIdentifier(pattern, new definition_1.VariableDefinition(pattern, decl, node));
          this.referencingDefaultValue(pattern, info.assignments, null, true);
          if (init) {
            this.currentScope().referenceValue(pattern, Reference_1.ReferenceFlag.Write, init, null, true);
          }
        }, { processRightHandNodes: true });
        this.visit(decl.init);
        this.visitType(decl.id.typeAnnotation);
      }
    }
    WithStatement(node) {
      this.visit(node.object);
      this.scopeManager.nestWithScope(node);
      this.visit(node.body);
      this.close(node);
    }
    visitExpressionTarget(left) {
      switch (left.type) {
        case types_1.AST_NODE_TYPES.TSAsExpression:
        case types_1.AST_NODE_TYPES.TSTypeAssertion:
          this.visitType(left.typeAnnotation);
        case types_1.AST_NODE_TYPES.TSNonNullExpression:
          left = left.expression;
      }
      return left;
    }
  }
  exports.Referencer = Referencer;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/referencer/index.js
var require_referencer = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.Referencer = undefined;
  var Referencer_1 = require_Referencer();
  Object.defineProperty(exports, "Referencer", { enumerable: true, get: function() {
    return Referencer_1.Referencer;
  } });
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/ScopeManager.js
var require_ScopeManager = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ScopeManager = undefined;
  var assert_1 = require_assert();
  var scope_1 = require_scope();
  var ClassFieldInitializerScope_1 = require_ClassFieldInitializerScope();
  var ClassStaticBlockScope_1 = require_ClassStaticBlockScope();

  class ScopeManager {
    #options;
    currentScope;
    declaredVariables;
    globalScope;
    nodeToScope;
    scopes;
    constructor(options) {
      this.scopes = [];
      this.globalScope = null;
      this.nodeToScope = new WeakMap;
      this.currentScope = null;
      this.#options = options;
      this.declaredVariables = new WeakMap;
    }
    isES6() {
      return true;
    }
    isGlobalReturn() {
      return this.#options.globalReturn === true;
    }
    isImpliedStrict() {
      return this.#options.impliedStrict === true;
    }
    isModule() {
      return this.#options.sourceType === "module";
    }
    isStrictModeSupported() {
      return true;
    }
    get variables() {
      const variables = new Set;
      function recurse(scope) {
        scope.variables.forEach((v) => variables.add(v));
        scope.childScopes.forEach(recurse);
      }
      this.scopes.forEach(recurse);
      return [...variables].sort((a, b) => a.$id - b.$id);
    }
    getDeclaredVariables(node) {
      return this.declaredVariables.get(node) ?? [];
    }
    acquire(node, inner = false) {
      function predicate(testScope) {
        if (testScope.type === scope_1.ScopeType.function && testScope.functionExpressionScope) {
          return false;
        }
        return true;
      }
      const scopes = this.nodeToScope.get(node);
      if (!scopes || scopes.length === 0) {
        return null;
      }
      if (scopes.length === 1) {
        return scopes[0];
      }
      if (inner) {
        for (let i = scopes.length - 1;i >= 0; --i) {
          const scope = scopes[i];
          if (predicate(scope)) {
            return scope;
          }
        }
        return null;
      }
      return scopes.find(predicate) ?? null;
    }
    addGlobals(names) {
      this.globalScope?.addVariables(names);
    }
    nestBlockScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.BlockScope(this, this.currentScope, node));
    }
    nestCatchScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.CatchScope(this, this.currentScope, node));
    }
    nestClassFieldInitializerScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new ClassFieldInitializerScope_1.ClassFieldInitializerScope(this, this.currentScope, node));
    }
    nestClassScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.ClassScope(this, this.currentScope, node));
    }
    nestClassStaticBlockScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new ClassStaticBlockScope_1.ClassStaticBlockScope(this, this.currentScope, node));
    }
    nestConditionalTypeScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.ConditionalTypeScope(this, this.currentScope, node));
    }
    nestForScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.ForScope(this, this.currentScope, node));
    }
    nestFunctionExpressionNameScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.FunctionExpressionNameScope(this, this.currentScope, node));
    }
    nestFunctionScope(node, isMethodDefinition) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.FunctionScope(this, this.currentScope, node, isMethodDefinition));
    }
    nestFunctionTypeScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.FunctionTypeScope(this, this.currentScope, node));
    }
    nestGlobalScope(node) {
      return this.nestScope(new scope_1.GlobalScope(this, node));
    }
    nestMappedTypeScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.MappedTypeScope(this, this.currentScope, node));
    }
    nestModuleScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.ModuleScope(this, this.currentScope, node));
    }
    nestSwitchScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.SwitchScope(this, this.currentScope, node));
    }
    nestTSEnumScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.TSEnumScope(this, this.currentScope, node));
    }
    nestTSModuleScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.TSModuleScope(this, this.currentScope, node));
    }
    nestTypeScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.TypeScope(this, this.currentScope, node));
    }
    nestWithScope(node) {
      (0, assert_1.assert)(this.currentScope);
      return this.nestScope(new scope_1.WithScope(this, this.currentScope, node));
    }
    nestScope(scope) {
      if (scope instanceof scope_1.GlobalScope) {
        (0, assert_1.assert)(this.currentScope == null);
        this.globalScope = scope;
      }
      this.currentScope = scope;
      return scope;
    }
  }
  exports.ScopeManager = ScopeManager;
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/analyze.js
var require_analyze = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.analyze = analyze;
  var visitor_keys_1 = require_dist2();
  var referencer_1 = require_referencer();
  var ScopeManager_1 = require_ScopeManager();
  var DEFAULT_OPTIONS = {
    childVisitorKeys: visitor_keys_1.visitorKeys,
    emitDecoratorMetadata: false,
    globalReturn: false,
    impliedStrict: false,
    jsxFragmentName: null,
    jsxPragma: "React",
    lib: ["es2018"],
    sourceType: "script"
  };
  function analyze(tree, providedOptions) {
    const options = {
      childVisitorKeys: providedOptions?.childVisitorKeys ?? DEFAULT_OPTIONS.childVisitorKeys,
      emitDecoratorMetadata: false,
      globalReturn: providedOptions?.globalReturn ?? DEFAULT_OPTIONS.globalReturn,
      impliedStrict: providedOptions?.impliedStrict ?? DEFAULT_OPTIONS.impliedStrict,
      jsxFragmentName: providedOptions?.jsxFragmentName ?? DEFAULT_OPTIONS.jsxFragmentName,
      jsxPragma: providedOptions?.jsxPragma === undefined ? DEFAULT_OPTIONS.jsxPragma : providedOptions.jsxPragma,
      lib: providedOptions?.lib ?? ["esnext"],
      sourceType: providedOptions?.sourceType ?? DEFAULT_OPTIONS.sourceType
    };
    options.lib = options.lib.map((l) => l.toLowerCase());
    const scopeManager = new ScopeManager_1.ScopeManager(options);
    const referencer = new referencer_1.Referencer(options, scopeManager);
    referencer.visit(tree);
    return scopeManager;
  }
});

// node_modules/.pnpm/@typescript-eslint+scope-manager@8.76.0/node_modules/@typescript-eslint/scope-manager/dist/index.js
var require_dist3 = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __exportStar = exports && exports.__exportStar || function(m, exports2) {
    for (var p in m)
      if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p))
        __createBinding(exports2, m, p);
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.ScopeManager = exports.Visitor = exports.Reference = exports.PatternVisitor = exports.analyze = undefined;
  var analyze_1 = require_analyze();
  Object.defineProperty(exports, "analyze", { enumerable: true, get: function() {
    return analyze_1.analyze;
  } });
  __exportStar(require_definition(), exports);
  var PatternVisitor_1 = require_PatternVisitor();
  Object.defineProperty(exports, "PatternVisitor", { enumerable: true, get: function() {
    return PatternVisitor_1.PatternVisitor;
  } });
  var Reference_1 = require_Reference();
  Object.defineProperty(exports, "Reference", { enumerable: true, get: function() {
    return Reference_1.Reference;
  } });
  var Visitor_1 = require_Visitor();
  Object.defineProperty(exports, "Visitor", { enumerable: true, get: function() {
    return Visitor_1.Visitor;
  } });
  __exportStar(require_scope(), exports);
  var ScopeManager_1 = require_ScopeManager();
  Object.defineProperty(exports, "ScopeManager", { enumerable: true, get: function() {
    return ScopeManager_1.ScopeManager;
  } });
  __exportStar(require_variable(), exports);
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/Scope.js
var require_Scope2 = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
  } : function(o, v) {
    o["default"] = v;
  });
  var __importStar = exports && exports.__importStar || function() {
    var ownKeys = function(o) {
      ownKeys = Object.getOwnPropertyNames || function(o) {
        var ar = [];
        for (var k in o)
          if (Object.prototype.hasOwnProperty.call(o, k))
            ar[ar.length] = k;
        return ar;
      };
      return ownKeys(o);
    };
    return function(mod) {
      if (mod && mod.__esModule)
        return mod;
      var result = {};
      if (mod != null) {
        for (var k = ownKeys(mod), i = 0;i < k.length; i++)
          if (k[i] !== "default")
            __createBinding(result, mod, k[i]);
      }
      __setModuleDefault(result, mod);
      return result;
    };
  }();
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.Scope = undefined;
  var scopeManager = __importStar(require_dist3());
  var Scope;
  (function(Scope) {
    Scope.ScopeType = scopeManager.ScopeType;
    Scope.DefinitionType = scopeManager.DefinitionType;
  })(Scope || (exports.Scope = Scope = {}));
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/SourceCode.js
var require_SourceCode = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.SourceCode = undefined;
  var eslint_1 = __require("eslint");

  class SourceCode extends eslint_1.SourceCode {
  }
  exports.SourceCode = SourceCode;
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-eslint/index.js
var require_ts_eslint = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __exportStar = exports && exports.__exportStar || function(m, exports2) {
    for (var p in m)
      if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p))
        __createBinding(exports2, m, p);
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  __exportStar(require_AST(), exports);
  __exportStar(require_Config(), exports);
  __exportStar(require_ESLint(), exports);
  __exportStar(require_Linter(), exports);
  __exportStar(require_Parser(), exports);
  __exportStar(require_ParserOptions(), exports);
  __exportStar(require_Processor(), exports);
  __exportStar(require_Rule(), exports);
  __exportStar(require_RuleTester(), exports);
  __exportStar(require_Scope2(), exports);
  __exportStar(require_SourceCode(), exports);
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-utils/isArray.js
var require_isArray = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.isArray = isArray;
  function isArray(arg) {
    return Array.isArray(arg);
  }
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-utils/NoInfer.js
var require_NoInfer = __commonJS(function(exports) {
  Object.defineProperty(exports, "__esModule", { value: true });
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/ts-utils/index.js
var require_ts_utils = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __exportStar = exports && exports.__exportStar || function(m, exports2) {
    for (var p in m)
      if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p))
        __createBinding(exports2, m, p);
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  __exportStar(require_isArray(), exports);
  __exportStar(require_NoInfer(), exports);
});

// node_modules/.pnpm/@typescript-eslint+utils@8.76.0_eslint@9.39.5_jiti@2.4.2_supports-color@7.2.0__supports-color@7.2.0_typescript@6.0.3/node_modules/@typescript-eslint/utils/dist/index.js
var require_dist4 = __commonJS(function(exports) {
  var __createBinding = exports && exports.__createBinding || (Object.create ? function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() {
        return m[k];
      } };
    }
    Object.defineProperty(o, k2, desc);
  } : function(o, m, k, k2) {
    if (k2 === undefined)
      k2 = k;
    o[k2] = m[k];
  });
  var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
  } : function(o, v) {
    o["default"] = v;
  });
  var __importStar = exports && exports.__importStar || function() {
    var ownKeys = function(o) {
      ownKeys = Object.getOwnPropertyNames || function(o) {
        var ar = [];
        for (var k in o)
          if (Object.prototype.hasOwnProperty.call(o, k))
            ar[ar.length] = k;
        return ar;
      };
      return ownKeys(o);
    };
    return function(mod) {
      if (mod && mod.__esModule)
        return mod;
      var result = {};
      if (mod != null) {
        for (var k = ownKeys(mod), i = 0;i < k.length; i++)
          if (k[i] !== "default")
            __createBinding(result, mod, k[i]);
      }
      __setModuleDefault(result, mod);
      return result;
    };
  }();
  var __exportStar = exports && exports.__exportStar || function(m, exports2) {
    for (var p in m)
      if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p))
        __createBinding(exports2, m, p);
  };
  Object.defineProperty(exports, "__esModule", { value: true });
  exports.TSUtils = exports.TSESLint = exports.JSONSchema = exports.ESLintUtils = exports.ASTUtils = undefined;
  exports.ASTUtils = __importStar(require_ast_utils());
  exports.ESLintUtils = __importStar(require_eslint_utils3());
  exports.JSONSchema = __importStar(require_json_schema());
  exports.TSESLint = __importStar(require_ts_eslint());
  __exportStar(require_ts_estree2(), exports);
  exports.TSUtils = __importStar(require_ts_utils());
});

// packages/eslint-plugin/src/index.ts
import tsParser from "@typescript-eslint/parser";
import { Linter } from "eslint";

// packages/eslint-plugin/src/util.ts
var import_utils = __toESM(require_dist4(), 1);
var createRule = import_utils.ESLintUtils.RuleCreator((name) => `https://github.com/webdevike/Texo/blob/main/packages/eslint-plugin/README.md#${name}`);
var STYLE_KEYS = { style: true, styles: true, sx: true };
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
  const result = { inStyle: false, cssKey: undefined, directValue: false, inPropAttr: false };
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
    docs: { description: "Only import Texo UI, Mantine, Tabler icons, React and the app API client." },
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
    const allowed = new Set([...TEXO_ALLOWED_IMPORTS, ...options.api ?? [], ...options.extra ?? []]);
    const allowedText = [...allowed, ...allowRelative ? ["relative files (./, ../)"] : []].join(", ");
    const check = (source) => {
      const specifier = source.value;
      const relative = specifier === "." || specifier === ".." || specifier.startsWith("./") || specifier.startsWith("../");
      if (allowed.has(specifier) || allowRelative && relative)
        return;
      context.report({ node: source, messageId: "notAllowed", data: { specifier, allowed: allowedText } });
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
          context.report({ node, messageId: "require", data: { allowed: allowedText } });
        }
      },
      ImportExpression: (node) => context.report({ node, messageId: "dynamicImport", data: { allowed: allowedText } }),
      CallExpression: (node) => {
        if (node.callee.type === "Identifier" && node.callee.name === "require") {
          context.report({ node, messageId: "require", data: { allowed: allowedText } });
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
    docs: { description: "Data goes through the app API client: no fetch, XHR, sockets, beacons, popups or dynamic import()." },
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
          context.report({ node, messageId: "networkClass", data: { name: String(name) } });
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
var NON_COLOR_PROPS = table(["href", "to", "id", "key", "name", "value", "defaultValue", "placeholder", "label", "title", "alt"]);
var HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i;
var HEX_ONLY = /^#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})$/i;
var COLOR_FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
var COLOR_FN_ONLY = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
var noRawColors = createRule({
  name: "no-raw-colors",
  meta: {
    type: "problem",
    docs: { description: "Use theme colors instead of hex, rgb()/hsl()/oklch() and CSS named colors." },
    schema: [],
    messages: {
      rawColor: `Raw color '{{value}}'. Use a theme color name (color="grape", c="dimmed", bg="teal.1") or var(--mantine-color-...) so the theme can restyle it.`
    }
  },
  defaultOptions: [],
  create(context) {
    const report = (node, value) => context.report({ node, messageId: "rawColor", data: { value: value.length > 40 ? `${value.slice(0, 40)}...` : value } });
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
var FORBIDDEN_TAGS = table(["script", "iframe", "object", "embed", "link", "meta", "base", "style"]);
var HTML_SINKS = table(["innerHTML", "outerHTML", "insertAdjacentHTML"]);
var ELEMENT_FACTORIES = table(["createElement", "jsx", "jsxs", "jsxDEV", "_jsx", "_jsxs"]);
var noRawHtml = createRule({
  name: "no-raw-html",
  meta: {
    type: "problem",
    docs: { description: "Refuse raw HTML injection and script, iframe, embed, link, meta, base and style elements." },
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
          context.report({ node, messageId: "forbiddenTag", data: { tag: node.name.name } });
        }
      },
      CallExpression(node) {
        const callee = node.callee;
        const name = callee.type === "Identifier" ? callee.name : callee.type === "MemberExpression" ? propName(callee) : undefined;
        if (!has(ELEMENT_FACTORIES, name))
          return;
        const tag = node.arguments[0];
        if (tag?.type === "Literal" && typeof tag.value === "string" && has(FORBIDDEN_TAGS, tag.value.toLowerCase())) {
          context.report({ node, messageId: "forbiddenTag", data: { tag: tag.value } });
        }
      },
      MemberExpression(node) {
        const name = propName(node);
        if (has(HTML_SINKS, name)) {
          context.report({ node, messageId: "htmlSink", data: { name: String(name) } });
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
var FONT_SIZE_TOKENS = table(["xs", "sm", "md", "lg", "xl", "h1", "h2", "h3", "h4", "h5", "h6", "inherit"]);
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
    docs: { description: "Use theme spacing, font size and radius tokens instead of pixel, rem and em values." },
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
      context.report({ node, messageId, data: { prop, value: typeof value === "number" ? `{${value}}` : `"${value}"` } });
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
        context.report({ node, messageId: "rawNumber", data: { key: where.cssKey ?? "value", value: String(value) } });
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
          context.report({ node, messageId: "rawNumber", data: { key: where.cssKey ?? "value", value: String(value) } });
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
            context.report({ node: leaf, messageId: "rawUnit", data: { value } });
          }
        }
      }
    };
  }
});

// packages/eslint-plugin/src/index.ts
var rules = {
  "allowed-imports": allowedImports,
  "no-raw-colors": noRawColors,
  "no-raw-px": noRawPx,
  "no-raw-html": noRawHtml,
  "no-foreign-network": noForeignNetwork
};
var plugin = {
  meta: { name: "@texo/eslint-plugin", version: "0.3.0" },
  rules,
  configs: {},
  recommended
};
var languageOptions = {
  parser: tsParser,
  parserOptions: { ecmaFeatures: { jsx: true } }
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
  const { files = ["**/*.{ts,tsx}"], ignores, ...lint } = options;
  return [
    {
      name: "texo/recommended",
      files,
      ...ignores ? { ignores } : {},
      plugins: { texo: plugin },
      languageOptions,
      rules: ruleSettings(lint)
    },
    {
      name: "texo/theme-files",
      files: ["**/theme.{ts,tsx}", "**/*.theme.{ts,tsx}", "**/theme/**/*.{ts,tsx}", "**/tokens/**/*.{ts,tsx}"],
      rules: { "texo/no-raw-colors": "off", "texo/no-raw-px": "off" }
    }
  ];
}
plugin.configs.recommended = recommended();
var src_default = plugin;
async function lintSource(source, filename, options) {
  const linter = new Linter({ configType: "flat" });
  const config = {
    files: ["**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}"],
    plugins: { texo: plugin },
    languageOptions,
    rules: ruleSettings(options)
  };
  const messages = linter.verify(source, config, filename).map((m) => ({
    ruleId: m.ruleId,
    line: m.line,
    column: m.column,
    message: m.message
  }));
  return { ok: messages.length === 0, messages };
}
export {
  TEXO_ALLOWED_IMPORTS,
  src_default as default,
  lintSource,
  recommended,
  rules
};
