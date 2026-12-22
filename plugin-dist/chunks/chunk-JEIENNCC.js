#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  __commonJS
} from "./chunk-JU3QH7IU.js";

// node_modules/react/cjs/react-jsx-runtime.production.js
var require_react_jsx_runtime_production = __commonJS({
  "node_modules/react/cjs/react-jsx-runtime.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
    var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
    function jsxProd(type, config, maybeKey) {
      var key = null;
      void 0 !== maybeKey && (key = "" + maybeKey);
      void 0 !== config.key && (key = "" + config.key);
      if ("key" in config) {
        maybeKey = {};
        for (var propName in config)
          "key" !== propName && (maybeKey[propName] = config[propName]);
      } else maybeKey = config;
      config = maybeKey.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: void 0 !== config ? config : null,
        props: maybeKey
      };
    }
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.jsx = jsxProd;
    exports.jsxs = jsxProd;
  }
});

// node_modules/react/jsx-runtime.js
var require_jsx_runtime = __commonJS({
  "node_modules/react/jsx-runtime.js"(exports, module) {
    "use strict";
    if (true) {
      module.exports = require_react_jsx_runtime_production();
    } else {
      module.exports = null;
    }
  }
});

// src/tui/theme.ts
var theme = {
  heading: { bold: true },
  headingFocused: { bold: true, inverse: true },
  muted: { dimColor: true },
  accent: { color: "blue" },
  selection: { bold: true, inverse: true },
  error: { color: "red" },
  warning: { color: "yellow" },
  success: { color: "green" },
  link: { color: "blue", underline: true },
  code: { color: "yellow" }
};
var headingTheme = {
  heading1: { color: "blue", bold: true },
  heading2: { color: "magenta", bold: true },
  heading3: { color: "cyan", bold: true }
};
function headingStyle(level) {
  return level <= 1 ? headingTheme.heading1 : level === 2 ? headingTheme.heading2 : headingTheme.heading3;
}

// src/tui/ink-host.ts
var INK_SYM = /* @__PURE__ */ Symbol.for("snote.ink");
var host = globalThis;
var ink = host[INK_SYM];
function setInk(parts) {
  ink = parts;
  host[INK_SYM] = parts;
}

export {
  theme,
  headingTheme,
  headingStyle,
  require_jsx_runtime,
  ink,
  setInk
};
/*! Bundled license information:

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
