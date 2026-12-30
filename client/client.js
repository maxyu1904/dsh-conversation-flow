window.__ModuleLoader__.load({
  id: "dsh-conversation-flow",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);
var import_react8 = __toESM(require("react"), 1);

// src/ui/App.tsx
var import_react7 = require("react");

// src/shared/types.ts
function isCustomNode(node) {
  return node.kind === "custom" || !node.sessionId;
}
function getSessionTitleInfo(sessionId, note, session) {
  const cwdBase = session?.cwd ? session.cwd.replace(/[/\\]+$/, "").split(/[/\\]/).pop() : void 0;
  const originalTitle = session?.displayTitle?.trim() || session?.title?.trim() || cwdBase || `\u4F1A\u8BDD ${sessionId.slice(0, 8)}`;
  const customTitle = note?.customTitle?.trim();
  const remark = note?.note?.trim() ?? "";
  if (customTitle) {
    return {
      title: customTitle,
      isCustomTitle: true,
      originalTitle,
      remark
    };
  }
  return {
    title: originalTitle,
    isCustomTitle: false,
    originalTitle,
    remark
  };
}
function getNodeDisplayInfo(node, notes, sessionsById) {
  if (isCustomNode(node)) {
    return {
      title: node.title?.trim() || "\u81EA\u5B9A\u4E49\u5361\u7247",
      remark: node.content?.trim() || "",
      detail: "",
      isCustomCard: true,
      isCustomTitle: false,
      originalTitle: "",
      color: node.color ?? "amber",
      status: node.status ?? "none"
    };
  }
  const sid = node.sessionId;
  const note = notes[sid];
  const session = sessionsById.get(sid);
  const info = getSessionTitleInfo(sid, note, session);
  return {
    title: info.title,
    remark: info.remark,
    detail: note?.detail?.trim() || "",
    isCustomCard: false,
    isCustomTitle: info.isCustomTitle,
    originalTitle: info.originalTitle,
    color: note?.color ?? "blue",
    status: note?.status ?? "none"
  };
}

// src/ui/components/TopBar.tsx
var import_react3 = __toESM(require("react"), 1);

// node_modules/lucide-react/dist/esm/createLucideIcon.js
var import_react2 = require("react");

// node_modules/lucide-react/dist/esm/shared/src/utils.js
var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
var toCamelCase = (string) => string.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (match, p1, p2) => p2 ? p2.toUpperCase() : p1.toLowerCase()
);
var toPascalCase = (string) => {
  const camelCase = toCamelCase(string);
  return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
var mergeClasses = (...classes) => classes.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();
var hasA11yProp = (props) => {
  for (const prop in props) {
    if (prop.startsWith("aria-") || prop === "role" || prop === "title") {
      return true;
    }
  }
};

// node_modules/lucide-react/dist/esm/Icon.js
var import_react = require("react");

// node_modules/lucide-react/dist/esm/defaultAttributes.js
var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};

// node_modules/lucide-react/dist/esm/Icon.js
var Icon = (0, import_react.forwardRef)(
  ({
    color = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) => (0, import_react.createElement)(
    "svg",
    {
      ref,
      ...defaultAttributes,
      width: size,
      height: size,
      stroke: color,
      strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
      className: mergeClasses("lucide", className),
      ...!children && !hasA11yProp(rest) && { "aria-hidden": "true" },
      ...rest
    },
    [
      ...iconNode.map(([tag, attrs]) => (0, import_react.createElement)(tag, attrs)),
      ...Array.isArray(children) ? children : [children]
    ]
  )
);

// node_modules/lucide-react/dist/esm/createLucideIcon.js
var createLucideIcon = (iconName, iconNode) => {
  const Component = (0, import_react2.forwardRef)(
    ({ className, ...props }, ref) => (0, import_react2.createElement)(Icon, {
      ref,
      iconNode,
      className: mergeClasses(
        `lucide-${toKebabCase(toPascalCase(iconName))}`,
        `lucide-${iconName}`,
        className
      ),
      ...props
    })
  );
  Component.displayName = toPascalCase(iconName);
  return Component;
};

// node_modules/lucide-react/dist/esm/icons/arrow-left-right.js
var __iconNode = [
  ["path", { d: "M8 3 4 7l4 4", key: "9rb6wj" }],
  ["path", { d: "M4 7h16", key: "6tx8e3" }],
  ["path", { d: "m16 21 4-4-4-4", key: "siv7j2" }],
  ["path", { d: "M20 17H4", key: "h6l3hr" }]
];
var ArrowLeftRight = createLucideIcon("arrow-left-right", __iconNode);

// node_modules/lucide-react/dist/esm/icons/check.js
var __iconNode2 = [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]];
var Check = createLucideIcon("check", __iconNode2);

// node_modules/lucide-react/dist/esm/icons/chevron-down.js
var __iconNode3 = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]];
var ChevronDown = createLucideIcon("chevron-down", __iconNode3);

// node_modules/lucide-react/dist/esm/icons/chevron-right.js
var __iconNode4 = [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]];
var ChevronRight = createLucideIcon("chevron-right", __iconNode4);

// node_modules/lucide-react/dist/esm/icons/circle-check.js
var __iconNode5 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
];
var CircleCheck = createLucideIcon("circle-check", __iconNode5);

// node_modules/lucide-react/dist/esm/icons/cloud-download.js
var __iconNode6 = [
  ["path", { d: "M12 13v8l-4-4", key: "1f5nwf" }],
  ["path", { d: "m12 21 4-4", key: "1lfcce" }],
  ["path", { d: "M4.393 15.269A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.436 8.284", key: "ui1hmy" }]
];
var CloudDownload = createLucideIcon("cloud-download", __iconNode6);

// node_modules/lucide-react/dist/esm/icons/columns-2.js
var __iconNode7 = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M12 3v18", key: "108xh3" }]
];
var Columns2 = createLucideIcon("columns-2", __iconNode7);

// node_modules/lucide-react/dist/esm/icons/copy.js
var __iconNode8 = [
  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
];
var Copy = createLucideIcon("copy", __iconNode8);

// node_modules/lucide-react/dist/esm/icons/download.js
var __iconNode9 = [
  ["path", { d: "M12 15V3", key: "m9g1x1" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
];
var Download = createLucideIcon("download", __iconNode9);

// node_modules/lucide-react/dist/esm/icons/external-link.js
var __iconNode10 = [
  ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
  ["path", { d: "M10 14 21 3", key: "gplh6r" }],
  ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
];
var ExternalLink = createLucideIcon("external-link", __iconNode10);

// node_modules/lucide-react/dist/esm/icons/file-plus-2.js
var __iconNode11 = [
  ["path", { d: "M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4", key: "1pf5j1" }],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "M3 15h6", key: "4e2qda" }],
  ["path", { d: "M6 12v6", key: "1u72j0" }]
];
var FilePlus2 = createLucideIcon("file-plus-2", __iconNode11);

// node_modules/lucide-react/dist/esm/icons/file-text.js
var __iconNode12 = [
  ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "M10 9H8", key: "b1mrlr" }],
  ["path", { d: "M16 13H8", key: "t4e002" }],
  ["path", { d: "M16 17H8", key: "z1uh3a" }]
];
var FileText = createLucideIcon("file-text", __iconNode12);

// node_modules/lucide-react/dist/esm/icons/folder-plus.js
var __iconNode13 = [
  ["path", { d: "M12 10v6", key: "1bos4e" }],
  ["path", { d: "M9 13h6", key: "1uhe8q" }],
  [
    "path",
    {
      d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
      key: "1kt360"
    }
  ]
];
var FolderPlus = createLucideIcon("folder-plus", __iconNode13);

// node_modules/lucide-react/dist/esm/icons/hand.js
var __iconNode14 = [
  ["path", { d: "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2", key: "1fvzgz" }],
  ["path", { d: "M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2", key: "1kc0my" }],
  ["path", { d: "M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8", key: "10h0bg" }],
  [
    "path",
    {
      d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
      key: "1s1gnw"
    }
  ]
];
var Hand = createLucideIcon("hand", __iconNode14);

// node_modules/lucide-react/dist/esm/icons/layers.js
var __iconNode15 = [
  [
    "path",
    {
      d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
      key: "zw3jo"
    }
  ],
  [
    "path",
    {
      d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
      key: "1wduqc"
    }
  ],
  [
    "path",
    {
      d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
      key: "kqbvx6"
    }
  ]
];
var Layers = createLucideIcon("layers", __iconNode15);

// node_modules/lucide-react/dist/esm/icons/layout-grid.js
var __iconNode16 = [
  ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }],
  ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
  ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }],
  ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]
];
var LayoutGrid = createLucideIcon("layout-grid", __iconNode16);

// node_modules/lucide-react/dist/esm/icons/locate-fixed.js
var __iconNode17 = [
  ["line", { x1: "2", x2: "5", y1: "12", y2: "12", key: "bvdh0s" }],
  ["line", { x1: "19", x2: "22", y1: "12", y2: "12", key: "1tbv5k" }],
  ["line", { x1: "12", x2: "12", y1: "2", y2: "5", key: "11lu5j" }],
  ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }],
  ["circle", { cx: "12", cy: "12", r: "7", key: "fim9np" }],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
];
var LocateFixed = createLucideIcon("locate-fixed", __iconNode17);

// node_modules/lucide-react/dist/esm/icons/maximize-2.js
var __iconNode18 = [
  ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
  ["path", { d: "m21 3-7 7", key: "1l2asr" }],
  ["path", { d: "m3 21 7-7", key: "tjx5ai" }],
  ["path", { d: "M9 21H3v-6", key: "wtvkvv" }]
];
var Maximize2 = createLucideIcon("maximize-2", __iconNode18);

// node_modules/lucide-react/dist/esm/icons/message-square-plus.js
var __iconNode19 = [
  ["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", key: "1lielz" }],
  ["path", { d: "M12 7v6", key: "lw1j43" }],
  ["path", { d: "M9 10h6", key: "9gxzsh" }]
];
var MessageSquarePlus = createLucideIcon("message-square-plus", __iconNode19);

// node_modules/lucide-react/dist/esm/icons/minus.js
var __iconNode20 = [["path", { d: "M5 12h14", key: "1ays0h" }]];
var Minus = createLucideIcon("minus", __iconNode20);

// node_modules/lucide-react/dist/esm/icons/mouse-pointer-2.js
var __iconNode21 = [
  [
    "path",
    {
      d: "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z",
      key: "edeuup"
    }
  ]
];
var MousePointer2 = createLucideIcon("mouse-pointer-2", __iconNode21);

// node_modules/lucide-react/dist/esm/icons/panel-left.js
var __iconNode22 = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M9 3v18", key: "fh3hqa" }]
];
var PanelLeft = createLucideIcon("panel-left", __iconNode22);

// node_modules/lucide-react/dist/esm/icons/panel-right.js
var __iconNode23 = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M15 3v18", key: "14nvp0" }]
];
var PanelRight = createLucideIcon("panel-right", __iconNode23);

// node_modules/lucide-react/dist/esm/icons/pencil.js
var __iconNode24 = [
  [
    "path",
    {
      d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
      key: "1a8usu"
    }
  ],
  ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
];
var Pencil = createLucideIcon("pencil", __iconNode24);

// node_modules/lucide-react/dist/esm/icons/plus.js
var __iconNode25 = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
];
var Plus = createLucideIcon("plus", __iconNode25);

// node_modules/lucide-react/dist/esm/icons/redo-2.js
var __iconNode26 = [
  ["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }],
  ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13", key: "6uklza" }]
];
var Redo2 = createLucideIcon("redo-2", __iconNode26);

// node_modules/lucide-react/dist/esm/icons/refresh-cw.js
var __iconNode27 = [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }]
];
var RefreshCw = createLucideIcon("refresh-cw", __iconNode27);

// node_modules/lucide-react/dist/esm/icons/rows-2.js
var __iconNode28 = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M3 12h18", key: "1i2n21" }]
];
var Rows2 = createLucideIcon("rows-2", __iconNode28);

// node_modules/lucide-react/dist/esm/icons/search.js
var __iconNode29 = [
  ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
];
var Search = createLucideIcon("search", __iconNode29);

// node_modules/lucide-react/dist/esm/icons/square-dashed.js
var __iconNode30 = [
  ["path", { d: "M5 3a2 2 0 0 0-2 2", key: "y57alp" }],
  ["path", { d: "M19 3a2 2 0 0 1 2 2", key: "18rm91" }],
  ["path", { d: "M21 19a2 2 0 0 1-2 2", key: "1j7049" }],
  ["path", { d: "M5 21a2 2 0 0 1-2-2", key: "sbafld" }],
  ["path", { d: "M9 3h1", key: "1yesri" }],
  ["path", { d: "M9 21h1", key: "15o7lz" }],
  ["path", { d: "M14 3h1", key: "1ec4yj" }],
  ["path", { d: "M14 21h1", key: "v9vybs" }],
  ["path", { d: "M3 9v1", key: "1r0deq" }],
  ["path", { d: "M21 9v1", key: "mxsmne" }],
  ["path", { d: "M3 14v1", key: "vnatye" }],
  ["path", { d: "M21 14v1", key: "169vum" }]
];
var SquareDashed = createLucideIcon("square-dashed", __iconNode30);

// node_modules/lucide-react/dist/esm/icons/sticky-note.js
var __iconNode31 = [
  ["path", { d: "M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z", key: "qazsjp" }],
  ["path", { d: "M15 3v4a2 2 0 0 0 2 2h4", key: "40519r" }]
];
var StickyNote = createLucideIcon("sticky-note", __iconNode31);

// node_modules/lucide-react/dist/esm/icons/trash-2.js
var __iconNode32 = [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
];
var Trash2 = createLucideIcon("trash-2", __iconNode32);

// node_modules/lucide-react/dist/esm/icons/undo-2.js
var __iconNode33 = [
  ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
  ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11", key: "f3b9sd" }]
];
var Undo2 = createLucideIcon("undo-2", __iconNode33);

// node_modules/lucide-react/dist/esm/icons/ungroup.js
var __iconNode34 = [
  ["rect", { width: "8", height: "6", x: "5", y: "4", rx: "1", key: "nzclkv" }],
  ["rect", { width: "8", height: "6", x: "11", y: "14", rx: "1", key: "4tytwb" }]
];
var Ungroup = createLucideIcon("ungroup", __iconNode34);

// node_modules/lucide-react/dist/esm/icons/upload.js
var __iconNode35 = [
  ["path", { d: "M12 3v12", key: "1x0j5s" }],
  ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
];
var Upload = createLucideIcon("upload", __iconNode35);

// node_modules/lucide-react/dist/esm/icons/workflow.js
var __iconNode36 = [
  ["rect", { width: "8", height: "8", x: "3", y: "3", rx: "2", key: "by2w9f" }],
  ["path", { d: "M7 11v4a2 2 0 0 0 2 2h4", key: "xkn7yn" }],
  ["rect", { width: "8", height: "8", x: "13", y: "13", rx: "2", key: "1cgmvn" }]
];
var Workflow = createLucideIcon("workflow", __iconNode36);

// node_modules/lucide-react/dist/esm/icons/x.js
var __iconNode37 = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
];
var X = createLucideIcon("x", __iconNode37);

// src/ui/components/TopBar.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var TopBar = import_react3.default.memo(
  ({
    canvases,
    activeCanvas,
    sidebarOpen,
    inspectorOpen,
    selectedNodeCount,
    canUndo,
    canRedo,
    saveStatus,
    onToggleSidebar,
    onToggleInspector,
    onSelectCanvas,
    onCreateCanvas,
    onRenameCanvas,
    onDeleteCanvas,
    onCreateCustomNode,
    onCreateFrame,
    onAutoLayout,
    onFitView,
    onUndo,
    onRedo,
    onExportJson,
    onImportJson
  }) => {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "cf-topbar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "cf-topbar-left", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            className: `cf-btn cf-btn-icon ${sidebarOpen ? "cf-btn-active" : ""}`,
            onClick: onToggleSidebar,
            title: sidebarOpen ? "\u6536\u8D77\u5BF9\u8BDD\u5217\u8868" : "\u5C55\u5F00\u5BF9\u8BDD\u5217\u8868",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLeft, { size: 16 })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "cf-brand", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cf-brand-dot", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Workflow, { size: 13 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Conversation Flow" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "cf-divider" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "select",
          {
            className: "cf-canvas-select",
            value: activeCanvas.id,
            onChange: (e) => onSelectCanvas(e.target.value),
            title: "\u5207\u6362\u4EFB\u52A1\u753B\u5E03",
            children: canvases.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: c.id, children: [
              c.name,
              " (",
              c.nodes.length,
              ")"
            ] }, c.id))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "cf-btn cf-btn-icon", onClick: onCreateCanvas, title: "\u65B0\u5EFA\u753B\u5E03", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 15 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "cf-btn cf-btn-icon", onClick: onRenameCanvas, title: "\u91CD\u547D\u540D\u5F53\u524D\u753B\u5E03", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { size: 13 }) }),
        canvases.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            className: "cf-btn cf-btn-icon cf-btn-danger",
            onClick: onDeleteCanvas,
            title: "\u5220\u9664\u5F53\u524D\u753B\u5E03",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { size: 14 })
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "cf-topbar-center", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            className: "cf-btn cf-btn-outline",
            onClick: onCreateCustomNode,
            title: "\u6DFB\u52A0\u81EA\u5B9A\u4E49\u666E\u901A\u5361\u7247\u7528\u4E8E\u601D\u8DEF\u5206\u6790\u3001\u7ED3\u8BBA\u68B3\u7406\u6216\u6D41\u7A0B\u56FE\u8282\u70B9 (\u5FEB\u6377\u952E N)",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlus2, { size: 14 }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u666E\u901A\u5361\u7247" })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            className: "cf-btn cf-btn-outline",
            onClick: onCreateFrame,
            title: selectedNodeCount > 0 ? "\u5C06\u5F53\u524D\u9009\u4E2D\u7684\u5361\u7247\u5957\u5165\u4E00\u4E2A\u5E76\u884C\u5916\u6846 (\u5FEB\u6377\u952E G)" : "\u5728\u753B\u5E03\u4E0A\u521B\u5EFA\u4E00\u4E2A\u65B0\u7684\u5E76\u884C\u5916\u6846\u5206\u7EC4",
            children: [
              selectedNodeCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareDashed, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, { size: 14 }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedNodeCount > 0 ? `\u5957\u4E0A\u5916\u6846 (${selectedNodeCount})` : "\u65B0\u5EFA\u5916\u6846" })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            className: "cf-btn cf-btn-outline",
            onClick: onAutoLayout,
            title: "\u6309\u8FDE\u7EBF\u5173\u7CFB\u4E0E\u5916\u6846\u5206\u7EC4\u81EA\u52A8\u4ECE\u5DE6\u5230\u53F3\u6392\u7248",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, { size: 14 }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u81EA\u52A8\u6392\u7248" })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "cf-btn cf-btn-icon", onClick: onFitView, title: "\u9002\u5E94\u753B\u5E03\u89C6\u56FE (\u5FEB\u6377\u952E F)", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { size: 14 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "cf-divider" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            className: "cf-btn cf-btn-icon",
            onClick: onUndo,
            disabled: !canUndo,
            title: "\u64A4\u9500 (Cmd/Ctrl+Z)",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { size: 14 })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            className: "cf-btn cf-btn-icon",
            onClick: onRedo,
            disabled: !canRedo,
            title: "\u91CD\u505A (Cmd/Ctrl+Shift+Z)",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, { size: 14 })
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "cf-topbar-right", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "cf-save-pill", title: "\u753B\u5E03\u6570\u636E\u81EA\u52A8\u6301\u4E45\u5316\u4FDD\u5B58\u5728\u672C\u5730\u63D2\u4EF6\u6570\u636E\u76EE\u5F55", children: [
          saveStatus === "saving" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { size: 12 }),
            "\u4FDD\u5B58\u4E2D"
          ] }),
          saveStatus === "saved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { size: 12 }),
            "\u5DF2\u4FDD\u5B58"
          ] }),
          saveStatus === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: "var(--cf-danger)" }, children: "\u4FDD\u5B58\u5931\u8D25" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "cf-btn cf-btn-icon", onClick: onExportJson, title: "\u5BFC\u51FA\u753B\u5E03 JSON", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { size: 14 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "cf-btn cf-btn-icon", onClick: onImportJson, title: "\u5BFC\u5165\u753B\u5E03 JSON", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { size: 14 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            className: `cf-btn cf-btn-icon ${inspectorOpen ? "cf-btn-active" : ""}`,
            onClick: onToggleInspector,
            title: inspectorOpen ? "\u6536\u8D77\u53F3\u4FA7\u5C5E\u6027\u9762\u677F" : "\u5C55\u5F00\u53F3\u4FA7\u5C5E\u6027\u9762\u677F",
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelRight, { size: 16 })
          }
        )
      ] })
    ] });
  }
);

// src/ui/components/Sidebar.tsx
var import_react4 = __toESM(require("react"), 1);
var import_jsx_runtime2 = require("react/jsx-runtime");
var UNGROUPED_KEY = "__ungrouped__";
function formatRelativeTime(iso) {
  if (!iso) return "";
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "";
  const diffSec = Math.floor((Date.now() - ts) / 1e3);
  if (diffSec < 60) return "\u521A\u521A";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} \u5206\u949F\u524D`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} \u5C0F\u65F6\u524D`;
  if (diffSec < 86400 * 7) return `${Math.floor(diffSec / 86400)} \u5929\u524D`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
var Sidebar = import_react4.default.memo(
  ({
    sessions,
    workspaces,
    selectedWorkspaceId,
    onSelectWorkspaceId,
    notes,
    placedSessionIds,
    includeSubagents,
    isRefreshing,
    onToggleIncludeSubagents,
    onRefresh,
    onAddToCanvas,
    onBatchAddToCanvas,
    onFocusOnCanvas,
    onQuickEditNote,
    onOpenSession,
    onOpenCreateModal
  }) => {
    const [query, setQuery] = (0, import_react4.useState)("");
    const [filterMode, setFilterMode] = (0, import_react4.useState)("unplaced");
    const { workspaceOptions, ungroupedCount } = (0, import_react4.useMemo)(() => {
      const counts = /* @__PURE__ */ new Map();
      let ungrouped = 0;
      for (const s of sessions) {
        if (s.workspaceId) {
          counts.set(s.workspaceId, (counts.get(s.workspaceId) ?? 0) + 1);
        } else {
          ungrouped++;
        }
      }
      const options = workspaces.map((ws) => ({
        id: ws.id,
        label: ws.title,
        count: counts.get(ws.id) ?? 0
      }));
      return { workspaceOptions: options, ungroupedCount: ungrouped };
    }, [sessions, workspaces]);
    const effectiveWorkspaceId = (0, import_react4.useMemo)(() => {
      if (selectedWorkspaceId === "all") return "all";
      if (selectedWorkspaceId === UNGROUPED_KEY) return UNGROUPED_KEY;
      if (workspaces.length === 0) return selectedWorkspaceId;
      if (workspaces.some((w) => w.id === selectedWorkspaceId)) return selectedWorkspaceId;
      return "all";
    }, [selectedWorkspaceId, workspaces]);
    const showWorkspaceSelect = workspaceOptions.length > 0;
    const workspaceScoped = (0, import_react4.useMemo)(() => {
      return sessions.filter((session) => {
        if (effectiveWorkspaceId === UNGROUPED_KEY) {
          return !session.workspaceId;
        }
        if (effectiveWorkspaceId !== "all") {
          return session.workspaceId === effectiveWorkspaceId;
        }
        return true;
      });
    }, [sessions, effectiveWorkspaceId]);
    const unplacedInWorkspaceCount = (0, import_react4.useMemo)(
      () => workspaceScoped.filter((s) => !placedSessionIds.has(s.id)).length,
      [workspaceScoped, placedSessionIds]
    );
    const filtered = (0, import_react4.useMemo)(() => {
      const q = query.trim().toLowerCase();
      return workspaceScoped.filter((session) => {
        const isPlaced = placedSessionIds.has(session.id);
        const note = notes[session.id];
        const hasNote = Boolean(note?.note?.trim());
        if (filterMode === "unplaced" && isPlaced) return false;
        if (filterMode === "annotated" && !hasNote) return false;
        if (filterMode === "running" && !session.running) return false;
        if (q) {
          const hay = [
            note?.customTitle ?? "",
            note?.note ?? "",
            note?.detail ?? "",
            session.displayTitle,
            session.title,
            session.workspaceTitle ?? "",
            session.id
          ].join(" ").toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }, [workspaceScoped, notes, placedSessionIds, query, filterMode]);
    const unplacedVisibleIds = (0, import_react4.useMemo)(
      () => filtered.filter((s) => !placedSessionIds.has(s.id)).map((s) => s.id),
      [filtered, placedSessionIds]
    );
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("aside", { className: "cf-sidebar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "cf-sidebar-header", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "cf-sidebar-title-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "cf-sidebar-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "DSH \u6D3B\u8DC3\u5BF9\u8BDD" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "cf-badge", children: filtered.length })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 2 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                className: "cf-mini-btn",
                onClick: onOpenCreateModal,
                title: "\u65B0\u5EFA DSH \u5BF9\u8BDD\u5E76\u6DFB\u52A0\u5230\u753B\u5E03",
                children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MessageSquarePlus, { size: 14 })
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                className: "cf-mini-btn",
                onClick: onRefresh,
                disabled: isRefreshing,
                title: "\u5237\u65B0 DSH \u5BF9\u8BDD\u5217\u8868",
                children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RefreshCw, { size: 14 })
              }
            )
          ] })
        ] }),
        showWorkspaceSelect && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "select",
          {
            className: "cf-input",
            style: { height: 28, fontSize: 12 },
            value: effectiveWorkspaceId,
            onChange: (e) => onSelectWorkspaceId(e.target.value),
            title: "\u9009\u62E9\u5DE5\u4F5C\u533A\uFF08\u4F1A\u81EA\u52A8\u957F\u671F\u8BB0\u5FC6\uFF09",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("option", { value: "all", children: [
                "\u5168\u90E8\u5DE5\u4F5C\u533A (",
                sessions.length,
                ")"
              ] }),
              workspaceOptions.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("option", { value: opt.id, children: [
                "\u5DE5\u4F5C\u533A\uFF1A",
                opt.label,
                " (",
                opt.count,
                ")"
              ] }, opt.id)),
              ungroupedCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("option", { value: UNGROUPED_KEY, children: [
                "\u672A\u5206\u7EC4\u5BF9\u8BDD (",
                ungroupedCount,
                ")"
              ] })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "cf-search-box", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Search, { size: 13 }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "input",
            {
              className: "cf-input cf-search-input",
              placeholder: "\u641C\u7D22\u5BF9\u8BDD\u6807\u9898\u6216\u5907\u6CE8...",
              value: query,
              onChange: (e) => setQuery(e.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "cf-filter-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "button",
            {
              className: `cf-chip ${filterMode === "unplaced" ? "cf-chip-active" : ""}`,
              onClick: () => setFilterMode("unplaced"),
              children: [
                "\u672A\u5165\u753B\u5E03 (",
                unplacedInWorkspaceCount,
                ")"
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              className: `cf-chip ${filterMode === "all" ? "cf-chip-active" : ""}`,
              onClick: () => setFilterMode("all"),
              children: "\u5168\u90E8"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              className: `cf-chip ${filterMode === "annotated" ? "cf-chip-active" : ""}`,
              onClick: () => setFilterMode("annotated"),
              children: "\u6709\u5907\u6CE8"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              className: `cf-chip ${filterMode === "running" ? "cf-chip-active" : ""}`,
              onClick: () => setFilterMode("running"),
              children: "\u8FD0\u884C\u4E2D"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              className: `cf-chip ${includeSubagents ? "cf-chip-active" : ""}`,
              onClick: onToggleIncludeSubagents,
              title: "\u662F\u5426\u663E\u793A\u5B50\u4EE3\u7406 / \u4FA7\u8FB9\u4F1A\u8BDD",
              children: "\u542B\u5B50\u4F1A\u8BDD"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "cf-conv-list", children: filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "div",
        {
          style: {
            padding: "28px 12px",
            textAlign: "center",
            color: "var(--cf-text-tertiary)",
            fontSize: 12,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: filterMode === "unplaced" ? "\u5F53\u524D\u5DE5\u4F5C\u533A\u5BF9\u8BDD\u5DF2\u5168\u90E8\u653E\u5165\u753B\u5E03" : "\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684 DSH \u5BF9\u8BDD" }),
            filterMode === "unplaced" && workspaceScoped.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "button",
              {
                className: "cf-chip cf-chip-active",
                onClick: () => setFilterMode("all"),
                children: [
                  "\u67E5\u770B\u5168\u90E8 (",
                  workspaceScoped.length,
                  ")"
                ]
              }
            )
          ]
        }
      ) : filtered.map((session) => {
        const note = notes[session.id];
        const info = getSessionTitleInfo(session.id, note, session);
        const isPlaced = placedSessionIds.has(session.id);
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "div",
          {
            className: `cf-conv-item ${isPlaced ? "cf-conv-item-placed" : ""}`,
            draggable: true,
            onDragStart: (e) => {
              e.dataTransfer.setData("application/x-cf-session-id", session.id);
              e.dataTransfer.effectAllowed = "copy";
            },
            onClick: () => {
              if (isPlaced) onFocusOnCanvas(session.id);
            },
            title: info.remark ? `${info.title}
\u5907\u6CE8\uFF1A${info.remark}
\u62D6\u62FD\u5230\u753B\u5E03\u5373\u53EF\u6DFB\u52A0` : `${info.title}
\u62D6\u62FD\u5230\u753B\u5E03\u5373\u53EF\u6DFB\u52A0`,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "cf-conv-item-top", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      minWidth: 0,
                      flex: 1
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "span",
                        {
                          className: `cf-run-dot ${session.running ? "cf-run-dot-running" : "cf-run-dot-idle"}`
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "cf-conv-title", children: info.title })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "cf-conv-actions", onClick: (e) => e.stopPropagation(), children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "button",
                    {
                      className: "cf-mini-btn",
                      onClick: () => onQuickEditNote(session.id),
                      title: "\u7F16\u8F91\u6807\u9898\u4E0E\u5907\u6CE8",
                      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Pencil, { size: 12 })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "button",
                    {
                      className: "cf-mini-btn",
                      onClick: () => onOpenSession(session.id),
                      title: "\u8DF3\u8F6C\u5230\u6B64 DSH \u5BF9\u8BDD",
                      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ExternalLink, { size: 12 })
                    }
                  ),
                  isPlaced ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "button",
                    {
                      className: "cf-mini-btn",
                      style: { color: "var(--cf-accent)" },
                      onClick: () => onFocusOnCanvas(session.id),
                      title: "\u5B9A\u4F4D\u5230\u753B\u5E03\u4E0A\u7684\u5361\u7247",
                      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LocateFixed, { size: 13 })
                    }
                  ) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "button",
                    {
                      className: "cf-mini-btn",
                      onClick: () => onAddToCanvas(session.id),
                      title: "\u6DFB\u52A0\u5230\u5F53\u524D\u753B\u5E03",
                      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Plus, { size: 14 })
                    }
                  )
                ] })
              ] }),
              info.remark ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                "div",
                {
                  className: "cf-conv-sub",
                  style: { display: "flex", alignItems: "center", gap: 4 },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "cf-note-tag", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(StickyNote, { size: 9 }),
                      "\u5907\u6CE8"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { overflow: "hidden", textOverflow: "ellipsis" }, children: info.remark })
                  ]
                }
              ) : session.workspaceTitle && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "cf-conv-sub", children: session.workspaceTitle }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "cf-conv-meta", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: formatRelativeTime(session.updatedAt) }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: isPlaced && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                  "span",
                  {
                    style: {
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 3,
                      color: "var(--cf-accent)",
                      fontWeight: 500
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CircleCheck, { size: 11 }),
                      "\u5DF2\u5728\u753B\u5E03"
                    ]
                  }
                ) })
              ] })
            ]
          },
          session.id
        );
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "cf-sidebar-footer", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "button",
        {
          className: "cf-btn cf-btn-outline",
          disabled: unplacedVisibleIds.length === 0,
          onClick: () => onBatchAddToCanvas(unplacedVisibleIds),
          title: "\u5C06\u5F53\u524D\u5217\u8868\u4E2D\u5C1A\u672A\u5728\u753B\u5E03\u4E0A\u7684\u5BF9\u8BDD\u6279\u91CF\u6DFB\u52A0\u5230\u753B\u5E03",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CloudDownload, { size: 13 }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
              "\u5BFC\u5165\u672A\u5165\u753B\u5E03 (",
              unplacedVisibleIds.length,
              ")"
            ] })
          ]
        }
      ) })
    ] });
  }
);

// src/ui/components/Inspector.tsx
var import_react5 = __toESM(require("react"), 1);

// src/ui/colors.ts
var ACCENT_COLORS = {
  slate: {
    label: "\u4E2D\u6027\u7070",
    accent: "#64748b",
    border: "rgba(100, 116, 139, 0.55)",
    bgSoft: "rgba(100, 116, 139, 0.08)",
    text: "#64748b"
  },
  blue: {
    label: "\u6D77\u6D0B\u84DD",
    accent: "#3b82f6",
    border: "rgba(59, 130, 246, 0.55)",
    bgSoft: "rgba(59, 130, 246, 0.08)",
    text: "#3b82f6"
  },
  violet: {
    label: "\u6781\u5149\u7D2B",
    accent: "#8b5cf6",
    border: "rgba(139, 92, 246, 0.55)",
    bgSoft: "rgba(139, 92, 246, 0.09)",
    text: "#8b5cf6"
  },
  emerald: {
    label: "\u7FE1\u7FE0\u7EFF",
    accent: "#10b981",
    border: "rgba(16, 185, 129, 0.55)",
    bgSoft: "rgba(16, 185, 129, 0.08)",
    text: "#10b981"
  },
  amber: {
    label: "\u7425\u73C0\u9EC4",
    accent: "#f59e0b",
    border: "rgba(245, 158, 11, 0.55)",
    bgSoft: "rgba(245, 158, 11, 0.09)",
    text: "#d97706"
  },
  rose: {
    label: "\u73CA\u745A\u7EA2",
    accent: "#f43f5e",
    border: "rgba(244, 63, 94, 0.55)",
    bgSoft: "rgba(244, 63, 94, 0.08)",
    text: "#f43f5e"
  },
  cyan: {
    label: "\u9752\u7A7A\u84DD",
    accent: "#06b6d4",
    border: "rgba(6, 182, 212, 0.55)",
    bgSoft: "rgba(6, 182, 212, 0.08)",
    text: "#0891b2"
  }
};
var ACCENT_COLOR_LIST = [
  "blue",
  "violet",
  "emerald",
  "amber",
  "rose",
  "cyan",
  "slate"
];
var NODE_STATUS_LIST = [
  { value: "none", label: "\u65E0\u72B6\u6001", color: "#94a3b8", bg: "rgba(148,163,184,0.14)" },
  { value: "todo", label: "\u5F85\u5904\u7406", color: "#64748b", bg: "rgba(100,116,139,0.16)" },
  { value: "in_progress", label: "\u8FDB\u884C\u4E2D", color: "#3b82f6", bg: "rgba(59,130,246,0.16)" },
  { value: "done", label: "\u5DF2\u5B8C\u6210", color: "#10b981", bg: "rgba(16,185,129,0.16)" },
  { value: "blocked", label: "\u963B\u585E\u4E2D", color: "#f43f5e", bg: "rgba(244,63,94,0.16)" }
];
function getStatusMeta(status) {
  return NODE_STATUS_LIST.find((s) => s.value === status) ?? NODE_STATUS_LIST[0];
}

// src/ui/components/Inspector.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var Inspector = import_react5.default.memo(
  ({
    canvas,
    selection,
    sessionsById,
    notes,
    onClose,
    onUpdateNote,
    onRenameSessionTitle,
    onUpdateCustomNode,
    onOpenSession,
    onRemoveNodes,
    onDetachNodeFromFrame,
    onUpdateFrame,
    onArrangeFrame,
    onUngroupFrame,
    onDeleteFrameWithNodes,
    onSelectNode,
    onUpdateEdge,
    onReverseEdge,
    onDeleteEdge,
    onWrapSelectedNodes,
    onCopyText
  }) => {
    const selectedSingleNode = selection.type === "nodes" && selection.ids.length === 1 ? canvas.nodes.find((n) => n.id === selection.ids[0]) : void 0;
    const activeSessionId = selection.type === "noteOnly" ? selection.sessionId : selectedSingleNode && !isCustomNode(selectedSingleNode) ? selectedSingleNode.sessionId ?? "" : "";
    const activeSessionInfo = activeSessionId ? getSessionTitleInfo(
      activeSessionId,
      notes[activeSessionId],
      sessionsById.get(activeSessionId)
    ) : null;
    const [titleDraft, setTitleDraft] = (0, import_react5.useState)(activeSessionInfo?.title ?? "");
    (0, import_react5.useEffect)(() => {
      setTitleDraft(activeSessionInfo?.title ?? "");
    }, [activeSessionId, activeSessionInfo?.title]);
    if (selectedSingleNode && isCustomNode(selectedSingleNode)) {
      const activeColor = selectedSingleNode.color ?? "amber";
      const activeStatus = selectedSingleNode.status ?? "none";
      const parentFrame = selectedSingleNode.frameId ? canvas.frames.find((f) => f.id === selectedSingleNode.frameId) : void 0;
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("aside", { className: "cf-inspector", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-header", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(FileText, { size: 14 }),
            "\u666E\u901A\u5361\u7247\u5C5E\u6027"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { className: "cf-mini-btn", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(X, { size: 14 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u5361\u7247\u6807\u9898" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "input",
              {
                className: "cf-input",
                placeholder: "\u4F8B\u5982\uFF1A\u67B6\u6784\u51B3\u7B56 / \u6838\u5FC3\u601D\u8DEF / \u5F85\u9A8C\u8BC1\u5047\u8BBE",
                value: selectedSingleNode.title ?? "",
                onChange: (e) => onUpdateCustomNode(selectedSingleNode.id, { title: e.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u5361\u7247\u5185\u5BB9 / \u601D\u8DEF\u5206\u6790" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "textarea",
              {
                className: "cf-textarea",
                style: { minHeight: 120 },
                placeholder: "\u81EA\u7531\u8BB0\u5F55\u5206\u6790\u8981\u70B9\u3001\u7ED3\u8BBA\u3001\u5206\u652F\u6761\u4EF6\u6216\u5F85\u529E...",
                value: selectedSingleNode.content ?? "",
                onChange: (e) => onUpdateCustomNode(selectedSingleNode.id, { content: e.target.value })
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-hint", children: "\u666E\u901A\u5361\u7247\u72EC\u7ACB\u4E8E DSH \u4F1A\u8BDD\uFF0C\u53EF\u81EA\u7531\u62D6\u62FD\u8C03\u6574\u5927\u5C0F\u3001\u7F16\u5165\u5E76\u884C\u5916\u6846\uFF0C\u5E76\u4E0E\u4EFB\u610F\u4F1A\u8BDD\u5361\u7247\u8FDE\u7EBF\u4E32\u8054\u3002" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u4EFB\u52A1\u72B6\u6001" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-filter-row", children: NODE_STATUS_LIST.map((st) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                className: `cf-chip ${activeStatus === st.value ? "cf-chip-active" : ""}`,
                style: activeStatus === st.value ? { background: st.bg, color: st.color, borderColor: st.color } : void 0,
                onClick: () => onUpdateCustomNode(selectedSingleNode.id, { status: st.value }),
                children: st.label
              },
              st.value
            )) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u5361\u7247\u989C\u8272" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-swatches", children: ACCENT_COLOR_LIST.map((c) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                className: `cf-swatch ${activeColor === c ? "cf-swatch-active" : ""}`,
                style: { background: ACCENT_COLORS[c].accent },
                title: ACCENT_COLORS[c].label,
                onClick: () => onUpdateCustomNode(selectedSingleNode.id, { color: c })
              },
              c
            )) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginTop: 4 }, children: [
            parentFrame && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline",
                style: { justifyContent: "center" },
                onClick: () => onDetachNodeFromFrame(selectedSingleNode.id),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Ungroup, { size: 13 }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
                    "\u79FB\u51FA\u5916\u6846\u300C",
                    parentFrame.title,
                    "\u300D"
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline cf-btn-danger",
                style: { justifyContent: "center" },
                onClick: () => onRemoveNodes([selectedSingleNode.id]),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Trash2, { size: 13 }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u5220\u9664\u6B64\u666E\u901A\u5361\u7247" })
                ]
              }
            )
          ] })
        ] })
      ] });
    }
    if (activeSessionId && activeSessionInfo) {
      const session = sessionsById.get(activeSessionId);
      const note = notes[activeSessionId];
      const activeColor = note?.color ?? "blue";
      const activeStatus = note?.status ?? "none";
      const parentFrame = selectedSingleNode?.frameId ? canvas.frames.find((f) => f.id === selectedSingleNode.frameId) : void 0;
      const commitTitle = () => {
        const trimmed = titleDraft.trim();
        if (trimmed && trimmed !== activeSessionInfo.title) {
          onRenameSessionTitle(activeSessionId, trimmed);
        } else if (!trimmed) {
          setTitleDraft(activeSessionInfo.title);
        }
      };
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("aside", { className: "cf-inspector", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-header", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(StickyNote, { size: 14 }),
            "\u5BF9\u8BDD\u5361\u7247\u5C5E\u6027"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { className: "cf-mini-btn", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(X, { size: 14 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
            "button",
            {
              className: "cf-btn cf-btn-primary",
              style: { justifyContent: "center" },
              onClick: () => onOpenSession(activeSessionId),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ExternalLink, { size: 13 }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u8DF3\u8F6C\u5230\u6B64 DSH \u5BF9\u8BDD" })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u5BF9\u8BDD\u540D\u79F0\uFF08\u6807\u9898\uFF09" }),
              activeSessionInfo.isCustomTitle && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "button",
                {
                  style: { fontSize: 11, color: "var(--cf-accent)" },
                  onClick: () => onUpdateNote(activeSessionId, { customTitle: "" }),
                  title: "\u6062\u590D\u663E\u793A DSH \u5B9E\u65F6\u6807\u9898",
                  children: "\u6062\u590D\u539F\u6807\u9898"
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "input",
              {
                className: "cf-input",
                placeholder: "\u8F93\u5165\u65B0\u7684\u5BF9\u8BDD\u540D\u79F0\uFF0C\u56DE\u8F66\u4FDD\u5B58",
                value: titleDraft,
                onChange: (e) => setTitleDraft(e.target.value),
                onBlur: commitTitle,
                onKeyDown: (e) => {
                  if (e.key === "Enter") e.target.blur();
                  if (e.key === "Escape") setTitleDraft(activeSessionInfo.title);
                }
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-hint", children: "\u4FEE\u6539\u540E\u5C06\u540C\u6B65\u91CD\u547D\u540D\u8BE5 DSH \u5BF9\u8BDD\uFF08\u53CC\u51FB\u753B\u5E03\u5361\u7247\u6807\u9898\u4E5F\u53EF\u76F4\u63A5\u4FEE\u6539\uFF09\u3002" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field-label", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u5907\u6CE8\uFF08\u663E\u793A\u5728\u6807\u9898\u4E0B\u65B9\uFF09" }),
              note?.note?.trim() && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "button",
                {
                  style: { fontSize: 11, color: "var(--cf-accent)" },
                  onClick: () => onUpdateNote(activeSessionId, { note: "" }),
                  children: "\u6E05\u7A7A\u5907\u6CE8"
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "textarea",
              {
                className: "cf-textarea",
                placeholder: "\u4F8B\u5982\uFF1A\u7B2C\u4E00\u9636\u6BB5\u4E86\u89E3\u9879\u76EE\u7ED3\u6784 / \u6392\u67E5\u767B\u5F55\u8D85\u65F6\u6839\u56E0...",
                value: note?.note ?? "",
                onChange: (e) => onUpdateNote(activeSessionId, { note: e.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u4EFB\u52A1\u72B6\u6001" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-filter-row", children: NODE_STATUS_LIST.map((st) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                className: `cf-chip ${activeStatus === st.value ? "cf-chip-active" : ""}`,
                style: activeStatus === st.value ? { background: st.bg, color: st.color, borderColor: st.color } : void 0,
                onClick: () => onUpdateNote(activeSessionId, { status: st.value }),
                children: st.label
              },
              st.value
            )) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u5361\u7247\u989C\u8272" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-swatches", children: ACCENT_COLOR_LIST.map((c) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                className: `cf-swatch ${activeColor === c ? "cf-swatch-active" : ""}`,
                style: { background: ACCENT_COLORS[c].accent },
                title: ACCENT_COLORS[c].label,
                onClick: () => onUpdateNote(activeSessionId, { color: c })
              },
              c
            )) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u539F\u59CB DSH \u4F1A\u8BDD\u4FE1\u606F" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-info-box", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-info-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "cf-info-key", children: "DSH \u6807\u9898" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "cf-info-val", children: activeSessionInfo.originalTitle })
              ] }),
              session?.workspaceTitle && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-info-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "cf-info-key", children: "\u5DE5\u4F5C\u533A" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "cf-info-val", children: session.workspaceTitle })
              ] }),
              session?.cwd && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-info-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "cf-info-key", children: "\u76EE\u5F55" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "cf-info-val", style: { color: "var(--cf-text-secondary)" }, children: session.cwd })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-info-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "cf-info-key", children: "\u8FD0\u884C\u72B6\u6001" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "cf-info-val", children: session?.running ? "\u8FD0\u884C\u4E2D" : "\u7A7A\u95F2" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-info-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "cf-info-key", children: "\u4F1A\u8BDD ID" }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "span",
                  {
                    className: "cf-info-val",
                    style: { display: "inline-flex", alignItems: "center", gap: 4 },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("code", { children: [
                        activeSessionId.slice(0, 10),
                        "\u2026"
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                        "button",
                        {
                          className: "cf-mini-btn",
                          style: { width: 20, height: 20 },
                          onClick: () => onCopyText(activeSessionId, "\u5DF2\u590D\u5236\u4F1A\u8BDD ID"),
                          title: "\u590D\u5236\u5B8C\u6574\u4F1A\u8BDD ID",
                          children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Copy, { size: 11 })
                        }
                      )
                    ]
                  }
                )
              ] })
            ] })
          ] }),
          selectedSingleNode && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginTop: 4 }, children: [
            parentFrame && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline",
                style: { justifyContent: "center" },
                onClick: () => onDetachNodeFromFrame(selectedSingleNode.id),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Ungroup, { size: 13 }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
                    "\u79FB\u51FA\u5916\u6846\u300C",
                    parentFrame.title,
                    "\u300D"
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline cf-btn-danger",
                style: { justifyContent: "center" },
                onClick: () => onRemoveNodes([selectedSingleNode.id]),
                title: "\u4EC5\u4ECE\u5F53\u524D\u753B\u5E03\u79FB\u9664\uFF0C\u4E0D\u4F1A\u5220\u9664 DSH \u4E2D\u7684\u771F\u5B9E\u4F1A\u8BDD",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Trash2, { size: 13 }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u4ECE\u753B\u5E03\u79FB\u9664\u5361\u7247" })
                ]
              }
            )
          ] })
        ] })
      ] });
    }
    if (selection.type === "nodes" && selection.ids.length > 1) {
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("aside", { className: "cf-inspector", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-header", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
            "\u5DF2\u9009\u4E2D ",
            selection.ids.length,
            " \u4E2A\u5361\u7247"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { className: "cf-mini-btn", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(X, { size: 14 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field-hint", children: [
            "\u5C06\u8FD9\u4E9B\u5E76\u5217\u7684\u5361\u7247\u5957\u5165\u540C\u4E00\u4E2A",
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "\u5E76\u884C\u5916\u6846\u5206\u7EC4" }),
            "\u540E\uFF0C\u5C31\u53EF\u4EE5\u628A\u5B83\u4EEC\u4F5C\u4E3A\u4E00\u4E2A\u6574\u4F53\uFF0C\u5BF9\u5916\u4E32\u8054\u4E0A\u4E0B\u6E38\u8282\u70B9\u3002"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "button",
            {
              className: "cf-btn cf-btn-primary",
              style: { justifyContent: "center" },
              onClick: onWrapSelectedNodes,
              children: "\u5957\u4E0A\u5E76\u884C\u5916\u6846 (G)"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
            "button",
            {
              className: "cf-btn cf-btn-outline cf-btn-danger",
              style: { justifyContent: "center" },
              onClick: () => onRemoveNodes(selection.ids),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Trash2, { size: 13 }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u4ECE\u753B\u5E03\u79FB\u9664\u6240\u9009\u5361\u7247" })
              ]
            }
          )
        ] })
      ] });
    }
    if (selection.type === "frame") {
      const frame = canvas.frames.find((f) => f.id === selection.id);
      if (!frame) return null;
      const members = canvas.nodes.filter((n) => n.frameId === frame.id);
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("aside", { className: "cf-inspector", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-header", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u5E76\u884C\u5916\u6846\u5206\u7EC4" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { className: "cf-mini-btn", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(X, { size: 14 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u5916\u6846\u6807\u9898\uFF08\u9636\u6BB5\u540D\u79F0\uFF09" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "input",
              {
                className: "cf-input",
                placeholder: "\u4F8B\u5982\uFF1A\u9636\u6BB5 2\uFF1A\u5E76\u884C\u6392\u67E5\u95EE\u9898",
                value: frame.title,
                onChange: (e) => onUpdateFrame(frame.id, { title: e.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u9636\u6BB5\u5907\u6CE8" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "textarea",
              {
                className: "cf-textarea",
                placeholder: "\u63CF\u8FF0\u8FD9\u7EC4\u5E76\u884C\u5361\u7247\u5171\u540C\u89E3\u51B3\u7684\u76EE\u6807...",
                value: frame.note ?? "",
                onChange: (e) => onUpdateFrame(frame.id, { note: e.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u5916\u6846\u989C\u8272" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-swatches", children: ACCENT_COLOR_LIST.map((c) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                className: `cf-swatch ${frame.color === c ? "cf-swatch-active" : ""}`,
                style: { background: ACCENT_COLORS[c].accent },
                title: ACCENT_COLORS[c].label,
                onClick: () => onUpdateFrame(frame.id, { color: c })
              },
              c
            )) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u5916\u6846\u5185\u5E03\u5C40" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                "button",
                {
                  className: "cf-btn cf-btn-outline",
                  style: { flex: 1, justifyContent: "center" },
                  onClick: () => onArrangeFrame(frame.id, "vertical"),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Rows2, { size: 13 }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u7EB5\u5411\u6392\u5217" })
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                "button",
                {
                  className: "cf-btn cf-btn-outline",
                  style: { flex: 1, justifyContent: "center" },
                  onClick: () => onArrangeFrame(frame.id, "horizontal"),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Columns2, { size: 13 }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u6A2A\u5411\u6392\u5217" })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline",
                style: { justifyContent: "center" },
                onClick: () => onUpdateFrame(frame.id, { collapsed: !frame.collapsed }),
                children: [
                  frame.collapsed ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ChevronRight, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ChevronDown, { size: 14 }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: frame.collapsed ? "\u5C55\u5F00\u5916\u6846\u5185\u5361\u7247" : "\u6298\u53E0\u4E3A\u7D27\u51D1\u9636\u6BB5\u5757" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field-label", children: [
              "\u5305\u542B\u7684\u5E76\u884C\u5361\u7247 (",
              members.length,
              ")"
            ] }),
            members.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-hint", children: "\u62D6\u62FD\u4EFB\u610F\u5361\u7247\u5230\u6B64\u6846\u5185\u5373\u53EF\u52A0\u5165\u5206\u7EC4\uFF0C\u5E76\u53EF\u4ECE\u5916\u6846\u56DB\u8FB9\u7684\u8FDE\u63A5\u70B9\u62C9\u7EBF\u4E32\u8054\u4E0A\u4E0B\u6E38\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 5 }, children: members.map((m) => {
              const info = getNodeDisplayInfo(m, notes, sessionsById);
              return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                "div",
                {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                    padding: "6px 8px",
                    borderRadius: 7,
                    background: "var(--cf-bg-tertiary)",
                    cursor: "pointer"
                  },
                  onClick: () => onSelectNode(m.id),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      "span",
                      {
                        style: {
                          fontSize: 12,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap"
                        },
                        children: info.title
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                      "button",
                      {
                        className: "cf-mini-btn",
                        style: { width: 20, height: 20 },
                        onClick: (e) => {
                          e.stopPropagation();
                          onDetachNodeFromFrame(m.id);
                        },
                        title: "\u79FB\u51FA\u5916\u6846",
                        children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(X, { size: 11 })
                      }
                    )
                  ]
                },
                m.id
              );
            }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginTop: 4 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline",
                style: { justifyContent: "center" },
                onClick: () => onUngroupFrame(frame.id),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Ungroup, { size: 13 }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u89E3\u6563\u5916\u6846\uFF08\u4FDD\u7559\u5361\u7247\uFF09" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline cf-btn-danger",
                style: { justifyContent: "center" },
                onClick: () => onDeleteFrameWithNodes(frame.id),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Trash2, { size: 13 }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u5220\u9664\u5916\u6846\u53CA\u6846\u5185\u5361\u7247" })
                ]
              }
            )
          ] })
        ] })
      ] });
    }
    if (selection.type === "edge") {
      const edge = canvas.edges.find((e) => e.id === selection.id);
      if (!edge) return null;
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("aside", { className: "cf-inspector", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-header", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u6D41\u7A0B\u8FDE\u7EBF\u5C5E\u6027" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { className: "cf-mini-btn", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(X, { size: 14 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u8FDE\u7EBF\u6807\u7B7E\uFF08\u53EF\u9009\uFF09" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "input",
              {
                className: "cf-input",
                placeholder: "\u4F8B\u5982\uFF1A\u62C6\u5206\u5E76\u884C / \u6C47\u603B\u7ED3\u679C / \u4E0B\u4E00\u6B65",
                value: edge.label ?? "",
                onChange: (e) => onUpdateEdge(edge.id, { label: e.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-field-label", children: "\u7EBF\u6761\u6837\u5F0F" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "button",
                {
                  className: `cf-chip ${edge.style !== "dashed" ? "cf-chip-active" : ""}`,
                  onClick: () => onUpdateEdge(edge.id, { style: "solid" }),
                  children: "\u5B9E\u7EBF\uFF08\u4E3B\u6D41\u7A0B\uFF09"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "button",
                {
                  className: `cf-chip ${edge.style === "dashed" ? "cf-chip-active" : ""}`,
                  onClick: () => onUpdateEdge(edge.id, { style: "dashed" }),
                  children: "\u865A\u7EBF\uFF08\u53C2\u8003/\u4F9D\u8D56\uFF09"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline",
                style: { justifyContent: "center" },
                onClick: () => onReverseEdge(edge.id),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ArrowLeftRight, { size: 13 }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u53CD\u8F6C\u7BAD\u5934\u65B9\u5411" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline cf-btn-danger",
                style: { justifyContent: "center" },
                onClick: () => onDeleteEdge(edge.id),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Trash2, { size: 13 }),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u5220\u9664\u8FDE\u7EBF" })
                ]
              }
            )
          ] })
        ] })
      ] });
    }
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("aside", { className: "cf-inspector", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-inspector-header", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u5C5E\u6027\u4E0E\u64CD\u4F5C\u6307\u5357" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { className: "cf-mini-btn", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(X, { size: 14 }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "cf-inspector-body", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-info-box", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { fontWeight: 600, marginBottom: 4 }, children: "\u5FEB\u6377\u64CD\u4F5C" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field-hint", children: [
          "\u2022 ",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "\u6EDA\u8F6E" }),
          "\u76F4\u63A5\u7F29\u653E\u753B\u5E03\uFF0C",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "\u5DE6\u952E\u62D6\u62FD\u7A7A\u767D\u5904" }),
          "\u5E73\u79FB\u753B\u5E03"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field-hint", children: [
          "\u2022 \u6309\u4F4F ",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "Shift + \u62D6\u62FD" }),
          "\uFF08\u6216\u5DE6\u4E0B\u89D2\u300C\u6846\u9009 V\u300D\uFF09\u6846\u9009\u591A\u4E2A\u5361\u7247"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field-hint", children: [
          "\u2022 \u6309 ",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "N" }),
          " \u6216\u70B9\u300C\u666E\u901A\u5361\u7247\u300D\u6DFB\u52A0\u81EA\u5B9A\u4E49\u601D\u8DEF\u5361\u7247\uFF0C\u53EF\u81EA\u7531\u5199\u5185\u5BB9\u548C\u62C9\u7EBF"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field-hint", children: [
          "\u2022 ",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "\u53CC\u51FB\u5361\u7247\u6807\u9898" }),
          "\u4FEE\u6539\u5BF9\u8BDD/\u5361\u7247\u540D\u79F0\uFF1B\u70B9\u51FB\u6807\u9898\u4E0B\u65B9\u533A\u57DF\u586B\u5199",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "\u5907\u6CE8" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field-hint", children: [
          "\u2022 \u6846\u9009\u591A\u4E2A\u5E76\u884C\u5361\u7247\u540E\u6309 ",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "G" }),
          " \u5957\u5165\u5916\u6846\uFF0C\u4ECE\u5916\u6846\u8FB9\u7F18\u5706\u70B9\u62C9\u7EBF\u4E32\u8054"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "cf-field-hint", children: [
          "\u2022 \u8DF3\u8F6C\u5230 DSH \u5BF9\u8BDD\u540E\uFF0C\u70B9\u5BF9\u8BDD\u53F3\u4E0A\u89D2",
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: "\u300C\u8FD4\u56DE\u753B\u5E03 \xD7\u300D" }),
          "\u5373\u53EF\u4E00\u952E\u56DE\u5230\u753B\u5E03"
        ] })
      ] }) })
    ] });
  }
);

// src/ui/components/FlowCanvas.tsx
var import_react6 = require("react");

// src/ui/geometry.ts
var DEFAULT_NODE_WIDTH = 248;
var DEFAULT_NODE_HEIGHT = 116;
var COLLAPSED_FRAME_HEIGHT = 76;
var FRAME_HEADER_HEIGHT = 46;
var FRAME_PADDING = 22;
function getEffectiveFrameRect(frame) {
  return {
    x: frame.x,
    y: frame.y,
    width: frame.width,
    height: frame.collapsed ? COLLAPSED_FRAME_HEIGHT : frame.height
  };
}
function buildEndpointIndex(canvas) {
  const nodes = /* @__PURE__ */ new Map();
  const frames = /* @__PURE__ */ new Map();
  for (const n of canvas.nodes) nodes.set(n.id, n);
  for (const f of canvas.frames) frames.set(f.id, f);
  return { nodes, frames };
}
function getEndpointRectIndexed(index, type, id) {
  if (type === "node") {
    const node = index.nodes.get(id);
    if (!node) return null;
    if (node.frameId) {
      const frame2 = index.frames.get(node.frameId);
      if (frame2?.collapsed) return getEffectiveFrameRect(frame2);
    }
    return { x: node.x, y: node.y, width: node.width, height: node.height };
  }
  const frame = index.frames.get(id);
  if (!frame) return null;
  return getEffectiveFrameRect(frame);
}
function getEndpointRect(canvas, type, id) {
  if (type === "node") {
    const node = canvas.nodes.find((n) => n.id === id);
    if (!node) return null;
    if (node.frameId) {
      const frame2 = canvas.frames.find((f) => f.id === node.frameId);
      if (frame2?.collapsed) {
        return getEffectiveFrameRect(frame2);
      }
    }
    return { x: node.x, y: node.y, width: node.width, height: node.height };
  }
  const frame = canvas.frames.find((f) => f.id === id);
  if (!frame) return null;
  return getEffectiveFrameRect(frame);
}
function getPortPosition(rect, port) {
  switch (port) {
    case "top":
      return { x: rect.x + rect.width / 2, y: rect.y };
    case "right":
      return { x: rect.x + rect.width, y: rect.y + rect.height / 2 };
    case "bottom":
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height };
    case "left":
      return { x: rect.x, y: rect.y + rect.height / 2 };
  }
}
function getPortNormal(port) {
  switch (port) {
    case "top":
      return { x: 0, y: -1 };
    case "right":
      return { x: 1, y: 0 };
    case "bottom":
      return { x: 0, y: 1 };
    case "left":
      return { x: -1, y: 0 };
  }
}
function getBezierPath(start, startPort, end, targetPort) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy);
  const offset = Math.max(42, Math.min(180, dist * 0.42));
  const n1 = getPortNormal(startPort);
  const n2 = getPortNormal(targetPort);
  const c1x = start.x + n1.x * offset;
  const c1y = start.y + n1.y * offset;
  const c2x = end.x + n2.x * offset;
  const c2y = end.y + n2.y * offset;
  const d = `M ${start.x} ${start.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${end.x} ${end.y}`;
  const midX = 0.125 * start.x + 0.375 * c1x + 0.375 * c2x + 0.125 * end.x;
  const midY = 0.125 * start.y + 0.375 * c1y + 0.375 * c2y + 0.125 * end.y;
  return { d, mid: { x: midX, y: midY } };
}
function pickClosestPort(targetRect, fromPoint) {
  const ports = ["left", "right", "top", "bottom"];
  let best = "left";
  let bestDist = Infinity;
  for (const port of ports) {
    const pos = getPortPosition(targetRect, port);
    const d = Math.hypot(pos.x - fromPoint.x, pos.y - fromPoint.y);
    if (d < bestDist) {
      bestDist = d;
      best = port;
    }
  }
  return best;
}
function computeFrameBoundsForNodes(nodes) {
  if (nodes.length === 0) {
    return { x: 120, y: 120, width: 320, height: 220 };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of nodes) {
    minX = Math.min(minX, n.x);
    minY = Math.min(minY, n.y);
    maxX = Math.max(maxX, n.x + n.width);
    maxY = Math.max(maxY, n.y + n.height);
  }
  return {
    x: Math.round(minX - FRAME_PADDING),
    y: Math.round(minY - FRAME_HEADER_HEIGHT - 12),
    width: Math.max(296, Math.round(maxX - minX + FRAME_PADDING * 2)),
    height: Math.max(180, Math.round(maxY - minY + FRAME_HEADER_HEIGHT + FRAME_PADDING + 12))
  };
}
function expandFrameToContainNode(frame, node) {
  const minLeft = frame.x + FRAME_PADDING;
  const minTop = frame.y + FRAME_HEADER_HEIGHT + 8;
  const maxRight = frame.x + frame.width - FRAME_PADDING;
  const maxBottom = frame.y + frame.height - FRAME_PADDING;
  let x = frame.x;
  let y = frame.y;
  let right = frame.x + frame.width;
  let bottom = frame.y + frame.height;
  if (node.x < minLeft) x = node.x - FRAME_PADDING;
  if (node.y < minTop) y = node.y - FRAME_HEADER_HEIGHT - 8;
  if (node.x + node.width > maxRight) right = node.x + node.width + FRAME_PADDING;
  if (node.y + node.height > maxBottom) bottom = node.y + node.height + FRAME_PADDING;
  return {
    ...frame,
    x: Math.round(x),
    y: Math.round(y),
    width: Math.max(296, Math.round(right - x)),
    height: Math.max(176, Math.round(bottom - y))
  };
}
function arrangeFrameMembers(frame, members, direction = "vertical") {
  if (members.length === 0) {
    return { frame, nodes: [] };
  }
  const gap = 18;
  const sorted = [...members].sort(
    (a, b) => direction === "vertical" ? a.y - b.y || a.x - b.x : a.x - b.x || a.y - b.y
  );
  let cursorX = frame.x + FRAME_PADDING;
  let cursorY = frame.y + FRAME_HEADER_HEIGHT + 12;
  let maxW = 0;
  let maxH = 0;
  const updatedNodes = sorted.map((node) => {
    const placed = {
      ...node,
      x: Math.round(cursorX),
      y: Math.round(cursorY),
      frameId: frame.id
    };
    if (direction === "vertical") {
      cursorY += node.height + gap;
      maxW = Math.max(maxW, node.width);
    } else {
      cursorX += node.width + gap;
      maxH = Math.max(maxH, node.height);
    }
    return placed;
  });
  const width = direction === "vertical" ? Math.max(296, maxW + FRAME_PADDING * 2) : Math.max(296, cursorX - gap - frame.x + FRAME_PADDING);
  const height = direction === "vertical" ? Math.max(176, cursorY - gap - frame.y + FRAME_PADDING) : Math.max(176, FRAME_HEADER_HEIGHT + 12 + maxH + FRAME_PADDING);
  return {
    frame: {
      ...frame,
      width: Math.round(width),
      height: Math.round(height),
      collapsed: false
    },
    nodes: updatedNodes
  };
}
function findContainingFrame(node, frames) {
  const cx = node.x + node.width / 2;
  const cy = node.y + node.height / 2;
  let best = null;
  let bestArea = Infinity;
  for (const frame of frames) {
    if (frame.collapsed) continue;
    if (cx >= frame.x && cx <= frame.x + frame.width && cy >= frame.y && cy <= frame.y + frame.height) {
      const area = frame.width * frame.height;
      if (area < bestArea) {
        bestArea = area;
        best = frame;
      }
    }
  }
  return best;
}
function computeTopologicalRanks(nodeIds, edges) {
  const idSet = new Set(nodeIds);
  const adj = /* @__PURE__ */ new Map();
  const inDeg = /* @__PURE__ */ new Map();
  for (const id of nodeIds) {
    adj.set(id, []);
    inDeg.set(id, 0);
  }
  for (const e of edges) {
    if (!idSet.has(e.source) || !idSet.has(e.target) || e.source === e.target) continue;
    adj.get(e.source).push({ id: e.id, target: e.target });
    inDeg.set(e.target, (inDeg.get(e.target) ?? 0) + 1);
  }
  const startOrder = [...nodeIds].sort((a, b) => (inDeg.get(a) ?? 0) - (inDeg.get(b) ?? 0));
  const state = /* @__PURE__ */ new Map();
  const backEdgeIds = /* @__PURE__ */ new Set();
  const dfs = (u) => {
    state.set(u, 1);
    for (const edge of adj.get(u) ?? []) {
      const st = state.get(edge.target) ?? 0;
      if (st === 1) {
        backEdgeIds.add(edge.id);
      } else if (st === 0) {
        dfs(edge.target);
      }
    }
    state.set(u, 2);
  };
  for (const id of startOrder) {
    if ((state.get(id) ?? 0) === 0) dfs(id);
  }
  const dagAdj = /* @__PURE__ */ new Map();
  const dagInDeg = /* @__PURE__ */ new Map();
  for (const id of nodeIds) {
    dagAdj.set(id, /* @__PURE__ */ new Set());
    dagInDeg.set(id, 0);
  }
  for (const e of edges) {
    if (backEdgeIds.has(e.id)) continue;
    if (!idSet.has(e.source) || !idSet.has(e.target) || e.source === e.target) continue;
    if (!dagAdj.get(e.source).has(e.target)) {
      dagAdj.get(e.source).add(e.target);
      dagInDeg.set(e.target, (dagInDeg.get(e.target) ?? 0) + 1);
    }
  }
  const ranks = /* @__PURE__ */ new Map();
  const queue = [];
  for (const id of nodeIds) {
    ranks.set(id, 0);
    if ((dagInDeg.get(id) ?? 0) === 0) {
      queue.push(id);
    }
  }
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    const r = ranks.get(u) ?? 0;
    for (const v of dagAdj.get(u) ?? []) {
      ranks.set(v, Math.max(ranks.get(v) ?? 0, r + 1));
      const nextIn = (dagInDeg.get(v) ?? 1) - 1;
      dagInDeg.set(v, nextIn);
      if (nextIn === 0) queue.push(v);
    }
  }
  return { ranks, backEdgeIds };
}
function layoutFrameSubgraph(frame, members, allEdges) {
  const edgePortOverrides = /* @__PURE__ */ new Map();
  if (members.length === 0) {
    return { frame, nodes: [], edgePortOverrides };
  }
  const memberIds = new Set(members.map((m) => m.id));
  const internalEdges = allEdges.filter(
    (e) => e.sourceType === "node" && e.targetType === "node" && memberIds.has(e.sourceId) && memberIds.has(e.targetId) && e.sourceId !== e.targetId
  );
  if (internalEdges.length === 0) {
    const arranged = arrangeFrameMembers(frame, members, "vertical");
    return {
      frame: { ...arranged.frame, collapsed: frame.collapsed },
      nodes: arranged.nodes,
      edgePortOverrides
    };
  }
  const sortedMembers = [...members].sort((a, b) => a.y - b.y || a.x - b.x);
  const memberById = new Map(sortedMembers.map((m) => [m.id, m]));
  const { ranks } = computeTopologicalRanks(
    sortedMembers.map((m) => m.id),
    internalEdges.map((e) => ({ id: e.id, source: e.sourceId, target: e.targetId }))
  );
  const rowsMap = /* @__PURE__ */ new Map();
  for (const m of sortedMembers) {
    const r = ranks.get(m.id) ?? 0;
    if (!rowsMap.has(r)) rowsMap.set(r, []);
    rowsMap.get(r).push(m);
  }
  const sortedRanks = Array.from(rowsMap.keys()).sort((a, b) => a - b);
  const colGap = 44;
  const rowGap = 62;
  const colIndexById = /* @__PURE__ */ new Map();
  const parentsById = /* @__PURE__ */ new Map();
  for (const e of internalEdges) {
    const sr = ranks.get(e.sourceId) ?? 0;
    const tr = ranks.get(e.targetId) ?? 0;
    if (tr > sr) {
      if (!parentsById.has(e.targetId)) parentsById.set(e.targetId, []);
      parentsById.get(e.targetId).push(e.sourceId);
    }
  }
  const orderedRows = [];
  for (const r of sortedRanks) {
    const row = [...rowsMap.get(r)];
    row.sort((a, b) => {
      const pa = parentsById.get(a.id) ?? [];
      const pb = parentsById.get(b.id) ?? [];
      const avgA = pa.length > 0 ? pa.reduce((s, id) => s + (colIndexById.get(id) ?? 0), 0) / pa.length : a.x;
      const avgB = pb.length > 0 ? pb.reduce((s, id) => s + (colIndexById.get(id) ?? 0), 0) / pb.length : b.x;
      return avgA - avgB || a.x - b.x;
    });
    row.forEach((n, idx) => colIndexById.set(n.id, idx));
    orderedRows.push(row);
  }
  const rowWidths = orderedRows.map(
    (row) => row.reduce((sum, n) => sum + n.width, 0) + Math.max(0, row.length - 1) * colGap
  );
  const maxRowWidth = Math.max(252, ...rowWidths);
  const innerLeft = frame.x + FRAME_PADDING;
  let cursorY = frame.y + FRAME_HEADER_HEIGHT + 16;
  const placedNodes = [];
  const placedById = /* @__PURE__ */ new Map();
  orderedRows.forEach((row, rowIdx) => {
    const rowW = rowWidths[rowIdx];
    let cursorX = innerLeft + Math.round((maxRowWidth - rowW) / 2);
    let maxRowH = 0;
    for (const node of row) {
      const placed = {
        ...node,
        x: Math.round(cursorX),
        y: Math.round(cursorY),
        frameId: frame.id
      };
      placedNodes.push(placed);
      placedById.set(placed.id, placed);
      cursorX += node.width + colGap;
      maxRowH = Math.max(maxRowH, node.height);
    }
    cursorY += maxRowH + rowGap;
  });
  const frameWidth = Math.max(296, Math.round(maxRowWidth + FRAME_PADDING * 2));
  const frameHeight = Math.max(
    180,
    Math.round(cursorY - rowGap - frame.y + FRAME_PADDING + 4)
  );
  for (const e of internalEdges) {
    const sr = ranks.get(e.sourceId) ?? 0;
    const tr = ranks.get(e.targetId) ?? 0;
    if (tr > sr) {
      edgePortOverrides.set(e.id, { sourcePort: "bottom", targetPort: "top" });
    } else if (tr === sr) {
      const sn = placedById.get(e.sourceId) ?? memberById.get(e.sourceId);
      const tn = placedById.get(e.targetId) ?? memberById.get(e.targetId);
      if (sn && tn && tn.x >= sn.x) {
        edgePortOverrides.set(e.id, { sourcePort: "right", targetPort: "left" });
      } else {
        edgePortOverrides.set(e.id, { sourcePort: "left", targetPort: "right" });
      }
    } else {
      edgePortOverrides.set(e.id, { sourcePort: "right", targetPort: "right" });
    }
  }
  return {
    frame: {
      ...frame,
      width: frameWidth,
      height: frameHeight,
      collapsed: frame.collapsed
    },
    nodes: placedNodes,
    edgePortOverrides
  };
}
function autoLayoutCanvas(canvas) {
  const nextFramesMap = /* @__PURE__ */ new Map();
  const nextNodesMap = /* @__PURE__ */ new Map();
  const internalEdgePorts = /* @__PURE__ */ new Map();
  for (const n of canvas.nodes) nextNodesMap.set(n.id, { ...n });
  for (const f of canvas.frames) {
    const members = canvas.nodes.filter((n) => n.frameId === f.id);
    if (members.length > 0) {
      const arranged = layoutFrameSubgraph(f, members, canvas.edges);
      nextFramesMap.set(f.id, arranged.frame);
      for (const m of arranged.nodes) nextNodesMap.set(m.id, m);
      for (const [edgeId, ports] of arranged.edgePortOverrides) {
        internalEdgePorts.set(edgeId, ports);
      }
    } else {
      nextFramesMap.set(f.id, { ...f });
    }
  }
  const items = [];
  for (const f of nextFramesMap.values()) {
    const rect = getEffectiveFrameRect(f);
    items.push({
      key: `frame:${f.id}`,
      kind: "frame",
      id: f.id,
      width: rect.width,
      height: rect.height
    });
  }
  for (const n of nextNodesMap.values()) {
    if (n.frameId && nextFramesMap.has(n.frameId)) continue;
    items.push({
      key: `node:${n.id}`,
      kind: "node",
      id: n.id,
      width: n.width,
      height: n.height
    });
  }
  const resolveStageKey = (type, id) => {
    if (type === "frame") {
      return nextFramesMap.has(id) ? `frame:${id}` : null;
    }
    const n = nextNodesMap.get(id);
    if (!n) return null;
    if (n.frameId && nextFramesMap.has(n.frameId)) {
      return `frame:${n.frameId}`;
    }
    return `node:${n.id}`;
  };
  const stageEdges = [];
  for (const edge of canvas.edges) {
    const src = resolveStageKey(edge.sourceType, edge.sourceId);
    const dst = resolveStageKey(edge.targetType, edge.targetId);
    if (!src || !dst || src === dst) continue;
    stageEdges.push({ id: edge.id, source: src, target: dst });
  }
  const { ranks: rank } = computeTopologicalRanks(
    items.map((it) => it.key),
    stageEdges
  );
  const columns = /* @__PURE__ */ new Map();
  for (const item of items) {
    const col = rank.get(item.key) ?? 0;
    if (!columns.has(col)) columns.set(col, []);
    columns.get(col).push(item);
  }
  const sortedRanks = Array.from(columns.keys()).sort((a, b) => a - b);
  const colGap = 110;
  const rowGap = 36;
  let currentX = 80;
  const colHeights = sortedRanks.map((colRank) => {
    const colItems = columns.get(colRank);
    return colItems.reduce((sum, it) => sum + it.height, 0) + Math.max(0, colItems.length - 1) * rowGap;
  });
  const maxColHeight = Math.max(240, ...colHeights);
  sortedRanks.forEach((colRank, colIdx) => {
    const colItems = columns.get(colRank);
    const totalHeight = colHeights[colIdx];
    let currentY = Math.round(60 + (maxColHeight - totalHeight) / 2);
    let maxColWidth = 0;
    for (const it of colItems) {
      if (it.kind === "frame") {
        const frame = nextFramesMap.get(it.id);
        const dx = Math.round(currentX - frame.x);
        const dy = Math.round(currentY - frame.y);
        frame.x = Math.round(currentX);
        frame.y = Math.round(currentY);
        for (const n of nextNodesMap.values()) {
          if (n.frameId === frame.id) {
            n.x = Math.round(n.x + dx);
            n.y = Math.round(n.y + dy);
          }
        }
      } else {
        const node = nextNodesMap.get(it.id);
        node.x = Math.round(currentX);
        node.y = Math.round(currentY);
      }
      currentY += it.height + rowGap;
      maxColWidth = Math.max(maxColWidth, it.width);
    }
    currentX += maxColWidth + colGap;
  });
  const laidOutCanvas = {
    ...canvas,
    nodes: Array.from(nextNodesMap.values()),
    frames: Array.from(nextFramesMap.values())
  };
  const endpointIdx = buildEndpointIndex(laidOutCanvas);
  const nextEdges = canvas.edges.map((e) => {
    const internalOverride = internalEdgePorts.get(e.id);
    if (internalOverride) {
      return {
        ...e,
        sourcePort: internalOverride.sourcePort,
        targetPort: internalOverride.targetPort
      };
    }
    const srcRect = getEndpointRectIndexed(endpointIdx, e.sourceType, e.sourceId);
    const dstRect = getEndpointRectIndexed(endpointIdx, e.targetType, e.targetId);
    if (!srcRect || !dstRect) return e;
    const srcCx = srcRect.x + srcRect.width / 2;
    const dstCx = dstRect.x + dstRect.width / 2;
    const srcCy = srcRect.y + srcRect.height / 2;
    const dstCy = dstRect.y + dstRect.height / 2;
    if (dstCx >= srcCx + 40) {
      return { ...e, sourcePort: "right", targetPort: "left" };
    }
    if (srcCx >= dstCx + 40) {
      return { ...e, sourcePort: "left", targetPort: "right" };
    }
    if (dstCy >= srcCy) {
      return { ...e, sourcePort: "bottom", targetPort: "top" };
    }
    return { ...e, sourcePort: "top", targetPort: "bottom" };
  });
  return {
    ...laidOutCanvas,
    edges: nextEdges,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}

// src/ui/components/FlowCanvas.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var PORTS = ["top", "right", "bottom", "left"];
function crispViewport(vp) {
  let zoom = Math.round(Math.max(0.2, Math.min(2.5, vp.zoom)) * 100) / 100;
  if (Math.abs(zoom - 1) <= 0.02) zoom = 1;
  return {
    x: Math.round(vp.x),
    y: Math.round(vp.y),
    zoom
  };
}
var FlowCanvas = ({
  canvas,
  viewportVersion,
  sessionsById,
  notes,
  selection,
  unplacedCount,
  onSelect,
  onViewportCommit,
  onCommitCanvas,
  onRenameSessionTitle,
  onUpdateNoteText,
  onUpdateCustomNode,
  onCreateCustomNodeAt,
  onOpenSession,
  onWrapSelectedNodes,
  onWrapNodeIds,
  onCreateFrameAt,
  onRemoveNodes,
  onDetachNodeFromFrame,
  onArrangeFrame,
  onUngroupFrame,
  onDeleteFrameWithNodes,
  onUpdateEdge,
  onReverseEdge,
  onDeleteEdge,
  onDropSession,
  onImportAllUnplaced,
  onAutoLayout,
  onFitView,
  containerRef
}) => {
  const [mode, setMode] = (0, import_react6.useState)("pan");
  const [spacePressed, setSpacePressed] = (0, import_react6.useState)(false);
  const [shiftPressed, setShiftPressed] = (0, import_react6.useState)(false);
  const [isPanning, setIsPanning] = (0, import_react6.useState)(false);
  const [connecting, setConnecting] = (0, import_react6.useState)(null);
  const [marquee, setMarquee] = (0, import_react6.useState)(null);
  const [dropTargetFrameId, setDropTargetFrameId] = (0, import_react6.useState)(null);
  const [hoveredEndpoint, setHoveredEndpoint] = (0, import_react6.useState)(
    null
  );
  const [contextMenu, setContextMenu] = (0, import_react6.useState)(null);
  const [liveViewport, setLiveViewport] = (0, import_react6.useState)(
    () => crispViewport(canvas.viewport)
  );
  const viewportRef = (0, import_react6.useRef)(crispViewport(canvas.viewport));
  const commitTimerRef = (0, import_react6.useRef)(null);
  const rafViewportRef = (0, import_react6.useRef)(null);
  const pendingViewportRef = (0, import_react6.useRef)(null);
  (0, import_react6.useEffect)(() => {
    const snapped = crispViewport(canvas.viewport);
    viewportRef.current = snapped;
    setLiveViewport(snapped);
  }, [canvas.id, viewportVersion]);
  const scheduleViewportCommit = (0, import_react6.useCallback)(
    (vp2, immediate = false) => {
      if (commitTimerRef.current) {
        window.clearTimeout(commitTimerRef.current);
        commitTimerRef.current = null;
      }
      if (immediate) {
        onViewportCommit(crispViewport(vp2));
      } else {
        commitTimerRef.current = window.setTimeout(() => {
          commitTimerRef.current = null;
          onViewportCommit(crispViewport(viewportRef.current));
        }, 320);
      }
    },
    [onViewportCommit]
  );
  const updateLiveViewport = (0, import_react6.useCallback)((vp2) => {
    const snapped = crispViewport(vp2);
    viewportRef.current = snapped;
    pendingViewportRef.current = snapped;
    if (rafViewportRef.current === null) {
      rafViewportRef.current = window.requestAnimationFrame(() => {
        rafViewportRef.current = null;
        if (pendingViewportRef.current) {
          setLiveViewport(pendingViewportRef.current);
        }
      });
    }
  }, []);
  (0, import_react6.useEffect)(() => {
    return () => {
      if (rafViewportRef.current !== null) window.cancelAnimationFrame(rafViewportRef.current);
      if (commitTimerRef.current !== null) window.clearTimeout(commitTimerRef.current);
    };
  }, []);
  const [draggingNodeOffsets, setDraggingNodeOffsets] = (0, import_react6.useState)({});
  const [draggingFrameOffset, setDraggingFrameOffset] = (0, import_react6.useState)(null);
  const [resizingFrame, setResizingFrame] = (0, import_react6.useState)(null);
  const [resizingNode, setResizingNode] = (0, import_react6.useState)(null);
  const [editingTitleNodeId, setEditingTitleNodeId] = (0, import_react6.useState)(null);
  const [editingTitleDraft, setEditingTitleDraft] = (0, import_react6.useState)("");
  const [editingRemarkNodeId, setEditingRemarkNodeId] = (0, import_react6.useState)(null);
  const [editingRemarkDraft, setEditingRemarkDraft] = (0, import_react6.useState)("");
  const [editingFrameId, setEditingFrameId] = (0, import_react6.useState)(null);
  const [editingFrameDraft, setEditingFrameDraft] = (0, import_react6.useState)("");
  const [editingEdge, setEditingEdge] = (0, import_react6.useState)(null);
  const canvasRef = (0, import_react6.useRef)(canvas);
  canvasRef.current = canvas;
  const screenToWorld = (0, import_react6.useCallback)(
    (clientX, clientY) => {
      const rect = containerRef.current?.getBoundingClientRect();
      const vp2 = viewportRef.current;
      if (!rect) return { x: clientX, y: clientY };
      return {
        x: (clientX - rect.left - vp2.x) / vp2.zoom,
        y: (clientY - rect.top - vp2.y) / vp2.zoom
      };
    },
    [containerRef]
  );
  (0, import_react6.useEffect)(() => {
    const onKeyDown = (e) => {
      if (e.key === "Shift") setShiftPressed(true);
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.code === "Space") {
        setSpacePressed(true);
      } else if ((e.key === "h" || e.key === "H") && !e.metaKey && !e.ctrlKey) {
        setMode("pan");
      } else if ((e.key === "v" || e.key === "V") && !e.metaKey && !e.ctrlKey) {
        setMode("select");
      } else if (e.key === "Escape") {
        setContextMenu(null);
        setEditingEdge(null);
        setEditingTitleNodeId(null);
        setEditingRemarkNodeId(null);
      }
    };
    const onKeyUp = (e) => {
      if (e.code === "Space") setSpacePressed(false);
      if (e.key === "Shift") setShiftPressed(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);
  (0, import_react6.useEffect)(() => {
    if (!contextMenu) return;
    const close = () => setContextMenu(null);
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [contextMenu]);
  const effectiveCanvas = (0, import_react6.useMemo)(() => {
    const hasNodeDrag = Object.keys(draggingNodeOffsets).length > 0;
    if (!hasNodeDrag && !draggingFrameOffset && !resizingFrame && !resizingNode) return canvas;
    const frames = canvas.frames.map((f) => {
      let next = f;
      if (draggingFrameOffset && draggingFrameOffset.frameId === f.id) {
        next = {
          ...next,
          x: f.x + draggingFrameOffset.dx,
          y: f.y + draggingFrameOffset.dy
        };
      }
      if (resizingFrame && resizingFrame.frameId === f.id) {
        next = {
          ...next,
          width: resizingFrame.width,
          height: resizingFrame.height
        };
      }
      return next;
    });
    const nodes = canvas.nodes.map((n) => {
      let next = n;
      const off = draggingNodeOffsets[n.id];
      if (off) {
        next = { ...next, x: next.x + off.x, y: next.y + off.y };
      } else if (draggingFrameOffset && n.frameId === draggingFrameOffset.frameId) {
        next = {
          ...next,
          x: next.x + draggingFrameOffset.dx,
          y: next.y + draggingFrameOffset.dy
        };
      }
      if (resizingNode && resizingNode.nodeId === n.id) {
        next = {
          ...next,
          width: resizingNode.width,
          height: resizingNode.height
        };
      }
      return next;
    });
    return { ...canvas, frames, nodes };
  }, [canvas, draggingNodeOffsets, draggingFrameOffset, resizingFrame, resizingNode]);
  (0, import_react6.useEffect)(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      setContextMenu(null);
      const vp2 = viewportRef.current;
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 32;
      else if (e.deltaMode === 2) delta *= 400;
      const clamped = Math.max(-140, Math.min(140, delta));
      const sensitivity = e.ctrlKey || e.metaKey ? 45e-4 : 2e-3;
      const zoomFactor = Math.exp(-clamped * sensitivity);
      const rawNextZoom = Math.max(0.2, Math.min(2.5, vp2.zoom * zoomFactor));
      let nextZoom = Math.round(rawNextZoom * 100) / 100;
      if (Math.abs(nextZoom - 1) <= 0.02) nextZoom = 1;
      if (nextZoom === vp2.zoom) {
        nextZoom = Math.max(0.2, Math.min(2.5, vp2.zoom + (clamped < 0 ? 0.04 : -0.04)));
        nextZoom = Math.round(nextZoom * 100) / 100;
      }
      const wx = (mx - vp2.x) / vp2.zoom;
      const wy = (my - vp2.y) / vp2.zoom;
      const nextVp = {
        zoom: nextZoom,
        x: Math.round(mx - wx * nextZoom),
        y: Math.round(my - wy * nextZoom)
      };
      updateLiveViewport(nextVp);
      scheduleViewportCommit(nextVp, false);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [containerRef, updateLiveViewport, scheduleViewportCommit]);
  const handleCanvasPointerDown = (e) => {
    if (e.target !== e.currentTarget) return;
    setContextMenu(null);
    setEditingEdge(null);
    const shouldMarquee = e.button === 0 && !spacePressed && (mode === "select" || e.shiftKey);
    const shouldPan = e.button === 1 || e.button === 0 && !shouldMarquee;
    if (shouldPan) {
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const startVp = { ...viewportRef.current };
      let moved = false;
      setIsPanning(true);
      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) > 3) moved = true;
        if (moved) {
          updateLiveViewport({
            ...startVp,
            x: Math.round(startVp.x + dx),
            y: Math.round(startVp.y + dy)
          });
        }
      };
      const onUp = () => {
        setIsPanning(false);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        if (moved) {
          scheduleViewportCommit(viewportRef.current, true);
        } else {
          onSelect({ type: "none" });
        }
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      return;
    }
    if (shouldMarquee) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      let moved = false;
      const onMove = (ev) => {
        const cx = ev.clientX - rect.left;
        const cy = ev.clientY - rect.top;
        if (!moved && Math.hypot(cx - sx, cy - sy) > 4) moved = true;
        if (moved) setMarquee({ startX: sx, startY: sy, curX: cx, curY: cy });
      };
      const onUp = (ev) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        if (!moved) {
          onSelect({ type: "none" });
          setMarquee(null);
          return;
        }
        const cx = ev.clientX - rect.left;
        const cy = ev.clientY - rect.top;
        const vp2 = viewportRef.current;
        const minX = (Math.min(sx, cx) - vp2.x) / vp2.zoom;
        const maxX = (Math.max(sx, cx) - vp2.x) / vp2.zoom;
        const minY = (Math.min(sy, cy) - vp2.y) / vp2.zoom;
        const maxY = (Math.max(sy, cy) - vp2.y) / vp2.zoom;
        const collapsedFrameIds2 = new Set(
          canvasRef.current.frames.filter((f) => f.collapsed).map((f) => f.id)
        );
        const hitIds = canvasRef.current.nodes.filter((n) => {
          if (n.frameId && collapsedFrameIds2.has(n.frameId)) return false;
          return n.x + n.width >= minX && n.x <= maxX && n.y + n.height >= minY && n.y <= maxY;
        }).map((n) => n.id);
        onSelect(hitIds.length > 0 ? { type: "nodes", ids: hitIds } : { type: "none" });
        setMarquee(null);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    }
  };
  const handleNodePointerDown = (e, node) => {
    if (e.button !== 0 || spacePressed) return;
    if (e.target.closest(".cf-port, .cf-node-resize, input, textarea, button")) {
      return;
    }
    e.stopPropagation();
    setContextMenu(null);
    let selectedIds;
    if (e.shiftKey) {
      const prev = selection.type === "nodes" ? selection.ids : [];
      selectedIds = prev.includes(node.id) ? prev.filter((id) => id !== node.id) : [...prev, node.id];
      onSelect(selectedIds.length > 0 ? { type: "nodes", ids: selectedIds } : { type: "none" });
      return;
    } else if (selection.type === "nodes" && selection.ids.includes(node.id)) {
      selectedIds = selection.ids;
    } else {
      selectedIds = [node.id];
      onSelect({ type: "nodes", ids: selectedIds });
    }
    const startWorld = screenToWorld(e.clientX, e.clientY);
    let lastDx = 0;
    let lastDy = 0;
    let didDrag = false;
    let dragRaf = null;
    const onMove = (ev) => {
      const cur = screenToWorld(ev.clientX, ev.clientY);
      const dx = cur.x - startWorld.x;
      const dy = cur.y - startWorld.y;
      if (!didDrag && Math.hypot(dx, dy) < 3) return;
      didDrag = true;
      lastDx = dx;
      lastDy = dy;
      if (dragRaf === null) {
        dragRaf = window.requestAnimationFrame(() => {
          dragRaf = null;
          const offsets = {};
          for (const id of selectedIds) offsets[id] = { x: Math.round(lastDx), y: Math.round(lastDy) };
          setDraggingNodeOffsets(offsets);
          if (selectedIds.length === 1) {
            const movedNode = {
              ...node,
              x: node.x + lastDx,
              y: node.y + lastDy
            };
            const hitFrame = findContainingFrame(movedNode, canvasRef.current.frames);
            setDropTargetFrameId(hitFrame?.id ?? null);
          }
        });
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (dragRaf !== null) window.cancelAnimationFrame(dragRaf);
      setDraggingNodeOffsets({});
      setDropTargetFrameId(null);
      if (!didDrag) return;
      const dx = Math.round(lastDx);
      const dy = Math.round(lastDy);
      const idSet = new Set(selectedIds);
      onCommitCanvas((prev) => {
        let nextFrames = [...prev.frames];
        const nextNodes = prev.nodes.map((n) => {
          if (!idSet.has(n.id)) return n;
          const moved = { ...n, x: n.x + dx, y: n.y + dy };
          const container = findContainingFrame(moved, nextFrames);
          moved.frameId = container ? container.id : null;
          if (container) {
            nextFrames = nextFrames.map(
              (f) => f.id === container.id ? expandFrameToContainNode(f, moved) : f
            );
          }
          return moved;
        });
        return {
          ...prev,
          nodes: nextNodes,
          frames: nextFrames,
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
      }, true);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  const handleNodeResizePointerDown = (e, node) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const startWorld = screenToWorld(e.clientX, e.clientY);
    const startW = node.width;
    const startH = node.height;
    let finalW = startW;
    let finalH = startH;
    const onMove = (ev) => {
      const cur = screenToWorld(ev.clientX, ev.clientY);
      finalW = Math.max(200, Math.round(startW + (cur.x - startWorld.x)));
      finalH = Math.max(100, Math.round(startH + (cur.y - startWorld.y)));
      setResizingNode({ nodeId: node.id, width: finalW, height: finalH });
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setResizingNode(null);
      onUpdateCustomNode(node.id, { width: finalW, height: finalH });
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  const handleFrameHeaderPointerDown = (e, frame) => {
    if (e.button !== 0 || spacePressed) return;
    if (e.target.closest("button, input, .cf-port")) return;
    e.stopPropagation();
    setContextMenu(null);
    onSelect({ type: "frame", id: frame.id });
    const startWorld = screenToWorld(e.clientX, e.clientY);
    let lastDx = 0;
    let lastDy = 0;
    let didDrag = false;
    let dragRaf = null;
    const onMove = (ev) => {
      const cur = screenToWorld(ev.clientX, ev.clientY);
      const dx = cur.x - startWorld.x;
      const dy = cur.y - startWorld.y;
      if (!didDrag && Math.hypot(dx, dy) < 3) return;
      didDrag = true;
      lastDx = dx;
      lastDy = dy;
      if (dragRaf === null) {
        dragRaf = window.requestAnimationFrame(() => {
          dragRaf = null;
          setDraggingFrameOffset({
            frameId: frame.id,
            dx: Math.round(lastDx),
            dy: Math.round(lastDy)
          });
        });
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (dragRaf !== null) window.cancelAnimationFrame(dragRaf);
      setDraggingFrameOffset(null);
      if (!didDrag) return;
      const dx = Math.round(lastDx);
      const dy = Math.round(lastDy);
      onCommitCanvas((prev) => ({
        ...prev,
        frames: prev.frames.map(
          (f) => f.id === frame.id ? { ...f, x: f.x + dx, y: f.y + dy } : f
        ),
        nodes: prev.nodes.map(
          (n) => n.frameId === frame.id ? { ...n, x: n.x + dx, y: n.y + dy } : n
        ),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), true);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  const handleFrameResizePointerDown = (e, frame) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const startWorld = screenToWorld(e.clientX, e.clientY);
    const startW = frame.width;
    const startH = frame.height;
    let finalW = startW;
    let finalH = startH;
    const onMove = (ev) => {
      const cur = screenToWorld(ev.clientX, ev.clientY);
      finalW = Math.max(260, Math.round(startW + (cur.x - startWorld.x)));
      finalH = Math.max(150, Math.round(startH + (cur.y - startWorld.y)));
      setResizingFrame({ frameId: frame.id, width: finalW, height: finalH });
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setResizingFrame(null);
      onCommitCanvas((prev) => ({
        ...prev,
        frames: prev.frames.map(
          (f) => f.id === frame.id ? { ...f, width: finalW, height: finalH } : f
        ),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), true);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  const handlePortPointerDown = (e, sourceType, sourceId, sourcePort) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    setContextMenu(null);
    const rect = getEndpointRect(effectiveCanvas, sourceType, sourceId);
    if (!rect) return;
    const startPoint = getPortPosition(rect, sourcePort);
    setConnecting({
      sourceType,
      sourceId,
      sourcePort,
      startPoint,
      currentPoint: startPoint
    });
    const onMove = (ev) => {
      const pt = screenToWorld(ev.clientX, ev.clientY);
      setConnecting((prev) => prev ? { ...prev, currentPoint: pt } : null);
    };
    const onUp = (ev) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      const elements = document.elementsFromPoint(ev.clientX, ev.clientY);
      let targetType = null;
      let targetId = null;
      let targetPort = null;
      for (const el of elements) {
        const htmlEl = el;
        if (htmlEl.dataset?.cfPortSide && htmlEl.dataset?.cfEndpointId && htmlEl.dataset?.cfEndpointType) {
          targetType = htmlEl.dataset.cfEndpointType;
          targetId = htmlEl.dataset.cfEndpointId;
          targetPort = htmlEl.dataset.cfPortSide;
          break;
        }
      }
      if (!targetId) {
        for (const el of elements) {
          const htmlEl = el;
          if (htmlEl.dataset?.cfNodeId) {
            targetType = "node";
            targetId = htmlEl.dataset.cfNodeId;
            break;
          }
        }
      }
      if (!targetId) {
        for (const el of elements) {
          const htmlEl = el;
          if (htmlEl.dataset?.cfFrameId) {
            targetType = "frame";
            targetId = htmlEl.dataset.cfFrameId;
            break;
          }
        }
      }
      setConnecting(null);
      if (!targetType || !targetId) return;
      if (targetType === sourceType && targetId === sourceId) return;
      const curCanvas = canvasRef.current;
      const targetRect = getEndpointRect(curCanvas, targetType, targetId);
      if (!targetRect) return;
      const resolvedTargetPort = targetPort ?? pickClosestPort(targetRect, startPoint);
      const duplicate = curCanvas.edges.some(
        (edge) => edge.sourceType === sourceType && edge.sourceId === sourceId && edge.targetType === targetType && edge.targetId === targetId
      );
      if (duplicate) return;
      const newEdge = {
        id: `edge_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        sourceType,
        sourceId,
        sourcePort,
        targetType,
        targetId,
        targetPort: resolvedTargetPort,
        style: "solid"
      };
      onCommitCanvas((prev) => ({
        ...prev,
        edges: [...prev.edges, newEdge],
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), true);
      onSelect({ type: "edge", id: newEdge.id });
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  const handleDragOver = (e) => {
    if (e.dataTransfer.types.includes("application/x-cf-session-id")) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    }
  };
  const handleDrop = (e) => {
    const sessionId = e.dataTransfer.getData("application/x-cf-session-id");
    if (!sessionId) return;
    e.preventDefault();
    const worldPt = screenToWorld(e.clientX, e.clientY);
    onDropSession(
      sessionId,
      Math.round(worldPt.x - DEFAULT_NODE_WIDTH / 2),
      Math.round(worldPt.y - DEFAULT_NODE_HEIGHT / 2)
    );
  };
  const openContextMenuAt = (e, menu) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(rect.width - 196, Math.max(8, e.clientX - rect.left));
    const y = Math.min(rect.height - 250, Math.max(8, e.clientY - rect.top));
    if (menu.target === "canvas") {
      const w = screenToWorld(e.clientX, e.clientY);
      setContextMenu({ x, y, worldX: w.x, worldY: w.y, target: "canvas" });
    } else {
      setContextMenu({ x, y, ...menu });
    }
  };
  const renderedEdges = (0, import_react6.useMemo)(() => {
    const index = buildEndpointIndex(effectiveCanvas);
    return effectiveCanvas.edges.map((edge) => {
      const srcRect = getEndpointRectIndexed(index, edge.sourceType, edge.sourceId);
      const dstRect = getEndpointRectIndexed(index, edge.targetType, edge.targetId);
      if (!srcRect || !dstRect) return null;
      const start = getPortPosition(srcRect, edge.sourcePort);
      const end = getPortPosition(dstRect, edge.targetPort);
      const { d, mid } = getBezierPath(start, edge.sourcePort, end, edge.targetPort);
      return { edge, d, mid };
    }).filter((x) => x !== null);
  }, [effectiveCanvas]);
  const collapsedFrameIds = (0, import_react6.useMemo)(
    () => new Set(effectiveCanvas.frames.filter((f) => f.collapsed).map((f) => f.id)),
    [effectiveCanvas.frames]
  );
  const selectedNodeIds = selection.type === "nodes" ? new Set(selection.ids) : /* @__PURE__ */ new Set();
  const vp = liveViewport;
  const gridSpacing = Math.max(12, Math.round(24 * vp.zoom));
  const isEdgeRelated = (edge) => {
    if (hoveredEndpoint) {
      if (edge.sourceType === hoveredEndpoint.type && edge.sourceId === hoveredEndpoint.id || edge.targetType === hoveredEndpoint.type && edge.targetId === hoveredEndpoint.id) {
        return true;
      }
    }
    if (selection.type === "frame") {
      return edge.sourceType === "frame" && edge.sourceId === selection.id || edge.targetType === "frame" && edge.targetId === selection.id;
    }
    if (selection.type === "nodes" && selection.ids.length === 1) {
      const nid = selection.ids[0];
      return edge.sourceType === "node" && edge.sourceId === nid || edge.targetType === "node" && edge.targetId === nid;
    }
    return false;
  };
  const zoomBy = (factor) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const cur = viewportRef.current;
    const nextZoom = Math.round(Math.max(0.2, Math.min(2.5, cur.zoom * factor)) * 100) / 100;
    const wx = (cx - cur.x) / cur.zoom;
    const wy = (cy - cur.y) / cur.zoom;
    const nextVp = {
      zoom: Math.abs(nextZoom - 1) <= 0.02 ? 1 : nextZoom,
      x: Math.round(cx - wx * nextZoom),
      y: Math.round(cy - wy * nextZoom)
    };
    updateLiveViewport(nextVp);
    scheduleViewportCommit(nextVp, true);
  };
  const canvasCursor = isPanning ? "grabbing" : mode === "select" || shiftPressed && !spacePressed ? "crosshair" : "grab";
  const contextNode = contextMenu?.target === "node" ? canvas.nodes.find((n) => n.id === contextMenu.nodeId) : void 0;
  const contextFrame = contextMenu?.target === "frame" ? canvas.frames.find((f) => f.id === contextMenu.frameId) : void 0;
  const contextEdge = contextMenu?.target === "edge" ? canvas.edges.find((e) => e.id === contextMenu.edgeId) : void 0;
  const startEditNodeTitle = (node) => {
    const info = getNodeDisplayInfo(node, notes, sessionsById);
    setEditingRemarkNodeId(null);
    setEditingTitleNodeId(node.id);
    setEditingTitleDraft(info.title);
    onSelect({ type: "nodes", ids: [node.id] });
  };
  const startEditNodeRemark = (node) => {
    const info = getNodeDisplayInfo(node, notes, sessionsById);
    setEditingTitleNodeId(null);
    setEditingRemarkNodeId(node.id);
    setEditingRemarkDraft(info.remark);
    onSelect({ type: "nodes", ids: [node.id] });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
    "div",
    {
      ref: containerRef,
      className: `cf-canvas-wrap ${connecting ? "cf-connecting" : ""}`,
      style: {
        cursor: canvasCursor,
        backgroundImage: "radial-gradient(var(--cf-dot-color) 1.25px, transparent 1.25px)",
        backgroundSize: `${gridSpacing}px ${gridSpacing}px`,
        backgroundPosition: `${vp.x}px ${vp.y}px`
      },
      onPointerDown: handleCanvasPointerDown,
      onContextMenu: (e) => {
        if (e.target === e.currentTarget) {
          openContextMenuAt(e, { target: "canvas" });
        }
      },
      onDragOver: handleDragOver,
      onDrop: handleDrop,
      children: [
        selection.type === "nodes" && selection.ids.length >= 2 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-selection-bar", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { style: { fontSize: 12, fontWeight: 600, padding: "0 4px" }, children: [
            "\u5DF2\u9009 ",
            selection.ids.length,
            " \u4E2A\u5361\u7247"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-divider" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "cf-btn cf-btn-primary", onClick: onWrapSelectedNodes, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SquareDashed, { size: 13 }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u5957\u4E0A\u5E76\u884C\u5916\u6846 (G)" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "cf-btn cf-btn-danger", onClick: () => onRemoveNodes(selection.ids), children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Trash2, { size: 13 }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u79FB\u9664" })
          ] })
        ] }),
        canvas.nodes.length === 0 && canvas.frames.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-empty-hint", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-empty-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: "\u5F00\u59CB\u89C4\u5212\u4F60\u7684 DeepSeek Harness \u4EFB\u52A1\u6D41\u7A0B" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("p", { children: [
            "\u65E2\u53EF\u4EE5\u62D6\u5165 DSH \u4F1A\u8BDD\u4E32\u8054\u4EFB\u52A1\u4E3B\u7EBF\u4E0E\u5E76\u884C\u5916\u6846\uFF0C\u4E5F\u53EF\u4EE5\u968F\u65F6\u6DFB\u52A0",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "\u666E\u901A\u601D\u8DEF\u5361\u7247" }),
            "\u7ED8\u5236\u5206\u6790\u6D41\u7A0B\u56FE\u3002"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-empty-steps", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
              "\u2022 ",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "\u6EDA\u8F6E\u7F29\u653E" }),
              "\uFF0C",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "\u6309\u4F4F\u7A7A\u767D\u5904\u62D6\u62FD" }),
              "\u5E73\u79FB\uFF0C",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "Shift+\u62D6\u62FD" }),
              "\u6846\u9009\u591A\u5361\u7247"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
              "\u2022 ",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "\u53CC\u51FB\u5361\u7247\u6807\u9898" }),
              "\u4FEE\u6539\u5BF9\u8BDD/\u5361\u7247\u540D\u79F0\uFF0C",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "\u6807\u9898\u4E0B\u65B9" }),
              "\u53EF\u72EC\u7ACB\u586B\u5199\u5907\u6CE8"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
              "\u2022 \u6309 ",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "N" }),
              " \u6DFB\u52A0\u81EA\u5B9A\u4E49\u666E\u901A\u5361\u7247\uFF0C\u6309 ",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "G" }),
              " \u7ED9\u9009\u4E2D\u5361\u7247\u5957\u4E0A\u5E76\u884C\u5916\u6846"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
              "\u2022 \u6253\u5F00\u4F1A\u8BDD\u540E\uFF0C\u70B9\u51FB\u5BF9\u8BDD\u53F3\u4E0A\u89D2",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: "\u300C\u8FD4\u56DE\u753B\u5E03 \xD7\u300D" }),
              "\u5373\u53EF\u4E00\u952E\u56DE\u5230\u6B64\u5904"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 14 }, children: [
            unplacedCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "cf-btn cf-btn-primary", onClick: onImportAllUnplaced, children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(CloudDownload, { size: 14 }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
                "\u5BFC\u5165\u672A\u5165\u753B\u5E03\u5BF9\u8BDD (",
                unplacedCount,
                ")"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline",
                onClick: () => onCreateCustomNodeAt(160, 140),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(FilePlus2, { size: 14 }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u65B0\u5EFA\u666E\u901A\u5361\u7247" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                className: "cf-btn cf-btn-outline",
                onClick: () => onCreateFrameAt(180, 120),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(FolderPlus, { size: 14 }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u65B0\u5EFA\u5E76\u884C\u5916\u6846" })
                ]
              }
            )
          ] })
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "div",
          {
            className: "cf-canvas-world",
            style: {
              transform: `translate(${vp.x}px, ${vp.y}px) scale(${vp.zoom})`
            },
            children: [
              effectiveCanvas.frames.map((frame) => {
                const palette = ACCENT_COLORS[frame.color] ?? ACCENT_COLORS.violet;
                const isSelected = selection.type === "frame" && selection.id === frame.id;
                const isDropTarget = dropTargetFrameId === frame.id;
                const members = effectiveCanvas.nodes.filter((n) => n.frameId === frame.id);
                const effectiveRect = getEffectiveFrameRect(frame);
                return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "div",
                  {
                    "data-cf-frame-id": frame.id,
                    className: `cf-frame ${isSelected ? "cf-frame-selected" : ""} ${isDropTarget ? "cf-frame-drop-target" : ""}`,
                    style: {
                      left: effectiveRect.x,
                      top: effectiveRect.y,
                      width: effectiveRect.width,
                      height: effectiveRect.height,
                      borderColor: palette.border,
                      backgroundColor: palette.bgSoft,
                      zIndex: 1
                    },
                    onMouseEnter: () => setHoveredEndpoint({ type: "frame", id: frame.id }),
                    onMouseLeave: () => setHoveredEndpoint(
                      (prev) => prev?.type === "frame" && prev.id === frame.id ? null : prev
                    ),
                    onPointerDown: (e) => {
                      if (e.target === e.currentTarget && e.button === 0) {
                        e.stopPropagation();
                        setContextMenu(null);
                        onSelect({ type: "frame", id: frame.id });
                      }
                    },
                    onContextMenu: (e) => openContextMenuAt(e, { target: "frame", frameId: frame.id }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                        "div",
                        {
                          className: "cf-frame-header",
                          onPointerDown: (e) => handleFrameHeaderPointerDown(e, frame),
                          onDoubleClick: (e) => {
                            e.stopPropagation();
                            setEditingFrameId(frame.id);
                            setEditingFrameDraft(frame.title);
                          },
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-frame-title-group", children: [
                              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Layers, { size: 14, style: { color: palette.accent, flexShrink: 0 } }),
                              editingFrameId === frame.id ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                                "input",
                                {
                                  className: "cf-frame-title-input",
                                  autoFocus: true,
                                  value: editingFrameDraft,
                                  onChange: (e) => setEditingFrameDraft(e.target.value),
                                  onBlur: () => {
                                    const trimmed = editingFrameDraft.trim();
                                    if (trimmed) {
                                      onCommitCanvas((prev) => ({
                                        ...prev,
                                        frames: prev.frames.map(
                                          (f) => f.id === frame.id ? { ...f, title: trimmed } : f
                                        ),
                                        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
                                      }), true);
                                    }
                                    setEditingFrameId(null);
                                  },
                                  onKeyDown: (e) => {
                                    if (e.key === "Enter") e.target.blur();
                                    if (e.key === "Escape") setEditingFrameId(null);
                                  }
                                }
                              ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "cf-frame-title", style: { color: palette.text }, children: frame.title }),
                              isDropTarget ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "cf-frame-drop-pill", children: "\u677E\u624B\u52A0\u5165\u6B64\u5206\u7EC4" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "cf-frame-count", style: { color: palette.text }, children: [
                                members.length,
                                " \u5E76\u884C"
                              ] })
                            ] }),
                            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 2 }, children: [
                              !frame.collapsed && members.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                                "button",
                                {
                                  className: "cf-mini-btn",
                                  onClick: (e) => {
                                    e.stopPropagation();
                                    onArrangeFrame(frame.id, "auto");
                                  },
                                  title: "\u6309\u5185\u90E8\u8FDE\u7EBF\u5173\u7CFB\u81EA\u52A8\u6574\u9F50\u6392\u5217\u6846\u5185\u5361\u7247",
                                  children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Rows2, { size: 12 })
                                }
                              ),
                              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                                "button",
                                {
                                  className: "cf-mini-btn",
                                  onClick: (e) => {
                                    e.stopPropagation();
                                    onCommitCanvas((prev) => ({
                                      ...prev,
                                      frames: prev.frames.map(
                                        (f) => f.id === frame.id ? { ...f, collapsed: !f.collapsed } : f
                                      ),
                                      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
                                    }), true);
                                  },
                                  title: frame.collapsed ? "\u5C55\u5F00\u5916\u6846" : "\u6298\u53E0\u5916\u6846",
                                  children: frame.collapsed ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ChevronRight, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ChevronDown, { size: 14 })
                                }
                              )
                            ] })
                          ]
                        }
                      ),
                      frame.collapsed && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-frame-collapsed-body", children: members.length === 0 ? "\u7A7A\u5206\u7EC4" : members.map((m) => getNodeDisplayInfo(m, notes, sessionsById).title).join(" \xB7 ") }),
                      PORTS.map((port) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                        "div",
                        {
                          className: `cf-port cf-port-frame cf-port-${port}`,
                          style: { borderColor: palette.accent },
                          "data-cf-endpoint-type": "frame",
                          "data-cf-endpoint-id": frame.id,
                          "data-cf-port-side": port,
                          title: "\u62D6\u62FD\u6B64\u5706\u70B9\uFF0C\u5C06\u6574\u4E2A\u5E76\u884C\u5916\u6846\u8FDE\u63A5\u5230\u5176\u4ED6\u5361\u7247\u6216\u5916\u6846",
                          onPointerDown: (e) => handlePortPointerDown(e, "frame", frame.id, port)
                        },
                        port
                      )),
                      !frame.collapsed && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                        "div",
                        {
                          className: "cf-frame-resize",
                          onPointerDown: (e) => handleFrameResizePointerDown(e, frame),
                          title: "\u62D6\u62FD\u8C03\u6574\u5916\u6846\u5927\u5C0F",
                          children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("svg", { width: "10", height: "10", viewBox: "0 0 10 10", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                            "path",
                            {
                              d: "M9 1L1 9M9 5L5 9",
                              stroke: palette.accent,
                              strokeWidth: "1.5",
                              strokeLinecap: "round"
                            }
                          ) })
                        }
                      )
                    ]
                  },
                  frame.id
                );
              }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("svg", { className: "cf-edges-svg", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("defs", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                    "marker",
                    {
                      id: "cf-arrow",
                      viewBox: "0 0 10 10",
                      refX: "8.5",
                      refY: "5",
                      markerWidth: "6.5",
                      markerHeight: "6.5",
                      orient: "auto-start-reverse",
                      children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M 1 1.5 L 9 5 L 1 8.5 z", fill: "#94a3b8" })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                    "marker",
                    {
                      id: "cf-arrow-related",
                      viewBox: "0 0 10 10",
                      refX: "8.5",
                      refY: "5",
                      markerWidth: "6.5",
                      markerHeight: "6.5",
                      orient: "auto-start-reverse",
                      children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M 1 1.5 L 9 5 L 1 8.5 z", fill: "#60a5fa" })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                    "marker",
                    {
                      id: "cf-arrow-active",
                      viewBox: "0 0 10 10",
                      refX: "8.5",
                      refY: "5",
                      markerWidth: "6.5",
                      markerHeight: "6.5",
                      orient: "auto-start-reverse",
                      children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M 1 1.5 L 9 5 L 1 8.5 z", fill: "#3b82f6" })
                    }
                  )
                ] }),
                renderedEdges.map(({ edge, d, mid }) => {
                  const isSelected = selection.type === "edge" && selection.id === edge.id;
                  const related = !isSelected && isEdgeRelated(edge);
                  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                    "g",
                    {
                      className: `cf-edge-group ${isSelected ? "cf-edge-selected" : ""} ${related ? "cf-edge-related" : ""}`,
                      onClick: (e) => {
                        e.stopPropagation();
                        setContextMenu(null);
                        onSelect({ type: "edge", id: edge.id });
                      },
                      onDoubleClick: (e) => {
                        e.stopPropagation();
                        onSelect({ type: "edge", id: edge.id });
                        setEditingEdge({ id: edge.id, x: mid.x, y: mid.y, draft: edge.label ?? "" });
                      },
                      onContextMenu: (e) => openContextMenuAt(e, { target: "edge", edgeId: edge.id }),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d, className: "cf-edge-hit" }),
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                          "path",
                          {
                            d,
                            className: "cf-edge-path",
                            strokeDasharray: edge.style === "dashed" ? "7 5" : void 0,
                            markerEnd: isSelected ? "url(#cf-arrow-active)" : related ? "url(#cf-arrow-related)" : "url(#cf-arrow)"
                          }
                        )
                      ]
                    },
                    edge.id
                  );
                }),
                connecting && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "path",
                  {
                    d: getBezierPath(
                      connecting.startPoint,
                      connecting.sourcePort,
                      connecting.currentPoint,
                      connecting.sourcePort === "right" ? "left" : connecting.sourcePort === "left" ? "right" : connecting.sourcePort === "bottom" ? "top" : "bottom"
                    ).d,
                    className: "cf-edge-preview",
                    markerEnd: "url(#cf-arrow-active)"
                  }
                )
              ] }),
              renderedEdges.map(
                ({ edge, mid }) => editingEdge?.id === edge.id ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "div",
                  {
                    className: "cf-edge-inline-editor",
                    style: { left: mid.x, top: mid.y },
                    onPointerDown: (e) => e.stopPropagation(),
                    children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                      "input",
                      {
                        autoFocus: true,
                        placeholder: "\u8F93\u5165\u8FDE\u7EBF\u6807\u7B7E...",
                        value: editingEdge.draft,
                        onChange: (e) => setEditingEdge((prev) => prev ? { ...prev, draft: e.target.value } : null),
                        onBlur: () => {
                          onUpdateEdge(edge.id, { label: editingEdge.draft.trim() });
                          setEditingEdge(null);
                        },
                        onKeyDown: (e) => {
                          if (e.key === "Enter") e.target.blur();
                          if (e.key === "Escape") setEditingEdge(null);
                        }
                      }
                    )
                  },
                  `edit_lbl_${edge.id}`
                ) : edge.label?.trim() ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "div",
                  {
                    className: `cf-edge-label-pill ${selection.type === "edge" && selection.id === edge.id ? "cf-edge-label-pill-selected" : ""}`,
                    style: { left: mid.x, top: mid.y },
                    onClick: (e) => {
                      e.stopPropagation();
                      onSelect({ type: "edge", id: edge.id });
                    },
                    onDoubleClick: (e) => {
                      e.stopPropagation();
                      setEditingEdge({ id: edge.id, x: mid.x, y: mid.y, draft: edge.label ?? "" });
                    },
                    children: edge.label
                  },
                  `lbl_${edge.id}`
                ) : null
              ),
              effectiveCanvas.nodes.map((node) => {
                if (node.frameId && collapsedFrameIds.has(node.frameId)) return null;
                const custom = isCustomNode(node);
                const info = getNodeDisplayInfo(node, notes, sessionsById);
                const session = !custom && node.sessionId ? sessionsById.get(node.sessionId) : void 0;
                const palette = ACCENT_COLORS[info.color] ?? ACCENT_COLORS.blue;
                const statusMeta = getStatusMeta(info.status);
                const isSelected = selectedNodeIds.has(node.id);
                const isRunning = Boolean(session?.running);
                return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "div",
                  {
                    "data-cf-node-id": node.id,
                    className: `cf-node ${custom ? "cf-node-custom" : ""} ${isSelected ? "cf-node-selected" : ""}`,
                    style: {
                      left: node.x,
                      top: node.y,
                      width: node.width,
                      height: node.height,
                      zIndex: isSelected ? 8 : 4
                    },
                    onMouseEnter: () => setHoveredEndpoint({ type: "node", id: node.id }),
                    onMouseLeave: () => setHoveredEndpoint(
                      (prev) => prev?.type === "node" && prev.id === node.id ? null : prev
                    ),
                    onPointerDown: (e) => handleNodePointerDown(e, node),
                    onContextMenu: (e) => {
                      if (!(selection.type === "nodes" && selection.ids.includes(node.id))) {
                        onSelect({ type: "nodes", ids: [node.id] });
                      }
                      openContextMenuAt(e, { target: "node", nodeId: node.id });
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-node-accent-bar", style: { backgroundColor: palette.accent } }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-node-body", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                          "div",
                          {
                            className: "cf-node-header",
                            onDoubleClick: (e) => {
                              e.stopPropagation();
                              startEditNodeTitle(node);
                            },
                            title: custom ? "\u53CC\u51FB\u4FEE\u6539\u666E\u901A\u5361\u7247\u6807\u9898" : "\u53CC\u51FB\u4FEE\u6539\u5BF9\u8BDD\u540D\u79F0\uFF08\u540C\u6B65\u91CD\u547D\u540D DSH \u4F1A\u8BDD\uFF09",
                            children: [
                              editingTitleNodeId === node.id ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                                "input",
                                {
                                  className: "cf-node-inline-input",
                                  autoFocus: true,
                                  placeholder: custom ? "\u8F93\u5165\u5361\u7247\u6807\u9898..." : "\u8F93\u5165\u65B0\u7684\u5BF9\u8BDD\u540D\u79F0...",
                                  value: editingTitleDraft,
                                  onChange: (e) => setEditingTitleDraft(e.target.value),
                                  onBlur: () => {
                                    const trimmed = editingTitleDraft.trim();
                                    if (custom) {
                                      onUpdateCustomNode(node.id, { title: trimmed || "\u81EA\u5B9A\u4E49\u5361\u7247" });
                                    } else if (trimmed && node.sessionId) {
                                      onRenameSessionTitle(node.sessionId, trimmed);
                                    }
                                    setEditingTitleNodeId(null);
                                  },
                                  onKeyDown: (e) => {
                                    if (e.key === "Enter") e.target.blur();
                                    if (e.key === "Escape") setEditingTitleNodeId(null);
                                  }
                                }
                              ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-node-title", children: info.title }),
                              !custom && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                                "span",
                                {
                                  className: `cf-run-dot ${isRunning ? "cf-run-dot-running" : "cf-run-dot-idle"}`,
                                  style: { marginTop: 4 },
                                  title: isRunning ? "\u8BE5\u4F1A\u8BDD\u6B63\u5728\u8FD0\u884C\u4E2D" : "\u7A7A\u95F2"
                                }
                              )
                            ]
                          }
                        ),
                        editingRemarkNodeId === node.id ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                          "textarea",
                          {
                            className: "cf-node-inline-textarea",
                            autoFocus: true,
                            placeholder: custom ? "\u8F93\u5165\u601D\u8DEF\u5206\u6790\u6216\u5361\u7247\u5185\u5BB9..." : "\u8F93\u5165\u5907\u6CE8\uFF08\u663E\u793A\u5728\u6807\u9898\u4E0B\u65B9\uFF09...",
                            value: editingRemarkDraft,
                            onChange: (e) => setEditingRemarkDraft(e.target.value),
                            onBlur: () => {
                              if (custom) {
                                onUpdateCustomNode(node.id, { content: editingRemarkDraft });
                              } else if (node.sessionId) {
                                onUpdateNoteText(node.sessionId, editingRemarkDraft);
                              }
                              setEditingRemarkNodeId(null);
                            },
                            onKeyDown: (e) => {
                              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                                e.target.blur();
                              }
                              if (!custom && e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                e.target.blur();
                              }
                              if (e.key === "Escape") setEditingRemarkNodeId(null);
                            }
                          }
                        ) : info.remark ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                          "div",
                          {
                            className: custom ? "cf-node-custom-body" : "cf-node-remark",
                            onDoubleClick: (e) => {
                              e.stopPropagation();
                              startEditNodeRemark(node);
                            },
                            title: custom ? "\u53CC\u51FB\u7F16\u8F91\u5361\u7247\u5185\u5BB9" : "\u53CC\u51FB\u7F16\u8F91\u5907\u6CE8",
                            children: info.remark
                          }
                        ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                          "div",
                          {
                            className: "cf-node-remark-placeholder",
                            onClick: (e) => {
                              e.stopPropagation();
                              startEditNodeRemark(node);
                            },
                            children: custom ? "+ \u70B9\u51FB\u7F16\u5199\u601D\u8DEF\u5185\u5BB9..." : "+ \u6DFB\u52A0\u5907\u6CE8..."
                          }
                        ),
                        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-node-footer", children: [
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 5, minWidth: 0 }, children: [
                            custom ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "cf-custom-tag", children: [
                              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(FileText, { size: 9 }),
                              "\u666E\u901A\u5361\u7247"
                            ] }) : info.remark ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "cf-note-tag", children: [
                              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(StickyNote, { size: 9 }),
                              "\u5907\u6CE8"
                            ] }) : null,
                            statusMeta.value !== "none" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                              "span",
                              {
                                className: "cf-status-pill",
                                style: { background: statusMeta.bg, color: statusMeta.color },
                                children: statusMeta.label
                              }
                            )
                          ] }),
                          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-node-quick-actions", children: [
                            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                              "button",
                              {
                                className: "cf-node-open-btn",
                                onClick: (e) => {
                                  e.stopPropagation();
                                  startEditNodeRemark(node);
                                },
                                title: custom ? "\u7F16\u8F91\u5185\u5BB9" : "\u7F16\u8F91\u5907\u6CE8",
                                children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pencil, { size: 10 })
                              }
                            ),
                            !custom && node.sessionId && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                              "button",
                              {
                                className: "cf-node-open-btn",
                                onClick: (e) => {
                                  e.stopPropagation();
                                  onOpenSession(node.sessionId);
                                },
                                title: "\u8DF3\u8F6C\u5230\u6B64 DSH \u5BF9\u8BDD",
                                children: [
                                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ExternalLink, { size: 10 }),
                                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u6253\u5F00" })
                                ]
                              }
                            )
                          ] })
                        ] })
                      ] }),
                      custom && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                        "div",
                        {
                          className: "cf-node-resize",
                          onPointerDown: (e) => handleNodeResizePointerDown(e, node),
                          title: "\u62D6\u62FD\u8C03\u6574\u5361\u7247\u5927\u5C0F",
                          children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("svg", { width: "9", height: "9", viewBox: "0 0 10 10", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                            "path",
                            {
                              d: "M9 1L1 9M9 5L5 9",
                              stroke: palette.accent,
                              strokeWidth: "1.5",
                              strokeLinecap: "round"
                            }
                          ) })
                        }
                      ),
                      PORTS.map((port) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                        "div",
                        {
                          className: `cf-port cf-port-${port}`,
                          "data-cf-endpoint-type": "node",
                          "data-cf-endpoint-id": node.id,
                          "data-cf-port-side": port,
                          title: "\u62D6\u62FD\u6B64\u5706\u70B9\u8FDE\u63A5\u5230\u5176\u4ED6\u5361\u7247\u6216\u5E76\u884C\u5916\u6846",
                          onPointerDown: (e) => handlePortPointerDown(e, "node", node.id, port)
                        },
                        port
                      ))
                    ]
                  },
                  node.id
                );
              })
            ]
          }
        ),
        marquee && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "div",
          {
            className: "cf-marquee",
            style: {
              left: Math.min(marquee.startX, marquee.curX),
              top: Math.min(marquee.startY, marquee.curY),
              width: Math.abs(marquee.curX - marquee.startX),
              height: Math.abs(marquee.curY - marquee.startY)
            }
          }
        ),
        contextMenu && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "div",
          {
            className: "cf-context-menu",
            style: { left: contextMenu.x, top: contextMenu.y },
            onPointerDown: (e) => e.stopPropagation(),
            children: [
              contextMenu.target === "canvas" && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onCreateCustomNodeAt(contextMenu.worldX - 124, contextMenu.worldY - 62);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(FilePlus2, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u5728\u6B64\u5904\u65B0\u5EFA\u666E\u901A\u5361\u7247 (N)" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onCreateFrameAt(contextMenu.worldX - 160, contextMenu.worldY - 100);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(FolderPlus, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u5728\u6B64\u5904\u65B0\u5EFA\u5E76\u884C\u5916\u6846" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-context-sep" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onAutoLayout();
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(LayoutGrid, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u81EA\u52A8\u6392\u7248" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onFitView();
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Maximize2, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u9002\u5E94\u5168\u90E8\u5185\u5BB9" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-context-sep" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      setMode((m) => m === "pan" ? "select" : "pan");
                      setContextMenu(null);
                    },
                    children: [
                      mode === "pan" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(MousePointer2, { size: 13 }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Hand, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
                        "\u5207\u6362\u4E3A",
                        mode === "pan" ? "\u6846\u9009\u6A21\u5F0F (V)" : "\u6293\u624B\u5E73\u79FB (H)"
                      ] })
                    ]
                  }
                )
              ] }),
              contextMenu.target === "node" && contextNode && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      startEditNodeTitle(contextNode);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pencil, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: isCustomNode(contextNode) ? "\u4FEE\u6539\u5361\u7247\u6807\u9898" : "\u4FEE\u6539\u5BF9\u8BDD\u540D\u79F0" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      startEditNodeRemark(contextNode);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(StickyNote, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: isCustomNode(contextNode) ? "\u7F16\u8F91\u5361\u7247\u5185\u5BB9" : "\u7F16\u8F91\u4E0B\u65B9\u5907\u6CE8" })
                    ]
                  }
                ),
                !isCustomNode(contextNode) && contextNode.sessionId && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onOpenSession(contextNode.sessionId);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ExternalLink, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u8DF3\u8F6C\u5230\u6B64 DSH \u5BF9\u8BDD" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-context-sep" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      const ids = selection.type === "nodes" && selection.ids.includes(contextNode.id) ? selection.ids : [contextNode.id];
                      onWrapNodeIds(ids);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SquareDashed, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u5957\u5165\u5E76\u884C\u5916\u6846" })
                    ]
                  }
                ),
                contextNode.frameId && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onDetachNodeFromFrame(contextNode.id);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Ungroup, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u79FB\u51FA\u5F53\u524D\u5916\u6846" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-context-sep" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item cf-context-item-danger",
                    onClick: () => {
                      const ids = selection.type === "nodes" && selection.ids.includes(contextNode.id) ? selection.ids : [contextNode.id];
                      onRemoveNodes(ids);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Trash2, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: isCustomNode(contextNode) ? "\u5220\u9664\u666E\u901A\u5361\u7247" : "\u4ECE\u753B\u5E03\u79FB\u9664" })
                    ]
                  }
                )
              ] }),
              contextMenu.target === "frame" && contextFrame && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      setEditingFrameId(contextFrame.id);
                      setEditingFrameDraft(contextFrame.title);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pencil, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u91CD\u547D\u540D\u5916\u6846" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onArrangeFrame(contextFrame.id, "vertical");
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Rows2, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u6846\u5185\u7EB5\u5411\u6574\u9F50\u6392\u5217" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onArrangeFrame(contextFrame.id, "horizontal");
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Columns2, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u6846\u5185\u6A2A\u5411\u6574\u9F50\u6392\u5217" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onCommitCanvas((prev) => ({
                        ...prev,
                        frames: prev.frames.map(
                          (f) => f.id === contextFrame.id ? { ...f, collapsed: !f.collapsed } : f
                        ),
                        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
                      }), true);
                      setContextMenu(null);
                    },
                    children: [
                      contextFrame.collapsed ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ChevronRight, { size: 13 }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ChevronDown, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: contextFrame.collapsed ? "\u5C55\u5F00\u5916\u6846" : "\u6298\u53E0\u5916\u6846" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-context-sep" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onUngroupFrame(contextFrame.id);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Ungroup, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u89E3\u6563\u5916\u6846\uFF08\u4FDD\u7559\u5361\u7247\uFF09" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item cf-context-item-danger",
                    onClick: () => {
                      onDeleteFrameWithNodes(contextFrame.id);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Trash2, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u5220\u9664\u5916\u6846\u53CA\u6846\u5185\u5361\u7247" })
                    ]
                  }
                )
              ] }),
              contextMenu.target === "edge" && contextEdge && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      const found = renderedEdges.find((r) => r.edge.id === contextEdge.id);
                      if (found) {
                        setEditingEdge({
                          id: contextEdge.id,
                          x: found.mid.x,
                          y: found.mid.y,
                          draft: contextEdge.label ?? ""
                        });
                      }
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Pencil, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u7F16\u8F91\u8FDE\u7EBF\u6807\u7B7E" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onUpdateEdge(contextEdge.id, {
                        style: contextEdge.style === "dashed" ? "solid" : "dashed"
                      });
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Layers, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
                        "\u5207\u6362\u4E3A",
                        contextEdge.style === "dashed" ? "\u5B9E\u7EBF" : "\u865A\u7EBF"
                      ] })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item",
                    onClick: () => {
                      onReverseEdge(contextEdge.id);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ArrowLeftRight, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u53CD\u8F6C\u7BAD\u5934\u65B9\u5411" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-context-sep" }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                  "button",
                  {
                    className: "cf-context-item cf-context-item-danger",
                    onClick: () => {
                      onDeleteEdge(contextEdge.id);
                      setContextMenu(null);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Trash2, { size: 13 }),
                      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u5220\u9664\u8FDE\u7EBF" })
                    ]
                  }
                )
              ] })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-hud-bar", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-hud-group", title: "\u5207\u6362\u753B\u5E03\u9F20\u6807\u6A21\u5F0F\uFF08\u7A7A\u767D\u5904\u62D6\u62FD\u884C\u4E3A\uFF09", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                className: `cf-mode-btn ${mode === "pan" ? "cf-mode-btn-active" : ""}`,
                onClick: () => setMode("pan"),
                title: "\u6293\u624B\u6A21\u5F0F (H)\uFF1A\u6309\u4F4F\u7A7A\u767D\u5904\u62D6\u52A8\u753B\u5E03\uFF0C\u6EDA\u8F6E\u7F29\u653E\uFF0C\u6309\u4F4F Shift \u62D6\u62FD\u53EF\u4E34\u65F6\u6846\u9009",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Hand, { size: 13 }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u5E73\u79FB" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                className: `cf-mode-btn ${mode === "select" ? "cf-mode-btn-active" : ""}`,
                onClick: () => setMode("select"),
                title: "\u6846\u9009\u6A21\u5F0F (V)\uFF1A\u62D6\u62FD\u7A7A\u767D\u5904\u6846\u9009\u591A\u4E2A\u5E76\u884C\u5361\u7247\uFF0C\u6309\u4F4F\u7A7A\u683C\u53EF\u4E34\u65F6\u5E73\u79FB",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(MousePointer2, { size: 13 }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u6846\u9009" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-hud-group", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "cf-mini-btn", onClick: () => zoomBy(0.84), title: "\u7F29\u5C0F", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Minus, { size: 13 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "button",
              {
                className: "cf-zoom-pct",
                onClick: () => {
                  const nextVp = { ...viewportRef.current, zoom: 1 };
                  updateLiveViewport(nextVp);
                  scheduleViewportCommit(nextVp, true);
                },
                title: "\u70B9\u51FB\u91CD\u7F6E\u7F29\u653E\u4E3A 100%\uFF08\u6EDA\u8F6E\u53EF\u76F4\u63A5\u7F29\u653E\uFF09",
                children: [
                  Math.round(vp.zoom * 100),
                  "%"
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "cf-mini-btn", onClick: () => zoomBy(1.2), title: "\u653E\u5927", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Plus, { size: 13 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "cf-divider", style: { height: 14 } }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "cf-mini-btn", onClick: onFitView, title: "\u9002\u5E94\u89C6\u56FE (F)", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Maximize2, { size: 13 }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "cf-stats-pill", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
              canvas.nodes.length,
              " \u5361\u7247"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\xB7" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
              canvas.frames.length,
              " \u5916\u6846"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\xB7" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
              canvas.edges.length,
              " \u8FDE\u7EBF"
            ] })
          ] })
        ] })
      ]
    }
  );
};

// src/ui/App.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
var LOCAL_FALLBACK_KEY = "dsh-conversation-flow:state:v1";
function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
function createEmptyCanvas(name2) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return {
    id: makeId("canvas"),
    name: name2,
    description: "",
    createdAt: now,
    updatedAt: now,
    viewport: { x: 80, y: 80, zoom: 1 },
    nodes: [],
    frames: [],
    edges: []
  };
}
function createInitialState() {
  const c = createEmptyCanvas("\u9ED8\u8BA4\u4EFB\u52A1\u6D41\u7A0B");
  return {
    version: 1,
    activeCanvasId: c.id,
    canvases: [c],
    notes: {},
    sessionCache: {},
    preferences: { selectedWorkspaceId: "all" }
  };
}
function readLocalFallback() {
  try {
    const raw = window.localStorage.getItem(LOCAL_FALLBACK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.canvases) && parsed.canvases.length > 0) return parsed;
  } catch {
  }
  return null;
}
function writeLocalFallback(state) {
  try {
    window.localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(state));
  } catch {
  }
}
var App = ({ bridge }) => {
  const [state, setState] = (0, import_react7.useState)(() => readLocalFallback() ?? createInitialState());
  const [hostSessions, setHostSessions] = (0, import_react7.useState)([]);
  const [workspaces, setWorkspaces] = (0, import_react7.useState)([]);
  const [excludedSessionIds, setExcludedSessionIds] = (0, import_react7.useState)(() => /* @__PURE__ */ new Set());
  const [liveSessionsTick, setLiveSessionsTick] = (0, import_react7.useState)(0);
  const [includeSubagents, setIncludeSubagents] = (0, import_react7.useState)(false);
  const [isRefreshing, setIsRefreshing] = (0, import_react7.useState)(false);
  const [saveStatus, setSaveStatus] = (0, import_react7.useState)("saved");
  const [viewportVersion, setViewportVersion] = (0, import_react7.useState)(0);
  const [sidebarOpen, setSidebarOpen] = (0, import_react7.useState)(true);
  const [inspectorOpen, setInspectorOpen] = (0, import_react7.useState)(true);
  const [selection, setSelection] = (0, import_react7.useState)({ type: "none" });
  const [toast, setToast] = (0, import_react7.useState)(null);
  const [promptModal, setPromptModal] = (0, import_react7.useState)(null);
  const [promptDraft, setPromptDraft] = (0, import_react7.useState)("");
  const [createModal, setCreateModal] = (0, import_react7.useState)(false);
  const [newSessNote, setNewSessNote] = (0, import_react7.useState)("");
  const [newSessTitle, setNewSessTitle] = (0, import_react7.useState)("");
  const [newSessCwd, setNewSessCwd] = (0, import_react7.useState)("");
  const [creatingSess, setCreatingSess] = (0, import_react7.useState)(false);
  const [undoStack, setUndoStack] = (0, import_react7.useState)([]);
  const [redoStack, setRedoStack] = (0, import_react7.useState)([]);
  const canvasContainerRef = (0, import_react7.useRef)(null);
  const fileInputRef = (0, import_react7.useRef)(null);
  const saveTimerRef = (0, import_react7.useRef)(null);
  const dirtyRef = (0, import_react7.useRef)(false);
  const latestStateRef = (0, import_react7.useRef)(state);
  latestStateRef.current = state;
  const showToast = (0, import_react7.useCallback)((msg) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => prev === msg ? null : prev);
    }, 2400);
  }, []);
  (0, import_react7.useEffect)(() => {
    return bridge.subscribeLiveClientSessions(() => {
      setLiveSessionsTick((n) => n + 1);
    });
  }, [bridge]);
  (0, import_react7.useEffect)(() => {
    let cancelled = false;
    (async () => {
      setIsRefreshing(true);
      try {
        const [remoteState, remoteSessionsRes] = await Promise.all([
          bridge.loadState(),
          bridge.fetchHostSessions(includeSubagents)
        ]);
        if (cancelled) return;
        if (remoteState && Array.isArray(remoteState.canvases) && remoteState.canvases.length > 0) {
          setState(remoteState);
          writeLocalFallback(remoteState);
          setViewportVersion((v) => v + 1);
        }
        setHostSessions(remoteSessionsRes.sessions);
        setWorkspaces(remoteSessionsRes.workspaces);
        setExcludedSessionIds(
          /* @__PURE__ */ new Set([
            ...remoteSessionsRes.archivedSessionIds,
            ...remoteSessionsRes.blankSessionIds
          ])
        );
      } finally {
        if (!cancelled) setIsRefreshing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [bridge, includeSubagents]);
  const flushSave = (0, import_react7.useCallback)(
    async (snapshot) => {
      dirtyRef.current = false;
      writeLocalFallback(snapshot);
      const ok = await bridge.saveState(snapshot);
      setSaveStatus(ok ? "saved" : "error");
    },
    [bridge]
  );
  const persistState = (0, import_react7.useCallback)(
    (nextState, immediate = false) => {
      dirtyRef.current = true;
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      setSaveStatus("saving");
      if (immediate) {
        void flushSave(nextState);
      } else {
        saveTimerRef.current = window.setTimeout(() => {
          saveTimerRef.current = null;
          void flushSave(latestStateRef.current);
        }, 320);
      }
    },
    [flushSave]
  );
  (0, import_react7.useEffect)(() => {
    const onHide = () => {
      if (dirtyRef.current) {
        if (saveTimerRef.current) {
          window.clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }
        void flushSave(latestStateRef.current);
      }
    };
    window.addEventListener("beforeunload", onHide);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("beforeunload", onHide);
      document.removeEventListener("visibilitychange", onHide);
      onHide();
    };
  }, [flushSave]);
  const refreshSessions = (0, import_react7.useCallback)(
    async (withSubagents = includeSubagents) => {
      setIsRefreshing(true);
      try {
        const res = await bridge.fetchHostSessions(withSubagents);
        const nextExcluded = /* @__PURE__ */ new Set([...res.archivedSessionIds, ...res.blankSessionIds]);
        setHostSessions(res.sessions);
        setWorkspaces(res.workspaces);
        setExcludedSessionIds(nextExcluded);
        setLiveSessionsTick((n) => n + 1);
        const total = Math.max(
          res.sessions.length,
          bridge.getLiveClientSessions(withSubagents, nextExcluded).length
        );
        showToast(`\u5DF2\u5237\u65B0 ${total} \u4E2A\u6D3B\u8DC3 DSH \u5BF9\u8BDD`);
      } finally {
        setIsRefreshing(false);
      }
    },
    [bridge, includeSubagents, showToast]
  );
  const { sessionsById, allSessions } = (0, import_react7.useMemo)(() => {
    void liveSessionsTick;
    const liveClient = bridge.getLiveClientSessions(includeSubagents, excludedSessionIds);
    const map = /* @__PURE__ */ new Map();
    for (const [id, s] of Object.entries(state.sessionCache)) {
      map.set(id, s);
    }
    for (const s of hostSessions) {
      map.set(s.id, s);
    }
    for (const s of liveClient) {
      const prev = map.get(s.id);
      map.set(s.id, {
        ...prev,
        ...s,
        title: s.title || prev?.title || "",
        workspaceId: s.workspaceId ?? prev?.workspaceId,
        workspaceTitle: s.workspaceTitle ?? prev?.workspaceTitle
      });
    }
    const activeIds = /* @__PURE__ */ new Set([
      ...hostSessions.map((s) => s.id),
      ...liveClient.map((s) => s.id)
    ]);
    const hasRealWorkspaces = workspaces.length > 0;
    const list = (activeIds.size > 0 ? Array.from(activeIds).map((id) => map.get(id)).filter(Boolean) : Array.from(map.values())).filter((s) => {
      if (excludedSessionIds.has(s.id)) return false;
      if (s.blank) return false;
      if (hasRealWorkspaces && !s.workspaceId && !s.title.trim()) return false;
      return true;
    });
    list.sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
    return { sessionsById: map, allSessions: list };
  }, [
    bridge,
    includeSubagents,
    liveSessionsTick,
    hostSessions,
    workspaces,
    excludedSessionIds,
    state.sessionCache
  ]);
  const activeCanvas = (0, import_react7.useMemo)(
    () => state.canvases.find((c) => c.id === state.activeCanvasId) ?? state.canvases[0],
    [state.canvases, state.activeCanvasId]
  );
  const placedSessionIds = (0, import_react7.useMemo)(
    () => new Set(
      activeCanvas.nodes.filter((n) => !isCustomNode(n) && Boolean(n.sessionId)).map((n) => n.sessionId)
    ),
    [activeCanvas.nodes]
  );
  const selectedWorkspaceId = state.preferences?.selectedWorkspaceId ?? "all";
  const unplacedInSelectedWorkspaceIds = (0, import_react7.useMemo)(() => {
    return allSessions.filter((s) => {
      if (placedSessionIds.has(s.id)) return false;
      if (selectedWorkspaceId === "__ungrouped__") return !s.workspaceId;
      if (selectedWorkspaceId !== "all") return s.workspaceId === selectedWorkspaceId;
      return true;
    }).map((s) => s.id);
  }, [allSessions, placedSessionIds, selectedWorkspaceId]);
  const mutateState = (0, import_react7.useCallback)(
    (updater, pushHistory = false, immediate = false) => {
      setState((prev) => {
        const next = updater(prev);
        if (pushHistory) {
          setUndoStack((u) => [...u.slice(-39), prev]);
          setRedoStack([]);
        }
        persistState(next, immediate);
        return next;
      });
    },
    [persistState]
  );
  const mutateActiveCanvas = (0, import_react7.useCallback)(
    (updater, pushHistory = false) => {
      mutateState(
        (prev) => ({
          ...prev,
          canvases: prev.canvases.map((c) => c.id === prev.activeCanvasId ? updater(c) : c)
        }),
        pushHistory
      );
    },
    [mutateState]
  );
  const handleSelectWorkspaceId = (0, import_react7.useCallback)(
    (workspaceId) => {
      mutateState(
        (prev) => ({
          ...prev,
          preferences: {
            ...prev.preferences ?? {},
            selectedWorkspaceId: workspaceId
          }
        }),
        false,
        true
      );
    },
    [mutateState]
  );
  const handleViewportCommit = (0, import_react7.useCallback)(
    (vp) => {
      mutateActiveCanvas((c) => ({ ...c, viewport: vp }), false);
    },
    [mutateActiveCanvas]
  );
  const applyProgrammaticViewport = (0, import_react7.useCallback)(
    (vp) => {
      mutateActiveCanvas((c) => ({ ...c, viewport: vp }), false);
      setViewportVersion((v) => v + 1);
    },
    [mutateActiveCanvas]
  );
  const handleFitView = (0, import_react7.useCallback)(() => {
    const el = canvasContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cur = latestStateRef.current.canvases.find(
      (c) => c.id === latestStateRef.current.activeCanvasId
    );
    if (!cur || cur.nodes.length === 0 && cur.frames.length === 0) {
      applyProgrammaticViewport({ x: 80, y: 80, zoom: 1 });
      return;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const n of cur.nodes) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + n.width);
      maxY = Math.max(maxY, n.y + n.height);
    }
    for (const f of cur.frames) {
      const r = getEffectiveFrameRect(f);
      minX = Math.min(minX, r.x);
      minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.width);
      maxY = Math.max(maxY, r.y + r.height);
    }
    const pad = 64;
    const bw = Math.max(100, maxX - minX);
    const bh = Math.max(100, maxY - minY);
    const rawZoom = Math.max(
      0.3,
      Math.min(1.15, Math.min((rect.width - pad * 2) / bw, (rect.height - pad * 2) / bh))
    );
    let zoom = Math.round(rawZoom * 100) / 100;
    if (Math.abs(zoom - 1) <= 0.02) zoom = 1;
    const x = Math.round((rect.width - bw * zoom) / 2 - minX * zoom);
    const y = Math.round((rect.height - bh * zoom) / 2 - minY * zoom);
    applyProgrammaticViewport({ x, y, zoom });
  }, [applyProgrammaticViewport]);
  const addSessionNode = (0, import_react7.useCallback)(
    (sessionId, worldX, worldY) => {
      const curCanvas = latestStateRef.current.canvases.find(
        (c) => c.id === latestStateRef.current.activeCanvasId
      ) ?? latestStateRef.current.canvases[0];
      const existing = curCanvas.nodes.find((n) => !isCustomNode(n) && n.sessionId === sessionId);
      if (existing) {
        setSelection({ type: "nodes", ids: [existing.id] });
        setInspectorOpen(true);
        showToast("\u8BE5\u5BF9\u8BDD\u5DF2\u5728\u5F53\u524D\u753B\u5E03\u4E2D\uFF0C\u5DF2\u4E3A\u4F60\u5B9A\u4F4D");
        return;
      }
      const el = canvasContainerRef.current;
      const vp = curCanvas.viewport;
      let x = worldX;
      let y = worldY;
      if (x === void 0 || y === void 0) {
        const cx = el ? (el.clientWidth / 2 - vp.x) / vp.zoom : 240;
        const cy = el ? (el.clientHeight / 2 - vp.y) / vp.zoom : 200;
        const offset = curCanvas.nodes.length % 6 * 26;
        x = Math.round(cx - DEFAULT_NODE_WIDTH / 2 + offset);
        y = Math.round(cy - DEFAULT_NODE_HEIGHT / 2 + offset);
      }
      const newNode = {
        id: makeId("node"),
        kind: "session",
        sessionId,
        x,
        y,
        width: DEFAULT_NODE_WIDTH,
        height: DEFAULT_NODE_HEIGHT,
        frameId: null
      };
      const snapshot = sessionsById.get(sessionId);
      mutateState((prev) => {
        const nextCache = snapshot ? { ...prev.sessionCache, [sessionId]: snapshot } : prev.sessionCache;
        return {
          ...prev,
          sessionCache: nextCache,
          canvases: prev.canvases.map((c) => {
            if (c.id !== prev.activeCanvasId) return c;
            const hitFrame = findContainingFrame(newNode, c.frames);
            let nextFrames = c.frames;
            if (hitFrame) {
              newNode.frameId = hitFrame.id;
              nextFrames = c.frames.map(
                (f) => f.id === hitFrame.id ? expandFrameToContainNode(f, newNode) : f
              );
            }
            return {
              ...c,
              frames: nextFrames,
              nodes: [...c.nodes, newNode],
              updatedAt: (/* @__PURE__ */ new Date()).toISOString()
            };
          })
        };
      }, true);
      setSelection({ type: "nodes", ids: [newNode.id] });
      setInspectorOpen(true);
    },
    [sessionsById, mutateState, showToast]
  );
  const createCustomNodeAt = (0, import_react7.useCallback)(
    (worldX, worldY) => {
      const curCanvas = latestStateRef.current.canvases.find(
        (c) => c.id === latestStateRef.current.activeCanvasId
      ) ?? latestStateRef.current.canvases[0];
      const el = canvasContainerRef.current;
      const vp = curCanvas.viewport;
      let x = worldX;
      let y = worldY;
      if (x === void 0 || y === void 0) {
        const cx = el ? (el.clientWidth / 2 - vp.x) / vp.zoom : 240;
        const cy = el ? (el.clientHeight / 2 - vp.y) / vp.zoom : 200;
        const offset = curCanvas.nodes.length % 6 * 24;
        x = Math.round(cx - DEFAULT_NODE_WIDTH / 2 + offset);
        y = Math.round(cy - DEFAULT_NODE_HEIGHT / 2 + offset);
      }
      const customCount = curCanvas.nodes.filter((n) => isCustomNode(n)).length + 1;
      const newNode = {
        id: makeId("card"),
        kind: "custom",
        title: `\u601D\u8DEF\u5361\u7247 ${customCount}`,
        content: "",
        color: "amber",
        status: "none",
        x: Math.round(x),
        y: Math.round(y),
        width: DEFAULT_NODE_WIDTH,
        height: DEFAULT_NODE_HEIGHT,
        frameId: null
      };
      mutateActiveCanvas((c) => {
        const hitFrame = findContainingFrame(newNode, c.frames);
        let nextFrames = c.frames;
        if (hitFrame) {
          newNode.frameId = hitFrame.id;
          nextFrames = c.frames.map(
            (f) => f.id === hitFrame.id ? expandFrameToContainNode(f, newNode) : f
          );
        }
        return {
          ...c,
          frames: nextFrames,
          nodes: [...c.nodes, newNode],
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
      }, true);
      setSelection({ type: "nodes", ids: [newNode.id] });
      setInspectorOpen(true);
      showToast("\u5DF2\u65B0\u5EFA\u666E\u901A\u5361\u7247\uFF08\u53CC\u51FB\u6807\u9898\u6216\u6B63\u6587\u53EF\u76F4\u63A5\u7F16\u8F91\uFF09");
    },
    [mutateActiveCanvas, showToast]
  );
  const handleUpdateCustomNode = (0, import_react7.useCallback)(
    (nodeId, patch) => {
      mutateActiveCanvas((c) => ({
        ...c,
        nodes: c.nodes.map((n) => n.id === nodeId ? { ...n, ...patch } : n),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), false);
    },
    [mutateActiveCanvas]
  );
  const handleBatchAddToCanvas = (0, import_react7.useCallback)(
    (sessionIds) => {
      if (sessionIds.length === 0) return;
      mutateState((prev) => {
        const nextCache = { ...prev.sessionCache };
        for (const id of sessionIds) {
          const s = sessionsById.get(id);
          if (s) nextCache[id] = s;
        }
        return {
          ...prev,
          sessionCache: nextCache,
          canvases: prev.canvases.map((c) => {
            if (c.id !== prev.activeCanvasId) return c;
            const existingSet = new Set(
              c.nodes.filter((n) => !isCustomNode(n) && n.sessionId).map((n) => n.sessionId)
            );
            const toAdd = sessionIds.filter((id) => !existingSet.has(id));
            if (toAdd.length === 0) return c;
            let baseY = 80;
            for (const n of c.nodes) baseY = Math.max(baseY, n.y + n.height + 50);
            const cols = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(toAdd.length))));
            const added = toAdd.map((sid, i) => ({
              id: makeId("node"),
              kind: "session",
              sessionId: sid,
              x: 80 + i % cols * (DEFAULT_NODE_WIDTH + 48),
              y: baseY + Math.floor(i / cols) * (DEFAULT_NODE_HEIGHT + 36),
              width: DEFAULT_NODE_WIDTH,
              height: DEFAULT_NODE_HEIGHT,
              frameId: null
            }));
            return {
              ...c,
              nodes: [...c.nodes, ...added],
              updatedAt: (/* @__PURE__ */ new Date()).toISOString()
            };
          })
        };
      }, true);
      showToast(`\u5DF2\u5BFC\u5165 ${sessionIds.length} \u4E2A DSH \u5BF9\u8BDD\u5361\u7247`);
      window.setTimeout(handleFitView, 60);
    },
    [sessionsById, mutateState, showToast, handleFitView]
  );
  const handleFocusOnCanvas = (0, import_react7.useCallback)(
    (sessionId) => {
      const curCanvas = latestStateRef.current.canvases.find(
        (c) => c.id === latestStateRef.current.activeCanvasId
      ) ?? latestStateRef.current.canvases[0];
      const node = curCanvas.nodes.find((n) => !isCustomNode(n) && n.sessionId === sessionId);
      if (!node) return;
      const el = canvasContainerRef.current;
      if (el) {
        const zoom = Math.max(0.8, curCanvas.viewport.zoom);
        const x = Math.round(el.clientWidth / 2 - (node.x + node.width / 2) * zoom);
        const y = Math.round(el.clientHeight / 2 - (node.y + node.height / 2) * zoom);
        applyProgrammaticViewport({ x, y, zoom });
      }
      setSelection({ type: "nodes", ids: [node.id] });
      setInspectorOpen(true);
    },
    [applyProgrammaticViewport]
  );
  const handleOpenSession = (0, import_react7.useCallback)(
    (sessionId) => {
      const ok = bridge.openSession(sessionId);
      if (!ok) {
        showToast("\u672A\u80FD\u81EA\u52A8\u5207\u6362\u4F1A\u8BDD\uFF0C\u8BF7\u4ECE DSH \u5DE6\u4FA7\u5217\u8868\u70B9\u51FB\u6253\u5F00");
      }
    },
    [bridge, showToast]
  );
  const handleUpdateNote = (0, import_react7.useCallback)(
    (sessionId, patch) => {
      mutateState((prev) => {
        const existing = prev.notes[sessionId];
        return {
          ...prev,
          notes: {
            ...prev.notes,
            [sessionId]: {
              sessionId,
              customTitle: patch.customTitle !== void 0 ? patch.customTitle : existing?.customTitle,
              note: patch.note !== void 0 ? patch.note : existing?.note ?? "",
              detail: patch.detail !== void 0 ? patch.detail : existing?.detail,
              status: patch.status !== void 0 ? patch.status : existing?.status,
              color: patch.color !== void 0 ? patch.color : existing?.color,
              updatedAt: (/* @__PURE__ */ new Date()).toISOString()
            }
          }
        };
      }, false);
    },
    [mutateState]
  );
  const handleRenameSessionTitle = (0, import_react7.useCallback)(
    (sessionId, newTitle) => {
      const trimmed = newTitle.trim();
      if (!trimmed) return;
      mutateState((prev) => {
        const existingNote = prev.notes[sessionId];
        const existingSess = prev.sessionCache[sessionId];
        return {
          ...prev,
          notes: {
            ...prev.notes,
            [sessionId]: {
              sessionId,
              customTitle: trimmed,
              note: existingNote?.note ?? "",
              detail: existingNote?.detail,
              status: existingNote?.status,
              color: existingNote?.color,
              updatedAt: (/* @__PURE__ */ new Date()).toISOString()
            }
          },
          sessionCache: existingSess ? {
            ...prev.sessionCache,
            [sessionId]: { ...existingSess, title: trimmed, displayTitle: trimmed }
          } : prev.sessionCache
        };
      }, false);
      setHostSessions(
        (prev) => prev.map((s) => s.id === sessionId ? { ...s, title: trimmed, displayTitle: trimmed } : s)
      );
      void bridge.renameSession(sessionId, trimmed).then((res) => {
        if (res.ok) {
          showToast(`\u5DF2\u91CD\u547D\u540D\u5BF9\u8BDD\u4E3A\u300C${trimmed}\u300D`);
        } else {
          showToast("\u5DF2\u66F4\u65B0\u753B\u5E03\u6807\u9898\uFF08\u540C\u6B65\u5230 DSH \u5931\u8D25\uFF1A" + (res.error ?? "\u672A\u77E5\u9519\u8BEF") + "\uFF09");
        }
      });
    },
    [bridge, mutateState, showToast]
  );
  const wrapNodeIdsInFrame = (0, import_react7.useCallback)(
    (nodeIds) => {
      const curCanvas = latestStateRef.current.canvases.find(
        (c) => c.id === latestStateRef.current.activeCanvasId
      ) ?? latestStateRef.current.canvases[0];
      const selectedNodes = curCanvas.nodes.filter((n) => nodeIds.includes(n.id));
      let bounds = computeFrameBoundsForNodes(selectedNodes);
      if (selectedNodes.length === 0) {
        const el = canvasContainerRef.current;
        const vp = curCanvas.viewport;
        const cx = el ? (el.clientWidth / 2 - vp.x) / vp.zoom : 260;
        const cy = el ? (el.clientHeight / 2 - vp.y) / vp.zoom : 220;
        bounds = {
          x: Math.round(cx - 170),
          y: Math.round(cy - 120),
          width: 340,
          height: 240
        };
      }
      const frameIndex = curCanvas.frames.length + 1;
      const newFrame = {
        id: makeId("frame"),
        title: `\u5E76\u884C\u9636\u6BB5 ${frameIndex}`,
        note: "",
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
        color: "violet",
        collapsed: false
      };
      const idSet = new Set(nodeIds);
      mutateActiveCanvas((c) => ({
        ...c,
        frames: [...c.frames, newFrame],
        nodes: c.nodes.map((n) => idSet.has(n.id) ? { ...n, frameId: newFrame.id } : n),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), true);
      setSelection({ type: "frame", id: newFrame.id });
      setInspectorOpen(true);
      showToast(
        selectedNodes.length > 0 ? `\u5DF2\u5C06 ${selectedNodes.length} \u4E2A\u5E76\u884C\u5361\u7247\u5957\u5165\u5916\u6846\u300C${newFrame.title}\u300D` : `\u5DF2\u65B0\u5EFA\u5E76\u884C\u5916\u6846\u300C${newFrame.title}\u300D\uFF0C\u53EF\u5C06\u5361\u7247\u62D6\u5165\u5176\u4E2D`
      );
    },
    [mutateActiveCanvas, showToast]
  );
  const handleCreateOrWrapFrame = (0, import_react7.useCallback)(() => {
    const selectedIds = selection.type === "nodes" ? selection.ids : [];
    wrapNodeIdsInFrame(selectedIds);
  }, [selection, wrapNodeIdsInFrame]);
  const handleCreateFrameAt = (0, import_react7.useCallback)(
    (worldX, worldY) => {
      const curCanvas = latestStateRef.current.canvases.find(
        (c) => c.id === latestStateRef.current.activeCanvasId
      ) ?? latestStateRef.current.canvases[0];
      const newFrame = {
        id: makeId("frame"),
        title: `\u5E76\u884C\u9636\u6BB5 ${curCanvas.frames.length + 1}`,
        note: "",
        x: Math.round(worldX),
        y: Math.round(worldY),
        width: 340,
        height: 240,
        color: "violet",
        collapsed: false
      };
      mutateActiveCanvas((c) => ({
        ...c,
        frames: [...c.frames, newFrame],
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), true);
      setSelection({ type: "frame", id: newFrame.id });
      setInspectorOpen(true);
    },
    [mutateActiveCanvas]
  );
  const handleRemoveNodes = (0, import_react7.useCallback)(
    (nodeIds) => {
      const idSet = new Set(nodeIds);
      mutateActiveCanvas((c) => ({
        ...c,
        nodes: c.nodes.filter((n) => !idSet.has(n.id)),
        edges: c.edges.filter(
          (e) => !(e.sourceType === "node" && idSet.has(e.sourceId)) && !(e.targetType === "node" && idSet.has(e.targetId))
        ),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), true);
      setSelection({ type: "none" });
    },
    [mutateActiveCanvas]
  );
  const handleDetachNodeFromFrame = (0, import_react7.useCallback)(
    (nodeId) => {
      mutateActiveCanvas((c) => ({
        ...c,
        nodes: c.nodes.map((n) => n.id === nodeId ? { ...n, frameId: null } : n),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), true);
    },
    [mutateActiveCanvas]
  );
  const handleUpdateFrame = (0, import_react7.useCallback)(
    (frameId, patch) => {
      mutateActiveCanvas((c) => ({
        ...c,
        frames: c.frames.map((f) => f.id === frameId ? { ...f, ...patch } : f),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), false);
    },
    [mutateActiveCanvas]
  );
  const handleArrangeFrame = (0, import_react7.useCallback)(
    (frameId, direction) => {
      mutateActiveCanvas((c) => {
        const frame = c.frames.find((f) => f.id === frameId);
        if (!frame) return c;
        const members = c.nodes.filter((n) => n.frameId === frameId);
        if (direction === "auto") {
          const arranged2 = layoutFrameSubgraph(frame, members, c.edges);
          const byId2 = new Map(arranged2.nodes.map((n) => [n.id, n]));
          return {
            ...c,
            frames: c.frames.map((f) => f.id === frameId ? { ...arranged2.frame, collapsed: false } : f),
            nodes: c.nodes.map((n) => byId2.get(n.id) ?? n),
            edges: c.edges.map((e) => {
              const ov = arranged2.edgePortOverrides.get(e.id);
              return ov ? { ...e, sourcePort: ov.sourcePort, targetPort: ov.targetPort } : e;
            }),
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          };
        }
        const arranged = arrangeFrameMembers(frame, members, direction);
        const byId = new Map(arranged.nodes.map((n) => [n.id, n]));
        return {
          ...c,
          frames: c.frames.map((f) => f.id === frameId ? arranged.frame : f),
          nodes: c.nodes.map((n) => byId.get(n.id) ?? n),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
      }, true);
    },
    [mutateActiveCanvas]
  );
  const handleUngroupFrame = (0, import_react7.useCallback)(
    (frameId) => {
      mutateActiveCanvas((c) => ({
        ...c,
        frames: c.frames.filter((f) => f.id !== frameId),
        nodes: c.nodes.map((n) => n.frameId === frameId ? { ...n, frameId: null } : n),
        edges: c.edges.filter(
          (e) => !(e.sourceType === "frame" && e.sourceId === frameId) && !(e.targetType === "frame" && e.targetId === frameId)
        ),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), true);
      setSelection({ type: "none" });
      showToast("\u5DF2\u89E3\u6563\u5916\u6846\uFF0C\u5361\u7247\u5DF2\u4FDD\u7559");
    },
    [mutateActiveCanvas, showToast]
  );
  const handleDeleteFrameWithNodes = (0, import_react7.useCallback)(
    (frameId) => {
      mutateActiveCanvas((c) => {
        const memberIds = new Set(c.nodes.filter((n) => n.frameId === frameId).map((n) => n.id));
        return {
          ...c,
          frames: c.frames.filter((f) => f.id !== frameId),
          nodes: c.nodes.filter((n) => !memberIds.has(n.id)),
          edges: c.edges.filter(
            (e) => !(e.sourceType === "frame" && e.sourceId === frameId) && !(e.targetType === "frame" && e.targetId === frameId) && !(e.sourceType === "node" && memberIds.has(e.sourceId)) && !(e.targetType === "node" && memberIds.has(e.targetId))
          ),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
      }, true);
      setSelection({ type: "none" });
    },
    [mutateActiveCanvas]
  );
  const handleUpdateEdge = (0, import_react7.useCallback)(
    (edgeId, patch) => {
      mutateActiveCanvas((c) => ({
        ...c,
        edges: c.edges.map((e) => e.id === edgeId ? { ...e, ...patch } : e),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), false);
    },
    [mutateActiveCanvas]
  );
  const handleReverseEdge = (0, import_react7.useCallback)(
    (edgeId) => {
      mutateActiveCanvas((c) => ({
        ...c,
        edges: c.edges.map(
          (e) => e.id === edgeId ? {
            ...e,
            sourceType: e.targetType,
            sourceId: e.targetId,
            sourcePort: e.targetPort,
            targetType: e.sourceType,
            targetId: e.sourceId,
            targetPort: e.sourcePort
          } : e
        ),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), true);
    },
    [mutateActiveCanvas]
  );
  const handleDeleteEdge = (0, import_react7.useCallback)(
    (edgeId) => {
      mutateActiveCanvas((c) => ({
        ...c,
        edges: c.edges.filter((e) => e.id !== edgeId),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }), true);
      setSelection({ type: "none" });
    },
    [mutateActiveCanvas]
  );
  const handleAutoLayout = (0, import_react7.useCallback)(() => {
    mutateActiveCanvas((c) => autoLayoutCanvas(c), true);
    window.setTimeout(handleFitView, 40);
    showToast("\u5DF2\u6309\u6D41\u7A0B\u5C42\u7EA7\u4E0E\u5E76\u884C\u5916\u6846\u81EA\u52A8\u6392\u7248");
  }, [mutateActiveCanvas, handleFitView, showToast]);
  const handleUndo = (0, import_react7.useCallback)(() => {
    setUndoStack((u) => {
      if (u.length === 0) return u;
      const previous = u[u.length - 1];
      setRedoStack((r) => [...r, latestStateRef.current]);
      setState(previous);
      persistState(previous);
      setViewportVersion((v) => v + 1);
      return u.slice(0, -1);
    });
  }, [persistState]);
  const handleRedo = (0, import_react7.useCallback)(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setUndoStack((u) => [...u, latestStateRef.current]);
      setState(next);
      persistState(next);
      setViewportVersion((v) => v + 1);
      return r.slice(0, -1);
    });
  }, [persistState]);
  (0, import_react7.useEffect)(() => {
    const onKeyDown = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (e.key === "Escape") {
        setSelection({ type: "none" });
        return;
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        handleFitView();
        return;
      }
      if ((e.key === "n" || e.key === "N") && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        createCustomNodeAt();
        return;
      }
      if (e.key === "g" || e.key === "G") {
        if (selection.type === "nodes" && selection.ids.length > 0) {
          e.preventDefault();
          handleCreateOrWrapFrame();
        }
        return;
      }
      if (e.key === "Backspace" || e.key === "Delete") {
        if (selection.type === "edge") {
          e.preventDefault();
          handleDeleteEdge(selection.id);
        } else if (selection.type === "nodes" && selection.ids.length > 0) {
          e.preventDefault();
          handleRemoveNodes(selection.ids);
        } else if (selection.type === "frame") {
          e.preventDefault();
          handleUngroupFrame(selection.id);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    selection,
    handleUndo,
    handleRedo,
    handleFitView,
    createCustomNodeAt,
    handleCreateOrWrapFrame,
    handleDeleteEdge,
    handleRemoveNodes,
    handleUngroupFrame
  ]);
  const openPrompt = (0, import_react7.useCallback)(
    (title, placeholder, initial, onConfirm) => {
      setPromptDraft(initial);
      setPromptModal({ title, placeholder, initial, onConfirm });
    },
    []
  );
  const handleCreateCanvas = (0, import_react7.useCallback)(() => {
    openPrompt("\u65B0\u5EFA\u4EFB\u52A1\u753B\u5E03", "\u4F8B\u5982\uFF1A\u91CD\u6784\u8BA4\u8BC1\u7CFB\u7EDF / \u6027\u80FD\u4F18\u5316\u4EFB\u52A1", "", (val) => {
      const name2 = val.trim();
      if (!name2) return;
      const nc = createEmptyCanvas(name2);
      mutateState(
        (prev) => ({
          ...prev,
          activeCanvasId: nc.id,
          canvases: [...prev.canvases, nc]
        }),
        true,
        true
      );
      setSelection({ type: "none" });
      showToast(`\u5DF2\u521B\u5EFA\u753B\u5E03\u300C${name2}\u300D`);
    });
  }, [openPrompt, mutateState, showToast]);
  const handleRenameCanvas = (0, import_react7.useCallback)(() => {
    openPrompt("\u91CD\u547D\u540D\u753B\u5E03", "\u8F93\u5165\u65B0\u7684\u753B\u5E03\u540D\u79F0", activeCanvas.name, (val) => {
      const name2 = val.trim();
      if (!name2) return;
      mutateActiveCanvas((c) => ({ ...c, name: name2, updatedAt: (/* @__PURE__ */ new Date()).toISOString() }), true);
    });
  }, [openPrompt, activeCanvas.name, mutateActiveCanvas]);
  const handleDeleteCanvas = (0, import_react7.useCallback)(() => {
    if (latestStateRef.current.canvases.length <= 1) return;
    mutateState(
      (prev) => {
        const remaining = prev.canvases.filter((c) => c.id !== prev.activeCanvasId);
        return {
          ...prev,
          canvases: remaining,
          activeCanvasId: remaining[0].id
        };
      },
      true,
      true
    );
    setSelection({ type: "none" });
    showToast("\u5DF2\u5220\u9664\u753B\u5E03");
  }, [mutateState, showToast]);
  const handleExportJson = (0, import_react7.useCallback)(() => {
    const blob = new Blob([JSON.stringify(latestStateRef.current, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dsh-conversation-flow-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("\u5DF2\u5BFC\u51FA\u753B\u5E03\u6570\u636E JSON");
  }, [showToast]);
  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.canvases) || parsed.canvases.length === 0) {
          throw new Error("\u65E0\u6548\u7684\u753B\u5E03\u6587\u4EF6\u683C\u5F0F");
        }
        mutateState(() => parsed, true, true);
        setViewportVersion((v) => v + 1);
        setSelection({ type: "none" });
        showToast(`\u5DF2\u5BFC\u5165 ${parsed.canvases.length} \u4E2A\u753B\u5E03`);
      } catch (err) {
        showToast("\u5BFC\u5165\u5931\u8D25\uFF1A" + (err instanceof Error ? err.message : String(err)));
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };
  const handleCreateSessionSubmit = async () => {
    setCreatingSess(true);
    try {
      const res = await bridge.createSession({
        title: newSessTitle.trim() || void 0,
        cwd: newSessCwd.trim() || void 0
      });
      if (res.session) {
        const created = res.session;
        setHostSessions((prev) => [created, ...prev]);
        mutateState((prev) => {
          const nextNotes = { ...prev.notes };
          if (newSessNote.trim()) {
            nextNotes[created.id] = {
              sessionId: created.id,
              note: newSessNote.trim(),
              updatedAt: (/* @__PURE__ */ new Date()).toISOString()
            };
          }
          return {
            ...prev,
            notes: nextNotes,
            sessionCache: { ...prev.sessionCache, [created.id]: created }
          };
        }, false);
        addSessionNode(created.id);
        setCreateModal(false);
        setNewSessNote("");
        setNewSessTitle("");
        setNewSessCwd("");
        showToast("\u5DF2\u521B\u5EFA\u65B0 DSH \u5BF9\u8BDD\u5E76\u6DFB\u52A0\u5230\u753B\u5E03");
      } else {
        showToast("\u521B\u5EFA\u5931\u8D25\uFF1A" + (res.error ?? "\u672A\u77E5\u9519\u8BEF"));
      }
    } finally {
      setCreatingSess(false);
    }
  };
  const handleCopyText = (0, import_react7.useCallback)(
    (text, label) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(
          () => showToast(label),
          () => showToast("\u590D\u5236\u5931\u8D25")
        );
      }
    },
    [showToast]
  );
  const handleQuickEditNote = (0, import_react7.useCallback)((sessionId) => {
    const cur = latestStateRef.current.canvases.find(
      (c) => c.id === latestStateRef.current.activeCanvasId
    ) ?? latestStateRef.current.canvases[0];
    const placed = cur.nodes.find((n) => !isCustomNode(n) && n.sessionId === sessionId);
    if (placed) {
      setSelection({ type: "nodes", ids: [placed.id] });
    } else {
      setSelection({ type: "noteOnly", sessionId });
    }
    setInspectorOpen(true);
  }, []);
  const handleSelectCanvas = (0, import_react7.useCallback)(
    (id) => {
      mutateState((prev) => ({ ...prev, activeCanvasId: id }), false);
      setSelection({ type: "none" });
    },
    [mutateState]
  );
  const handleToggleSidebar = (0, import_react7.useCallback)(() => setSidebarOpen((v) => !v), []);
  const handleToggleInspector = (0, import_react7.useCallback)(() => setInspectorOpen((v) => !v), []);
  const handleImportClick = (0, import_react7.useCallback)(() => fileInputRef.current?.click(), []);
  const handleOpenCreateModal = (0, import_react7.useCallback)(() => setCreateModal(true), []);
  const handleCreateCustomNodeDefault = (0, import_react7.useCallback)(() => createCustomNodeAt(), [createCustomNodeAt]);
  const handleToggleSubagents = (0, import_react7.useCallback)(() => {
    setIncludeSubagents((prev) => {
      const next = !prev;
      void refreshSessions(next);
      return next;
    });
  }, [refreshSessions]);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "cf-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      TopBar,
      {
        canvases: state.canvases,
        activeCanvas,
        sidebarOpen,
        inspectorOpen,
        selectedNodeCount: selection.type === "nodes" ? selection.ids.length : 0,
        canUndo: undoStack.length > 0,
        canRedo: redoStack.length > 0,
        saveStatus,
        onToggleSidebar: handleToggleSidebar,
        onToggleInspector: handleToggleInspector,
        onSelectCanvas: handleSelectCanvas,
        onCreateCanvas: handleCreateCanvas,
        onRenameCanvas: handleRenameCanvas,
        onDeleteCanvas: handleDeleteCanvas,
        onCreateCustomNode: handleCreateCustomNodeDefault,
        onCreateFrame: handleCreateOrWrapFrame,
        onAutoLayout: handleAutoLayout,
        onFitView: handleFitView,
        onUndo: handleUndo,
        onRedo: handleRedo,
        onExportJson: handleExportJson,
        onImportJson: handleImportClick
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "cf-main", children: [
      sidebarOpen && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        Sidebar,
        {
          sessions: allSessions,
          workspaces,
          selectedWorkspaceId,
          onSelectWorkspaceId: handleSelectWorkspaceId,
          notes: state.notes,
          placedSessionIds,
          includeSubagents,
          isRefreshing,
          onToggleIncludeSubagents: handleToggleSubagents,
          onRefresh: () => void refreshSessions(includeSubagents),
          onAddToCanvas: (id) => addSessionNode(id),
          onBatchAddToCanvas: handleBatchAddToCanvas,
          onFocusOnCanvas: handleFocusOnCanvas,
          onQuickEditNote: handleQuickEditNote,
          onOpenSession: handleOpenSession,
          onOpenCreateModal: handleOpenCreateModal
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        FlowCanvas,
        {
          canvas: activeCanvas,
          viewportVersion,
          sessionsById,
          notes: state.notes,
          selection,
          unplacedCount: unplacedInSelectedWorkspaceIds.length,
          onSelect: (sel) => {
            setSelection(sel);
            if (sel.type !== "none") setInspectorOpen(true);
          },
          onViewportCommit: handleViewportCommit,
          onCommitCanvas: mutateActiveCanvas,
          onRenameSessionTitle: handleRenameSessionTitle,
          onUpdateNoteText: (sid, noteText) => handleUpdateNote(sid, { note: noteText }),
          onUpdateCustomNode: handleUpdateCustomNode,
          onCreateCustomNodeAt: createCustomNodeAt,
          onOpenSession: handleOpenSession,
          onWrapSelectedNodes: handleCreateOrWrapFrame,
          onWrapNodeIds: wrapNodeIdsInFrame,
          onCreateFrameAt: handleCreateFrameAt,
          onRemoveNodes: handleRemoveNodes,
          onDetachNodeFromFrame: handleDetachNodeFromFrame,
          onArrangeFrame: handleArrangeFrame,
          onUngroupFrame: handleUngroupFrame,
          onDeleteFrameWithNodes: handleDeleteFrameWithNodes,
          onUpdateEdge: handleUpdateEdge,
          onReverseEdge: handleReverseEdge,
          onDeleteEdge: handleDeleteEdge,
          onDropSession: (sid, wx, wy) => addSessionNode(sid, wx, wy),
          onImportAllUnplaced: () => handleBatchAddToCanvas(unplacedInSelectedWorkspaceIds),
          onAutoLayout: handleAutoLayout,
          onFitView: handleFitView,
          containerRef: canvasContainerRef
        }
      ),
      inspectorOpen && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        Inspector,
        {
          canvas: activeCanvas,
          selection,
          sessionsById,
          notes: state.notes,
          onClose: () => setInspectorOpen(false),
          onUpdateNote: handleUpdateNote,
          onRenameSessionTitle: handleRenameSessionTitle,
          onUpdateCustomNode: handleUpdateCustomNode,
          onOpenSession: handleOpenSession,
          onRemoveNodes: handleRemoveNodes,
          onDetachNodeFromFrame: handleDetachNodeFromFrame,
          onUpdateFrame: handleUpdateFrame,
          onArrangeFrame: handleArrangeFrame,
          onUngroupFrame: handleUngroupFrame,
          onDeleteFrameWithNodes: handleDeleteFrameWithNodes,
          onSelectNode: (nodeId) => setSelection({ type: "nodes", ids: [nodeId] }),
          onUpdateEdge: handleUpdateEdge,
          onReverseEdge: handleReverseEdge,
          onDeleteEdge: handleDeleteEdge,
          onWrapSelectedNodes: handleCreateOrWrapFrame,
          onCopyText: handleCopyText
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      "input",
      {
        ref: fileInputRef,
        type: "file",
        accept: "application/json,.json",
        style: { display: "none" },
        onChange: handleImportFileChange
      }
    ),
    promptModal && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "cf-modal-backdrop", onClick: () => setPromptModal(null), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "cf-modal", onClick: (e) => e.stopPropagation(), children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h4", { children: promptModal.title }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "input",
        {
          className: "cf-input",
          autoFocus: true,
          placeholder: promptModal.placeholder,
          value: promptDraft,
          onChange: (e) => setPromptDraft(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") {
              promptModal.onConfirm(promptDraft);
              setPromptModal(null);
            }
            if (e.key === "Escape") setPromptModal(null);
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "cf-modal-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { className: "cf-btn cf-btn-outline", onClick: () => setPromptModal(null), children: "\u53D6\u6D88" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            className: "cf-btn cf-btn-primary",
            onClick: () => {
              promptModal.onConfirm(promptDraft);
              setPromptModal(null);
            },
            children: "\u786E\u5B9A"
          }
        )
      ] })
    ] }) }),
    createModal && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "cf-modal-backdrop", onClick: () => setCreateModal(false), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "cf-modal", onClick: (e) => e.stopPropagation(), children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h4", { children: "\u65B0\u5EFA DSH \u5BF9\u8BDD\u5E76\u6DFB\u52A0\u5230\u753B\u5E03" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "cf-field", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "cf-field-label", children: "\u5BF9\u8BDD\u540D\u79F0\uFF08\u6807\u9898\uFF0C\u53EF\u9009\uFF09" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "input",
          {
            className: "cf-input",
            autoFocus: true,
            placeholder: "\u4F8B\u5982\uFF1A\u6392\u67E5\u63A5\u53E3\u8D85\u65F6\u95EE\u9898\uFF08\u7559\u7A7A\u7531 DSH \u81EA\u52A8\u751F\u6210\uFF09",
            value: newSessTitle,
            onChange: (e) => setNewSessTitle(e.target.value)
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "cf-field", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "cf-field-label", children: "\u5361\u7247\u5907\u6CE8\uFF08\u663E\u793A\u5728\u6807\u9898\u4E0B\u65B9\uFF0C\u53EF\u9009\uFF09" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "input",
          {
            className: "cf-input",
            placeholder: "\u4F8B\u5982\uFF1A\u91CD\u70B9\u68C0\u67E5\u91CD\u8BD5\u8D85\u65F6\u914D\u7F6E\u4E0E\u8FDE\u63A5\u6C60",
            value: newSessNote,
            onChange: (e) => setNewSessNote(e.target.value)
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "cf-field", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "cf-field-label", children: "\u5DE5\u4F5C\u76EE\u5F55\uFF08\u53EF\u9009\uFF09" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "input",
          {
            className: "cf-input",
            placeholder: "\u4F8B\u5982\uFF1A/Users/you/project\uFF08\u7559\u7A7A\u4F7F\u7528\u9ED8\u8BA4\u76EE\u5F55\uFF09",
            value: newSessCwd,
            onChange: (e) => setNewSessCwd(e.target.value)
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "cf-modal-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            className: "cf-btn cf-btn-outline",
            onClick: () => setCreateModal(false),
            disabled: creatingSess,
            children: "\u53D6\u6D88"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            className: "cf-btn cf-btn-primary",
            onClick: () => void handleCreateSessionSubmit(),
            disabled: creatingSess,
            children: creatingSess ? "\u521B\u5EFA\u4E2D..." : "\u521B\u5EFA\u5E76\u52A0\u5165\u753B\u5E03"
          }
        )
      ] })
    ] }) }),
    toast && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "cf-toast", children: toast })
  ] });
};

// src/client/index.ts
var name = "conversation-flow";
var inject = ["slots"];
var PANEL_ID = "conversation-flow";
function apiUrl(routePath) {
  const relative = routePath.replace(/^\/+/, "");
  if (typeof document === "undefined") return `/${relative}`;
  try {
    return new URL(relative, document.baseURI).toString();
  } catch {
    return `/${relative}`;
  }
}
function toIsoTime(v) {
  if (v === void 0 || v === null || v === "") return void 0;
  if (typeof v === "number") {
    const ms = v > 1e12 ? v : v * 1e3;
    return new Date(ms).toISOString();
  }
  return String(v);
}
function readClientArchivedIds(ctx) {
  const archived = /* @__PURE__ */ new Set();
  const wsCandidates = [
    ctx.get?.("uiWorkspace") ?? ctx.uiWorkspace,
    ctx.get?.("workspaces"),
    ctx.get?.("workspace")
  ];
  for (const svc of wsCandidates) {
    if (!svc) continue;
    try {
      const direct = svc.archivedSessionIds;
      if (direct) {
        for (const id of direct) if (typeof id === "string") archived.add(id);
      }
      const snap = svc.state?.getSnapshot?.();
      if (snap?.archivedSessionIds) {
        for (const id of snap.archivedSessionIds) if (typeof id === "string") archived.add(id);
      }
    } catch {
    }
  }
  return archived;
}
function readClientSessions(ctx, includeSubagents, excludedIds) {
  const sessionsSvc = ctx.get?.("sessions") ?? ctx.sessions;
  const snap = sessionsSvc?.list?.getSnapshot?.();
  const byId = snap?.byId;
  if (!byId || typeof byId !== "object") return [];
  const clientArchived = readClientArchivedIds(ctx);
  const result = [];
  for (const [key, item] of Object.entries(byId)) {
    if (!item || typeof item !== "object") continue;
    const id = item.id || item.sessionId || key;
    if (excludedIds.has(id) || clientArchived.has(id) || item.archived === true || item.blank === true || item.archivedAt !== void 0 && item.archivedAt !== null && item.archivedAt !== "") {
      continue;
    }
    if (!includeSubagents && (item.origin === "subagent" || item.origin === "side")) continue;
    const cwd = typeof item.cwd === "string" ? item.cwd : void 0;
    const cwdBase = cwd ? cwd.replace(/[/\\]+$/, "").split(/[/\\]/).pop() : void 0;
    const rawTitle = (item.title ?? "").trim();
    const displayTitle = (item.displayTitle ?? "").trim() || rawTitle || cwdBase || `\u4F1A\u8BDD ${id.slice(0, 8)}`;
    result.push({
      id,
      title: rawTitle,
      displayTitle,
      cwd,
      origin: item.origin,
      running: Boolean(item.running),
      blank: Boolean(item.blank),
      createdAt: toIsoTime(item.createdAt),
      updatedAt: toIsoTime(item.updatedAt)
    });
  }
  return result;
}
function FlowNavIcon({ size = 16 }) {
  return import_react8.default.createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.85,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true"
    },
    import_react8.default.createElement("rect", { x: 2, y: 8.5, width: 5, height: 7, rx: 1.5 }),
    import_react8.default.createElement("rect", {
      x: 9.5,
      y: 3,
      width: 6.5,
      height: 18,
      rx: 2,
      strokeDasharray: "3 2"
    }),
    import_react8.default.createElement("rect", { x: 18.5, y: 8.5, width: 3.5, height: 7, rx: 1.2 }),
    import_react8.default.createElement("path", { d: "M7 12h2.5M16 12h2.5" })
  );
}
function CloseIcon({ size = 13 }) {
  return import_react8.default.createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2.2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true"
    },
    import_react8.default.createElement("path", { d: "M18 6 6 18M6 6l12 12" })
  );
}
var CanvasErrorBoundary = class extends import_react8.default.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return import_react8.default.createElement(
        "div",
        { style: { padding: 24, color: "var(--dsw-alias-state-error-primary, #ef4444)" } },
        import_react8.default.createElement("h3", null, "Conversation Flow \u6E32\u67D3\u5F02\u5E38"),
        import_react8.default.createElement(
          "pre",
          { style: { whiteSpace: "pre-wrap", fontSize: 12 } },
          this.state.error.message
        )
      );
    }
    return this.props.children;
  }
};
function getNavLabel(ctx) {
  const locale = ctx.get?.("locale") ?? ctx.locale;
  const active = locale?.getSnapshot?.()?.active ?? "";
  if (active.toLowerCase().startsWith("en")) return "Flow Canvas";
  return "\u5BF9\u8BDD\u753B\u5E03";
}
function apply(ctx) {
  ctx.effect(() => {
    if (typeof document === "undefined") return;
    const style = document.createElement("style");
    style.dataset.dshConversationFlow = "true";
    style.textContent = true ? ".cf-root {\n  --cf-bg: var(--dsw-alias-bg-base, #f8fafc);\n  --cf-bg-secondary: var(--dsw-alias-bg-layer-1, #ffffff);\n  --cf-bg-tertiary: var(--dsw-alias-bg-layer-2, #f1f5f9);\n  --cf-text: var(--dsw-alias-label-primary, #0f172a);\n  --cf-text-secondary: var(--dsw-alias-label-secondary, #475569);\n  --cf-text-tertiary: var(--dsw-alias-label-tertiary, #94a3b8);\n  --cf-border: var(--dsw-alias-border-l2, rgba(148, 163, 184, 0.32));\n  --cf-border-subtle: var(--dsw-alias-border-l1, rgba(148, 163, 184, 0.18));\n  --cf-accent: var(--dsw-alias-brand-primary, #3b82f6);\n  --cf-danger: var(--dsw-alias-state-error-primary, #ef4444);\n  --cf-success: var(--dsw-alias-state-success-primary, #10b981);\n  --cf-warning: var(--dsw-alias-state-warn-primary, #f59e0b);\n  --cf-shadow-sm: var(--dsw-shadow-lv1, 0 1px 3px rgba(15, 23, 42, 0.08));\n  --cf-shadow-md: 0 8px 24px rgba(15, 23, 42, 0.12), 0 2px 6px rgba(15, 23, 42, 0.06);\n  --cf-shadow-lg: 0 16px 36px rgba(15, 23, 42, 0.18), 0 4px 12px rgba(15, 23, 42, 0.08);\n  --cf-dot-color: rgba(148, 163, 184, 0.28);\n\n  display: flex;\n  flex-direction: column;\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n  overflow: hidden;\n  background: var(--cf-bg);\n  color: var(--cf-text);\n  font-size: 13px;\n  line-height: 1.45;\n  position: relative;\n}\n\n:where(.cf-root) *,\n:where(.cf-root) *::before,\n:where(.cf-root) *::after {\n  box-sizing: border-box;\n}\n\n:where(.cf-root) button,\n:where(.cf-root) input,\n:where(.cf-root) textarea,\n:where(.cf-root) select {\n  font-family: inherit;\n  font-size: inherit;\n  color: inherit;\n}\n\n:where(.cf-root) button {\n  cursor: pointer;\n  border: none;\n  background: transparent;\n}\n\n:where(.cf-root) button:disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n.cf-main {\n  flex: 1;\n  display: flex;\n  min-height: 0;\n  position: relative;\n  overflow: hidden;\n}\n\n/* Top Bar */\n.cf-topbar {\n  height: 48px;\n  flex-shrink: 0;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 0 12px;\n  background: var(--cf-bg-secondary);\n  border-bottom: 1px solid var(--cf-border);\n  z-index: 20;\n}\n\n.cf-topbar-left,\n.cf-topbar-center,\n.cf-topbar-right {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n}\n\n.cf-brand {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  font-weight: 600;\n  font-size: 13.5px;\n  padding-right: 6px;\n  white-space: nowrap;\n}\n\n.cf-brand-dot {\n  width: 22px;\n  height: 22px;\n  border-radius: 6px;\n  background: linear-gradient(135deg, #3b82f6, #8b5cf6);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  color: #fff;\n  flex-shrink: 0;\n}\n\n.cf-divider {\n  width: 1px;\n  height: 20px;\n  background: var(--cf-border);\n  margin: 0 2px;\n}\n\n.cf-canvas-select {\n  height: 30px;\n  padding: 0 24px 0 10px;\n  border-radius: 7px;\n  border: 1px solid var(--cf-border);\n  background: var(--cf-bg-tertiary);\n  font-weight: 500;\n  max-width: 200px;\n  outline: none;\n  cursor: pointer;\n}\n\n.cf-canvas-select:focus {\n  border-color: var(--cf-accent);\n}\n\n.cf-btn {\n  height: 30px;\n  padding: 0 11px;\n  border-radius: 7px;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 12.5px;\n  font-weight: 500;\n  color: var(--cf-text);\n  background: transparent;\n  border: 1px solid transparent;\n  transition: background 0.14s, border-color 0.14s, color 0.14s, box-shadow 0.14s;\n  white-space: nowrap;\n}\n\n.cf-btn:hover:not(:disabled) {\n  background: var(--dsw-alias-interactive-bg-hover, var(--cf-bg-tertiary));\n}\n\n.cf-btn-outline {\n  border: 1px solid var(--cf-border);\n  background: var(--cf-bg-tertiary);\n  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);\n}\n\n.cf-btn-outline:hover:not(:disabled) {\n  border-color: var(--cf-accent);\n  background: var(--dsw-alias-interactive-bg-hover, var(--cf-bg-secondary));\n}\n\n.cf-btn-primary {\n  background: var(--dsw-alias-button-primary-fill, #3b82f6);\n  color: var(--dsw-alias-label-primary-foreground, #ffffff);\n  border: 1px solid transparent;\n  box-shadow: 0 1px 3px rgba(59, 130, 246, 0.28);\n}\n\n.cf-btn-primary:hover:not(:disabled) {\n  filter: brightness(0.94);\n}\n\n.cf-btn-danger {\n  color: var(--cf-danger);\n}\n\n.cf-btn-danger:hover:not(:disabled) {\n  background: rgba(239, 68, 68, 0.12);\n  border-color: rgba(239, 68, 68, 0.35);\n}\n\n.cf-btn-icon {\n  width: 30px;\n  height: 30px;\n  padding: 0;\n  justify-content: center;\n  border: 1px solid transparent;\n}\n\n.cf-btn-active {\n  background: rgba(59, 130, 246, 0.14);\n  color: var(--cf-accent);\n  border: 1px solid rgba(59, 130, 246, 0.38);\n}\n\n.cf-save-pill {\n  font-size: 11.5px;\n  color: var(--cf-text-tertiary);\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  padding: 0 6px;\n}\n\n/* Sidebar */\n.cf-sidebar {\n  width: 296px;\n  flex-shrink: 0;\n  display: flex;\n  flex-direction: column;\n  background: var(--cf-bg-secondary);\n  border-right: 1px solid var(--cf-border);\n  min-height: 0;\n  z-index: 15;\n}\n\n.cf-sidebar-header {\n  padding: 10px 12px 8px;\n  border-bottom: 1px solid var(--cf-border-subtle);\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.cf-sidebar-title-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n}\n\n.cf-sidebar-title {\n  font-weight: 600;\n  font-size: 13px;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.cf-badge {\n  font-size: 11px;\n  font-weight: 600;\n  padding: 1px 6px;\n  border-radius: 99px;\n  background: var(--cf-bg-tertiary);\n  color: var(--cf-text-secondary);\n}\n\n.cf-search-box {\n  position: relative;\n  display: flex;\n  align-items: center;\n}\n\n.cf-search-box svg {\n  position: absolute;\n  left: 9px;\n  color: var(--cf-text-tertiary);\n  pointer-events: none;\n}\n\n.cf-input {\n  width: 100%;\n  height: 31px;\n  padding: 0 10px;\n  border-radius: 7px;\n  border: 1px solid var(--cf-border);\n  background: var(--cf-bg);\n  outline: none;\n  font-size: 12.5px;\n  transition: border-color 0.14s;\n}\n\n.cf-input:focus {\n  border-color: var(--cf-accent);\n}\n\n.cf-search-input {\n  padding-left: 29px;\n}\n\n.cf-filter-row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 5px;\n}\n\n.cf-chip {\n  height: 25px;\n  padding: 0 9px;\n  border-radius: 99px;\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--cf-text-secondary);\n  background: var(--cf-bg);\n  border: 1px solid var(--cf-border);\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  transition: background 0.12s, border-color 0.12s, color 0.12s, box-shadow 0.12s;\n}\n\n.cf-chip:hover {\n  color: var(--cf-text);\n  border-color: var(--cf-accent);\n  background: var(--dsw-alias-interactive-bg-hover, var(--cf-bg-tertiary));\n}\n\n.cf-chip-active {\n  background: rgba(59, 130, 246, 0.15);\n  color: var(--cf-accent);\n  border: 1px solid rgba(59, 130, 246, 0.48);\n  font-weight: 600;\n}\n\n.cf-conv-list {\n  flex: 1;\n  overflow-y: auto;\n  padding: 8px;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.cf-conv-item {\n  padding: 9px 10px;\n  border-radius: 9px;\n  border: 1px solid var(--cf-border-subtle);\n  background: var(--cf-bg);\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  cursor: grab;\n  transition: border-color 0.14s, background 0.14s;\n  position: relative;\n}\n\n.cf-conv-item:hover {\n  border-color: var(--cf-accent);\n  background: var(--cf-bg-secondary);\n}\n\n.cf-conv-item:active {\n  cursor: grabbing;\n}\n\n.cf-conv-item-placed {\n  border-left: 3px solid var(--cf-accent);\n}\n\n.cf-conv-item-top {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 6px;\n}\n\n.cf-conv-title {\n  font-weight: 600;\n  font-size: 12.5px;\n  color: var(--cf-text);\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n  word-break: break-word;\n  flex: 1;\n}\n\n.cf-conv-sub {\n  font-size: 11px;\n  color: var(--cf-text-tertiary);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.cf-conv-meta {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  margin-top: 2px;\n  font-size: 11px;\n  color: var(--cf-text-tertiary);\n}\n\n.cf-conv-actions {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  flex-shrink: 0;\n}\n\n.cf-mini-btn {\n  width: 24px;\n  height: 24px;\n  border-radius: 6px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--cf-text-secondary);\n  transition: background 0.12s, color 0.12s;\n}\n\n.cf-mini-btn:hover {\n  background: var(--dsw-alias-interactive-bg-hover, var(--cf-bg-tertiary));\n  color: var(--cf-text);\n}\n\n.cf-sidebar-footer {\n  padding: 8px 10px;\n  border-top: 1px solid var(--cf-border-subtle);\n  display: flex;\n  gap: 6px;\n}\n\n.cf-sidebar-footer .cf-btn {\n  flex: 1;\n  justify-content: center;\n}\n\n/* Running pulse */\n.cf-run-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 99px;\n  display: inline-block;\n  flex-shrink: 0;\n}\n\n.cf-run-dot-running {\n  background: var(--cf-success);\n  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);\n  animation: cf-pulse 1.5s infinite;\n}\n\n.cf-run-dot-idle {\n  background: var(--cf-text-tertiary);\n  opacity: 0.45;\n}\n\n@keyframes cf-pulse {\n  0%, 100% { opacity: 1; transform: scale(1); }\n  50% { opacity: 0.5; transform: scale(0.85); }\n}\n\n/* Canvas Area */\n.cf-canvas-wrap {\n  flex: 1;\n  position: relative;\n  overflow: hidden;\n  background-color: var(--cf-bg);\n  user-select: none;\n  touch-action: none;\n}\n\n.cf-canvas-world {\n  position: absolute;\n  top: 0;\n  left: 0;\n  transform-origin: 0 0;\n}\n\n/* Group Frame (\u5916\u6846) */\n.cf-frame {\n  position: absolute;\n  border-radius: 14px;\n  border: 2px dashed;\n  transition: box-shadow 0.15s, border-style 0.15s;\n}\n\n.cf-frame-selected {\n  border-style: solid;\n  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.25), var(--cf-shadow-md);\n}\n\n.cf-frame-drop-target {\n  border-style: solid !important;\n  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.35) !important;\n}\n\n.cf-frame-header {\n  height: 40px;\n  padding: 0 10px 0 12px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  border-bottom: 1px solid rgba(148, 163, 184, 0.18);\n  border-radius: 12px 12px 0 0;\n  cursor: grab;\n}\n\n.cf-frame-header:active {\n  cursor: grabbing;\n}\n\n.cf-frame-title-group {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n  flex: 1;\n}\n\n.cf-frame-title {\n  font-weight: 700;\n  font-size: 13px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.cf-frame-title-input {\n  height: 26px;\n  padding: 0 6px;\n  border-radius: 5px;\n  border: 1px solid var(--cf-accent);\n  background: var(--cf-bg-secondary);\n  font-weight: 600;\n  font-size: 13px;\n  width: 100%;\n  outline: none;\n}\n\n.cf-frame-count {\n  font-size: 11px;\n  font-weight: 600;\n  padding: 1px 7px;\n  border-radius: 99px;\n  background: rgba(15, 23, 42, 0.08);\n  white-space: nowrap;\n  flex-shrink: 0;\n}\n\n.cf-frame-collapsed-body {\n  padding: 6px 12px;\n  font-size: 11.5px;\n  color: var(--cf-text-secondary);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.cf-frame-resize {\n  position: absolute;\n  right: 2px;\n  bottom: 2px;\n  width: 16px;\n  height: 16px;\n  cursor: nwse-resize;\n  display: flex;\n  align-items: flex-end;\n  justify-content: flex-end;\n  padding: 3px;\n  opacity: 0.5;\n}\n\n.cf-frame-resize:hover {\n  opacity: 1;\n}\n\n/* Conversation Card (Node) */\n.cf-node {\n  position: absolute;\n  border-radius: 11px;\n  background: var(--cf-bg-secondary);\n  border: 1.5px solid var(--cf-border);\n  box-shadow: var(--cf-shadow-sm);\n  display: flex;\n  flex-direction: column;\n  cursor: grab;\n  transition: box-shadow 0.14s, border-color 0.14s;\n  -webkit-font-smoothing: antialiased;\n  text-rendering: geometricPrecision;\n}\n\n.cf-node-custom {\n  border-style: dashed;\n}\n\n.cf-node-custom.cf-node-selected {\n  border-style: solid;\n}\n\n.cf-node:hover {\n  box-shadow: var(--cf-shadow-md);\n  border-color: var(--cf-accent);\n}\n\n.cf-node:active {\n  cursor: grabbing;\n}\n\n.cf-node-selected {\n  border-color: var(--cf-accent) !important;\n  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.26), var(--cf-shadow-md) !important;\n}\n\n.cf-node-accent-bar {\n  height: 4px;\n  border-radius: 9px 9px 0 0;\n  width: 100%;\n  flex-shrink: 0;\n}\n\n.cf-node-body {\n  flex: 1;\n  padding: 9px 11px 8px;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  min-height: 0;\n  overflow: hidden;\n}\n\n.cf-node-header {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 6px;\n}\n\n.cf-node-title {\n  font-weight: 600;\n  font-size: 13px;\n  line-height: 1.35;\n  color: var(--cf-text);\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n  word-break: break-word;\n  flex: 1;\n}\n\n.cf-node-inline-input {\n  width: 100%;\n  padding: 2px 6px;\n  border-radius: 5px;\n  border: 1px solid var(--cf-accent);\n  background: var(--cf-bg);\n  font-weight: 600;\n  font-size: 13px;\n  outline: none;\n}\n\n.cf-node-sub {\n  font-size: 11px;\n  color: var(--cf-text-secondary);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.cf-node-remark {\n  font-size: 11.5px;\n  line-height: 1.4;\n  color: var(--cf-text-secondary);\n  background: var(--cf-bg-tertiary);\n  padding: 3px 6px;\n  border-radius: 5px;\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n  word-break: break-word;\n  cursor: text;\n}\n\n.cf-node-custom-body {\n  font-size: 12px;\n  line-height: 1.45;\n  color: var(--cf-text-secondary);\n  white-space: pre-wrap;\n  word-break: break-word;\n  overflow: hidden;\n  flex: 1;\n  cursor: text;\n}\n\n.cf-node-remark-placeholder {\n  font-size: 11px;\n  color: var(--cf-text-tertiary);\n  opacity: 0;\n  cursor: text;\n  padding: 2px 4px;\n  border-radius: 4px;\n  transition: opacity 0.14s, background 0.12s;\n}\n\n.cf-node:hover .cf-node-remark-placeholder,\n.cf-node-selected .cf-node-remark-placeholder {\n  opacity: 0.85;\n}\n\n.cf-node-remark-placeholder:hover {\n  background: var(--cf-bg-tertiary);\n  color: var(--cf-text-secondary);\n}\n\n.cf-node-inline-textarea {\n  width: 100%;\n  min-height: 44px;\n  padding: 4px 6px;\n  border-radius: 5px;\n  border: 1px solid var(--cf-accent);\n  background: var(--cf-bg);\n  font-size: 11.5px;\n  line-height: 1.4;\n  resize: none;\n  outline: none;\n}\n\n.cf-custom-tag {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  padding: 1px 5px;\n  border-radius: 4px;\n  font-size: 10px;\n  font-weight: 600;\n  background: rgba(245, 158, 11, 0.16);\n  color: #d97706;\n  flex-shrink: 0;\n}\n\n.cf-node-resize {\n  position: absolute;\n  right: 2px;\n  bottom: 2px;\n  width: 14px;\n  height: 14px;\n  cursor: nwse-resize;\n  display: flex;\n  align-items: flex-end;\n  justify-content: flex-end;\n  padding: 2px;\n  opacity: 0;\n  transition: opacity 0.14s;\n  z-index: 5;\n}\n\n.cf-node:hover .cf-node-resize,\n.cf-node-selected .cf-node-resize {\n  opacity: 0.75;\n}\n\n.cf-node-resize:hover {\n  opacity: 1 !important;\n}\n\n.cf-node-footer {\n  margin-top: auto;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  padding-top: 3px;\n  font-size: 10.5px;\n  color: var(--cf-text-tertiary);\n}\n\n.cf-node-open-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  padding: 1px 6px;\n  border-radius: 5px;\n  font-size: 10.5px;\n  color: var(--cf-text-secondary);\n  background: var(--cf-bg-tertiary);\n  opacity: 0;\n  transition: opacity 0.14s, color 0.12s, background 0.12s;\n}\n\n.cf-node:hover .cf-node-open-btn,\n.cf-node-selected .cf-node-open-btn {\n  opacity: 1;\n}\n\n.cf-node-open-btn:hover {\n  color: var(--cf-accent);\n  background: rgba(59, 130, 246, 0.12);\n}\n\n.cf-node-quick-actions {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n}\n\n.cf-frame-drop-pill {\n  font-size: 10.5px;\n  font-weight: 600;\n  padding: 2px 7px;\n  border-radius: 99px;\n  background: #3b82f6;\n  color: #ffffff;\n  white-space: nowrap;\n  flex-shrink: 0;\n}\n\n.cf-edge-related .cf-edge-path {\n  stroke: #60a5fa;\n  stroke-width: 2.6;\n}\n\n.cf-edge-inline-editor {\n  position: absolute;\n  transform: translate(-50%, -50%);\n  z-index: 30;\n}\n\n.cf-edge-inline-editor input {\n  height: 26px;\n  width: 150px;\n  padding: 0 8px;\n  border-radius: 99px;\n  border: 1.5px solid var(--cf-accent);\n  background: var(--cf-bg-secondary);\n  box-shadow: var(--cf-shadow-md);\n  font-size: 11.5px;\n  text-align: center;\n  outline: none;\n}\n\n/* Context Menu */\n.cf-context-menu {\n  position: absolute;\n  min-width: 172px;\n  padding: 5px;\n  border-radius: 10px;\n  background: var(--cf-bg-secondary);\n  border: 1px solid var(--cf-border);\n  box-shadow: var(--cf-shadow-lg);\n  z-index: 90;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n.cf-context-item {\n  height: 30px;\n  padding: 0 9px;\n  border-radius: 6px;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 12.5px;\n  color: var(--cf-text);\n  text-align: left;\n  transition: background 0.1s;\n}\n\n.cf-context-item:hover {\n  background: var(--dsw-alias-interactive-bg-hover, var(--cf-bg-tertiary));\n}\n\n.cf-context-item-danger {\n  color: var(--cf-danger);\n}\n\n.cf-context-item-danger:hover {\n  background: rgba(239, 68, 68, 0.12);\n}\n\n.cf-context-sep {\n  height: 1px;\n  background: var(--cf-border-subtle);\n  margin: 3px 4px;\n}\n\n/* Bottom HUD */\n.cf-hud-bar {\n  position: absolute;\n  left: 14px;\n  bottom: 14px;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  z-index: 18;\n}\n\n.cf-hud-group {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  padding: 3px;\n  border-radius: 9px;\n  background: var(--cf-bg-secondary);\n  border: 1px solid var(--cf-border);\n  box-shadow: var(--cf-shadow-md);\n}\n\n.cf-mode-btn {\n  height: 26px;\n  padding: 0 8px;\n  border-radius: 6px;\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--cf-text-secondary);\n  transition: background 0.12s, color 0.12s;\n}\n\n.cf-mode-btn:hover {\n  background: var(--cf-bg-tertiary);\n  color: var(--cf-text);\n}\n\n.cf-mode-btn-active {\n  background: rgba(59, 130, 246, 0.15);\n  color: var(--cf-accent);\n  font-weight: 600;\n}\n\n.cf-stats-pill {\n  height: 32px;\n  padding: 0 10px;\n  border-radius: 9px;\n  background: var(--cf-bg-secondary);\n  border: 1px solid var(--cf-border);\n  box-shadow: var(--cf-shadow-sm);\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 11.5px;\n  color: var(--cf-text-tertiary);\n}\n\n.cf-note-tag {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  padding: 1px 5px;\n  border-radius: 4px;\n  font-size: 10px;\n  font-weight: 600;\n  background: rgba(139, 92, 246, 0.14);\n  color: #8b5cf6;\n  flex-shrink: 0;\n}\n\n.cf-status-pill {\n  display: inline-flex;\n  align-items: center;\n  padding: 1px 6px;\n  border-radius: 99px;\n  font-size: 10px;\n  font-weight: 600;\n  white-space: nowrap;\n}\n\n/* Connection Ports */\n.cf-port {\n  position: absolute;\n  width: 12px;\n  height: 12px;\n  border-radius: 99px;\n  background: var(--cf-bg-secondary);\n  border: 2px solid var(--cf-accent);\n  cursor: crosshair;\n  opacity: 0;\n  transform: translate(-50%, -50%) scale(0.85);\n  transition: opacity 0.12s, transform 0.12s, background 0.12s;\n  z-index: 6;\n}\n\n.cf-node:hover .cf-port,\n.cf-node-selected .cf-port,\n.cf-frame:hover > .cf-port,\n.cf-frame-selected > .cf-port,\n.cf-connecting .cf-port {\n  opacity: 1;\n  transform: translate(-50%, -50%) scale(1);\n}\n\n.cf-port:hover {\n  background: var(--cf-accent);\n  transform: translate(-50%, -50%) scale(1.28) !important;\n}\n\n.cf-port-frame {\n  width: 14px;\n  height: 14px;\n  border-width: 2.5px;\n}\n\n.cf-port-top { left: 50%; top: 0; }\n.cf-port-right { left: 100%; top: 50%; }\n.cf-port-bottom { left: 50%; top: 100%; }\n.cf-port-left { left: 0; top: 50%; }\n\n/* SVG Edge Layer */\n.cf-edges-svg {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: 1px;\n  height: 1px;\n  overflow: visible;\n  pointer-events: none;\n  z-index: 3;\n}\n\n.cf-edge-hit {\n  fill: none;\n  stroke: transparent;\n  stroke-width: 16;\n  pointer-events: stroke;\n  cursor: pointer;\n}\n\n.cf-edge-path {\n  fill: none;\n  stroke: #94a3b8;\n  stroke-width: 2.2;\n  transition: stroke 0.14s, stroke-width 0.14s;\n  pointer-events: none;\n}\n\n.cf-edge-group:hover .cf-edge-path {\n  stroke: #3b82f6;\n  stroke-width: 2.8;\n}\n\n.cf-edge-selected .cf-edge-path {\n  stroke: #3b82f6;\n  stroke-width: 3;\n}\n\n.cf-edge-preview {\n  fill: none;\n  stroke: #3b82f6;\n  stroke-width: 2.5;\n  stroke-dasharray: 6 4;\n}\n\n.cf-edge-label-pill {\n  position: absolute;\n  transform: translate(-50%, -50%);\n  padding: 2px 8px;\n  border-radius: 99px;\n  font-size: 11px;\n  font-weight: 500;\n  background: var(--cf-bg-secondary);\n  border: 1px solid var(--cf-border);\n  color: var(--cf-text-secondary);\n  box-shadow: var(--cf-shadow-sm);\n  cursor: pointer;\n  white-space: nowrap;\n  z-index: 5;\n}\n\n.cf-edge-label-pill-selected {\n  border-color: var(--cf-accent);\n  color: var(--cf-accent);\n}\n\n/* Marquee selection box */\n.cf-marquee {\n  position: absolute;\n  border: 1.5px solid #3b82f6;\n  background: rgba(59, 130, 246, 0.1);\n  border-radius: 4px;\n  pointer-events: none;\n  z-index: 25;\n}\n\n/* Floating selection action bar */\n.cf-selection-bar {\n  position: absolute;\n  top: 14px;\n  left: 50%;\n  transform: translateX(-50%);\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  padding: 5px 8px;\n  border-radius: 10px;\n  background: var(--cf-bg-secondary);\n  border: 1px solid var(--cf-border);\n  box-shadow: var(--cf-shadow-lg);\n  z-index: 22;\n}\n\n/* Zoom controls bottom-left */\n.cf-zoom-bar {\n  position: absolute;\n  left: 14px;\n  bottom: 14px;\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  padding: 3px;\n  border-radius: 9px;\n  background: var(--cf-bg-secondary);\n  border: 1px solid var(--cf-border);\n  box-shadow: var(--cf-shadow-md);\n  z-index: 18;\n}\n\n.cf-zoom-pct {\n  min-width: 44px;\n  text-align: center;\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--cf-text-secondary);\n}\n\n/* Empty state overlay */\n.cf-empty-hint {\n  position: absolute;\n  inset: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  pointer-events: none;\n  z-index: 2;\n}\n\n.cf-empty-card {\n  max-width: 450px;\n  padding: 24px 28px;\n  border-radius: 16px;\n  background: var(--cf-bg-secondary);\n  border: 1px dashed var(--cf-border);\n  box-shadow: var(--cf-shadow-md);\n  text-align: center;\n  pointer-events: auto;\n}\n\n.cf-empty-card h3 {\n  margin: 0 0 8px;\n  font-size: 15px;\n}\n\n.cf-empty-card p {\n  margin: 0 0 14px;\n  font-size: 12.5px;\n  color: var(--cf-text-secondary);\n  line-height: 1.6;\n}\n\n.cf-empty-steps {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  text-align: left;\n  font-size: 12px;\n  color: var(--cf-text-secondary);\n  background: var(--cf-bg-tertiary);\n  padding: 10px 12px;\n  border-radius: 10px;\n}\n\n/* Right Inspector */\n.cf-inspector {\n  width: 292px;\n  flex-shrink: 0;\n  background: var(--cf-bg-secondary);\n  border-left: 1px solid var(--cf-border);\n  display: flex;\n  flex-direction: column;\n  min-height: 0;\n  z-index: 15;\n}\n\n.cf-inspector-header {\n  padding: 11px 12px;\n  border-bottom: 1px solid var(--cf-border-subtle);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  font-weight: 600;\n  font-size: 13px;\n}\n\n.cf-inspector-body {\n  flex: 1;\n  overflow-y: auto;\n  padding: 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n}\n\n.cf-field {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n}\n\n.cf-field-label {\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--cf-text-secondary);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n\n.cf-field-hint {\n  font-size: 11px;\n  color: var(--cf-text-tertiary);\n  line-height: 1.45;\n}\n\n.cf-textarea {\n  width: 100%;\n  min-height: 70px;\n  padding: 7px 9px;\n  border-radius: 7px;\n  border: 1px solid var(--cf-border);\n  background: var(--cf-bg);\n  outline: none;\n  resize: vertical;\n  font-size: 12.5px;\n  line-height: 1.45;\n}\n\n.cf-textarea:focus {\n  border-color: var(--cf-accent);\n}\n\n.cf-swatches {\n  display: flex;\n  gap: 7px;\n  flex-wrap: wrap;\n}\n\n.cf-swatch {\n  width: 22px;\n  height: 22px;\n  border-radius: 99px;\n  border: 2px solid transparent;\n  transition: transform 0.12s;\n}\n\n.cf-swatch:hover {\n  transform: scale(1.12);\n}\n\n.cf-swatch-active {\n  box-shadow: 0 0 0 2px var(--cf-bg-secondary), 0 0 0 4px var(--cf-text);\n}\n\n.cf-info-box {\n  padding: 9px 10px;\n  border-radius: 8px;\n  background: var(--cf-bg-tertiary);\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  font-size: 11.5px;\n}\n\n.cf-info-row {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.cf-info-key {\n  color: var(--cf-text-tertiary);\n  flex-shrink: 0;\n}\n\n.cf-info-val {\n  color: var(--cf-text);\n  text-align: right;\n  word-break: break-word;\n}\n\n/* Modal */\n.cf-modal-backdrop {\n  position: absolute;\n  inset: 0;\n  background: rgba(15, 23, 42, 0.48);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  z-index: 100;\n  padding: 16px;\n}\n\n.cf-modal {\n  width: 100%;\n  max-width: 400px;\n  border-radius: 14px;\n  background: var(--cf-bg-secondary);\n  border: 1px solid var(--cf-border);\n  box-shadow: var(--cf-shadow-lg);\n  padding: 18px;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.cf-modal h4 {\n  margin: 0;\n  font-size: 14.5px;\n}\n\n.cf-modal-actions {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  margin-top: 4px;\n}\n\n/* Toast */\n.cf-toast {\n  position: absolute;\n  bottom: 18px;\n  right: 18px;\n  padding: 8px 14px;\n  border-radius: 9px;\n  background: #0f172a;\n  color: #f8fafc;\n  font-size: 12.5px;\n  box-shadow: var(--cf-shadow-lg);\n  z-index: 120;\n  pointer-events: none;\n}\n" : "";
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, "conversation-flow: styles");
  let layoutRef = ctx.get?.("layout") ?? ctx.layout;
  if (typeof ctx.inject === "function") {
    ctx.inject(["layout"], (scoped) => {
      layoutRef = scoped.get?.("layout") ?? scoped.layout;
    });
  }
  const getLayout = () => layoutRef ?? ctx.get?.("layout") ?? ctx.layout;
  let openedFromCanvasSessionId = null;
  const navListeners = /* @__PURE__ */ new Set();
  const notifyNav = () => {
    for (const fn of navListeners) fn();
  };
  const openCanvasPanel = () => {
    openedFromCanvasSessionId = null;
    notifyNav();
    const layout = getLayout();
    if (typeof layout?.selectPanel === "function") {
      layout.selectPanel(PANEL_ID);
      return;
    }
    if (typeof document !== "undefined") {
      const btn = document.querySelector(
        `[data-panel-id="${PANEL_ID}"], [data-slot-id="${PANEL_ID}"]`
      );
      btn?.click();
    }
  };
  const bridge = {
    async loadState() {
      try {
        const res = await fetch(apiUrl("/conversation-flow/state"), { method: "GET" });
        if (!res.ok) return null;
        const data = await res.json();
        return data?.state ?? null;
      } catch {
        return null;
      }
    },
    async saveState(state) {
      try {
        const res = await fetch(apiUrl("/conversation-flow/state"), {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ state })
        });
        return res.ok;
      } catch {
        return false;
      }
    },
    async fetchHostSessions(includeSubagents) {
      try {
        const qs = includeSubagents ? "?includeSubagents=1" : "";
        const res = await fetch(apiUrl(`/conversation-flow/sessions${qs}`), { method: "GET" });
        if (!res.ok) {
          return { sessions: [], workspaces: [], archivedSessionIds: [], blankSessionIds: [] };
        }
        const data = await res.json();
        return {
          sessions: Array.isArray(data?.sessions) ? data.sessions : [],
          workspaces: Array.isArray(data?.workspaces) ? data.workspaces : [],
          archivedSessionIds: Array.isArray(data?.archivedSessionIds) ? data.archivedSessionIds : [],
          blankSessionIds: Array.isArray(data?.blankSessionIds) ? data.blankSessionIds : []
        };
      } catch {
        return { sessions: [], workspaces: [], archivedSessionIds: [], blankSessionIds: [] };
      }
    },
    getLiveClientSessions(includeSubagents, excludedIds) {
      return readClientSessions(ctx, includeSubagents, excludedIds);
    },
    subscribeLiveClientSessions(listener) {
      const sessionsSvc = ctx.get?.("sessions") ?? ctx.sessions;
      if (typeof sessionsSvc?.list?.subscribe === "function") {
        return sessionsSvc.list.subscribe(listener);
      }
      return () => {
      };
    },
    async createSession(params) {
      try {
        const res = await fetch(apiUrl("/conversation-flow/sessions"), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(params)
        });
        const data = await res.json();
        if (!res.ok) return { error: data?.error || `HTTP ${res.status}` };
        return { session: data.session };
      } catch (err) {
        return { error: err instanceof Error ? err.message : String(err) };
      }
    },
    async renameSession(sessionId, title) {
      try {
        const res = await fetch(apiUrl("/conversation-flow/sessions/rename"), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ sessionId, title })
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          return { ok: false, error: data?.error || `HTTP ${res.status}` };
        }
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    },
    openSession(sessionId) {
      const layout = getLayout();
      const uiWorkspace = ctx.get?.("uiWorkspace") ?? ctx.uiWorkspace;
      const sessionsSvc = ctx.get?.("sessions") ?? ctx.sessions;
      openedFromCanvasSessionId = sessionId;
      notifyNav();
      try {
        if (layout?.panelInfo?.getSnapshot?.().activePanelId === PANEL_ID) {
          layout.selectPanel?.(null);
        }
      } catch {
      }
      if (typeof uiWorkspace?.openSession === "function") {
        uiWorkspace.openSession(sessionId);
        return true;
      }
      if (typeof sessionsSvc?.select === "function") {
        sessionsSvc.select(sessionId);
        return true;
      }
      if (typeof sessionsSvc?.open === "function") {
        sessionsSvc.open(sessionId);
        return true;
      }
      return false;
    }
  };
  const CanvasPanel = () => import_react8.default.createElement(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        minHeight: 0
      }
    },
    import_react8.default.createElement(CanvasErrorBoundary, null, import_react8.default.createElement(App, { bridge }))
  );
  ctx.effect(() => {
    return ctx.slots.inject("sidebar.panellist", () => {
      const offPanel = ctx.slots.register(
        {
          name: "main",
          key: PANEL_ID
        },
        CanvasPanel
      );
      const offRow = ctx.slots.register(
        {
          name: "sidebar.panellist",
          id: PANEL_ID,
          order: 15,
          label: () => getNavLabel(ctx)
        },
        (owner) => import_react8.default.createElement(FlowNavIcon, { size: owner?.size ?? 16 })
      );
      return () => {
        try {
          const layout = getLayout();
          if (layout?.panelInfo?.getSnapshot?.().activePanelId === PANEL_ID) {
            layout.selectPanel?.(null);
          }
        } catch {
        }
        if (typeof offRow === "function") offRow();
        if (typeof offPanel === "function") offPanel();
      };
    });
  }, "conversation-flow: sidebar.panellist & main panel");
  const BackToCanvasHeaderButton = (props) => {
    const [, bump] = import_react8.default.useState(0);
    import_react8.default.useEffect(() => {
      const fn = () => bump((n) => n + 1);
      navListeners.add(fn);
      return () => {
        navListeners.delete(fn);
      };
    }, []);
    const isFromCanvas = openedFromCanvasSessionId !== null && (!props?.sessionId || props.sessionId === openedFromCanvasSessionId);
    const locale = ctx.get?.("locale") ?? ctx.locale;
    const isEn = (locale?.getSnapshot?.()?.active ?? "").toLowerCase().startsWith("en");
    const label = isEn ? "Back to Canvas" : "\u8FD4\u56DE\u753B\u5E03";
    return import_react8.default.createElement(
      "button",
      {
        type: "button",
        "data-cf-back-to-canvas": "true",
        title: isEn ? "Close conversation view and return to Flow Canvas" : "\u5173\u95ED\u5F53\u524D\u4F1A\u8BDD\u89C6\u56FE\u5E76\u8FD4\u56DE\u5BF9\u8BDD\u753B\u5E03",
        onClick: (e) => {
          e.stopPropagation();
          openCanvasPanel();
        },
        style: {
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          height: 26,
          padding: "0 9px",
          borderRadius: 7,
          border: isFromCanvas ? "1px solid var(--dsw-alias-brand-primary, #3b82f6)" : "1px solid var(--dsw-alias-border-l2, rgba(148,163,184,0.32))",
          background: isFromCanvas ? "rgba(59, 130, 246, 0.12)" : "var(--dsw-alias-bg-layer-1, transparent)",
          color: isFromCanvas ? "var(--dsw-alias-brand-primary, #3b82f6)" : "var(--dsw-alias-label-secondary, inherit)",
          fontSize: 12,
          fontWeight: 500,
          cursor: "pointer",
          whiteSpace: "nowrap",
          lineHeight: 1
        }
      },
      import_react8.default.createElement(FlowNavIcon, { size: 13 }),
      import_react8.default.createElement("span", null, label),
      import_react8.default.createElement(CloseIcon, { size: 12 })
    );
  };
  ctx.effect(() => {
    return ctx.slots.inject("conversation.session.header.actions", () => {
      return ctx.slots.register(
        {
          name: "conversation.session.header.actions",
          id: "conversation-flow-back-to-canvas",
          order: 999
        },
        BackToCanvasHeaderButton
      );
    });
  }, "conversation-flow: conversation header return button");
}
/*! Bundled license information:

lucide-react/dist/esm/shared/src/utils.js:
lucide-react/dist/esm/defaultAttributes.js:
lucide-react/dist/esm/Icon.js:
lucide-react/dist/esm/createLucideIcon.js:
lucide-react/dist/esm/icons/arrow-left-right.js:
lucide-react/dist/esm/icons/check.js:
lucide-react/dist/esm/icons/chevron-down.js:
lucide-react/dist/esm/icons/chevron-right.js:
lucide-react/dist/esm/icons/circle-check.js:
lucide-react/dist/esm/icons/cloud-download.js:
lucide-react/dist/esm/icons/columns-2.js:
lucide-react/dist/esm/icons/copy.js:
lucide-react/dist/esm/icons/download.js:
lucide-react/dist/esm/icons/external-link.js:
lucide-react/dist/esm/icons/file-plus-2.js:
lucide-react/dist/esm/icons/file-text.js:
lucide-react/dist/esm/icons/folder-plus.js:
lucide-react/dist/esm/icons/hand.js:
lucide-react/dist/esm/icons/layers.js:
lucide-react/dist/esm/icons/layout-grid.js:
lucide-react/dist/esm/icons/locate-fixed.js:
lucide-react/dist/esm/icons/maximize-2.js:
lucide-react/dist/esm/icons/message-square-plus.js:
lucide-react/dist/esm/icons/minus.js:
lucide-react/dist/esm/icons/mouse-pointer-2.js:
lucide-react/dist/esm/icons/panel-left.js:
lucide-react/dist/esm/icons/panel-right.js:
lucide-react/dist/esm/icons/pencil.js:
lucide-react/dist/esm/icons/plus.js:
lucide-react/dist/esm/icons/redo-2.js:
lucide-react/dist/esm/icons/refresh-cw.js:
lucide-react/dist/esm/icons/rows-2.js:
lucide-react/dist/esm/icons/search.js:
lucide-react/dist/esm/icons/square-dashed.js:
lucide-react/dist/esm/icons/sticky-note.js:
lucide-react/dist/esm/icons/trash-2.js:
lucide-react/dist/esm/icons/undo-2.js:
lucide-react/dist/esm/icons/ungroup.js:
lucide-react/dist/esm/icons/upload.js:
lucide-react/dist/esm/icons/workflow.js:
lucide-react/dist/esm/icons/x.js:
lucide-react/dist/esm/lucide-react.js:
  (**
   * @license lucide-react v0.511.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/

    return module.exports;
  },
});
