#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  currentUpdate,
  onUpdate
} from "./chunks/chunk-YEBQPWOH.js";
import {
  currentBanner,
  dismissBanner,
  onBanner,
  runningIsNewestRelease
} from "./chunks/chunk-KC7W25YK.js";
import {
  documentsDir,
  exportFileName
} from "./chunks/chunk-SBKO4XSA.js";
import {
  APP_ID
} from "./chunks/chunk-S4I2QST2.js";
import {
  checkEndpoints,
  idRecord
} from "./chunks/chunk-2ZBJ7SS7.js";
import {
  sanitizeForTerminal
} from "./chunks/chunk-FOPN4G4L.js";
import {
  isShownInvisible,
  keptFlagAt
} from "./chunks/chunk-C2S7DXWY.js";
import {
  DEFAULT_BLOG_ORIGIN,
  blogOriginFromEnv
} from "./chunks/chunk-35YNABTO.js";
import {
  Box_default,
  Text,
  measure_element_default,
  render_default,
  stringWidth,
  use_app_default,
  use_box_metrics_default,
  use_input_default,
  use_is_screen_reader_enabled_default,
  use_paste_default,
  use_stdin_default,
  use_stdout_default
} from "./chunks/chunk-JBKD533A.js";
import {
  require_react
} from "./chunks/chunk-CT7MGM3M.js";
import "./chunks/chunk-GGREWLKO.js";
import {
  require_change,
  require_channel,
  simperium_default
} from "./chunks/chunk-OGF6W6QE.js";
import {
  ensureDir,
  fileId,
  isSymlinkFolder,
  readRegularText,
  secureExclusiveCreate,
  secureMkdir,
  secureMkdtemp,
  secureOpenForRead,
  secureRemoveTree,
  secureRename,
  secureRmdir,
  secureUnlink,
  secureWriteFileSync
} from "./chunks/chunk-BQ6AXYOB.js";
import {
  __commonJS,
  __export,
  __require,
  __toESM
} from "./chunks/chunk-SRSFEH3H.js";

// node_modules/remove-markdown/index.js
var require_remove_markdown = __commonJS({
  "node_modules/remove-markdown/index.js"(exports, module) {
    module.exports = function(md, options) {
      options = options || {};
      options.listUnicodeChar = options.hasOwnProperty("listUnicodeChar") ? options.listUnicodeChar : false;
      options.stripListLeaders = options.hasOwnProperty("stripListLeaders") ? options.stripListLeaders : true;
      options.gfm = options.hasOwnProperty("gfm") ? options.gfm : true;
      options.useImgAltText = options.hasOwnProperty("useImgAltText") ? options.useImgAltText : true;
      options.abbr = options.hasOwnProperty("abbr") ? options.abbr : false;
      options.replaceLinksWithURL = options.hasOwnProperty("replaceLinksWithURL") ? options.replaceLinksWithURL : false;
      options.separateLinksAndTexts = options.hasOwnProperty("separateLinksAndTexts") ? options.separateLinksAndTexts : null;
      options.htmlTagsToSkip = options.hasOwnProperty("htmlTagsToSkip") ? options.htmlTagsToSkip : [];
      options.throwError = options.hasOwnProperty("throwError") ? options.throwError : false;
      var output = md || "";
      output = output.replace(/^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/gm, "");
      try {
        if (options.stripListLeaders) {
          if (options.listUnicodeChar)
            output = output.replace(/^([\s\t]*)([\*\-\+]|\d+\.)\s+/gm, options.listUnicodeChar + " $1");
          else
            output = output.replace(/^([\s\t]*)([\*\-\+]|\d+\.)\s+/gm, "$1");
        }
        if (options.gfm) {
          output = output.replace(/\n={2,}/g, "\n").replace(/~{3}.*\n/g, "").replace(/~~/g, "").replace(/```(?:.*)\n([\s\S]*?)```/g, (_, code) => code.trim());
        }
        if (options.abbr) {
          output = output.replace(/\*\[.*\]:.*\n/, "");
        }
        let htmlReplaceRegex = /<[^>]*>/g;
        if (options.htmlTagsToSkip && options.htmlTagsToSkip.length > 0) {
          const joinedHtmlTagsToSkip = options.htmlTagsToSkip.join("|");
          htmlReplaceRegex = new RegExp(
            `<(?!/?(${joinedHtmlTagsToSkip})(?=>|s[^>]*>))[^>]*>`,
            "g"
          );
        }
        if (options.separateLinksAndTexts) {
          output = output.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1" + options.separateLinksAndTexts + "$2");
        }
        output = output.replace(htmlReplaceRegex, "").replace(/^[=\-]{2,}\s*$/g, "").replace(/\[\^.+?\](\: .*?$)?/g, "").replace(/\s{0,2}\[.*?\]: .*?$/g, "").replace(/\!\[(.*?)\][\[\(].*?[\]\)]/g, options.useImgAltText ? "$1" : "").replace(/\[([\s\S]*?)\]\s*[\(\[](.*?)[\)\]]/g, options.replaceLinksWithURL ? "$2" : "$1").replace(/^(\n)?\s{0,3}>\s?/gm, "$1").replace(/^\s{1,2}\[(.*?)\]: (\S+)( ".*?")?\s*$/g, "").replace(/^(\n)?\s{0,}#{1,6}\s*( (.+))? +#+$|^(\n)?\s{0,}#{1,6}\s*( (.+))?$/gm, "$1$3$4$6").replace(/([\*]+)(\S)(.*?\S)??\1/g, "$2$3").replace(/(^|\W)([_]+)(\S)(.*?\S)??\2($|\W)/g, "$1$3$4$5").replace(/(`{3,})(.*?)\1/gm, "$2").replace(/`(.+?)`/g, "$1").replace(/~(.*?)~/g, "$1");
      } catch (e) {
        if (options.throwError) throw e;
        console.error("remove-markdown encountered error: %s", e);
        return md;
      }
      return output;
    };
  }
});

// node_modules/@babel/runtime/helpers/typeof.js
var require_typeof = __commonJS({
  "node_modules/@babel/runtime/helpers/typeof.js"(exports, module) {
    function _typeof(o) {
      "@babel/helpers - typeof";
      return module.exports = _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o2) {
        return typeof o2;
      } : function(o2) {
        return o2 && "function" == typeof Symbol && o2.constructor === Symbol && o2 !== Symbol.prototype ? "symbol" : typeof o2;
      }, module.exports.__esModule = true, module.exports["default"] = module.exports, _typeof(o);
    }
    module.exports = _typeof, module.exports.__esModule = true, module.exports["default"] = module.exports;
  }
});

// node_modules/@babel/runtime/helpers/toPrimitive.js
var require_toPrimitive = __commonJS({
  "node_modules/@babel/runtime/helpers/toPrimitive.js"(exports, module) {
    var _typeof = require_typeof()["default"];
    function toPrimitive(t, r) {
      if ("object" != _typeof(t) || !t) return t;
      var e = t[Symbol.toPrimitive];
      if (void 0 !== e) {
        var i = e.call(t, r || "default");
        if ("object" != _typeof(i)) return i;
        throw new TypeError("@@toPrimitive must return a primitive value.");
      }
      return ("string" === r ? String : Number)(t);
    }
    module.exports = toPrimitive, module.exports.__esModule = true, module.exports["default"] = module.exports;
  }
});

// node_modules/@babel/runtime/helpers/toPropertyKey.js
var require_toPropertyKey = __commonJS({
  "node_modules/@babel/runtime/helpers/toPropertyKey.js"(exports, module) {
    var _typeof = require_typeof()["default"];
    var toPrimitive = require_toPrimitive();
    function toPropertyKey(t) {
      var i = toPrimitive(t, "string");
      return "symbol" == _typeof(i) ? i : i + "";
    }
    module.exports = toPropertyKey, module.exports.__esModule = true, module.exports["default"] = module.exports;
  }
});

// node_modules/@babel/runtime/helpers/defineProperty.js
var require_defineProperty = __commonJS({
  "node_modules/@babel/runtime/helpers/defineProperty.js"(exports, module) {
    var toPropertyKey = require_toPropertyKey();
    function _defineProperty(e, r, t) {
      return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
        value: t,
        enumerable: true,
        configurable: true,
        writable: true
      }) : e[r] = t, e;
    }
    module.exports = _defineProperty, module.exports.__esModule = true, module.exports["default"] = module.exports;
  }
});

// node_modules/@babel/runtime/helpers/objectSpread2.js
var require_objectSpread2 = __commonJS({
  "node_modules/@babel/runtime/helpers/objectSpread2.js"(exports, module) {
    var defineProperty = require_defineProperty();
    function ownKeys(e, r) {
      var t = Object.keys(e);
      if (Object.getOwnPropertySymbols) {
        var o = Object.getOwnPropertySymbols(e);
        r && (o = o.filter(function(r2) {
          return Object.getOwnPropertyDescriptor(e, r2).enumerable;
        })), t.push.apply(t, o);
      }
      return t;
    }
    function _objectSpread2(e) {
      for (var r = 1; r < arguments.length; r++) {
        var t = null != arguments[r] ? arguments[r] : {};
        r % 2 ? ownKeys(Object(t), true).forEach(function(r2) {
          defineProperty(e, r2, t[r2]);
        }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function(r2) {
          Object.defineProperty(e, r2, Object.getOwnPropertyDescriptor(t, r2));
        });
      }
      return e;
    }
    module.exports = _objectSpread2, module.exports.__esModule = true, module.exports["default"] = module.exports;
  }
});

// node_modules/redux/lib/redux.js
var require_redux = __commonJS({
  "node_modules/redux/lib/redux.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var _objectSpread = require_objectSpread2();
    function _interopDefaultLegacy(e) {
      return e && typeof e === "object" && "default" in e ? e : { "default": e };
    }
    var _objectSpread__default = /* @__PURE__ */ _interopDefaultLegacy(_objectSpread);
    function formatProdErrorMessage(code) {
      return "Minified Redux error #" + code + "; visit https://redux.js.org/Errors?code=" + code + " for the full message or use the non-minified dev environment for full errors. ";
    }
    var $$observable = (function() {
      return typeof Symbol === "function" && Symbol.observable || "@@observable";
    })();
    var randomString = function randomString2() {
      return Math.random().toString(36).substring(7).split("").join(".");
    };
    var ActionTypes = {
      INIT: "@@redux/INIT" + randomString(),
      REPLACE: "@@redux/REPLACE" + randomString(),
      PROBE_UNKNOWN_ACTION: function PROBE_UNKNOWN_ACTION() {
        return "@@redux/PROBE_UNKNOWN_ACTION" + randomString();
      }
    };
    function isPlainObject(obj) {
      if (typeof obj !== "object" || obj === null) return false;
      var proto = obj;
      while (Object.getPrototypeOf(proto) !== null) {
        proto = Object.getPrototypeOf(proto);
      }
      return Object.getPrototypeOf(obj) === proto;
    }
    function createStore2(reducer, preloadedState, enhancer) {
      var _ref2;
      if (typeof preloadedState === "function" && typeof enhancer === "function" || typeof enhancer === "function" && typeof arguments[3] === "function") {
        throw new Error(true ? formatProdErrorMessage(0) : "It looks like you are passing several store enhancers to createStore(). This is not supported. Instead, compose them together to a single function. See https://redux.js.org/tutorials/fundamentals/part-4-store#creating-a-store-with-enhancers for an example.");
      }
      if (typeof preloadedState === "function" && typeof enhancer === "undefined") {
        enhancer = preloadedState;
        preloadedState = void 0;
      }
      if (typeof enhancer !== "undefined") {
        if (typeof enhancer !== "function") {
          throw new Error(true ? formatProdErrorMessage(1) : "Expected the enhancer to be a function. Instead, received: '" + kindOf(enhancer) + "'");
        }
        return enhancer(createStore2)(reducer, preloadedState);
      }
      if (typeof reducer !== "function") {
        throw new Error(true ? formatProdErrorMessage(2) : "Expected the root reducer to be a function. Instead, received: '" + kindOf(reducer) + "'");
      }
      var currentReducer = reducer;
      var currentState = preloadedState;
      var currentListeners = [];
      var nextListeners = currentListeners;
      var isDispatching = false;
      function ensureCanMutateNextListeners() {
        if (nextListeners === currentListeners) {
          nextListeners = currentListeners.slice();
        }
      }
      function getState() {
        if (isDispatching) {
          throw new Error(true ? formatProdErrorMessage(3) : "You may not call store.getState() while the reducer is executing. The reducer has already received the state as an argument. Pass it down from the top reducer instead of reading it from the store.");
        }
        return currentState;
      }
      function subscribe(listener2) {
        if (typeof listener2 !== "function") {
          throw new Error(true ? formatProdErrorMessage(4) : "Expected the listener to be a function. Instead, received: '" + kindOf(listener2) + "'");
        }
        if (isDispatching) {
          throw new Error(true ? formatProdErrorMessage(5) : "You may not call store.subscribe() while the reducer is executing. If you would like to be notified after the store has been updated, subscribe from a component and invoke store.getState() in the callback to access the latest state. See https://redux.js.org/api/store#subscribelistener for more details.");
        }
        var isSubscribed = true;
        ensureCanMutateNextListeners();
        nextListeners.push(listener2);
        return function unsubscribe() {
          if (!isSubscribed) {
            return;
          }
          if (isDispatching) {
            throw new Error(true ? formatProdErrorMessage(6) : "You may not unsubscribe from a store listener while the reducer is executing. See https://redux.js.org/api/store#subscribelistener for more details.");
          }
          isSubscribed = false;
          ensureCanMutateNextListeners();
          var index = nextListeners.indexOf(listener2);
          nextListeners.splice(index, 1);
          currentListeners = null;
        };
      }
      function dispatch(action) {
        if (!isPlainObject(action)) {
          throw new Error(true ? formatProdErrorMessage(7) : "Actions must be plain objects. Instead, the actual type was: '" + kindOf(action) + "'. You may need to add middleware to your store setup to handle dispatching other values, such as 'redux-thunk' to handle dispatching functions. See https://redux.js.org/tutorials/fundamentals/part-4-store#middleware and https://redux.js.org/tutorials/fundamentals/part-6-async-logic#using-the-redux-thunk-middleware for examples.");
        }
        if (typeof action.type === "undefined") {
          throw new Error(true ? formatProdErrorMessage(8) : 'Actions may not have an undefined "type" property. You may have misspelled an action type string constant.');
        }
        if (isDispatching) {
          throw new Error(true ? formatProdErrorMessage(9) : "Reducers may not dispatch actions.");
        }
        try {
          isDispatching = true;
          currentState = currentReducer(currentState, action);
        } finally {
          isDispatching = false;
        }
        var listeners2 = currentListeners = nextListeners;
        for (var i = 0; i < listeners2.length; i++) {
          var listener2 = listeners2[i];
          listener2();
        }
        return action;
      }
      function replaceReducer(nextReducer) {
        if (typeof nextReducer !== "function") {
          throw new Error(true ? formatProdErrorMessage(10) : "Expected the nextReducer to be a function. Instead, received: '" + kindOf(nextReducer));
        }
        currentReducer = nextReducer;
        dispatch({
          type: ActionTypes.REPLACE
        });
      }
      function observable() {
        var _ref;
        var outerSubscribe = subscribe;
        return _ref = {
          /**
           * The minimal observable subscription method.
           * @param {Object} observer Any object that can be used as an observer.
           * The observer object should have a `next` method.
           * @returns {subscription} An object with an `unsubscribe` method that can
           * be used to unsubscribe the observable from the store, and prevent further
           * emission of values from the observable.
           */
          subscribe: function subscribe2(observer) {
            if (typeof observer !== "object" || observer === null) {
              throw new Error(true ? formatProdErrorMessage(11) : "Expected the observer to be an object. Instead, received: '" + kindOf(observer) + "'");
            }
            function observeState() {
              if (observer.next) {
                observer.next(getState());
              }
            }
            observeState();
            var unsubscribe = outerSubscribe(observeState);
            return {
              unsubscribe
            };
          }
        }, _ref[$$observable] = function() {
          return this;
        }, _ref;
      }
      dispatch({
        type: ActionTypes.INIT
      });
      return _ref2 = {
        dispatch,
        subscribe,
        getState,
        replaceReducer
      }, _ref2[$$observable] = observable, _ref2;
    }
    var legacy_createStore = createStore2;
    function assertReducerShape(reducers) {
      Object.keys(reducers).forEach(function(key) {
        var reducer = reducers[key];
        var initialState2 = reducer(void 0, {
          type: ActionTypes.INIT
        });
        if (typeof initialState2 === "undefined") {
          throw new Error(true ? formatProdErrorMessage(12) : 'The slice reducer for key "' + key + `" returned undefined during initialization. If the state passed to the reducer is undefined, you must explicitly return the initial state. The initial state may not be undefined. If you don't want to set a value for this reducer, you can use null instead of undefined.`);
        }
        if (typeof reducer(void 0, {
          type: ActionTypes.PROBE_UNKNOWN_ACTION()
        }) === "undefined") {
          throw new Error(true ? formatProdErrorMessage(13) : 'The slice reducer for key "' + key + '" returned undefined when probed with a random type. ' + ("Don't try to handle '" + ActionTypes.INIT + `' or other actions in "redux/*" `) + "namespace. They are considered private. Instead, you must return the current state for any unknown actions, unless it is undefined, in which case you must return the initial state, regardless of the action type. The initial state may not be undefined, but can be null.");
        }
      });
    }
    function combineReducers5(reducers) {
      var reducerKeys = Object.keys(reducers);
      var finalReducers = {};
      for (var i = 0; i < reducerKeys.length; i++) {
        var key = reducerKeys[i];
        if (false) {
          if (typeof reducers[key] === "undefined") {
            warning('No reducer provided for key "' + key + '"');
          }
        }
        if (typeof reducers[key] === "function") {
          finalReducers[key] = reducers[key];
        }
      }
      var finalReducerKeys = Object.keys(finalReducers);
      var unexpectedKeyCache;
      if (false) {
        unexpectedKeyCache = {};
      }
      var shapeAssertionError;
      try {
        assertReducerShape(finalReducers);
      } catch (e) {
        shapeAssertionError = e;
      }
      return function combination(state, action) {
        if (state === void 0) {
          state = {};
        }
        if (shapeAssertionError) {
          throw shapeAssertionError;
        }
        if (false) {
          var warningMessage = getUnexpectedStateShapeWarningMessage(state, finalReducers, action, unexpectedKeyCache);
          if (warningMessage) {
            warning(warningMessage);
          }
        }
        var hasChanged = false;
        var nextState = {};
        for (var _i = 0; _i < finalReducerKeys.length; _i++) {
          var _key = finalReducerKeys[_i];
          var reducer = finalReducers[_key];
          var previousStateForKey = state[_key];
          var nextStateForKey = reducer(previousStateForKey, action);
          if (typeof nextStateForKey === "undefined") {
            var actionType = action && action.type;
            throw new Error(true ? formatProdErrorMessage(14) : "When called with an action of type " + (actionType ? '"' + String(actionType) + '"' : "(unknown type)") + ', the slice reducer for key "' + _key + '" returned undefined. To ignore an action, you must explicitly return the previous state. If you want this reducer to hold no value, you can return null instead of undefined.');
          }
          nextState[_key] = nextStateForKey;
          hasChanged = hasChanged || nextStateForKey !== previousStateForKey;
        }
        hasChanged = hasChanged || finalReducerKeys.length !== Object.keys(state).length;
        return hasChanged ? nextState : state;
      };
    }
    function bindActionCreator(actionCreator, dispatch) {
      return function() {
        return dispatch(actionCreator.apply(this, arguments));
      };
    }
    function bindActionCreators(actionCreators, dispatch) {
      if (typeof actionCreators === "function") {
        return bindActionCreator(actionCreators, dispatch);
      }
      if (typeof actionCreators !== "object" || actionCreators === null) {
        throw new Error(true ? formatProdErrorMessage(16) : "bindActionCreators expected an object or a function, but instead received: '" + kindOf(actionCreators) + `'. Did you write "import ActionCreators from" instead of "import * as ActionCreators from"?`);
      }
      var boundActionCreators = {};
      for (var key in actionCreators) {
        var actionCreator = actionCreators[key];
        if (typeof actionCreator === "function") {
          boundActionCreators[key] = bindActionCreator(actionCreator, dispatch);
        }
      }
      return boundActionCreators;
    }
    function compose() {
      for (var _len = arguments.length, funcs = new Array(_len), _key = 0; _key < _len; _key++) {
        funcs[_key] = arguments[_key];
      }
      if (funcs.length === 0) {
        return function(arg) {
          return arg;
        };
      }
      if (funcs.length === 1) {
        return funcs[0];
      }
      return funcs.reduce(function(a, b) {
        return function() {
          return a(b.apply(void 0, arguments));
        };
      });
    }
    function applyMiddleware2() {
      for (var _len = arguments.length, middlewares = new Array(_len), _key = 0; _key < _len; _key++) {
        middlewares[_key] = arguments[_key];
      }
      return function(createStore3) {
        return function() {
          var store = createStore3.apply(void 0, arguments);
          var _dispatch = function dispatch() {
            throw new Error(true ? formatProdErrorMessage(15) : "Dispatching while constructing your middleware is not allowed. Other middleware would not be applied to this dispatch.");
          };
          var middlewareAPI = {
            getState: store.getState,
            dispatch: function dispatch() {
              return _dispatch.apply(void 0, arguments);
            }
          };
          var chain = middlewares.map(function(middleware) {
            return middleware(middlewareAPI);
          });
          _dispatch = compose.apply(void 0, chain)(store.dispatch);
          return _objectSpread__default["default"](_objectSpread__default["default"]({}, store), {}, {
            dispatch: _dispatch
          });
        };
      };
    }
    exports.__DO_NOT_USE__ActionTypes = ActionTypes;
    exports.applyMiddleware = applyMiddleware2;
    exports.bindActionCreators = bindActionCreators;
    exports.combineReducers = combineReducers5;
    exports.compose = compose;
    exports.createStore = createStore2;
    exports.legacy_createStore = legacy_createStore;
  }
});

// node_modules/has-flag/index.js
var require_has_flag = __commonJS({
  "node_modules/has-flag/index.js"(exports, module) {
    "use strict";
    module.exports = (flag, argv = process.argv) => {
      const prefix = flag.startsWith("-") ? "" : flag.length === 1 ? "-" : "--";
      const position = argv.indexOf(prefix + flag);
      const terminatorPosition = argv.indexOf("--");
      return position !== -1 && (terminatorPosition === -1 || position < terminatorPosition);
    };
  }
});

// node_modules/supports-color/index.js
var require_supports_color = __commonJS({
  "node_modules/supports-color/index.js"(exports, module) {
    "use strict";
    var os3 = __require("os");
    var tty = __require("tty");
    var hasFlag = require_has_flag();
    var { env } = process;
    var forceColor;
    if (hasFlag("no-color") || hasFlag("no-colors") || hasFlag("color=false") || hasFlag("color=never")) {
      forceColor = 0;
    } else if (hasFlag("color") || hasFlag("colors") || hasFlag("color=true") || hasFlag("color=always")) {
      forceColor = 1;
    }
    if ("FORCE_COLOR" in env) {
      if (env.FORCE_COLOR === "true") {
        forceColor = 1;
      } else if (env.FORCE_COLOR === "false") {
        forceColor = 0;
      } else {
        forceColor = env.FORCE_COLOR.length === 0 ? 1 : Math.min(parseInt(env.FORCE_COLOR, 10), 3);
      }
    }
    function translateLevel(level) {
      if (level === 0) {
        return false;
      }
      return {
        level,
        hasBasic: true,
        has256: level >= 2,
        has16m: level >= 3
      };
    }
    function supportsColor(haveStream, streamIsTTY) {
      if (forceColor === 0) {
        return 0;
      }
      if (hasFlag("color=16m") || hasFlag("color=full") || hasFlag("color=truecolor")) {
        return 3;
      }
      if (hasFlag("color=256")) {
        return 2;
      }
      if (haveStream && !streamIsTTY && forceColor === void 0) {
        return 0;
      }
      const min = forceColor || 0;
      if (env.TERM === "dumb") {
        return min;
      }
      if (process.platform === "win32") {
        const osRelease = os3.release().split(".");
        if (Number(osRelease[0]) >= 10 && Number(osRelease[2]) >= 10586) {
          return Number(osRelease[2]) >= 14931 ? 3 : 2;
        }
        return 1;
      }
      if ("CI" in env) {
        if (["TRAVIS", "CIRCLECI", "APPVEYOR", "GITLAB_CI", "GITHUB_ACTIONS", "BUILDKITE"].some((sign) => sign in env) || env.CI_NAME === "codeship") {
          return 1;
        }
        return min;
      }
      if ("TEAMCITY_VERSION" in env) {
        return /^(9\.(0*[1-9]\d*)\.|\d{2,}\.)/.test(env.TEAMCITY_VERSION) ? 1 : 0;
      }
      if (env.COLORTERM === "truecolor") {
        return 3;
      }
      if ("TERM_PROGRAM" in env) {
        const version = parseInt((env.TERM_PROGRAM_VERSION || "").split(".")[0], 10);
        switch (env.TERM_PROGRAM) {
          case "iTerm.app":
            return version >= 3 ? 3 : 2;
          case "Apple_Terminal":
            return 2;
        }
      }
      if (/-256(color)?$/i.test(env.TERM)) {
        return 2;
      }
      if (/^screen|^xterm|^vt100|^vt220|^rxvt|color|ansi|cygwin|linux/i.test(env.TERM)) {
        return 1;
      }
      if ("COLORTERM" in env) {
        return 1;
      }
      return min;
    }
    function getSupportLevel(stream) {
      const level = supportsColor(stream, stream && stream.isTTY);
      return translateLevel(level);
    }
    module.exports = {
      supportsColor: getSupportLevel,
      stdout: translateLevel(supportsColor(true, tty.isatty(1))),
      stderr: translateLevel(supportsColor(true, tty.isatty(2)))
    };
  }
});

// node_modules/ms/index.js
var require_ms = __commonJS({
  "node_modules/ms/index.js"(exports, module) {
    var s = 1e3;
    var m = s * 60;
    var h = m * 60;
    var d = h * 24;
    var w = d * 7;
    var y = d * 365.25;
    module.exports = function(val, options) {
      options = options || {};
      var type = typeof val;
      if (type === "string" && val.length > 0) {
        return parse(val);
      } else if (type === "number" && isFinite(val)) {
        return options.long ? fmtLong(val) : fmtShort(val);
      }
      throw new Error(
        "val is not a non-empty string or a valid number. val=" + JSON.stringify(val)
      );
    };
    function parse(str) {
      str = String(str);
      if (str.length > 100) {
        return;
      }
      var match = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(
        str
      );
      if (!match) {
        return;
      }
      var n = parseFloat(match[1]);
      var type = (match[2] || "ms").toLowerCase();
      switch (type) {
        case "years":
        case "year":
        case "yrs":
        case "yr":
        case "y":
          return n * y;
        case "weeks":
        case "week":
        case "w":
          return n * w;
        case "days":
        case "day":
        case "d":
          return n * d;
        case "hours":
        case "hour":
        case "hrs":
        case "hr":
        case "h":
          return n * h;
        case "minutes":
        case "minute":
        case "mins":
        case "min":
        case "m":
          return n * m;
        case "seconds":
        case "second":
        case "secs":
        case "sec":
        case "s":
          return n * s;
        case "milliseconds":
        case "millisecond":
        case "msecs":
        case "msec":
        case "ms":
          return n;
        default:
          return void 0;
      }
    }
    function fmtShort(ms) {
      var msAbs = Math.abs(ms);
      if (msAbs >= d) {
        return Math.round(ms / d) + "d";
      }
      if (msAbs >= h) {
        return Math.round(ms / h) + "h";
      }
      if (msAbs >= m) {
        return Math.round(ms / m) + "m";
      }
      if (msAbs >= s) {
        return Math.round(ms / s) + "s";
      }
      return ms + "ms";
    }
    function fmtLong(ms) {
      var msAbs = Math.abs(ms);
      if (msAbs >= d) {
        return plural(ms, msAbs, d, "day");
      }
      if (msAbs >= h) {
        return plural(ms, msAbs, h, "hour");
      }
      if (msAbs >= m) {
        return plural(ms, msAbs, m, "minute");
      }
      if (msAbs >= s) {
        return plural(ms, msAbs, s, "second");
      }
      return ms + " ms";
    }
    function plural(ms, msAbs, n, name) {
      var isPlural = msAbs >= n * 1.5;
      return Math.round(ms / n) + " " + name + (isPlural ? "s" : "");
    }
  }
});

// node_modules/debug/src/common.js
var require_common = __commonJS({
  "node_modules/debug/src/common.js"(exports, module) {
    function setup(env) {
      createDebug.debug = createDebug;
      createDebug.default = createDebug;
      createDebug.coerce = coerce;
      createDebug.disable = disable;
      createDebug.enable = enable;
      createDebug.enabled = enabled;
      createDebug.humanize = require_ms();
      createDebug.destroy = destroy;
      Object.keys(env).forEach((key) => {
        createDebug[key] = env[key];
      });
      createDebug.names = [];
      createDebug.skips = [];
      createDebug.formatters = {};
      function selectColor(namespace) {
        let hash = 0;
        for (let i = 0; i < namespace.length; i++) {
          hash = (hash << 5) - hash + namespace.charCodeAt(i);
          hash |= 0;
        }
        return createDebug.colors[Math.abs(hash) % createDebug.colors.length];
      }
      createDebug.selectColor = selectColor;
      function createDebug(namespace) {
        let prevTime;
        let enableOverride = null;
        let namespacesCache;
        let enabledCache;
        function debug2(...args) {
          if (!debug2.enabled) {
            return;
          }
          const self = debug2;
          const curr = Number(/* @__PURE__ */ new Date());
          const ms = curr - (prevTime || curr);
          self.diff = ms;
          self.prev = prevTime;
          self.curr = curr;
          prevTime = curr;
          args[0] = createDebug.coerce(args[0]);
          if (typeof args[0] !== "string") {
            args.unshift("%O");
          }
          let index = 0;
          args[0] = args[0].replace(/%([a-zA-Z%])/g, (match, format) => {
            if (match === "%%") {
              return "%";
            }
            index++;
            const formatter = createDebug.formatters[format];
            if (typeof formatter === "function") {
              const val = args[index];
              match = formatter.call(self, val);
              args.splice(index, 1);
              index--;
            }
            return match;
          });
          createDebug.formatArgs.call(self, args);
          const logFn = self.log || createDebug.log;
          logFn.apply(self, args);
        }
        debug2.namespace = namespace;
        debug2.useColors = createDebug.useColors();
        debug2.color = createDebug.selectColor(namespace);
        debug2.extend = extend;
        debug2.destroy = createDebug.destroy;
        Object.defineProperty(debug2, "enabled", {
          enumerable: true,
          configurable: false,
          get: () => {
            if (enableOverride !== null) {
              return enableOverride;
            }
            if (namespacesCache !== createDebug.namespaces) {
              namespacesCache = createDebug.namespaces;
              enabledCache = createDebug.enabled(namespace);
            }
            return enabledCache;
          },
          set: (v) => {
            enableOverride = v;
          }
        });
        if (typeof createDebug.init === "function") {
          createDebug.init(debug2);
        }
        return debug2;
      }
      function extend(namespace, delimiter2) {
        const newDebug = createDebug(this.namespace + (typeof delimiter2 === "undefined" ? ":" : delimiter2) + namespace);
        newDebug.log = this.log;
        return newDebug;
      }
      function enable(namespaces) {
        createDebug.save(namespaces);
        createDebug.namespaces = namespaces;
        createDebug.names = [];
        createDebug.skips = [];
        const split = (typeof namespaces === "string" ? namespaces : "").trim().replace(/\s+/g, ",").split(",").filter(Boolean);
        for (const ns of split) {
          if (ns[0] === "-") {
            createDebug.skips.push(ns.slice(1));
          } else {
            createDebug.names.push(ns);
          }
        }
      }
      function matchesTemplate(search2, template) {
        let searchIndex = 0;
        let templateIndex = 0;
        let starIndex = -1;
        let matchIndex = 0;
        while (searchIndex < search2.length) {
          if (templateIndex < template.length && (template[templateIndex] === search2[searchIndex] || template[templateIndex] === "*")) {
            if (template[templateIndex] === "*") {
              starIndex = templateIndex;
              matchIndex = searchIndex;
              templateIndex++;
            } else {
              searchIndex++;
              templateIndex++;
            }
          } else if (starIndex !== -1) {
            templateIndex = starIndex + 1;
            matchIndex++;
            searchIndex = matchIndex;
          } else {
            return false;
          }
        }
        while (templateIndex < template.length && template[templateIndex] === "*") {
          templateIndex++;
        }
        return templateIndex === template.length;
      }
      function disable() {
        const namespaces = [
          ...createDebug.names,
          ...createDebug.skips.map((namespace) => "-" + namespace)
        ].join(",");
        createDebug.enable("");
        return namespaces;
      }
      function enabled(name) {
        for (const skip of createDebug.skips) {
          if (matchesTemplate(name, skip)) {
            return false;
          }
        }
        for (const ns of createDebug.names) {
          if (matchesTemplate(name, ns)) {
            return true;
          }
        }
        return false;
      }
      function coerce(val) {
        if (val instanceof Error) {
          return val.stack || val.message;
        }
        return val;
      }
      function destroy() {
        console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
      }
      createDebug.enable(createDebug.load());
      return createDebug;
    }
    module.exports = setup;
  }
});

// node_modules/debug/src/node.js
var require_node = __commonJS({
  "node_modules/debug/src/node.js"(exports, module) {
    var tty = __require("tty");
    var util = __require("util");
    exports.init = init;
    exports.log = log;
    exports.formatArgs = formatArgs;
    exports.save = save;
    exports.load = load;
    exports.useColors = useColors;
    exports.destroy = util.deprecate(
      () => {
      },
      "Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."
    );
    exports.colors = [6, 2, 3, 4, 5, 1];
    try {
      const supportsColor = require_supports_color();
      if (supportsColor && (supportsColor.stderr || supportsColor).level >= 2) {
        exports.colors = [
          20,
          21,
          26,
          27,
          32,
          33,
          38,
          39,
          40,
          41,
          42,
          43,
          44,
          45,
          56,
          57,
          62,
          63,
          68,
          69,
          74,
          75,
          76,
          77,
          78,
          79,
          80,
          81,
          92,
          93,
          98,
          99,
          112,
          113,
          128,
          129,
          134,
          135,
          148,
          149,
          160,
          161,
          162,
          163,
          164,
          165,
          166,
          167,
          168,
          169,
          170,
          171,
          172,
          173,
          178,
          179,
          184,
          185,
          196,
          197,
          198,
          199,
          200,
          201,
          202,
          203,
          204,
          205,
          206,
          207,
          208,
          209,
          214,
          215,
          220,
          221
        ];
      }
    } catch (error) {
    }
    exports.inspectOpts = Object.keys(process.env).filter((key) => {
      return /^debug_/i.test(key);
    }).reduce((obj, key) => {
      const prop = key.substring(6).toLowerCase().replace(/_([a-z])/g, (_, k) => {
        return k.toUpperCase();
      });
      let val = process.env[key];
      if (/^(yes|on|true|enabled)$/i.test(val)) {
        val = true;
      } else if (/^(no|off|false|disabled)$/i.test(val)) {
        val = false;
      } else if (val === "null") {
        val = null;
      } else {
        val = Number(val);
      }
      obj[prop] = val;
      return obj;
    }, {});
    function useColors() {
      return "colors" in exports.inspectOpts ? Boolean(exports.inspectOpts.colors) : tty.isatty(process.stderr.fd);
    }
    function formatArgs(args) {
      const { namespace: name, useColors: useColors2 } = this;
      if (useColors2) {
        const c = this.color;
        const colorCode = "\x1B[3" + (c < 8 ? c : "8;5;" + c);
        const prefix = `  ${colorCode};1m${name} \x1B[0m`;
        args[0] = prefix + args[0].split("\n").join("\n" + prefix);
        args.push(colorCode + "m+" + module.exports.humanize(this.diff) + "\x1B[0m");
      } else {
        args[0] = getDate() + name + " " + args[0];
      }
    }
    function getDate() {
      if (exports.inspectOpts.hideDate) {
        return "";
      }
      return (/* @__PURE__ */ new Date()).toISOString() + " ";
    }
    function log(...args) {
      return process.stderr.write(util.formatWithOptions(exports.inspectOpts, ...args) + "\n");
    }
    function save(namespaces) {
      if (namespaces) {
        process.env.DEBUG = namespaces;
      } else {
        delete process.env.DEBUG;
      }
    }
    function load() {
      return process.env.DEBUG;
    }
    function init(debug2) {
      debug2.inspectOpts = {};
      const keys = Object.keys(exports.inspectOpts);
      for (let i = 0; i < keys.length; i++) {
        debug2.inspectOpts[keys[i]] = exports.inspectOpts[keys[i]];
      }
    }
    module.exports = require_common()(exports);
    var { formatters } = module.exports;
    formatters.o = function(v) {
      this.inspectOpts.colors = this.useColors;
      return util.inspect(v, this.inspectOpts).split("\n").map((str) => str.trim()).join(" ");
    };
    formatters.O = function(v) {
      this.inspectOpts.colors = this.useColors;
      return util.inspect(v, this.inspectOpts);
    };
  }
});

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

// src/cli/quiet-warnings.ts
process.noDeprecation = true;
process.removeAllListeners("warning");

// src/cli/terminal-env.ts
if (process.stdout.isTTY === true) {
  delete process.env.CI;
  delete process.env.CONTINUOUS_INTEGRATION;
}

// src/cli/main.tsx
var import_react25 = __toESM(require_react(), 1);
import fs9 from "node:fs";
import os2 from "node:os";
import path8 from "node:path";

// src/core/crash-redact.ts
var KNOWN_WORDS = new Set(
  "a an and are as at be before by cannot could not is it of on or to the in for from with within no such file directory open read write stat unlink rename scandir mkdir permission denied operation permitted already exists exist too many files connection refused reset timed out undefined null reading properties property function defined object iterable constructor unexpected token json position end input string number invalid valid hook call maximum update depth exceeded stack size access initialization assignment constant variable raw mode supported enoent eacces eexist eperm enotdir eisdir emfile econnrefused econnreset etimedout enotfound epipe eaddrinuse err http blog origin configured unauthorized rate limited title required long editor failed exit timeout waiting notes load another snote using pid holds enospc enotempty eai_again ebusy einval exdev erofs enfile err_invalid_arg_type err_invalid_arg_value err_out_of_range err_stream_destroyed err_stream_premature_close err_socket_closed err_unhandled_rejection err_module_not_found err_require_esm instance lock answer reach must start https got non empty".split(" ")
);
var MARK = "";
var QUOTED = /"[^"]*"|'[^']*'|`[^`]*`/g;
var WORD = /<(?:w|str)>|[^\s()[\]{}<>,:;\u0001]+/g;
var CONTROL = /[\u0000-\u001f\u007f-\u009f‪-‮]/g;
function redactMessage(raw) {
  const text = raw.replace(CONTROL, " ").replace(QUOTED, MARK).replace(
    WORD,
    (word) => KNOWN_WORDS.has(word.toLowerCase()) || /^\d{1,3}$/.test(word) || word === "<w>" || word === "<str>" ? word : "<w>"
  ).replaceAll(MARK, "<str>");
  return text.replace(/\s+/g, " ").trim().slice(0, 200);
}
function redactStack(stack, home, name, message) {
  const header = message ? `${name}: ${message}` : name;
  let body;
  if (stack.startsWith(header) && (stack.length === header.length || stack[header.length] === "\n")) {
    body = stack.slice(header.length);
  } else {
    return [];
  }
  const lines = body.split("\n");
  const cut = lines.findIndex((line) => CAUSE_MARKER.test(line));
  return frameLines(cut < 0 ? lines : lines.slice(0, cut), home);
}
var CAUSE_MARKER = /^\s*(?:caused by:|\[cause\]:|\[errors\]:)/i;
var FRAME = /^ {4}at (?:(?:async |new )?[^\s()]+ \()?(?:[^\s()]+:\d+:\d+|<anonymous>|native)\)?$/;
function frameLines(lines, home) {
  return lines.filter((line) => FRAME.test(line)).map((line) => home ? line.replaceAll(home, "~") : line).map((line) => line.replace(/[^\s/()]*@[^\s/()]*/g, "<w>")).slice(0, 12);
}
function safeName(name) {
  return typeof name === "string" && /^[A-Za-z][A-Za-z0-9]{0,40}$/.test(name) ? name : "Error";
}
function safeCode(code) {
  return typeof code === "string" && /^[A-Z][A-Z0-9_]{1,40}$/.test(code) && KNOWN_WORDS.has(code.toLowerCase()) ? code : void 0;
}
function storedFrames(e, home) {
  const lines = e.stack.filter((l) => typeof l === "string");
  if (lines.every((line) => FRAME.test(line))) return frameLines(lines, home);
  return typeof e.message === "string" ? redactStack(lines.join("\n"), home, String(e.name), e.message) : [];
}
function redactStoredError(error, home) {
  if (typeof error !== "object" || error === null) return void 0;
  const e = error;
  const code = safeCode(e.code);
  return {
    name: safeName(e.name),
    message: typeof e.message === "string" ? redactMessage(e.message) : "Unknown",
    ...code === void 0 ? {} : { code },
    stack: Array.isArray(e.stack) ? storedFrames(e, home) : []
  };
}
var COMMAND_KEYS = new Set("/?abcegEhijJkKLnNqrRstvwxyY".split(""));
var KEY_FLAG_NAMES = [
  "upArrow",
  "downArrow",
  "leftArrow",
  "rightArrow",
  "pageDown",
  "pageUp",
  "home",
  "end",
  "return",
  "escape",
  "ctrl",
  "shift",
  "tab",
  "backspace",
  "delete",
  "meta",
  "super",
  "hyper",
  "capsLock",
  "numLock"
];
var KEY_EVENT_TYPES = /* @__PURE__ */ new Set(["press", "repeat", "release"]);
function safeKey(key) {
  if (typeof key !== "object" || key === null) return {};
  const k = key;
  const out = {};
  for (const name of KEY_FLAG_NAMES) {
    if (typeof k[name] === "boolean") out[name] = k[name];
  }
  const eventType = k.eventType;
  if (typeof eventType === "string" && KEY_EVENT_TYPES.has(eventType)) out.eventType = eventType;
  return out;
}
function redactStoredKeys(keys) {
  if (!Array.isArray(keys)) return [];
  const out = [];
  for (const k of keys) {
    if (typeof k !== "object" || k === null) continue;
    const { input, key } = k;
    const keep = input === "" || typeof input === "string" && COMMAND_KEYS.has(input);
    out.push({
      input: keep ? input : "<text>",
      key: safeKey(key)
    });
  }
  return out;
}
function isLockError(err) {
  try {
    const msg = err instanceof Error ? err.message : String(err);
    return typeof msg === "string" && msg.includes("holds the instance lock");
  } catch {
    return false;
  }
}

// src/core/crash-report.ts
function crashReport(err, ctx) {
  let name = "Unknown";
  let message = "Unknown";
  let code;
  let stackLines = [];
  try {
    if (err instanceof Error) {
      name = safeName(err.name);
      const rawMessage = err.message;
      message = typeof rawMessage === "string" ? redactMessage(rawMessage) : "Unknown";
      code = safeCode(err.code);
      const stack = err.stack;
      if (typeof stack === "string" && stack && typeof rawMessage === "string") {
        stackLines = redactStack(stack, ctx.home, String(err.name), rawMessage);
      }
    } else {
      message = redactMessage(String(err));
    }
  } catch {
  }
  const record = {
    version: ctx.version,
    when: ctx.when.toISOString(),
    terminal: `${ctx.columns}x${ctx.rows}`,
    error: {
      name,
      message,
      ...code === void 0 ? {} : { code },
      stack: stackLines
    }
  };
  const messageText = [
    "snote hit a bug and stopped.",
    `A report was saved to: {path}`,
    "Hand that file to your coding agent, or read it before you attach it to an issue."
  ].join("\n");
  return { record, message: messageText };
}

// src/core/crash-bundle.ts
var TOP_TEXT = ["version", "when", "terminal"];
var SESSION_TEXT = ["version", "terminal", "collectionType"];
var SESSION_COUNTS = ["noteCount", "tagCount"];
function isCount(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function storedSession(raw) {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return void 0;
  }
  const old = raw;
  const session = {};
  for (const name of SESSION_TEXT) {
    if (typeof old[name] === "string") {
      session[name] = old[name];
    }
  }
  for (const name of SESSION_COUNTS) {
    if (isCount(old[name])) {
      session[name] = old[name];
    }
  }
  if (Array.isArray(old.noteLengths) && old.noteLengths.every(isCount)) {
    session.noteLengths = old.noteLengths;
  }
  if (old.keysMasked === true) {
    session.keys = redactStoredKeys(old.keys);
    session.keysMasked = true;
  } else {
    session.keys = [];
    session.keysDropped = "older version";
  }
  return session;
}
function storedCrashBundle(old, home) {
  const bundle = {};
  for (const name of TOP_TEXT) {
    if (typeof old[name] === "string") {
      bundle[name] = old[name];
    }
  }
  const error = redactStoredError(old.error, home);
  if (error !== void 0) {
    bundle.error = error;
  }
  const session = storedSession(old.session);
  if (session !== void 0) {
    bundle.session = session;
  }
  bundle.source = "crash";
  return bundle;
}

// src/core/crash-ring.ts
var MAX_KEY_EVENTS = 20;
function pushKeyEvent(ring, event) {
  const newRing = [...ring, event];
  if (newRing.length > MAX_KEY_EVENTS) {
    return newRing.slice(newRing.length - MAX_KEY_EVENTS);
  }
  return newRing;
}
function sessionSnapshot(state, keys, term) {
  const noteLengths = [];
  state.data.notes.forEach((note) => {
    noteLengths.push((note.content ?? "").length);
  });
  return {
    version: term.version,
    terminal: `${term.columns}x${term.rows}`,
    noteCount: state.data.notes.size,
    noteLengths,
    tagCount: state.data.tags.size,
    collectionType: state.ui.collection.type,
    keys
  };
}

// src/tui/app-keys.ts
var import_react2 = __toESM(require_react(), 1);

// vendor/simplenote/utils/tag-hash.ts
var tagHashOf = (tagName) => {
  const normalized = tagName.normalize("NFC");
  const lowercased = normalized.toLocaleLowerCase("en-US");
  const encoded = encodeURIComponent(lowercased.replace(new RegExp("\\p{Cs}", "gu"), "\uFFFD"));
  return encoded.replace(
    /[!'()*\-_~.]/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()
  );
};
var tagNameOf = (tagHash) => decodeURIComponent(tagHash);
var withTag = (tags2, tag) => {
  const hash = tagHashOf(tag);
  const tagAt = tags2.findIndex((tagName) => tagHashOf(tagName) === hash);
  return tagAt > -1 ? tags2 : [...tags2, tag];
};
var withoutTag = (tags2, tag) => {
  const hash = tagHashOf(tag);
  for (const tagName of tags2) {
    if (tagHashOf(tagName) === hash) {
      return tags2.filter((tagName2) => tagHashOf(tagName2) !== hash);
    }
  }
  return tags2;
};

// vendor/simplenote/utils/is-email-tag.ts
var naiveEmailPattern = /^(?:[^@]+)@(?:.+)(?:\.[^.]{2,})$/;
var isEmailTag = (tagName) => naiveEmailPattern.test(tagName);
var is_email_tag_default = isEmailTag;

// src/core/collection.ts
function tagRowsStored(tags2) {
  const arr = [];
  tags2.forEach((tag) => {
    if (typeof tag?.name === "string" && tag.name !== "" && !is_email_tag_default(tag.name)) arr.push(tag);
  });
  arr.sort((a, b) => {
    const aIdx = a.index ?? Infinity;
    const bIdx = b.index ?? Infinity;
    if (aIdx !== bIdx) return aIdx - bIdx;
    return a.name.localeCompare(b.name);
  });
  return arr.map((tag) => tag.name);
}
function inCollection(note, collection2, hasQuery = false) {
  if (collection2.type === "all" || collection2.type === "trash") {
    return true;
  }
  if (collection2.type === "untagged") {
    return note.tags.length === 0;
  }
  if (hasQuery) {
    return true;
  }
  const hash = tagHashOf(collection2.tagName);
  return note.tags.some((tagName) => tagHashOf(tagName) === hash);
}
function moveTagActions(rows, tagName, delta) {
  const i = rows.findIndex(
    (name) => tagHashOf(name) === tagHashOf(tagName)
  );
  if (i === -1) {
    return [];
  }
  const j = i + delta;
  if (j < 0 || j >= rows.length) {
    return [];
  }
  const copy = [...rows];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy.map((name, k) => ({
    type: "REORDER_TAG",
    tagName: name,
    newIndex: k
  }));
}

// vendor/simplenote/state/selectors.ts
var notesAreEqual = (a, b) => !!(a && b && a.content === b.content && a.creationDate === b.creationDate && a.modificationDate === b.modificationDate && !!a.deleted === !!b.deleted && a.publishURL === b.publishURL && a.shareURL === b.shareURL && a.tags.length === b.tags.length && a.systemTags.length === b.systemTags.length && a.tags.every((tag) => b.tags.includes(tag)) && a.systemTags.every((tag) => b.systemTags.includes(tag)));
var getRevision = (state, noteId, revisionVersion, includeDeletedTags) => {
  const note = state.data.notes.get(noteId);
  const revisions = state.data.noteRevisions.get(noteId);
  const revision = revisions?.get(revisionVersion);
  if (!note || !revision) {
    return null;
  }
  const noteEmailTags = note.tags.filter((tagName) => is_email_tag_default(tagName));
  const revisionCanonicalTags = revision.tags.filter((tagName) => {
    const tagHash = tagHashOf(tagName);
    const hasTag = state.data.tags.has(tagHash);
    return !is_email_tag_default(tagName) && (hasTag || includeDeletedTags);
  });
  return {
    ...revision,
    tags: [...noteEmailTags, ...revisionCanonicalTags],
    systemTags: note.systemTags
  };
};

// vendor/simplenote/utils/note-utils.ts
var import_remove_markdown = __toESM(require_remove_markdown(), 1);

// vendor/simplenote/utils/filter-notes.ts
var tagPattern = () => /(?:\btag:)([^\s,]+)/g;
var withoutTags = (s) => s.replace(tagPattern(), "").trim();
var getTerms = (filterText) => {
  if (!filterText) {
    return [];
  }
  const literalsPattern = /(?:")((?:"|[^"])+?)(?:")/g;
  const boundaryPattern = /[\b\s]/g;
  let match;
  let storedLastIndex = 0;
  let withoutLiterals = "";
  const filter = withoutTags(filterText);
  const literals = [];
  while ((match = literalsPattern.exec(filter)) !== null) {
    literals.push(match[0].slice(1, -1));
    withoutLiterals += filter.slice(storedLastIndex, match.index);
    storedLastIndex = literalsPattern.lastIndex;
  }
  if ((storedLastIndex > 0 || literals.length === 0) && storedLastIndex < filter.length) {
    withoutLiterals += filter.slice(storedLastIndex);
  }
  const terms = withoutLiterals.split(boundaryPattern).map((a) => a.trim()).filter((a) => a);
  return [...literals, ...terms];
};

// vendor/simplenote/utils/note-utils.ts
var escapeRegExp = (s) => s.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
var maxTitleChars = 64;
var isLowSurrogate = (c) => 56320 <= c && c <= 57343;
var removeMarkdownWithFix = (inputString) => {
  return (0, import_remove_markdown.default)(inputString.replace(/(\s)\s+/g, "$1"), {
    stripListLeaders: false
  });
};
var getTitle = (content) => {
  const titlePattern = new RegExp(`\\s*([^
]{1,${maxTitleChars}})`, "g");
  const titleMatch = titlePattern.exec(content);
  if (!titleMatch) {
    return "New Note\u2026";
  }
  const [, title] = titleMatch;
  return title;
};
var getPreview = (content, searchQuery2) => {
  let preview = "";
  let lines = 0;
  if (searchQuery2?.trim()) {
    const terms = getTerms(searchQuery2);
    if (terms.length > 0) {
      const firstTerm = terms[0].toLocaleLowerCase();
      const leadingChars = 30 - firstTerm.length;
      const regExp = new RegExp(
        "(?:\\s|^)[^\n]{0," + leadingChars + "}" + // up to leadingChars of text before the match
        escapeRegExp(firstTerm) + ".{0,200}(?=\\s|$)",
        // up to 200 characters of text after the match, splitting at a word boundary
        "ims"
      );
      const matches = regExp.exec(content);
      if (matches && matches.length > 0) {
        preview = matches[0].split("\n").filter(
          (line) => line !== "\r" && line !== "" && line !== getTitle(content)
        ).join("\n");
        return isLowSurrogate(preview.charCodeAt(0)) ? preview.slice(1) : preview;
      }
    }
  }
  let index = content.indexOf("\n");
  if (index === -1) {
    return "";
  }
  while (index > -1 && lines < 3) {
    const nextNewline = content.indexOf("\n", index);
    if (-1 === nextNewline) {
      return preview + content.slice(index).trim();
    }
    const nextLine = content.slice(index, nextNewline).trim();
    if (nextLine) {
      preview += nextLine + "\n";
      lines++;
    }
    index = nextNewline + 1;
  }
  return preview.trim();
};
var formatPreview = (stripMarkdown, s) => stripMarkdown ? removeMarkdownWithFix(s) || s : s;
var previewCache = /* @__PURE__ */ new WeakMap();
var noteTitleAndPreview = (note, searchQuery2) => {
  const stripMarkdown = isMarkdown(note);
  const cached = previewCache.get(note);
  if (cached) {
    const [value, wasMarkdown, savedQuery, savedContent] = cached;
    if (wasMarkdown === stripMarkdown && savedQuery === searchQuery2 && savedContent === note.content) {
      return value;
    }
  }
  const content = note.content || "";
  const title = formatPreview(stripMarkdown, getTitle(content));
  const preview = formatPreview(
    stripMarkdown,
    getPreview(content, searchQuery2)
  );
  const result = { title, preview };
  previewCache.set(note, [result, stripMarkdown, searchQuery2, note.content]);
  return result;
};
function isMarkdown(note) {
  return note.systemTags.includes("markdown");
}
var note_utils_default = noteTitleAndPreview;

// src/core/history.ts
function revisionsOf(state, noteId) {
  if (noteId === null) {
    return [];
  }
  const revisions = state.data.noteRevisions.get(noteId);
  if (!revisions) {
    return [];
  }
  const result = [];
  revisions.forEach((note, version) => {
    if (typeof note?.content === "string") result.push({ version, note });
  });
  result.sort((a, b) => b.version - a.version);
  return result;
}
function revisionLabel(rev) {
  const title = sanitizeForTerminal(noteTitleAndPreview(rev.note).title);
  const when = new Date(Number(rev.note.modificationDate) * 1e3);
  const dateStr = Number.isNaN(when.getTime()) ? "unknown date" : when.toISOString().slice(0, 16).replace("T", " ");
  return `v${rev.version}  ${dateStr}  ${title}`;
}
function restoreRevisionAction(state, noteId, version) {
  const note = getRevision(state, noteId, version, true);
  if (note === null) {
    return null;
  }
  return { type: "RESTORE_NOTE_REVISION", noteId, note };
}

// src/core/layout.ts
function paneLayout(width, tagsOpen, tagsFocused, reading = false) {
  if (width >= 80) {
    const tagsWidth = tagsOpen ? width >= 100 ? 24 : 14 : 0;
    return {
      tagsWidth,
      listWidthProp: width - tagsWidth,
      previewWidthProp: width - tagsWidth
    };
  }
  if (width >= 50) {
    if (tagsOpen) {
      return {
        tagsWidth: 20,
        listWidthProp: Math.ceil((width - 20) * 2.5),
        previewWidthProp: 0
      };
    } else {
      return {
        tagsWidth: 0,
        listWidthProp: width,
        previewWidthProp: width
      };
    }
  }
  if (tagsOpen && tagsFocused) {
    return {
      tagsWidth: width,
      listWidthProp: 0,
      previewWidthProp: 0
    };
  }
  if (reading) {
    return { tagsWidth: 0, listWidthProp: 0, previewWidthProp: Math.ceil((width - 1) / 0.6) };
  }
  return {
    tagsWidth: 0,
    listWidthProp: Math.ceil(width * 2.5),
    previewWidthProp: 0
  };
}
function shouldAutoOpenTags(width, tagCount) {
  return width >= 100 && tagCount > 0;
}

// src/core/note-keys.ts
function noteKeyAction(input, noteId, state) {
  const inTrash = state.ui.collection.type === "trash";
  switch (input) {
    case "d":
      if (noteId !== null && !inTrash) {
        return { type: "TRASH_NOTE", noteId };
      }
      return null;
    case "u":
      if (noteId !== null && inTrash) {
        return { type: "RESTORE_NOTE", noteId };
      }
      return null;
    case "D":
      if (noteId !== null && inTrash) {
        return { type: "DELETE_NOTE_FOREVER", noteId };
      }
      return null;
    case "T":
      if (inTrash) {
        return { type: "SHOW_ALL_NOTES" };
      }
      return { type: "SELECT_TRASH" };
    case "S":
      return { type: "setSortReversed", sortReversed: !state.settings.sortReversed };
    case "s":
      const cycle = ["modificationDate", "creationDate", "alphabetical"];
      const idx = cycle.indexOf(state.settings.sortType);
      const nextSort = cycle[(idx + 1) % cycle.length];
      return { type: "setSortType", sortType: nextSort };
    case "p":
      if (noteId !== null && !inTrash) {
        const note = state.data.notes.get(noteId);
        if (note) {
          const alreadyPinned = note.systemTags.includes("pinned");
          return { type: "PIN_NOTE", noteId, shouldPin: !alreadyPinned };
        }
      }
      return null;
    case "m":
      if (noteId !== null && !inTrash) {
        const note = state.data.notes.get(noteId);
        if (note) {
          const alreadyMarkdown = note.systemTags.includes("markdown");
          return { type: "MARKDOWN_NOTE", noteId, shouldEnableMarkdown: !alreadyMarkdown };
        }
      }
      return null;
    case "P":
      if (noteId !== null && !inTrash) {
        const note = state.data.notes.get(noteId);
        if (note) {
          const alreadyPublished = note.systemTags.includes("published");
          return { type: "PUBLISH_NOTE", noteId, shouldPublish: !alreadyPublished };
        }
      }
      return null;
    default:
      return null;
  }
}
function sortLabel(state) {
  const map = {
    modificationDate: "sort: modified",
    creationDate: "sort: created",
    alphabetical: "sort: a-z"
  };
  let label = map[state.settings.sortType];
  if (state.settings.sortReversed) {
    label += " (rev)";
  }
  return label;
}
function emptyTrashActions(state) {
  const inTrash = state.ui.collection.type === "trash";
  if (!inTrash) {
    return [];
  }
  const actions = [];
  for (const [noteId, note] of state.data.notes) {
    if (Boolean(note.deleted)) {
      actions.push({ type: "DELETE_NOTE_FOREVER", noteId });
    }
  }
  return actions;
}
var PUBLISH_ID = /^[A-Za-z0-9_-]{1,64}$/;
function publishLink(note) {
  if (!note || !note.systemTags?.includes("published")) {
    return null;
  }
  if (typeof note.publishURL === "string" && PUBLISH_ID.test(note.publishURL)) {
    return "https://simp.ly/p/" + note.publishURL;
  }
  return null;
}
function sharedLine(note) {
  if (!note) {
    return null;
  }
  const emails = note.tags.filter(is_email_tag_default).map((tag) => sanitizeForTerminal(String(tag)).replace(/[\n\t]/g, " "));
  if (emails.length > 0) {
    return "shared with: " + emails.join(", ");
  }
  if (note.systemTags.includes("shared")) {
    return "shared";
  }
  return null;
}

// src/core/new-request.ts
import { watch, lstatSync } from "node:fs";
import { join } from "node:path";
var REQUEST_FILE = "new-note.request";
var UPDATE_ASK_FILE = "update-ask.request";
var LOCK_FILE = "instance.lock";
var DEFAULT_STALE_MS = 1e4;
var DEFAULT_POLL_MS = 1e3;
function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) {
    return false;
  }
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === "EPERM";
  }
}
function requestNewNote(dir, file = REQUEST_FILE) {
  const lockPath = join(dir, LOCK_FILE);
  const owner = (readRegularText(lockPath) ?? "").trim();
  if (!/^\d+$/.test(owner)) {
    return "no-instance";
  }
  const pid = Number.parseInt(owner, 10);
  if (pid === process.pid || !isPidAlive(pid)) {
    return "no-instance";
  }
  const requestPath = join(dir, file);
  if (file === REQUEST_FILE) secureWriteFileSync(requestPath, JSON.stringify({ v: 1, t: Date.now() }), { durable: false });
  else try {
    secureExclusiveCreate(requestPath, "1");
  } catch {
    return "no-instance";
  }
  return "sent";
}
function watchNewRequests(dir, onRequest, opts) {
  const pollMs = opts?.pollMs ?? DEFAULT_POLL_MS;
  const staleMs = opts?.staleMs ?? DEFAULT_STALE_MS;
  const file = opts?.file ?? REQUEST_FILE;
  const ask = file !== REQUEST_FILE;
  const since = Date.now();
  const requestPath = join(dir, file);
  const mtimeMs = () => {
    try {
      const st = lstatSync(requestPath);
      return ask && !st.isFile() ? 0 : st.mtimeMs;
    } catch {
      return null;
    }
  };
  const claim = () => {
    try {
      secureUnlink(requestPath);
      return true;
    } catch {
      return false;
    }
  };
  const born = mtimeMs();
  if (born !== null && (ask || Date.now() - born > staleMs)) {
    claim();
  }
  const consume = () => {
    const when = mtimeMs();
    if (when === null) {
      return;
    }
    if (!claim()) {
      return;
    }
    if (Date.now() - when > staleMs || ask && when < since) {
      return;
    }
    onRequest();
  };
  let watcher;
  try {
    watcher = watch(dir, (_event, filename) => {
      if (filename === file || filename === `${file}.tmp`) {
        consume();
      }
    });
  } catch {
    watcher = void 0;
  }
  const timer = setInterval(consume, pollMs);
  timer.unref();
  let stopped = false;
  return () => {
    if (stopped) {
      return;
    }
    stopped = true;
    clearInterval(timer);
    watcher?.close();
  };
}
var pendingAt = null;
var listener = null;
function emitNewRequest() {
  if (listener) {
    if (pendingAt === null) {
      listener();
    }
  } else {
    pendingAt = Date.now();
  }
}
function onNewRequest(l) {
  listener = l;
  if (pendingAt !== null) {
    const fresh = Date.now() - pendingAt < DEFAULT_STALE_MS;
    pendingAt = null;
    if (fresh) {
      l();
    }
  }
  return () => {
    if (listener === l) {
      listener = null;
    }
  };
}

// src/tui/app-actions.ts
import { basename as basename3, join as join7 } from "node:path";

// src/core/editor.ts
import { spawn } from "node:child_process";
import { readFileSync as readFileSync3 } from "node:fs";
import { join as join6, basename as basename2 } from "node:path";

// src/cli/env-check.ts
import { delimiter, join as join2 } from "node:path";
import fs from "node:fs";

// src/core/clipboard.ts
import { spawnSync } from "node:child_process";
var COPY_TIMEOUT_MS = 1e3;
var COPY_COMMAND = { darwin: ["/usr/bin/pbcopy"] };
var copyCommand = (platform = process.platform) => [...COPY_COMMAND[platform] ?? ["wl-copy"]];
function copyToClipboard(text, command = copyCommand()) {
  if (!text || command.length === 0) {
    return false;
  }
  const result = spawnSync(command[0], command.slice(1), {
    input: text,
    stdio: ["pipe", "ignore", "ignore"],
    timeout: COPY_TIMEOUT_MS,
    killSignal: "SIGKILL",
    // #219, see the docstring
    maxBuffer: 1048576
  });
  return result.error === void 0 && result.status === 0;
}

// src/cli/env-check.ts
function findOnPath(command, pathVar, exists = fs.existsSync) {
  if (command.includes("/")) {
    return exists(command) ? command : null;
  }
  if (!pathVar) return null;
  const dirs = pathVar.split(delimiter);
  for (const dir of dirs) {
    if (dir === "") continue;
    const candidate = join2(dir, command);
    if (exists(candidate)) return candidate;
  }
  return null;
}
var PLATFORM_COMMANDS = [
  { cmd: "wl-copy", purpose: "copies a note to the clipboard on Wayland" },
  { cmd: "omarchy-launch-tui", purpose: "opens snote from the Omarchy launcher" }
];
var PLATFORM_ROWS = {
  darwin: [{ cmd: "pbcopy", at: copyCommand("darwin")[0], purpose: "copies a note to the clipboard" }]
};
function envReport(env, exists = fs.existsSync, platform = process.platform) {
  const editorRaw = env.EDITOR?.trim() ?? "";
  const editorCommand = editorRaw ? editorRaw.split(/\s+/)[0] : "nvim";
  const onOmarchy = (env.PATH ?? "").split(delimiter).some((dir) => dir.replace(/\/+$/, "").endsWith("/omarchy/bin"));
  const commands = [{ cmd: editorCommand, purpose: "" }, ...PLATFORM_ROWS[platform] ?? PLATFORM_COMMANDS];
  const lines = [];
  for (const { cmd, at, purpose } of commands) {
    const found = findOnPath(at ?? cmd, env.PATH, exists);
    if (found) {
      lines.push(`ok       ${cmd}: ${found}`);
    } else if (purpose === "" || onOmarchy) {
      lines.push(`missing  ${cmd}`);
    } else {
      lines.push(`optional ${cmd}: not found (${purpose})`);
    }
  }
  return lines.join("\n");
}
async function installLines() {
  return (await import("./chunks/install-kind-GXULZLGT.js")).runningInstallReport();
}

// src/core/editor-select.ts
import { existsSync, readFileSync } from "node:fs";
import { basename, join as join3 } from "node:path";
var TERMINAL_EDITORS = /* @__PURE__ */ new Set(["nvim", "vim", "vi", "nano", "micro", "hx", "helix", "fresh"]);
function isTerminalEditor(cmd) {
  const first = cmd.trim().split(/\s+/)[0] ?? "";
  return TERMINAL_EDITORS.has(basename(first));
}
function defaultReadFirstLine(file) {
  try {
    const content = readFileSync(file, "utf-8");
    const first = content.split("\n")[0]?.trim();
    return first ? first : null;
  } catch {
    return null;
  }
}
function selectEditor(env, exists = existsSync, readFirstLine = defaultReadFirstLine) {
  const snoteEditor = env.SNOTE_EDITOR?.trim();
  if (snoteEditor) {
    return snoteEditor;
  }
  const stateDir2 = env.XDG_STATE_HOME ?? (env.HOME ? join3(env.HOME, ".local/state") : null);
  if (stateDir2) {
    const defaultsFile = join3(stateDir2, "omarchy/defaults/editor");
    if (exists(defaultsFile)) {
      const line = readFirstLine(defaultsFile)?.trim();
      if (line) {
        const firstToken = line.split(/\s+/)[0];
        if (findOnPath(firstToken, env.PATH, exists)) {
          return line;
        }
      }
    }
  }
  if (findOnPath("nvim", env.PATH, exists)) {
    return "nvim";
  }
  const editor = env.EDITOR?.trim();
  if (editor && !editor.startsWith("omarchy-launch-editor")) {
    return editor;
  }
  if (findOnPath("omawrite", env.PATH, exists)) {
    return "omawrite";
  }
  return "vi";
}
function editorFinishHint(editorCmd) {
  const cmd = editorCmd.split(/\s+/)[0];
  const name = basename(cmd);
  if (name === "omawrite") {
    return "save with Ctrl+S and close the window to return";
  }
  if (name === "nvim" || name === "vim") {
    return "Esc then :wq to save and return";
  }
  return "save and close the editor to return";
}

// src/core/editor-drafts.ts
import { createHash } from "node:crypto";
import { closeSync, fstatSync, lstatSync as lstatSync2, lutimesSync, readdirSync, readSync } from "node:fs";
import { join as join5 } from "node:path";

// src/core/persistence.ts
import * as fs2 from "node:fs";
import * as path from "node:path";

// src/core/problem-signal.ts
var current = null;
var currentInfo = false;
var listeners = /* @__PURE__ */ new Set();
function publishProblem(message) {
  emit(message, false);
}
function publishInfo(message) {
  emit(message, true);
}
function emit(message, info) {
  const line = message.replace(/\s+/g, " ");
  current = line;
  currentInfo = info;
  for (const listener2 of listeners) {
    try {
      listener2(line, info);
    } catch {
    }
  }
}
function currentProblem() {
  const taken = current;
  current = null;
  currentInfo = false;
  return taken;
}
function currentProblemIsInfo() {
  return current !== null && currentInfo;
}
function onProblem(listener2) {
  listeners.add(listener2);
  return () => {
    listeners.delete(listener2);
  };
}
function clearProblem() {
  current = null;
  currentInfo = false;
}
function problemText(label, err) {
  if (typeof err === "object" && err !== null && typeof err.code === "string") {
    return `${label}: ${err.code}`;
  }
  if (err instanceof Error) {
    return `${label}: ${err.message}`;
  }
  return `${label}: ${String(err)}`;
}

// src/core/persistence.ts
function reviver(_key, value) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    if ("__map" in value) {
      const entries = value.__map;
      const map = /* @__PURE__ */ new Map();
      for (const [k, v] of entries) {
        map.set(k, reviver("", v));
      }
      return map;
    }
    if ("__set" in value) {
      return new Set(value.__set);
    }
  }
  return value;
}
function replacer(_key, value) {
  if (value instanceof Map) {
    const entries = [];
    value.forEach((v, k) => {
      entries.push([String(k), v]);
    });
    return { __map: entries };
  }
  if (value instanceof Set) {
    return { __set: [...value] };
  }
  return value;
}
function saveState(state, dir) {
  const data = state.data;
  const toSave = {};
  for (const [key, value] of Object.entries(data)) {
    if (key === "noteRevisions") {
      continue;
    }
    toSave[key] = value;
  }
  const file = { version: 1, data: toSave };
  const filePath = path.join(dir, "state.json");
  secureMkdir(dir);
  secureWriteFileSync(filePath, JSON.stringify(file, replacer));
}
var SET_ASIDE_NOTICE = "Could not read saved data: kept it as state.json.corrupt. Offline notes kept.";
function loadState(dir) {
  const filePath = path.join(dir, "state.json");
  if (!fs2.existsSync(filePath)) {
    return void 0;
  }
  let raw;
  try {
    raw = fs2.readFileSync(filePath, "utf8");
  } catch {
    return void 0;
  }
  let file;
  try {
    file = JSON.parse(raw);
  } catch {
    return void 0;
  }
  if (file?.version !== 1) {
    return void 0;
  }
  const revivedData = {};
  let drawable = false;
  try {
    for (const [key, value] of Object.entries(file.data)) {
      revivedData[key] = reviver(key, value);
    }
    drawable = [...Map.prototype.values.call(revivedData.notes)].every(
      (n) => typeof n.content === "string" && [n.tags, n.systemTags].every((v) => !Array.isArray(v) || v.every((x) => typeof x === "string"))
    );
  } catch {
  }
  if (!drawable || ["noteTags", "preferences", "tags"].some((k) => k in revivedData && !(revivedData[k] instanceof Map))) {
    return void 0;
  }
  const { tags: tags2, noteTags: noteTags2 } = revivedData;
  tags2?.forEach((v, k) => {
    if (typeof v?.name !== "string") tags2.delete(k);
  });
  noteTags2?.forEach((v, k) => {
    if (!(v instanceof Set)) noteTags2.delete(k);
  });
  delete revivedData.noteRevisions;
  return { data: revivedData };
}
var AFTER_SAVE_STEP_FAILED = "notes saved; could not update the editor drafts";
var afterSave = [];
var saverStopped = false;
function afterNextSave(fn) {
  if (saverStopped) return;
  afterSave.push(fn);
}
function persistOnChange(store, dir, delayMs = 500) {
  let timer = null;
  let lastState = null;
  saverStopped = false;
  const flush = () => {
    if (lastState) {
      try {
        saveState(lastState, dir);
        lastState = null;
        const waiting = afterSave.splice(0);
        for (const fn of waiting) {
          try {
            fn();
          } catch (err) {
            const code = err?.code;
            publishProblem(typeof code === "string" ? `${AFTER_SAVE_STEP_FAILED}: ${code}` : AFTER_SAVE_STEP_FAILED);
          }
        }
      } catch (err) {
        publishProblem(problemText("could not save notes", err));
      }
    }
    timer = null;
  };
  const schedule = () => {
    const state = store.getState();
    if (lastState && lastState.data === state.data) {
      return;
    }
    lastState = state;
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(flush, delayMs);
  };
  const unsubscribe = store.subscribe(schedule);
  const unsubscribeAndFlush = () => {
    unsubscribe();
    if (timer !== null) clearTimeout(timer);
    flush();
    const saved = lastState === null;
    lastState = null;
    afterSave.length = 0;
    saverStopped = true;
    return saved;
  };
  return unsubscribeAndFlush;
}

// src/core/editor-drafts.ts
var MAX_DRAFT_BYTES = 1048576;
var SOURCE_FILE = "source.json";
var SOURCE_MAX_BYTES = 4096;
var NOTE_ID_SHAPE = /^[A-Za-z0-9_-]{1,64}$/;
var SHA256_SHAPE = /^[0-9a-f]{64}$/;
var sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
function writeSource(folder, noteId, text, draft) {
  try {
    secureWriteFileSync(join5(folder, SOURCE_FILE), JSON.stringify({ v: 1, noteId, sha256: sha256(text) }));
    if (draft) lutimesSync(join5(folder, SOURCE_FILE), Date.now() / 1e3, lstatSync2(draft).mtimeMs / 1e3 - 1.5);
  } catch {
  }
}
function readSource(folder) {
  const read = readDraft(join5(folder, SOURCE_FILE), SOURCE_MAX_BYTES);
  if (read === null || !("text" in read)) return null;
  try {
    const j = JSON.parse(read.text);
    if (typeof j !== "object" || j === null) return null;
    const { v, noteId, sha256: hash } = j;
    if (v !== 1 || typeof noteId !== "string" || typeof hash !== "string") return null;
    return NOTE_ID_SHAPE.test(noteId) && SHA256_SHAPE.test(hash) ? { noteId, sha256: hash, at: lstatSync2(join5(folder, SOURCE_FILE)).mtimeMs } : null;
  } catch {
    return null;
  }
}
var accountDrafts = null;
function setDraftsDir(dir) {
  accountDrafts = dir;
}
function draftsDir(env = process.env) {
  if (accountDrafts !== null) return accountDrafts;
  const state = env.XDG_STATE_HOME ? env.XDG_STATE_HOME : join5(env.HOME ?? "", ".local", "state");
  return join5(state, "snote", "drafts");
}
function isRealDir(p) {
  try {
    return lstatSync2(p).isDirectory();
  } catch {
    return false;
  }
}
function ensureDraftsDir() {
  const dir = draftsDir();
  let exists = true;
  try {
    lstatSync2(dir);
  } catch {
    exists = false;
  }
  if (exists && !isRealDir(dir)) throw new Error("drafts folder is not a folder: " + dir);
  secureMkdir(dir);
  return dir;
}
function readDraft(path9, cap = MAX_DRAFT_BYTES) {
  let fd;
  try {
    fd = secureOpenForRead(path9, { nonBlock: true });
  } catch {
    const st = lstatSync2(path9, { throwIfNoEntry: false });
    return st && !st.isSymbolicLink() ? { unreadable: true } : null;
  }
  try {
    const st = fstatSync(fd);
    if (!st.isFile()) return null;
    if (st.size > cap) return { tooLarge: st.size };
    const buf = Buffer.alloc(st.size + 1);
    let n = 0;
    while (n < buf.length) {
      const got = readSync(fd, buf, n, buf.length - n, n);
      if (got === 0) break;
      n += got;
    }
    if (n > st.size) return { tooLarge: n };
    return { text: buf.toString("utf-8", 0, n) };
  } catch {
    return { unreadable: true };
  } finally {
    closeSync(fd);
  }
}
function removeDrafts(folders) {
  for (const folder of folders) {
    try {
      secureRemoveTree(folder);
    } catch {
    }
  }
}
function readFolder(folder) {
  const r = { texts: [], kept: 0, at: 0, sig: "", big: [] };
  for (const f of readdirSync(folder).filter((n) => n.endsWith(".md"))) {
    const draft = readDraft(join5(folder, f));
    if (draft === null) continue;
    r.at = lstatSync2(join5(folder, f)).mtimeMs;
    if ("text" in draft) {
      r.texts.push(draft.text);
      r.sig += JSON.stringify([f, r.at, draft.text]);
    } else {
      r.kept++;
      if ("tooLarge" in draft) r.big.push(draft.tooLarge);
    }
  }
  return r;
}
function unchanged(folder, sig) {
  try {
    const r = readFolder(folder);
    return r.kept === 0 && r.sig === sig;
  } catch {
    return false;
  }
}
function recoverDrafts(store, dir = draftsDir(), tooLarge, report) {
  if (!isRealDir(dir)) return 0;
  let folders;
  try {
    folders = readdirSync(dir).filter((n) => n.startsWith("snote-"));
  } catch {
    return 0;
  }
  const restored = [];
  let count = 0;
  for (const name of folders) {
    const folder = join5(dir, name);
    let read;
    try {
      if (!isRealDir(folder)) continue;
      read = readFolder(folder);
    } catch {
      continue;
    }
    const { texts, kept, at, sig } = read;
    for (const bytes of read.big) tooLarge?.push({ folder, bytes });
    const notes2 = [...store.getState().data.notes.values()].map((n) => n.content);
    const fresh = texts.filter((t) => t.trim() !== "" && !notes2.includes(t));
    const source = fresh.length === 1 && texts.length === 1 && kept === 0 ? readSource(folder) : null;
    const target = source ? store.getState().data.notes.get(source.noteId) : void 0;
    if (source && target && !target.deleted && sha256(fresh[0]) === source.sha256 && Math.abs(at - source.at - 1500) < 2) {
      removeDrafts([folder]);
      continue;
    }
    if (source && target && !target.deleted && sha256(target.content ?? "") === source.sha256) {
      store.dispatch({ type: "EDIT_NOTE", noteId: source.noteId, changes: { content: fresh[0] } });
    } else {
      if (source && report) report.changed++;
      for (const content of fresh) {
        store.dispatch({
          type: "CREATE_NOTE_WITH_ID",
          noteId: crypto.randomUUID(),
          note: { content, systemTags: [], tags: [] }
        });
      }
    }
    count += fresh.length;
    if (fresh.length > 0 && kept === 0) restored.push([folder, sig]);
    else if (texts.length > 0 && kept === 0) removeDrafts([folder]);
  }
  if (restored.length > 0) afterNextSave(() => removeDrafts(restored.filter(([f, s]) => unchanged(f, s)).map(([f]) => f)));
  return count;
}
function recoveryNotice(restored, tooLarge, changed = 0) {
  const parts = [];
  const plain2 = restored - changed;
  if (plain2 > 0) parts.push(`Restored ${plain2} ${plain2 === 1 ? "note" : "notes"} from an unfinished editor session`);
  if (changed > 0) parts.push(`Restored ${changed} ${changed === 1 ? "note as a new note" : "notes as new notes"}: the original changed meanwhile`);
  if (tooLarge.length === 1) {
    parts.push(`Draft too large to restore (${Math.ceil(tooLarge[0].bytes / 1024)} KB), kept on disk: ${tooLarge[0].folder}`);
  } else if (tooLarge.length > 1) {
    parts.push(`${tooLarge.length} drafts too large to restore, kept on disk in ${draftsDir()}`);
  }
  return parts.length > 0 ? parts.join(". ") : null;
}

// src/core/editor.ts
var handedBack = [];
var editing = null;
var creating = null;
function expectNote(noteId, newNote = null) {
  editing = noteId;
  creating = newNote;
}
function releaseDraftsAfterSave() {
  const drafts = handedBack;
  handedBack = [];
  if (drafts.length > 0) afterNextSave(() => removeDrafts(drafts));
}
var NVIM_HINT = "snote \xB7 i insert \xB7 Esc done \xB7 :w save & sync \xB7 :wq save & return \xB7 :q! discard";
var NVIM_SAVED = "last saved TIME \xB7 :w save & sync \xB7 :wq save & return \xB7 :q! keep last save";
var UNSAVED_WARN_MS = 3e4;
var UNSAVED_WARN_TYPED = 200;
var UNSAVED_ALERT_MS = 12e4;
function nvimHintLuaString(text) {
  const level = text.includes("]") ? "=" : "";
  const safe = text.replaceAll("%", "%%");
  return "[" + level + "[" + safe + "]" + level + "]";
}
function leadAndRest(text) {
  const at = text.indexOf(" \xB7 ");
  return [nvimHintLuaString(text.slice(0, at)), nvimHintLuaString(text.slice(at))];
}
function nvimHintArgs() {
  const [hintLead, hintRest] = leadAndRest(NVIM_HINT);
  const [savedLead, savedRest] = leadAndRest(NVIM_SAVED);
  const isNote = "vim.api.nvim_get_current_buf() == vim.g.snote_buf";
  const bar = '_G.snote_bar = function() local a = vim.g.snote_alert local s = a and ("%#" .. a .. "#" .. vim.g.snote_lead .. vim.g.snote_rest) or ("%#" .. vim.g.snote_hl .. "#" .. vim.g.snote_lead .. "%#Comment#" .. vim.g.snote_rest) for _, w in ipairs(vim.fn.win_findbuf(vim.g.snote_buf)) do if vim.api.nvim_win_get_config(w).relative == "" then vim.api.nvim_set_option_value("winbar", s, { win = w }) end end end';
  const tick = "_G.snote_tick = function() local b = vim.g.snote_buf if not vim.api.nvim_buf_is_valid(b) then return end local a = nil if vim.bo[b].modified then local now = vim.fn.localtime() if vim.g.snote_dirty == nil then vim.g.snote_dirty = now end local age = (now - vim.g.snote_dirty) * 1000 if age >= " + UNSAVED_ALERT_MS + ' then a = "DiagnosticError" elseif age >= ' + UNSAVED_WARN_MS + " or vim.g.snote_typed >= " + UNSAVED_WARN_TYPED + ' then a = "DiagnosticWarn" end else vim.g.snote_dirty = nil vim.g.snote_typed = 0 end if a ~= vim.g.snote_alert then vim.g.snote_alert = a _G.snote_bar() end end';
  const recordBuf = "vim.g.snote_buf = vim.api.nvim_get_current_buf() vim.g.snote_file = vim.api.nvim_buf_get_name(0) vim.g.snote_lead = " + hintLead + " vim.g.snote_rest = " + hintRest + ' vim.g.snote_hl = "Comment" vim.g.snote_typed = 0 ' + bar + " " + tick + ' _G.snote_bar() vim.fn.timer_start(1000, function() _G.snote_tick() end, { ["repeat"] = -1 }) vim.api.nvim_create_autocmd("InsertCharPre", { callback = function() if ' + isNote + " then vim.g.snote_typed = vim.g.snote_typed + 1 end end })";
  const onWrite = 'if tonumber(vim.fn.expand("<abuf>")) == vim.g.snote_buf and vim.fn.expand("<afile>:p") == vim.g.snote_file then vim.g.snote_lead = ((' + savedLead + '):gsub("TIME", os.date("%H:%M"))) vim.g.snote_rest = ' + savedRest + ' vim.g.snote_hl = "DiagnosticOk" vim.g.snote_dirty = nil vim.g.snote_typed = 0 vim.g.snote_alert = nil _G.snote_bar() end';
  const guard = 'if vim.api.nvim_win_get_config(0).relative == "" and ' + isNote + " then _G.snote_bar() end";
  return [
    "-c",
    "lua " + recordBuf,
    "-c",
    "autocmd BufWinEnter,WinEnter * lua " + guard,
    "-c",
    "autocmd BufWritePost * lua " + onWrite
  ];
}
async function runChild(cmd, args, stdio, stdin) {
  const shared = stdio === "inherit";
  if (shared) {
    await new Promise((r) => setImmediate(r));
    stdin.pause();
  }
  const result = await new Promise((resolve) => {
    let done = false;
    const finish = (r) => {
      if (done) return;
      done = true;
      resolve(r);
    };
    try {
      const child = spawn(cmd, args, { stdio });
      child.once("error", (error) => finish({ error, status: null }));
      child.once("close", (status) => finish({ status }));
    } catch (error) {
      finish({ error, status: null });
    }
  });
  if (shared) stdin.resume();
  return result;
}
var QUICK_RETURN = "Set SNOTE_EDITOR to a command that waits, e.g. code --wait. Nothing was saved";
async function editInEditor(initial, opts) {
  const editor = opts?.editor ?? selectEditor(process.env);
  const noteId = editing;
  const fresh = creating;
  const target = noteId ?? fresh?.id ?? null;
  editing = null;
  creating = null;
  const parts = editor.split(/\s+/);
  const cmd = parts[0];
  const args = parts.slice(1);
  const tmpDir = secureMkdtemp(join6(ensureDraftsDir(), "snote-"));
  const stem = exportFileName(initial);
  const tmpFile = join6(tmpDir, `${stem}.md`);
  secureWriteFileSync(tmpFile, initial);
  if (noteId !== null) writeSource(tmpDir, noteId, initial);
  let stopWatch;
  let closed = false;
  let renewSidecar;
  const onWrite = opts?.onWrite ?? fresh?.onWrite;
  if (onWrite && target !== null) {
    let sidecar;
    let stampedText;
    const handOn = (text) => {
      stampedText = void 0;
      onWrite(text);
      const waiting = sidecar !== void 0;
      sidecar = text;
      if (!waiting) {
        afterNextSave(() => {
          try {
            if (sidecar !== void 0) {
              writeSource(tmpDir, target, sidecar, tmpFile);
              stampedText = sidecar;
            }
          } finally {
            sidecar = void 0;
          }
        });
      }
    };
    renewSidecar = (text) => {
      if (sidecar === void 0 && text === stampedText) writeSource(tmpDir, target, text, tmpFile);
    };
    void import("./chunks/editor-write-watch-7EGQOFVS.js").then((m) => {
      if (!closed) stopWatch = m.watchDraftWrites(tmpFile, initial, readDraft, handOn, void 0, renewSidecar);
    }).catch(() => void 0);
  }
  const direct = process.env.SNOTE_EDITOR_DIRECT === "1";
  const uwsm = direct ? null : findOnPath("uwsm", process.env.PATH);
  const hint = basename2(cmd) === "nvim" ? nvimHintArgs() : [];
  const stdin = opts?.stdin ?? process.stdin;
  const ignored = ["ignore", "ignore", "ignore"];
  const terminal = isTerminalEditor(cmd);
  const startedAt = performance.now();
  const result = terminal ? await runChild(cmd, [...args, ...hint, tmpFile], "inherit", stdin) : uwsm ? await runChild("uwsm", ["app", "-S", "both", "--", cmd, ...args, tmpFile], ignored, stdin) : await runChild(cmd, [...args, tmpFile], ignored, stdin);
  closed = true;
  const last = stopWatch?.() ?? initial;
  const kept = ". Your text is kept in " + tmpFile;
  if (result.error) {
    throw new Error(
      "editor failed: " + (result.error.code ?? result.error.message) + kept
    );
  }
  if (result.status !== 0) {
    throw new Error("editor failed: exit " + result.status + kept);
  }
  const edited = readFileSync3(tmpFile, "utf-8");
  if (edited === initial && last === initial) {
    removeDrafts([tmpDir]);
    const raw = process.env.SNOTE_EDITOR_QUICK_MS;
    const quick = raw !== void 0 && /^\d{1,7}$/.test(raw) ? parseInt(raw, 10) : 2e3;
    if (!terminal && quick > 0 && performance.now() - startedAt <= quick) {
      throw new Error(QUICK_RETURN);
    }
    return null;
  }
  if (edited === last) renewSidecar?.(edited);
  handedBack.push(tmpDir);
  return edited;
}

// src/core/new-note.ts
function newNoteFields(collection2, topNote) {
  const systemTags = topNote?.systemTags.includes("markdown") ? ["markdown"] : [];
  const tags2 = collection2.type === "tag" ? [collection2.tagName] : [];
  return { systemTags, tags: tags2 };
}

// vendor/simplenote/utils/task-transform.ts
var checkboxRegex = /^(\s*)- \[( |x|X)\](\s)/gm;
var withCheckboxCharacters = (s) => s.replace(
  checkboxRegex,
  (match, prespace, inside, postspace) => prespace + (inside === " " ? "\uE000" : "\uE001") + postspace
);
var withCheckboxSyntax = (s) => s.replace(
  /\ue000|\ue001/g,
  (match) => match === "\uE000" ? "- [ ]" : "- [x]"
);

// src/core/checklist.ts
var ITEM = new RegExp(checkboxRegex.source);
function checklistItems(content) {
  const items = [];
  const lines = content.split("\n");
  lines.forEach((line, lineIndex) => {
    const match = ITEM.exec(line);
    if (match) {
      items.push({
        line: lineIndex,
        checked: match[2] !== " ",
        text: line.slice(match[0].length)
      });
    }
  });
  return items;
}
function toggleChecklistItem(content, index) {
  if (!Number.isInteger(index)) {
    return content;
  }
  const items = checklistItems(content);
  if (index < 0 || index >= items.length) {
    return content;
  }
  const item = items[index];
  const lines = content.split("\n");
  const line = lines[item.line];
  const match = ITEM.exec(line);
  const toggled = match[1] + "- [" + (match[2] === " " ? "x" : " ") + "]" + match[3];
  lines[item.line] = toggled + line.slice(match[0].length);
  return lines.join("\n");
}
function insertChecklistItem(content, afterIndex, text) {
  const t = text.trim();
  if (t === "") {
    return content;
  }
  const items = checklistItems(content);
  const item = items[afterIndex];
  if (item) {
    const lines = content.split("\n");
    const itemLine = lines[item.line];
    const match = ITEM.exec(itemLine);
    const indent = match[1];
    const newLine = indent + "- [ ] " + t;
    lines.splice(item.line + 1, 0, newLine);
    return lines.join("\n");
  }
  const itemText = "- [ ] " + t;
  if (content === "") {
    return itemText;
  }
  if (content.endsWith("\n")) {
    return content + itemText;
  }
  return content + "\n" + itemText;
}

// src/core/editor-conflict-merge.ts
var import_change = __toESM(require_change(), 1);
var conflictBlock = (local, current2) => `${local}

--- conflicting change from another device ---
${current2}`;
var MERGE_MAX_CHARS = 5e4;
function wholeMerge(base, local, current2, merged) {
  const expected = current2.length + local.length - base.length;
  return Math.abs(merged.length - expected) <= Math.max(1024, Math.max(base.length, local.length, current2.length) / 4);
}
var mendOwn = (base, own) => own === base ? own : own.replace(new RegExp("\\p{Cs}", "gu"), "\uFFFD");
function mergeEditorReturn(base, edited, current2, maxChars = MERGE_MAX_CHARS) {
  const local = mendOwn(base, edited);
  if (current2 === base) {
    return { content: local, conflict: false };
  }
  if (local === base) {
    return { content: current2, conflict: false };
  }
  if (local === current2 && !new RegExp("\\p{Cs}", "u").test(base)) {
    return { content: current2, conflict: false };
  }
  if (Math.max(base.length, local.length, current2.length) > maxChars || new RegExp("\\p{Cs}", "u").test(`${base} ${current2}`)) {
    return { content: conflictBlock(local, current2), conflict: true };
  }
  const b = { content: base };
  const l = { content: local };
  const c = { content: current2 };
  const localDiff = (0, import_change.diff)(b, l);
  const remoteDiff = (0, import_change.diff)(b, c);
  let merged;
  try {
    const transformed = (0, import_change.transform)(localDiff, remoteDiff, b);
    if (transformed && Object.keys(transformed).length > 0) {
      merged = (0, import_change.apply)(transformed, c);
    }
  } catch {
    merged = void 0;
  }
  if (merged && typeof merged.content === "string" && wholeMerge(base, local, current2, merged.content)) {
    return { content: merged.content, conflict: false };
  }
  return {
    content: conflictBlock(local, current2),
    conflict: true
  };
}

// src/core/line-inclusion.ts
function lineCounts(text) {
  const counts = /* @__PURE__ */ new Map();
  for (const line of text.split("\n")) counts.set(line, (counts.get(line) ?? 0) + 1);
  return counts;
}
function editIncluded(base, edited, current2) {
  const b = lineCounts(base);
  const l = lineCounts(edited);
  const c = lineCounts(current2);
  for (const line of /* @__PURE__ */ new Set([...b.keys(), ...l.keys()])) {
    const inBase = b.get(line) ?? 0;
    const inEdited = l.get(line) ?? 0;
    const inCurrent = c.get(line) ?? 0;
    if (inEdited > inBase && inCurrent < inEdited) return false;
    if (inEdited < inBase && inCurrent > inEdited) return false;
  }
  return true;
}

// vendor/simplenote/state/data/actions.ts
var actions_exports = {};
__export(actions_exports, {
  addCollaborator: () => addCollaborator,
  editNote: () => editNote,
  exportNotes: () => exportNotes,
  importNote: () => importNote,
  markdownNote: () => markdownNote,
  pinNote: () => pinNote,
  publishNote: () => publishNote,
  removeCollaborator: () => removeCollaborator,
  renameTag: () => renameTag,
  toggleAnalytics: () => toggleAnalytics
});
var addCollaborator = (noteId, collaboratorAccount) => ({
  type: "ADD_COLLABORATOR",
  noteId,
  collaboratorAccount
});
var editNote = (noteId, changes) => ({
  type: "EDIT_NOTE",
  noteId,
  changes
});
var exportNotes = () => ({
  type: "EXPORT_NOTES"
});
var importNote = (note) => ({
  type: "IMPORT_NOTE",
  note
});
var markdownNote = (noteId, shouldEnableMarkdown) => ({
  type: "MARKDOWN_NOTE",
  noteId,
  shouldEnableMarkdown
});
var pinNote = (noteId, shouldPin) => ({
  type: "PIN_NOTE",
  noteId,
  shouldPin
});
var publishNote = (noteId, shouldPublish) => ({
  type: "PUBLISH_NOTE",
  noteId,
  shouldPublish
});
var removeCollaborator = (noteId, collaboratorAccount) => ({
  type: "REMOVE_COLLABORATOR",
  noteId,
  collaboratorAccount
});
var renameTag = (oldTagName, newTagName) => ({
  type: "RENAME_TAG",
  oldTagName,
  newTagName
});
var toggleAnalytics = () => ({
  type: "TOGGLE_ANALYTICS"
});

// src/core/held-lines.ts
var MAX_PAIRS = 4e6;
function align(a, b, preferA) {
  const map = new Int32Array(a.length).fill(-1);
  let lo = 0;
  while (lo < a.length && lo < b.length && a[lo] === b[lo]) {
    map[lo] = lo;
    lo++;
  }
  let ea = a.length;
  let eb = b.length;
  while (ea > lo && eb > lo && a[ea - 1] === b[eb - 1]) {
    ea--;
    eb--;
    map[ea] = eb;
  }
  const n = ea - lo;
  const k = eb - lo;
  if (n === 0 || k === 0) return map;
  if (n * k > MAX_PAIRS) return void 0;
  const w = k + 1;
  const t = new Int32Array((n + 1) * w);
  for (let i2 = n - 1; i2 >= 0; i2--) {
    for (let j2 = k - 1; j2 >= 0; j2--) {
      t[i2 * w + j2] = a[lo + i2] === b[lo + j2] ? t[(i2 + 1) * w + j2 + 1] + 1 : Math.max(t[(i2 + 1) * w + j2], t[i2 * w + j2 + 1]);
    }
  }
  let i = 0;
  let j = 0;
  while (i < n && j < k) {
    if (a[lo + i] === b[lo + j]) {
      map[lo + i] = lo + j;
      i++;
      j++;
    } else {
      const down = t[(i + 1) * w + j];
      const right = t[i * w + j + 1];
      if (down > right || down === right && !preferA) i++;
      else j++;
    }
  }
  return map;
}
function alignSure(a, b) {
  const x = align(a, b, true);
  const y = align(a, b, false);
  if (!x || !y) return void 0;
  return x.map((v, i) => v === y[i] ? v : -1);
}
function heldBase(base, edited, current2) {
  const b = base.split("\n");
  const e = edited.split("\n");
  const c = current2.split("\n");
  const be = alignSure(b, e);
  const bc = alignSure(b, c);
  const ec = alignSure(e, c);
  if (!be || !bc || !ec) return base;
  const usedByBase = /* @__PURE__ */ new Set();
  for (const y of bc) if (y !== -1) usedByBase.add(y);
  const aligned = new Set(ec);
  const out = [];
  let next = 0;
  let lastKept = -1;
  let removed = [];
  for (let i = 0; i <= b.length; i++) {
    if (i < b.length && be[i] === -1) {
      removed.push(i);
      continue;
    }
    const end = i < b.length ? be[i] : e.length;
    const added = [];
    let allHeld = true;
    const left = lastKept === -1 ? -1 : bc[lastKept];
    const right = i === b.length ? c.length : bc[i];
    let otherInsert = false;
    if ((left !== -1 || lastKept === -1) && right !== -1) for (let y = left + 1; y < right; y++) otherInsert ||= !aligned.has(y);
    for (let x = next; x < end; x++) {
      if (ec[x] !== -1 && !usedByBase.has(ec[x]) && !otherInsert) added.push(e[x]);
      else allHeld = false;
    }
    for (const r of removed) if (!allHeld || bc[r] !== -1) out.push(b[r]);
    out.push(...added);
    removed = [];
    if (i < b.length) {
      out.push(b[i]);
      next = end + 1;
      lastKept = i;
    }
  }
  return out.join("\n");
}
function mergeLoses(base, local, remote, merged) {
  if (local === remote) return merged !== local;
  const [b, l, r, m] = [base, local, remote, merged].map(lineCounts);
  for (const line of /* @__PURE__ */ new Set([...b.keys(), ...l.keys(), ...r.keys()])) {
    const [nb, nl, nr, nm] = [b, l, r, m].map((c) => c.get(line) ?? 0);
    if (nm < Math.min(nb, nl, nr) + Math.max(0, nl - nb) + Math.max(0, nr - nb)) return true;
    if (nl < nb !== nr < nb && nm > nl + nr - nb) return true;
  }
  return false;
}
function mergeLines(base, local, remote) {
  const b = base.split("\n");
  const l = local.split("\n");
  const r = remote.split("\n");
  for (let k = 0; k < 4; k++) {
    const bl = align(b, l, k < 2);
    const br = align(b, r, k % 2 === 0);
    if (!bl || !br) return void 0;
    const ends = [[...bl, l.length], [...br, r.length]];
    const out = [];
    let at = [0, 0, 0];
    for (let i = 0; i <= b.length; i++) {
      const [le, re] = [ends[0][i], ends[1][i]];
      if (le === -1 || re === -1) continue;
      const B = b.slice(at[0], i).join("\n");
      const L = l.slice(at[1], le);
      const R = r.slice(at[2], re);
      const Lj = L.join("\n");
      const Rj = R.join("\n");
      if (Lj === B) out.push(...R);
      else if (Rj === B || Lj === Rj) out.push(...L);
      else if (at[0] === i) out.push(...L, ...R);
      else break;
      if (i < b.length) out.push(b[i]);
      at = [i + 1, le + 1, re + 1];
      if (i === b.length) return out.join("\n");
    }
  }
  return void 0;
}
function mergeKeepingText(base, edited, current2) {
  const local = mendOwn(base, edited);
  const char = mergeEditorReturn(base, local, current2);
  if (char.conflict || !mergeLoses(base, local, current2, char.content)) return char;
  const lines = mergeLines(base, local, current2);
  return lines === void 0 ? { content: conflictBlock(local, current2), conflict: true } : { content: lines, conflict: false };
}
function mergeEditorKeepingText(base, edited, current2) {
  const local = mendOwn(base, edited);
  const char = mergeEditorReturn(base, local, current2);
  return char.conflict || !mergeLoses(base, local, current2, char.content) ? char : { content: conflictBlock(local, current2), conflict: true };
}
function noteWriter(store, noteId, initial) {
  let base = initial;
  let conflict = false;
  return {
    write(text) {
      const current2 = store.getState().data.notes.get(noteId)?.content ?? "";
      const merged = mergeEditorKeepingText(base, text, current2);
      try {
        store.dispatch(editNote(noteId, { content: merged.content }));
      } catch (err) {
        if (store.getState().data.notes.get(noteId)?.content === merged.content) {
          base = text;
          conflict = conflict || merged.conflict;
        }
        throw err;
      }
      base = text;
      if (merged.conflict) conflict = true;
    },
    base: () => base,
    conflicted: () => conflict
  };
}

// src/tui/app-actions.ts
var editorOpen = false;
function editSelectedNote(ctx) {
  const { store, selectedEntry, setRawMode, runEditor, onEditorError, suspend } = ctx;
  if (selectedEntry && !editorOpen) {
    editorOpen = true;
    setRawMode(false);
    const editor = runEditor ?? editInEditor;
    let result = null;
    const w = noteWriter(store, selectedEntry.id, selectedEntry.note.content ?? "");
    let editorError;
    let editorFailed = false;
    let settle;
    const editorDone = new Promise((resolve) => {
      settle = resolve;
    });
    const run = async () => {
      try {
        announceEditorIfGui();
        expectNote(selectedEntry.id);
        result = await editor(selectedEntry.note.content ?? "", { onWrite: w.write });
      } catch (err) {
        editorError = err;
        editorFailed = true;
      }
      editorOpen = false;
      setRawMode(true);
      settle();
    };
    const done = suspend ? suspend(run) : run();
    void editorDone.then(() => {
      if (editorFailed) {
        onEditorError?.(editorError instanceof Error ? editorError.message : String(editorError));
        return;
      }
      if (result !== null) {
        const current2 = store.getState().data.notes.get(selectedEntry.id)?.content ?? "";
        const merged = mergeEditorKeepingText(w.base(), result, current2);
        if (result !== w.base()) store.dispatch({
          type: "EDIT_NOTE",
          noteId: selectedEntry.id,
          changes: { content: merged.content }
        });
        releaseDraftsAfterSave();
        if (merged.conflict || w.conflicted()) {
          onEditorError?.("A change from another device could not be merged automatically - both versions were kept.");
        }
      }
    });
    void Promise.resolve(done);
  }
}
function saveInlineEdit(ctx) {
  const { store, selectedEntry, base, local, onEditorError, onNotice } = ctx;
  if (!selectedEntry) return;
  const had = store.getState().data.notes.get(selectedEntry.id);
  const merged = had ? mergeEditorKeepingText(base, local, had.content ?? "") : { content: local, conflict: false };
  const n = selectedEntry.note;
  store.dispatch(editNote(selectedEntry.id, { content: merged.content, ...had ? {} : { tags: n.tags, systemTags: n.systemTags.filter((t) => t === "pinned" || t === "markdown"), creationDate: n.creationDate } }));
  if (!had) onNotice?.("This note was deleted on another device - your typed text was kept.");
  else if (merged.conflict) {
    onEditorError?.("A change from another device could not be merged automatically - both versions were kept.");
  }
}
function createNote(ctx) {
  const { store, setRawMode, runEditor, setSelectedIndex, onEditorError, onNoteCreated, suspend } = ctx;
  if (editorOpen) return;
  editorOpen = true;
  setRawMode(false);
  const noteId = crypto.randomUUID();
  const editor = runEditor ?? editInEditor;
  let w;
  const write = (text) => {
    if (w) return w.write(text);
    const fields = newNoteFields(store.getState().ui.collection, ctx.topNote);
    try {
      store.dispatch({ type: "CREATE_NOTE_WITH_ID", noteId, note: { content: text, systemTags: fields.systemTags, tags: fields.tags }, meta: { nextNoteToOpen: noteId } });
    } finally {
      if (store.getState().data.notes.get(noteId)?.content === text) w = noteWriter(store, noteId, text);
    }
  };
  let result = null;
  let editorError;
  let editorFailed = false;
  let settle;
  const editorDone = new Promise((resolve) => {
    settle = resolve;
  });
  const run = async () => {
    try {
      announceEditorIfGui();
      expectNote(null, { id: noteId, onWrite: write });
      result = await editor("");
    } catch (err) {
      editorError = err;
      editorFailed = true;
    }
    editorOpen = false;
    setRawMode(true);
    settle();
  };
  const done = suspend ? suspend(run) : run();
  void editorDone.then(() => {
    if (editorFailed) {
      onEditorError?.(editorError instanceof Error ? editorError.message : String(editorError));
      return;
    }
    if (result !== null || w) {
      if (result !== null && result !== w?.base()) write(result);
      releaseDraftsAfterSave();
      if (w && (store.getState().data.notes.get(noteId)?.content ?? "").trim() === "") {
        store.dispatch({ type: "TRASH_NOTE", noteId });
        onEditorError?.("Empty note moved to trash");
        return;
      }
      if (w?.conflicted()) onEditorError?.("A change from another device could not be merged automatically - both versions were kept.");
      setSelectedIndex((i) => i);
      onNoteCreated?.();
    }
  });
  void Promise.resolve(done);
}
function copyLink(ctx) {
  const { selectedEntry, copyText, setCopyResult } = ctx;
  if (selectedEntry) {
    const link = publishLink(selectedEntry.note);
    if (link !== null) {
      const ok = (copyText ?? copyToClipboard)(link);
      setCopyResult({ noteId: selectedEntry.id, ok });
    }
  }
}
function forceSyncNow(ctx) {
  const { store, onForceSync, timerRef, setSyncedAt } = ctx;
  const fn = onForceSync ?? store.forceSync;
  if (!store.reconnectIfStale?.()) fn?.call(store);
  if (timerRef.current) clearTimeout(timerRef.current);
  const green = store.getState().simperium.connected;
  setSyncedAt(green ? "sync checked" : "sync requested");
  timerRef.current = setTimeout(() => {
    setSyncedAt(null);
    timerRef.current = null;
  }, 3e3);
}
function insertCheckItem(ctx) {
  const { store, selectedEntry, itemIndex, value } = ctx;
  if (!selectedEntry) return;
  const content = selectedEntry.note.content ?? "";
  const at = Math.min(itemIndex, checklistItems(content).length - 1);
  store.dispatch(editNote(selectedEntry.id, { content: insertChecklistItem(content, at, value) }));
}
function announceEditorIfGui() {
  const cmd = selectEditor(process.env);
  if (isTerminalEditor(cmd) || !process.stdout.isTTY) return;
  const first = cmd.trim().split(/\s+/)[0] ?? "";
  const displayName = sanitizeForTerminal(basename3(first)).replace(/^./, (c) => c.toUpperCase());
  process.stdout.write(`Editing in ${displayName} \u2014 ${editorFinishHint(cmd)}
`);
}
function exportSelectedNote(ctx) {
  const { selectedEntry, value, setNotice, setNoticeError } = ctx;
  if (!selectedEntry) return;
  const target = value.trim() !== "" ? value : join7(documentsDir(), `${exportFileName(selectedEntry.note.content ?? "")}.md`);
  import("./chunks/export-note-IDBYDDUR.js").then((m) => m.exportTo(selectedEntry.note, target)).then((path9) => setNotice(`exported: ${path9}`)).catch(
    (err) => setNoticeError(`export failed: ${err instanceof Error ? err.message : String(err)}`)
  );
}

// src/tui/bound-note.ts
var STALE_NOTICES = {
  add: "not added: that note is gone or no longer selected",
  export: "not exported: that note is gone or no longer selected",
  tag: "not changed: that note is gone or no longer selected",
  send: "not sent: that note is gone or no longer selected"
};
var boundId = null;
function bindPromptNote(id) {
  boundId = id;
}
function clearPromptNote() {
  boundId = null;
}
function promptMayAct(bound, selected) {
  return bound !== null && selected !== null && bound === selected;
}
function entryIfBound(selected) {
  return promptMayAct(boundId, selected ? String(selected.id) : null) ? selected : null;
}
function boundNoteTags(store) {
  const note = boundId === null ? void 0 : store.getState().data.notes.get(boundId);
  return note ? [...note.tags] : [];
}
function submitBoundItem(ctx) {
  const entry = entryIfBound(ctx.selectedEntry);
  if (entry === null) ctx.setNotice?.(STALE_NOTICES.add);
  insertCheckItem({ store: ctx.store, selectedEntry: entry, itemIndex: ctx.itemIndex, value: ctx.value });
  ctx.close();
  clearPromptNote();
}
function refuseTag(ctx) {
  ctx.setNotice?.(STALE_NOTICES.tag);
  ctx.close();
  clearPromptNote();
}
function addBoundTag(ctx) {
  const noteId = entryIfBound(ctx.selectedEntry)?.id;
  if (noteId === void 0) return refuseTag(ctx);
  if (is_email_tag_default(ctx.name)) return;
  ctx.store.dispatch({ type: "ADD_NOTE_TAG", noteId, tagName: ctx.name });
}
function removeBoundTag(ctx) {
  const noteId = entryIfBound(ctx.selectedEntry)?.id;
  if (noteId === void 0) return refuseTag(ctx);
  ctx.store.dispatch({ type: "REMOVE_NOTE_TAG", noteId, tagName: ctx.name });
}

// src/tui/split-input.ts
function splitPastedInput(input) {
  if (input.length > 1 && !input.includes("\x1B")) {
    return [...input];
  }
  return null;
}

// src/tui/key-ring.ts
var PASTE_START = "\x1B[200~";
var PASTE_END = "\x1B[201~";
var keyLog = [];
var textRun = 0;
function beginTextRun(chars) {
  textRun += chars;
}
function claimTextRun() {
  if (textRun <= 0) return false;
  textRun -= 1;
  return true;
}
function pastedCharsOf(chunk) {
  if (chunk.startsWith(PASTE_START)) {
    const end = chunk.indexOf(PASTE_END, PASTE_START.length);
    return splitPastedInput(chunk.slice(PASTE_START.length, end === -1 ? void 0 : end));
  }
  return splitPastedInput(chunk);
}
function recordKeyEvent(input, key, textPromptOpen) {
  const masked = input.length > 1 || (textPromptOpen || claimTextRun()) && input;
  keyLog = pushKeyEvent(keyLog, { input: masked ? "<text>" : input, key: { ...key } });
}
function getKeyLog() {
  return keyLog;
}

// src/tui/key-ring-listener.ts
var import_react = __toESM(require_react(), 1);
function useKeyRingTextListener() {
  const emitter = use_stdin_default().internal_eventEmitter;
  import_react.default.useEffect(() => {
    const handleInput = (chunk) => {
      const chars = pastedCharsOf(chunk);
      if (chars !== null) {
        beginTextRun(chars.length);
      }
    };
    emitter.on("input", handleInput);
    return () => {
      emitter.removeListener("input", handleInput);
    };
  }, [emitter]);
}

// src/tui/app-keys.ts
var EXTERNAL_KEY = {};
function handleSearchKey(input, key, ctx) {
  const { store, setSearchOpen, setQuery, setSelectedIndex, rememberSelection } = ctx;
  if (key.return) {
    setSearchOpen(false);
    return;
  }
  if (key.escape) {
    if (rememberSelection) {
      rememberSelection();
      setSearchOpen(false);
      return;
    }
    store.dispatch({ type: "SEARCH", searchQuery: "" });
    setQuery("");
    setSearchOpen(false);
    setSelectedIndex(0);
    return;
  }
  if (key.backspace || key.delete) {
    const currentQuery = store.getState().ui.searchQuery;
    if (currentQuery.length > 0) {
      store.dispatch({
        type: "SEARCH",
        searchQuery: currentQuery.slice(0, -1)
      });
      setSelectedIndex(0);
    }
    return;
  }
  if (input && input !== "\r" && input !== "\x1B" && !key.ctrl && !key.meta && !key.tab) {
    store.dispatch({ type: "SEARCH", searchQuery: store.getState().ui.searchQuery + input });
    setSelectedIndex(0);
    return;
  }
  return;
}
function handleSearchClearKey(keyName, ctx) {
  if (keyName !== "Escape" || !ctx.query) return false;
  ctx.remember(ctx.selectedId, true);
  return true;
}
function dispatchTagRow(store, tagNames, index) {
  if (index === 0) store.dispatch({ type: "SHOW_ALL_NOTES" });
  else if (index === tagNames.length + 1) store.dispatch({ type: "SHOW_UNTAGGED_NOTES" });
  else if (index !== tagNames.length + 2) store.dispatch({ type: "OPEN_TAG", tagName: tagNames[index - 1] });
}
function handleTagsKey(input, keyName, ctx) {
  const { store, tagNames, tagIndex, setTagIndex, setSelectedIndex, setTagsFocused, setTagsOpen, setTagDialog } = ctx;
  if (keyName === "downArrow" || input === "j") {
    const next = Math.min(tagIndex + 1, tagNames.length + 2);
    setTagIndex(next);
    dispatchTagRow(store, tagNames, next);
    setSelectedIndex(0);
    return;
  }
  if (keyName === "upArrow" || input === "k") {
    const next = Math.max(tagIndex - 1, 0);
    setTagIndex(next);
    dispatchTagRow(store, tagNames, next);
    setSelectedIndex(0);
    return;
  }
  if (keyName === "Enter") {
    if (tagIndex === tagNames.length + 2) store.dispatch({ type: "SELECT_TRASH" });
    else dispatchTagRow(store, tagNames, tagIndex);
    setSelectedIndex(0);
    setTagsFocused(false);
    return;
  }
  if (keyName === "Tab" || keyName === "rightArrow") {
    setTagsFocused(false);
    return;
  }
  if (input === "t" || keyName === "Escape") {
    setTagsOpen(false);
    setTagsFocused(false);
    return;
  }
  if (tagIndex > 0 && tagIndex <= tagNames.length) {
    if (input === "R") {
      setTagDialog({ kind: "rename", tagName: tagNames[tagIndex - 1] });
      return;
    }
    if (input === "x") {
      setTagDialog({ kind: "delete", tagName: tagNames[tagIndex - 1] });
      return;
    }
    if (input === "K" || input === "J") {
      const delta = input === "K" ? -1 : 1;
      const actions = moveTagActions(tagNames, tagNames[tagIndex - 1], delta);
      if (actions.length > 0) {
        actions.forEach((action) => store.dispatch(action));
        setTagIndex(tagIndex + delta);
      }
      return;
    }
  }
  return;
}
function handleHistoryKey(input, keyName, ctx) {
  const { store, noteEntries, selectedIndex, historyIndex, setHistoryIndex, setHistoryOpen } = ctx;
  const state = store.getState();
  const selectedId = noteEntries[selectedIndex]?.id ?? null;
  const revisions = selectedId ? revisionsOf(state, selectedId) : [];
  if (keyName === "downArrow" || input === "j") {
    setHistoryIndex((i) => Math.min(i + 1, revisions.length - 1));
    return;
  }
  if (keyName === "upArrow" || input === "k") {
    setHistoryIndex((i) => Math.max(i - 1, 0));
    return;
  }
  if (keyName === "Enter") {
    const rev = revisions[historyIndex];
    if (rev) {
      const action = restoreRevisionAction(store.getState(), selectedId, rev.version);
      if (action) store.dispatch(action);
    } else {
      store.dispatch({ type: "CLOSE_REVISION" });
    }
    setHistoryOpen(false);
    return;
  }
  if (keyName === "Escape" || input === "h") {
    store.dispatch({ type: "CLOSE_REVISION" });
    setHistoryOpen(false);
    return;
  }
  return;
}
function openHistory(ctx) {
  const { store, selectedEntry, setHistoryOpen, setHistoryIndex } = ctx;
  if (selectedEntry) {
    store.dispatch({ type: "OPEN_NOTE", noteId: selectedEntry.id });
    store.dispatch({ type: "REVISIONS_TOGGLE" });
    setHistoryOpen(true);
    setHistoryIndex(0);
  }
}
function handleIdleKey(input, ctx) {
  const { store, selectedEntry } = ctx;
  if (input === "g") {
    if (selectedEntry) {
      bindPromptNote(String(selectedEntry.id));
      ctx.setTagEditorOpen(true);
    }
  } else if (input === "w") {
    if (selectedEntry) {
      if (selectedEntry.note.deleted) {
        ctx.setNotice?.("In trash: press u to restore first");
      } else {
        bindPromptNote(String(selectedEntry.id));
        ctx.setExportAsk?.(true);
      }
    }
  } else if (input === "y") {
    copyLink({ selectedEntry, copyText: ctx.copyText, setCopyResult: ctx.setCopyResult });
  } else if (input === "r") {
    forceSyncNow({ store, onForceSync: ctx.onForceSync, timerRef: ctx.syncedTimerRef, setSyncedAt: ctx.setSyncedAt });
  } else if (input === "E") {
    const n = emptyTrashActions(store.getState()).length;
    if (n > 0) ctx.setEmptyAsk(n);
  }
}
function useNewRequestEffect(onNew, startNew) {
  const latest = import_react2.default.useRef(onNew);
  latest.current = onNew;
  import_react2.default.useEffect(() => {
    if (startNew) latest.current();
  }, []);
  import_react2.default.useEffect(() => onNewRequest(() => latest.current()), []);
}
function useAppEffects(width, tagCount, setTagsOpen, syncedTimerRef, onNew, startNew) {
  useKeyRingTextListener();
  const autoOpened = import_react2.default.useRef(false);
  import_react2.default.useEffect(() => {
    if (!autoOpened.current && shouldAutoOpenTags(width, tagCount)) {
      autoOpened.current = true;
      setTagsOpen(true);
    }
  }, [width, tagCount]);
  useNewRequestEffect(onNew, startNew);
  import_react2.default.useEffect(() => () => {
    if (syncedTimerRef.current) {
      clearTimeout(syncedTimerRef.current);
      syncedTimerRef.current = null;
    }
  }, []);
}

// src/core/browser-shim.ts
function ensure(target, name, value) {
  if (!(name in target)) {
    Object.defineProperty(target, name, { value, configurable: true, writable: true });
  }
}
function installBrowserShim(target = globalThis) {
  if (typeof target.window === "undefined") {
    const win = {
      addEventListener() {
      },
      removeEventListener() {
      },
      dispatchEvent() {
        return true;
      }
    };
    ensure(target, "window", win);
  }
  if (typeof target.navigator === "undefined") {
    ensure(target, "navigator", { onLine: true });
  } else {
    const nav = target.navigator;
    if (typeof nav.onLine !== "boolean") {
      Object.defineProperty(nav, "onLine", { value: true, configurable: true });
    }
  }
  const desc = Object.getOwnPropertyDescriptor(target, "localStorage");
  const ls = desc && "value" in desc ? desc.value : void 0;
  if (typeof ls?.setItem !== "function") {
    const map = /* @__PURE__ */ new Map();
    const lsStore = {
      getItem(key) {
        return map.has(key) ? map.get(key) : null;
      },
      setItem(key, value) {
        map.set(key, value);
      },
      removeItem(key) {
        map.delete(key);
      }
    };
    Object.defineProperty(target, "localStorage", {
      value: lsStore,
      configurable: true,
      writable: true
    });
  }
}
installBrowserShim();

// src/core/store.ts
var import_redux4 = __toESM(require_redux(), 1);

// vendor/simplenote/state/data/reducer.ts
var import_redux = __toESM(require_redux(), 1);
var analyticsAllowed = (state = null, action) => {
  switch (action.type) {
    case "REMOTE_ANALYTICS_UPDATE":
    case "SET_ANALYTICS":
      return action.allowAnalytics;
    default:
      return state;
  }
};
var accountVerification = (state = "unknown", action) => action.type === "UPDATE_ACCOUNT_VERIFICATION" && "dismissed" !== state ? action.state : state;
var modified = (entity) => ({
  ...entity,
  modificationDate: Date.now() / 1e3
});
var notes = (state = /* @__PURE__ */ new Map(), action) => {
  switch (action.type) {
    case "ADD_COLLABORATOR":
    case "ADD_NOTE_TAG": {
      const note = state.get(action.noteId);
      if (!note) {
        return state;
      }
      const tagName = action.type === "ADD_COLLABORATOR" ? action.collaboratorAccount : action.tagName;
      const tags2 = withTag(note.tags, tagName);
      return tags2 !== note.tags ? new Map(state).set(action.noteId, modified({ ...note, tags: tags2 })) : state;
    }
    case "CREATE_NOTE_WITH_ID":
      return new Map(state).set(action.noteId, {
        content: "",
        creationDate: Date.now() / 1e3,
        modificationDate: Date.now() / 1e3,
        deleted: false,
        publishURL: "",
        shareURL: "",
        systemTags: [],
        tags: [],
        ...action.note
      });
    case "DELETE_NOTE_FOREVER":
    case "NOTE_BUCKET_REMOVE":
    case "REMOTE_NOTE_DELETE_FOREVER": {
      if (!state.has(action.noteId)) {
        return state;
      }
      const next = new Map(state);
      next.delete(action.noteId);
      return next;
    }
    case "EDIT_NOTE": {
      const prev = state.get(action.noteId) ?? {
        content: "",
        creationDate: Date.now() / 1e3,
        modificationDate: Date.now() / 1e3,
        deleted: false,
        publishURL: "",
        shareURL: "",
        systemTags: [],
        tags: []
      };
      return new Map(state).set(
        action.noteId,
        modified({ ...prev, ...action.changes })
      );
    }
    case "NOTE_BUCKET_UPDATE":
    case "REMOTE_NOTE_UPDATE":
    case "RESTORE_NOTE_REVISION":
      return new Map(state).set(action.noteId, action.note);
    case "IMPORT_NOTE_WITH_ID": {
      return new Map(state).set(action.noteId, action.note);
    }
    case "MARKDOWN_NOTE": {
      if (!state.has(action.noteId)) {
        return state;
      }
      const note = state.get(action.noteId);
      const alreadyMarkdown = note.systemTags.includes("markdown");
      if (alreadyMarkdown === action.shouldEnableMarkdown) {
        return state;
      }
      const systemTags = action.shouldEnableMarkdown ? [...note.systemTags, "markdown"] : note.systemTags.filter((tag) => tag !== "markdown");
      return new Map(state).set(
        action.noteId,
        modified({ ...note, systemTags })
      );
    }
    case "PIN_NOTE": {
      if (!state.has(action.noteId)) {
        return state;
      }
      const note = state.get(action.noteId);
      const alreadyPinned = note.systemTags.includes("pinned");
      if (alreadyPinned === action.shouldPin) {
        return state;
      }
      const systemTags = action.shouldPin ? [...note.systemTags, "pinned"] : note.systemTags.filter((tag) => tag !== "pinned");
      return new Map(state).set(
        action.noteId,
        modified({ ...note, systemTags })
      );
    }
    case "PUBLISH_NOTE": {
      if (!state.has(action.noteId)) {
        return state;
      }
      const note = state.get(action.noteId);
      const alreadyPinned = note.systemTags.includes("published");
      if (alreadyPinned === action.shouldPublish) {
        return state;
      }
      const systemTags = action.shouldPublish ? [...note.systemTags, "published"] : note.systemTags.filter((tag) => tag !== "published");
      return new Map(state).set(
        action.noteId,
        modified({ ...note, systemTags })
      );
    }
    case "REMOVE_COLLABORATOR":
    case "REMOVE_NOTE_TAG": {
      const note = state.get(action.noteId);
      if (!note) {
        return state;
      }
      const tagName = action.type === "REMOVE_COLLABORATOR" ? action.collaboratorAccount : action.tagName;
      const tags2 = withoutTag(note.tags, tagName);
      return tags2 !== note.tags ? new Map(state).set(action.noteId, modified({ ...note, tags: tags2 })) : state;
    }
    case "RENAME_TAG": {
      const oldHash = tagHashOf(action.oldTagName);
      const newHash = tagHashOf(action.newTagName);
      const next = new Map(state);
      if (oldHash === newHash) {
        return next;
      }
      next.forEach((note, noteId) => {
        const newTags = [];
        const hashes = /* @__PURE__ */ new Set();
        let hasRenamedTag = false;
        note.tags.forEach((tagName) => {
          const hash = tagHashOf(tagName);
          hasRenamedTag = hasRenamedTag || hash === oldHash || hash === newHash;
          if (hashes.has(hash)) {
            return;
          }
          if (oldHash !== hash) {
            hashes.add(hash);
            newTags.push(tagName);
          }
          if (!hashes.has(newHash)) {
            hashes.add(newHash);
            newTags.push(action.newTagName);
          }
        });
        if (!hasRenamedTag) {
          return;
        }
        next.set(noteId, modified({ ...note, tags: newTags }));
      });
      return next;
    }
    case "RESTORE_NOTE":
      if (!state.has(action.noteId)) {
        return state;
      }
      return new Map(state).set(
        action.noteId,
        modified({
          ...state.get(action.noteId),
          deleted: false
        })
      );
    case "TRASH_NOTE":
      if (!state.has(action.noteId)) {
        return state;
      }
      return new Map(state).set(
        action.noteId,
        modified({
          ...state.get(action.noteId),
          deleted: true
        })
      );
    case "TRASH_TAG": {
      const next = new Map(state);
      let changedIt = false;
      next.forEach((note, noteId) => {
        const tags2 = withoutTag(note.tags, action.tagName);
        if (tags2 === note.tags) {
          return;
        }
        changedIt = true;
        next.set(noteId, modified({ ...note, tags: tags2 }));
      });
      return changedIt ? next : state;
    }
    default:
      return state;
  }
};
var noteRevisions = (state = /* @__PURE__ */ new Map(), action) => {
  switch (action.type) {
    case "LOAD_REVISIONS": {
      const stored = state.get(action.noteId) ?? /* @__PURE__ */ new Map();
      const next = new Map(stored);
      action.revisions.forEach(([version, note]) => next.set(version, note));
      return new Map(state).set(action.noteId, next);
    }
    default:
      return state;
  }
};
var preferences = (state = /* @__PURE__ */ new Map(), action) => {
  switch (action.type) {
    case "SET_ANALYTICS":
      const prefKey = "preferences-key";
      return new Map(state).set(prefKey, {
        ...state.get(prefKey) ?? {},
        analytics_enabled: action.allowAnalytics
      });
    case "PREFERENCES_BUCKET_REMOVE": {
      const next = new Map(state);
      return next.delete(action.id) ? next : state;
    }
    case "PREFERENCES_BUCKET_UPDATE":
      return new Map(state).set(action.id, action.data);
    default:
      return state;
  }
};
var tags = (state = /* @__PURE__ */ new Map(), action) => {
  switch (action.type) {
    case "ADD_COLLABORATOR":
    case "ADD_NOTE_TAG": {
      const tagName = action.type === "ADD_COLLABORATOR" ? action.collaboratorAccount : action.tagName;
      return state.has(tagHashOf(tagName)) ? state : new Map(state).set(tagHashOf(tagName), { name: tagName });
    }
    case "EDIT_NOTE":
    case "IMPORT_NOTE_WITH_ID": {
      const newTags = "EDIT_NOTE" === action.type ? action.changes.tags : action.note.tags;
      if (!newTags?.length) {
        return state;
      }
      const next = new Map(state);
      let hasUpdates = false;
      newTags.forEach((tagName) => {
        const tagHash = tagHashOf(tagName);
        if (!state.has(tagHash)) {
          next.set(tagHash, { name: tagName });
          hasUpdates = true;
        }
      });
      return hasUpdates ? next : state;
    }
    case "REMOTE_TAG_DELETE":
    case "TAG_BUCKET_REMOVE": {
      const next = new Map(state);
      return next.delete(action.tagHash) ? next : state;
    }
    case "REMOTE_TAG_UPDATE":
    case "TAG_BUCKET_UPDATE":
      return new Map(state).set(action.tagHash, action.tag);
    case "RENAME_TAG": {
      const prevHash = tagHashOf(action.oldTagName);
      const nextHash = tagHashOf(action.newTagName);
      const next = new Map(state);
      const prevTag = state.get(prevHash) ?? {};
      next.set(nextHash, { ...prevTag, name: action.newTagName });
      if (prevHash !== nextHash) {
        next.delete(prevHash);
      }
      return next;
    }
    case "REORDER_TAG": {
      const actionTagHash = tagHashOf(action.tagName);
      const actionTag = state.get(actionTagHash);
      if (!actionTag) {
        return state;
      }
      const next = new Map(state);
      next.delete(actionTagHash);
      [...next.entries()].sort(
        (a, b) => "undefined" !== typeof a[1].index && "undefined" !== typeof b[1].index ? a[1].index - b[1].index : "undefined" === typeof a[1].index ? 1 : -1
      ).forEach(([tagId, tag], index) => {
        next.set(tagId, {
          ...tag,
          index: index < action.newIndex ? index : index + 1
        });
      });
      next.set(actionTagHash, { ...actionTag, index: action.newIndex });
      return next;
    }
    case "TAG_REFRESH": {
      const next = new Map(state);
      action.noteTags.forEach((noteIds, tagHash) => {
        if (!next.has(tagHash)) {
          next.set(tagHash, { name: tagNameOf(tagHash) });
        }
      });
      return next;
    }
    case "RESTORE_NOTE_REVISION": {
      const next = new Map(state);
      action.note.tags.forEach((tagName) => {
        const tagHash = tagHashOf(tagName);
        if (!next.has(tagHash)) {
          next.set(tagHash, { name: tagName });
        }
      });
      return next;
    }
    case "TRASH_TAG": {
      const next = new Map(state);
      return next.delete(tagHashOf(action.tagName)) ? next : state;
    }
    default:
      return state;
  }
};
var noteTags = (state = /* @__PURE__ */ new Map(), action) => {
  switch (action.type) {
    case "ADD_COLLABORATOR":
    case "ADD_NOTE_TAG": {
      const tagHash = tagHashOf(
        action.type === "ADD_COLLABORATOR" ? action.collaboratorAccount : action.tagName
      );
      return new Map(state).set(
        tagHash,
        (state.get(tagHash) ?? /* @__PURE__ */ new Set()).add(action.noteId)
      );
    }
    case "EDIT_NOTE":
    case "IMPORT_NOTE_WITH_ID": {
      const newTags = "EDIT_NOTE" === action.type ? action.changes.tags : action.note.tags;
      if (!newTags?.length) {
        return state;
      }
      const { noteId } = action;
      const newHashes = new Set(newTags.map(tagHashOf));
      const next = new Map(state);
      next.forEach((notes2, tagHash) => {
        if (notes2.has(noteId) && !newHashes.has(tagHash)) {
          const nextNotes = new Set(notes2);
          nextNotes.delete(noteId);
          next.set(tagHash, nextNotes);
          return;
        }
        if (!notes2.has(noteId) && newHashes.has(tagHash)) {
          next.set(tagHash, new Set(notes2).add(noteId));
        }
      });
      return next;
    }
    case "TAG_REFRESH":
      return action.noteTags;
    case "REMOTE_TAG_DELETE":
    case "TAG_BUCKET_REMOVE": {
      const next = new Map(state);
      return next.delete(action.tagHash) ? next : state;
    }
    case "REMOVE_COLLABORATOR":
    case "REMOVE_NOTE_TAG": {
      const tagHash = tagHashOf(
        action.type === "REMOVE_COLLABORATOR" ? action.collaboratorAccount : action.tagName
      );
      const tagNotes = state.get(tagHash);
      if (!tagNotes) {
        return state;
      }
      const next = new Set(tagNotes);
      return next.delete(action.noteId) ? new Map(state).set(tagHash, next) : state;
    }
    case "TRASH_TAG": {
      const next = new Map(state);
      return next.delete(tagHashOf(action.tagName)) ? next : state;
    }
    default:
      return state;
  }
};
var reducer_default = (0, import_redux.combineReducers)({
  accountVerification,
  analyticsAllowed,
  notes,
  noteRevisions,
  noteTags,
  preferences,
  tags
});

// vendor/simplenote/state/ui/reducer.ts
var import_redux2 = __toESM(require_redux(), 1);
var emptyList = Object.freeze([]);
var editorSelection = (state = /* @__PURE__ */ new Map(), action) => {
  switch (action.type) {
    case "REMOTE_NOTE_UPDATE": {
      if (action.remoteInfo?.patch?.content?.o !== "d" || !state.has(action.noteId)) {
        return state;
      }
      const [_prevStart, _prevEnd, direction] = state.get(action.noteId);
      const patches = action.remoteInfo.patch.content.v.split("	");
      const original = action.remoteInfo.original.content;
      const prevStart = withCheckboxSyntax(
        withCheckboxCharacters(original).slice(0, _prevStart)
      ).length;
      const prevEnd = withCheckboxSyntax(
        withCheckboxCharacters(original).slice(0, _prevEnd)
      ).length;
      const [_nextStart, _nextEnd] = patches.reduce(
        (offsets, patch) => {
          const [start2, end, offset] = offsets;
          if (offset > start2 && offset > end) {
            return offsets;
          }
          const op = patch[0];
          const data = patch.slice(1);
          switch (op) {
            case "=":
              return [start2, end, offset + parseInt(data, 10)];
            case "-": {
              const delta = parseInt(data, 10);
              return [
                start2 > offset ? start2 - delta : start2,
                end > offset ? end - delta : end,
                offset
              ];
            }
            case "+": {
              const insertion = decodeURIComponent(data);
              const delta = insertion.length;
              return [
                start2 > offset ? start2 + delta : start2,
                end > offset ? end + delta : end,
                offset
              ];
            }
            default:
              return offsets;
          }
        },
        [prevStart, prevEnd, 0]
      );
      const nextStart = withCheckboxCharacters(
        action.note.content.slice(0, _nextStart)
      ).length;
      const nextEnd = withCheckboxCharacters(
        action.note.content.slice(0, _nextEnd)
      ).length;
      return new Map(state).set(action.noteId, [nextStart, nextEnd, direction]);
    }
    case "STORE_EDITOR_SELECTION":
      return new Map(state).set(action.noteId, [
        action.start,
        action.end,
        action.direction
      ]);
    default:
      return state;
  }
};
var alternateLoginEmail = (state = null, action) => {
  switch (action.type) {
    case "SHOW_ALTERNATE_LOGIN_PROMPT":
      return action.email ? atob(action.email) : null;
    case "HIDE_ALTERNATE_LOGIN_PROMPT":
      return null;
    default:
      return state;
  }
};
var collection = (state = { type: "all" }, action) => {
  switch (action.type) {
    case "CREATE_NOTE_WITH_ID": {
      if (state.type === "trash") {
        return { type: "all" };
      } else if (state.type === "tag") {
        return { type: "tag", tagName: state.tagName };
      }
      return state;
    }
    case "OPEN_TAG":
      return { type: "tag", tagName: action.tagName };
    case "RENAME_TAG": {
      if (state.type === "tag" && state.tagName === action.oldTagName) {
        return { type: "tag", tagName: action.newTagName };
      }
      return state;
    }
    case "SELECT_TRASH":
      return { type: "trash" };
    case "SHOW_ALL_NOTES":
      return { type: "all" };
    case "SHOW_UNTAGGED_NOTES":
      return { type: "untagged" };
    case "TRASH_TAG": {
      const openedTagIsGone = state.type === "tag" && tagHashOf(state.tagName) === tagHashOf(action.tagName);
      const lastTagDisappeared = state.type === "untagged" && action?.remainingTags === 0;
      return openedTagIsGone || lastTagDisappeared ? { type: "all" } : state;
    }
    default:
      return state;
  }
};
var dialogs = (state = [], action) => {
  switch (action.type) {
    case "CLOSE_DIALOG":
      return state.slice(0, -1);
    case "TRASH_TAG":
      return state.filter((dialog) => dialog.type !== "TRASH-TAG-CONFIRMATION");
    case "REMOTE_TAG_DELETE":
      return state.filter(
        (dialog) => !(dialog.type === "TRASH-TAG-CONFIRMATION" && tagHashOf(dialog.tagName) === action.tagHash)
      );
    case "SHOW_DIALOG": {
      const { type, name, ...data } = action;
      const newDialog = state.find((dialog) => dialog.type === name) ? state : [...state, { type: name, ...data }];
      return newDialog;
    }
    default:
      return state;
  }
};
var editMode = (state = true, action) => {
  switch (action.type) {
    case "TOGGLE_EDIT_MODE": {
      return !state;
    }
    case "CREATE_NOTE_WITH_ID":
      return true;
    default:
      return state;
  }
};
var editingTags = (state = false, action) => {
  switch (action.type) {
    case "TAG_EDITING_TOGGLE":
      return !state;
    case "OPEN_NOTE":
    case "SELECT_NOTE":
    case "OPEN_TAG":
    case "SELECT_TRASH":
    case "SHOW_ALL_NOTES":
    case "SHOW_UNTAGGED_NOTES":
    case "NAVIGATION_TOGGLE":
      return false;
    default:
      return state;
  }
};
var filteredNotes = (state = emptyList, action) => {
  if ("undefined" === typeof action.meta?.searchResults) {
    return state;
  }
  return action.meta.searchResults.noteIds;
};
var hasLoadedNotes = (state = false, action) => {
  switch (action.type) {
    case "FILTER_NOTES":
      return true;
    default:
      return state;
  }
};
var numberOfMatchesInNote = (state = null, action) => {
  switch (action.type) {
    case "STORE_NUMBER_OF_MATCHES_IN_NOTE":
      return action.matches;
    default:
      return state;
  }
};
var openedNote = (state = null, action) => {
  switch (action.type) {
    case "CLOSE_NOTE":
      return null;
    case "OPEN_NOTE":
      return action?.noteId ?? state;
    case "SELECT_NOTE":
      return action.noteId;
    default:
      return "undefined" !== typeof action.meta?.nextNoteToOpen ? action.meta.nextNoteToOpen : state;
  }
};
var openedRevision = (state = null, action) => {
  switch (action.type) {
    case "CLOSE_REVISION":
    case "RESTORE_NOTE_REVISION":
      return null;
    case "OPEN_REVISION":
      return [action.noteId, action.version];
    default:
      return state;
  }
};
var showAlternateLoginPrompt = (state = false, action) => {
  switch (action.type) {
    case "SHOW_ALTERNATE_LOGIN_PROMPT":
      return !state;
    case "HIDE_ALTERNATE_LOGIN_PROMPT":
      return false;
    default:
      return state;
  }
};
var showNoteList = (state = true, action) => {
  switch (action.type) {
    case "NOTE_LIST_TOGGLE":
      return !state;
    case "FOCUS_SEARCH_FIELD":
      return true;
    case "OPEN_NOTE":
      return false;
    default:
      return state;
  }
};
var unsyncedNoteIds = (state = emptyList, action) => "SET_UNSYNCED_NOTE_IDS" === action.type ? action.noteIds : state;
var searchQuery = (state = "", action) => {
  switch (action.type) {
    case "SEARCH":
      return action.searchQuery;
    default:
      return state;
  }
};
var selectedSearchMatchIndex = (state = null, action) => {
  switch (action.type) {
    case "STORE_SEARCH_SELECTION":
      return action.index;
    default:
      return state;
  }
};
var simperiumConnected = (state = false, action) => "SIMPERIUM_CONNECTION_STATUS_TOGGLE" === action.type ? action.simperiumConnected : state;
var showNoteActions = (state = false, action) => {
  switch (action.type) {
    case "NOTE_ACTIONS_TOGGLE":
      return !state;
    case "NAVIGATION_TOGGLE":
    case "NOTE_ACTIONS_CLOSE":
    case "NOTE_INFO_TOGGLE":
    case "REVISIONS_TOGGLE":
    case "SELECT_NOTE":
    case "SHOW_DIALOG":
    case "TRASH_NOTE":
      return false;
    default:
      return state;
  }
};
var showNoteInfo = (state = false, action) => {
  switch (action.type) {
    case "NOTE_INFO_TOGGLE":
      return !state;
    case "NAVIGATION_TOGGLE":
    case "NOTE_ACTIONS_TOGGLE":
    case "SELECT_NOTE":
      return false;
    default:
      return state;
  }
};
var showNavigation = (state = false, action) => {
  switch (action.type) {
    case "NAVIGATION_TOGGLE":
      return !state;
    case "OPEN_TAG":
    case "SELECT_TRASH":
    case "SHOW_ALL_NOTES":
    case "SHOW_UNTAGGED_NOTES":
      return false;
    case "SHOW_DIALOG":
      if (action.name === "SETTINGS") {
        return false;
      }
      return state;
    default:
      return state;
  }
};
var showRevisions = (state = false, action) => {
  switch (action.type) {
    case "REVISIONS_TOGGLE":
      return !state;
    case "CLOSE_REVISION":
    case "NAVIGATION_TOGGLE":
    case "OPEN_NOTE":
    case "SELECT_NOTE":
    case "CREATE_NOTE_WITH_ID":
    case "RESTORE_NOTE_REVISION":
      return false;
    default:
      return state;
  }
};
var restoreDeletedTags = (state = true, action) => {
  switch (action.type) {
    case "TOGGLE_RESTORING_DELETED_TAGS":
      return !state;
    case "REVISIONS_TOGGLE":
      return true;
    default:
      return state;
  }
};
var tagSuggestions = (state = emptyList, action) => {
  if ("undefined" === typeof action.meta?.searchResults) {
    return state;
  }
  return action.meta.searchResults.tagHashes;
};
var reducer_default2 = (0, import_redux2.combineReducers)({
  collection,
  alternateLoginEmail,
  dialogs,
  editMode,
  editorSelection,
  editingTags,
  filteredNotes,
  hasLoadedNotes,
  numberOfMatchesInNote,
  openedNote,
  openedRevision,
  restoreDeletedTags,
  searchQuery,
  selectedSearchMatchIndex,
  showAlternateLoginPrompt,
  showNavigation,
  showNoteActions,
  showNoteInfo,
  showNoteList,
  showRevisions,
  simperiumConnected,
  tagSuggestions,
  unsyncedNoteIds
});

// vendor/simplenote/state/settings/reducer.ts
var import_redux3 = __toESM(require_redux(), 1);
var accountName = (state = null, action) => {
  switch (action.type) {
    case "setAccountName":
      return action.accountName;
    default:
      return state;
  }
};
var autoHideMenuBar = (state = false, action) => {
  switch (action.type) {
    case "setAutoHideMenuBar":
      return action.autoHideMenuBar;
    case "TOGGLE_AUTO_HIDE_MENU_BAR":
      return !state;
    default:
      return state;
  }
};
var focusModeEnabled = (state = false, action) => {
  switch (action.type) {
    case "setFocusMode":
      return action.focusModeEnabled;
    case "TOGGLE_FOCUS_MODE":
      return !state;
    default:
      return state;
  }
};
var keyboardShortcuts = (state = true, action) => {
  switch (action.type) {
    case "KEYBOARD_SHORTCUTS_TOGGLE":
      return !state;
    default:
      return state;
  }
};
var lineLength = (state = "narrow", action) => {
  switch (action.type) {
    case "setLineLength":
      return action.lineLength;
    default:
      return state;
  }
};
var markdownEnabled = (state = false, action) => {
  switch (action.type) {
    case "SET_SYSTEM_TAG":
      if ("markdown" === action.tagName) {
        return action.shouldHaveTag;
      }
      return state;
    default:
      return state;
  }
};
var noteDisplay = (state = "comfy", action) => {
  switch (action.type) {
    case "setNoteDisplay":
      return action.noteDisplay;
    default:
      return state;
  }
};
var sendNotifications = (state = window.Notification?.permission === "granted", action) => {
  switch (action.type) {
    case "REQUEST_NOTIFICATIONS":
      return action.sendNotifications ? window.Notification?.permission === "granted" : false;
    default:
      return state && window.Notification?.permission === "granted";
  }
};
var sortReversed = (state = false, action) => {
  switch (action.type) {
    case "setSortReversed":
      return action.sortReversed;
    case "setSortType":
      return typeof action.sortReversed !== "undefined" ? action.sortReversed : state;
    case "TOGGLE_SORT_ORDER":
      return !state;
    default:
      return state;
  }
};
var sortTagsAlpha = (state = false, action) => {
  switch (action.type) {
    case "setSortTagsAlpha":
      return action.sortTagsAlpha;
    case "TOGGLE_SORT_TAGS_ALPHA":
      return !state;
    default:
      return state;
  }
};
var sortType = (state = "modificationDate", action) => {
  switch (action.type) {
    case "setSortType":
      return action.sortType;
    default:
      return state;
  }
};
var spellCheckEnabled = (state = true, action) => {
  switch (action.type) {
    case "setSpellCheck":
      return action.spellCheckEnabled;
    case "TOGGLE_SPELLCHECK":
      return !state;
    default:
      return state;
  }
};
var theme = (state = "system", action) => {
  switch (action.type) {
    case "setTheme":
      return action.theme;
    default:
      return state;
  }
};
var reducer_default3 = (0, import_redux3.combineReducers)({
  accountName,
  autoHideMenuBar,
  focusModeEnabled,
  keyboardShortcuts,
  lineLength,
  markdownEnabled,
  noteDisplay,
  sendNotifications,
  sortReversed,
  sortTagsAlpha,
  sortType,
  spellCheckEnabled,
  theme
});

// src/core/simperium-reducer.ts
var initialState = {
  connected: false,
  syncing: false,
  connectionStatus: "red",
  everConnected: false,
  tracking: false,
  pendingNotes: {},
  ghosts: [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]
};
var LOCAL_NOTE_ACTIONS = /* @__PURE__ */ new Set([
  "CREATE_NOTE_WITH_ID",
  "EDIT_NOTE",
  "IMPORT_NOTE_WITH_ID",
  "ADD_NOTE_TAG",
  "REMOVE_NOTE_TAG",
  "MARKDOWN_NOTE",
  "PIN_NOTE",
  "PUBLISH_NOTE",
  "RESTORE_NOTE",
  "TRASH_NOTE",
  "RESTORE_NOTE_REVISION"
]);
var REMOVE_NOTE_ACTIONS = /* @__PURE__ */ new Set([
  "DELETE_NOTE_FOREVER",
  "REMOTE_NOTE_DELETE_FOREVER"
]);
function simperiumReducer(state = initialState, action) {
  switch (action.type) {
    case "CHANGE_CONNECTION_STATUS": {
      if (state.connectionStatus === action.status) {
        return state;
      }
      return { ...state, connected: action.status === "green", connectionStatus: action.status, everConnected: state.everConnected || action.status === "green" };
    }
    case "SUBMIT_PENDING_CHANGE": {
      if (!state.tracking) {
        return state;
      }
      const entityId = action.entityId;
      if (!Object.hasOwn(state.pendingNotes, entityId)) {
        return state;
      }
      return { ...state, pendingNotes: { ...state.pendingNotes, [entityId]: "sent" } };
    }
    case "ACKNOWLEDGE_PENDING_CHANGE": {
      if (!state.tracking) {
        return state;
      }
      const entityId = action.entityId;
      if (state.pendingNotes[entityId] !== "sent") {
        return state;
      }
      const rest = idRecord();
      for (const key of Object.keys(state.pendingNotes)) {
        if (key !== entityId) {
          rest[key] = state.pendingNotes[key];
        }
      }
      return { ...state, pendingNotes: rest };
    }
    case "GHOST_SET_CHANGE_VERSION": {
      const { bucketName, version } = action;
      const newGhosts = [
        new Map(state.ghosts[0]),
        new Map(state.ghosts[1])
      ];
      newGhosts[0].set(bucketName, version);
      return { ...state, ghosts: newGhosts };
    }
    case "GHOST_SET_ENTITY": {
      const { bucketName, entityId, ghost } = action;
      const newGhosts = [
        new Map(state.ghosts[0]),
        new Map(state.ghosts[1])
      ];
      let bucket = newGhosts[1].get(bucketName);
      if (!bucket) {
        bucket = /* @__PURE__ */ new Map();
        newGhosts[1].set(bucketName, bucket);
      }
      bucket.set(entityId, ghost);
      return { ...state, ghosts: newGhosts };
    }
    case "GHOST_REMOVE_ENTITY": {
      const { bucketName, entityId } = action;
      const newGhosts = [
        new Map(state.ghosts[0]),
        new Map(state.ghosts[1])
      ];
      const bucket = newGhosts[1].get(bucketName);
      if (bucket) {
        bucket.delete(entityId);
      }
      return { ...state, ghosts: newGhosts };
    }
    default: {
      if (state.tracking && "noteId" in action) {
        const noteId = action.noteId;
        if (LOCAL_NOTE_ACTIONS.has(action.type)) {
          return { ...state, pendingNotes: { ...state.pendingNotes, [noteId]: "dirty" } };
        }
        if (REMOVE_NOTE_ACTIONS.has(action.type)) {
          if (!Object.hasOwn(state.pendingNotes, noteId)) {
            return state;
          }
          const rest = idRecord();
          for (const key of Object.keys(state.pendingNotes)) {
            if (key !== noteId) {
              rest[key] = state.pendingNotes[key];
            }
          }
          return { ...state, pendingNotes: rest };
        }
      }
      return state;
    }
  }
}

// src/core/held-unsynced.ts
var held = /* @__PURE__ */ new WeakMap();
function holdId(store, id) {
  const ids = held.get(store);
  if (ids) {
    ids.add(id);
  } else {
    held.set(store, /* @__PURE__ */ new Set([id]));
  }
}
function releaseAll(store) {
  held.delete(store);
  handedOff.delete(store.getState ?? store);
}
function isHeld(store, id) {
  return held.get(store)?.has(id) ?? false;
}
var HANDED_OFF_TYPES = ["NOTE_BUCKET_UPDATE", "REMOTE_NOTE_UPDATE"];
var handedOff = /* @__PURE__ */ new WeakMap();
function markHandedOff(getState, id, serverContent) {
  const ids = handedOff.get(getState) ?? /* @__PURE__ */ new Map();
  ids.set(id, { content: serverContent, types: [...HANDED_OFF_TYPES] });
  handedOff.set(getState, ids);
}
function takeHandedOff(getState, type, id, content) {
  const mark = handedOff.get(getState)?.get(id);
  if (!mark || mark.content !== content || !mark.types.includes(type)) return false;
  mark.types = mark.types.filter((t) => t !== type);
  return true;
}
function unsentCount(store) {
  const pending = store.getState().simperium.pendingNotes;
  let n = Object.keys(pending).length;
  for (const id of [...held.get(store) ?? [], ...unsent.get(store) ?? []]) if (!Object.hasOwn(pending, id)) n++;
  return n;
}
var unsent = /* @__PURE__ */ new WeakMap();
function isUnsent(store, id) {
  return unsent.get(store)?.includes(id) ?? false;
}
function keepUnsent(store, ids) {
  unsent.set(store, ids);
  const stop = store.subscribe(() => {
    const { simperium, data } = store.getState();
    const left = (unsent.get(store) ?? []).filter((id) => !Object.hasOwn(simperium.pendingNotes, id) && data.notes.has(id));
    unsent.set(store, left);
    if (left.length === 0) stop();
  });
}

// vendor/simplenote/state/simperium/middleware.ts
var import_debug2 = __toESM(require_node(), 1);

// vendor/simplenote/state/analytics/actions.ts
var actions_exports2 = {};
__export(actions_exports2, {
  logAnalyticsEvent: () => logAnalyticsEvent
});
var logAnalyticsEvent = () => {
};

// vendor/simplenote/state/electron/actions.ts
var actions_exports3 = {};
__export(actions_exports3, {
  handleElectronActions: () => handleElectronActions
});
var handleElectronActions = () => {
};

// vendor/simplenote/state/settings/actions.ts
var actions_exports4 = {};
__export(actions_exports4, {
  activateTheme: () => activateTheme,
  setAccountName: () => setAccountName,
  setLineLength: () => setLineLength,
  setNoteDisplay: () => setNoteDisplay,
  setSortType: () => setSortType,
  toggleAutoHideMenuBar: () => toggleAutoHideMenuBar,
  toggleFocusMode: () => toggleFocusMode,
  toggleKeyboardShortcuts: () => toggleKeyboardShortcuts,
  toggleSortOrder: () => toggleSortOrder,
  toggleSortTagsAlpha: () => toggleSortTagsAlpha,
  toggleSpellCheck: () => toggleSpellCheck
});
var activateTheme = (theme3) => ({
  type: "setTheme",
  theme: theme3
});
var setNoteDisplay = (noteDisplay2) => ({
  type: "setNoteDisplay",
  noteDisplay: noteDisplay2
});
var setLineLength = (lineLength2) => ({
  type: "setLineLength",
  lineLength: lineLength2
});
var toggleKeyboardShortcuts = () => ({
  type: "KEYBOARD_SHORTCUTS_TOGGLE"
});
var toggleSortOrder = () => ({
  type: "TOGGLE_SORT_ORDER"
});
var setSortType = (sortType2, sortReversed2) => ({
  type: "setSortType",
  sortType: sortType2,
  sortReversed: sortReversed2
});
var toggleSortTagsAlpha = () => ({
  type: "TOGGLE_SORT_TAGS_ALPHA"
});
var setAccountName = (accountName2) => ({
  type: "setAccountName",
  accountName: accountName2
});
var toggleFocusMode = () => ({
  type: "TOGGLE_FOCUS_MODE"
});
var toggleSpellCheck = () => ({
  type: "TOGGLE_SPELLCHECK"
});
var toggleAutoHideMenuBar = () => ({
  type: "TOGGLE_AUTO_HIDE_MENU_BAR"
});

// vendor/simplenote/state/simperium/actions.ts
var actions_exports5 = {};
__export(actions_exports5, {
  handleSimperiumActions: () => handleSimperiumActions
});
var handleSimperiumActions = () => {
};

// vendor/simplenote/state/ui/actions.ts
var actions_exports6 = {};
__export(actions_exports6, {
  closeDialog: () => closeDialog,
  closeNote: () => closeNote,
  closeNoteActions: () => closeNoteActions,
  closeWindow: () => closeWindow,
  createNote: () => createNote2,
  deleteOpenNoteForever: () => deleteOpenNoteForever,
  dismissEmailVerifyDialog: () => dismissEmailVerifyDialog,
  emptyTrash: () => emptyTrash,
  filterNotes: () => filterNotes,
  focusSearchField: () => focusSearchField,
  hideAlternateLoginPrompt: () => hideAlternateLoginPrompt,
  logout: () => logout,
  openNote: () => openNote,
  openTag: () => openTag,
  reallyLogOut: () => reallyLogOut,
  restoreOpenNote: () => restoreOpenNote,
  search: () => search,
  selectNote: () => selectNote,
  selectNoteAbove: () => selectNoteAbove,
  selectNoteBelow: () => selectNoteBelow,
  selectTrash: () => selectTrash,
  showAllNotes: () => showAllNotes,
  showAlternateLoginPrompt: () => showAlternateLoginPrompt2,
  showDialog: () => showDialog,
  showUntaggedNotes: () => showUntaggedNotes,
  storeRevisions: () => storeRevisions,
  toggleEditMode: () => toggleEditMode,
  toggleNavigation: () => toggleNavigation,
  toggleNoteActions: () => toggleNoteActions,
  toggleNoteInfo: () => toggleNoteInfo,
  toggleNoteList: () => toggleNoteList,
  toggleRestoringDeletedTags: () => toggleRestoringDeletedTags,
  toggleRevisions: () => toggleRevisions,
  toggleTagDrawer: () => toggleTagDrawer,
  toggleTagEditing: () => toggleTagEditing,
  trashOpenNote: () => trashOpenNote
});
var closeDialog = () => ({
  type: "CLOSE_DIALOG"
});
var closeNote = () => ({
  type: "CLOSE_NOTE"
});
var closeNoteActions = () => ({
  type: "NOTE_ACTIONS_CLOSE"
});
var closeWindow = () => ({
  type: "CLOSE_WINDOW"
});
var createNote2 = (note) => ({
  type: "CREATE_NOTE",
  note
});
var dismissEmailVerifyDialog = () => ({
  type: "UPDATE_ACCOUNT_VERIFICATION",
  state: "dismissed"
});
var deleteOpenNoteForever = () => ({
  type: "DELETE_OPEN_NOTE_FOREVER"
});
var emptyTrash = () => ({
  type: "EMPTY_TRASH"
});
var filterNotes = (noteIds, tagHashes) => ({
  type: "FILTER_NOTES",
  noteIds,
  tagHashes
});
var focusSearchField = () => ({
  type: "FOCUS_SEARCH_FIELD"
});
var logout = () => ({
  type: "LOGOUT"
});
var openNote = (noteId) => ({
  type: "OPEN_NOTE",
  noteId
});
var openTag = (tagName) => ({
  type: "OPEN_TAG",
  tagName
});
var reallyLogOut = () => ({
  type: "REALLY_LOG_OUT"
});
var restoreOpenNote = () => ({
  type: "RESTORE_OPEN_NOTE"
});
var selectNoteAbove = () => ({
  type: "SELECT_NOTE_ABOVE"
});
var selectNoteBelow = () => ({
  type: "SELECT_NOTE_BELOW"
});
var selectTrash = () => ({
  type: "SELECT_TRASH"
});
var showAllNotes = () => ({
  type: "SHOW_ALL_NOTES"
});
var showUntaggedNotes = () => ({
  type: "SHOW_UNTAGGED_NOTES"
});
var showDialog = (name, data = {}) => ({
  type: "SHOW_DIALOG",
  name,
  ...data
});
var showAlternateLoginPrompt2 = (email) => ({
  type: "SHOW_ALTERNATE_LOGIN_PROMPT",
  email
});
var hideAlternateLoginPrompt = (email) => ({
  type: "HIDE_ALTERNATE_LOGIN_PROMPT",
  email
});
var storeRevisions = (noteId, revisions) => ({
  type: "STORE_REVISIONS",
  noteId,
  revisions
});
var toggleRevisions = () => ({
  type: "REVISIONS_TOGGLE"
});
var toggleRestoringDeletedTags = () => ({
  type: "TOGGLE_RESTORING_DELETED_TAGS"
});
var search = (searchQuery2) => ({
  type: "SEARCH",
  searchQuery: searchQuery2
});
var selectNote = (noteId) => ({ type: "SELECT_NOTE", noteId });
var toggleEditMode = () => ({
  type: "TOGGLE_EDIT_MODE"
});
var toggleNavigation = () => ({
  type: "NAVIGATION_TOGGLE"
});
var toggleNoteList = () => ({
  type: "NOTE_LIST_TOGGLE"
});
var toggleNoteActions = () => ({
  type: "NOTE_ACTIONS_TOGGLE"
});
var toggleNoteInfo = () => ({
  type: "NOTE_INFO_TOGGLE"
});
var toggleTagDrawer = (show) => ({
  type: "TAG_DRAWER_TOGGLE",
  show
});
var toggleTagEditing = () => ({
  type: "TAG_EDITING_TOGGLE"
});
var trashOpenNote = () => ({
  type: "TRASH_OPEN_NOTE"
});

// vendor/simplenote/state/actions.ts
var actions_default = {
  analytics: actions_exports2,
  data: actions_exports,
  electron: actions_exports3,
  simperium: actions_exports5,
  settings: actions_exports4,
  ui: actions_exports6
};

// vendor/simplenote/state/simperium/functions/bucket-queue.ts
var import_debug = __toESM(require_node(), 1);
var BucketQueue = class {
  log;
  bucket;
  queue;
  runTimer = null;
  constructor(bucket) {
    this.bucket = bucket;
    this.log = (0, import_debug.default)(`bucket-queue:${bucket.name}`);
    this.queue = /* @__PURE__ */ new Map();
    bucket.on("index", () => this.schedule());
    window.addEventListener("online", () => this.schedule());
  }
  add(entityId, deadline) {
    const existingDeadline = this.queue.get(entityId) ?? Infinity;
    const nextDeadline = Math.min(deadline, existingDeadline);
    this.log(`added "${entityId}" with deadline ${new Date(nextDeadline)}`);
    this.queue.set(entityId, nextDeadline);
    this.schedule();
  }
  has(entityId) {
    return this.queue.has(entityId);
  }
  run() {
    this.runTimer = null;
    this.process();
    this.schedule();
  }
  nextDeadline() {
    let next = Infinity;
    for (const deadline of this.queue.values()) {
      next = Math.min(next, deadline);
    }
    return next === Infinity ? null : next;
  }
  schedule() {
    if (this.runTimer) {
      clearTimeout(this.runTimer);
      this.runTimer = null;
    }
    const deadline = this.nextDeadline();
    if (deadline === null) {
      return;
    }
    this.runTimer = setTimeout(
      () => this.run(),
      this.bucket.isIndexing || !navigator.onLine ? 1e4 : Math.max(0, deadline - Date.now())
    );
  }
  process() {
    if (this.bucket.isIndexing) {
      this.log("skipping processing run because bucket is indexing");
      return;
    }
    if (!navigator.onLine) {
      this.log("skipping processing run because browser is offline");
      return;
    }
    const entityId = this.getNextNote();
    if (null === entityId) {
      return;
    }
    this.log(`telling bucket to sync ${entityId}`);
    this.queue.delete(entityId);
    this.bucket.touch(entityId).then(() => this.log(`sync'd ${entityId}`));
  }
  getNextNote() {
    const now = Date.now();
    for (const [entityId, deadline] of this.queue) {
      if (deadline <= now) {
        return entityId;
      }
    }
    return null;
  }
};

// vendor/simplenote/state/simperium/functions/in-memory-bucket.ts
var InMemoryBucket = class {
  entities;
  constructor() {
    this.entities = /* @__PURE__ */ new Map();
  }
  get(id, callback) {
    callback(null, { id, data: this.entities.get(id) });
  }
  find(query, callback) {
    callback(
      null,
      [...this.entities].map(([id, data]) => ({ id, data }))
    );
  }
  remove(id, callback) {
    this.entities.delete(id);
    callback(null);
  }
  // OMARCHY: added for Simperium client compatibility; simperium 1.1.4 calls put only on ghost stores, so this is not reached today.
  put(id, version, data) {
    this.entities.set(id, data);
    return Promise.resolve({ id, data, version });
  }
  update(id, data, isIndexing, callback) {
    this.entities.set(id, data);
    callback(null, { id, data, isIndexing });
  }
};

// vendor/simplenote/state/simperium/functions/in-memory-ghost.ts
var InMemoryGhost = class {
  cv;
  entities;
  constructor() {
    this.cv = "";
    this.entities = /* @__PURE__ */ new Map();
  }
  getChangeVersion() {
    return Promise.resolve(this.cv);
  }
  setChangeVersion(version) {
    this.cv = version;
    return Promise.resolve();
  }
  get(entityId) {
    return Promise.resolve(
      this.entities.get(entityId) ?? { key: entityId, data: {} }
    );
  }
  put(entityId, version, data) {
    const ghost = { key: entityId, data, version };
    this.entities.set(entityId, ghost);
    return Promise.resolve(ghost);
  }
  remove(entityId) {
    const ghost = this.entities.get(entityId);
    this.entities.delete(entityId);
    return Promise.resolve(ghost);
  }
  eachGhost(iterator) {
    this.entities.forEach((ghost) => iterator(ghost));
  }
};

// vendor/simplenote/state/simperium/functions/note-bucket.ts
var NoteBucket = class {
  store;
  constructor(store) {
    this.store = store;
  }
  get(noteId, callback) {
    const note = this.store.getState().data.notes.get(noteId);
    callback(null, { id: noteId, data: note });
  }
  find(query, callback) {
    callback(
      null,
      [...this.store.getState().data.notes.entries()].map(([noteId, note]) => ({
        id: noteId,
        data: note
      }))
    );
  }
  remove(noteId, callback) {
    this.store.dispatch({
      type: "NOTE_BUCKET_REMOVE",
      noteId
    });
    callback(null);
  }
  update(noteId, note, isIndexing, callback) {
    this.store.dispatch({
      type: "NOTE_BUCKET_UPDATE",
      noteId,
      note,
      isIndexing
    });
    callback(null, { id: noteId, data: note });
  }
};

// vendor/simplenote/state/simperium/functions/preferences-bucket.ts
var PreferencesBucket = class {
  store;
  constructor(store) {
    this.store = store;
  }
  get(id, callback) {
    const data = this.store.getState().data.preferences.get(id);
    callback(null, { id, data });
  }
  find(query, callback) {
    callback(
      null,
      [...this.store.getState().data.preferences.entries()].map(
        ([id, data]) => ({ id, data })
      )
    );
  }
  remove(id, callback) {
    this.store.dispatch({
      type: "PREFERENCES_BUCKET_REMOVE",
      id
    });
    callback(null);
  }
  update(id, data, isIndexing, callback) {
    this.store.dispatch({
      type: "PREFERENCES_BUCKET_UPDATE",
      id,
      data,
      isIndexing
    });
    callback(null, { id, data });
  }
};

// vendor/simplenote/state/simperium/functions/redux-ghost.ts
var ReduxGhost = class {
  bucketName;
  store;
  constructor(bucketName, store) {
    this.bucketName = bucketName;
    this.store = store;
  }
  getChangeVersion() {
    const cv = this.store.getState().simperium.ghosts[0].get(this.bucketName);
    return Promise.resolve(cv);
  }
  setChangeVersion(version) {
    this.store.dispatch({
      type: "GHOST_SET_CHANGE_VERSION",
      bucketName: this.bucketName,
      version
    });
    return Promise.resolve();
  }
  get(entityId) {
    const bucket = this.store.getState().simperium.ghosts[1].get(this.bucketName);
    const ghost = bucket?.get(entityId);
    return Promise.resolve(ghost ?? { key: entityId, data: {} });
  }
  put(entityId, version, data) {
    const ghost = { key: entityId, data, version };
    this.store.dispatch({
      type: "GHOST_SET_ENTITY",
      bucketName: this.bucketName,
      entityId,
      ghost
    });
    return Promise.resolve(ghost);
  }
  remove(entityId) {
    const bucket = this.store.getState().simperium.ghosts[1].get(this.bucketName);
    const ghost = bucket?.get(entityId);
    this.store.dispatch({
      type: "GHOST_REMOVE_ENTITY",
      bucketName: this.bucketName,
      entityId
    });
    return Promise.resolve(ghost);
  }
  eachGhost(iterator) {
    const bucket = this.store.getState().simperium.ghosts[1].get(this.bucketName) ?? /* @__PURE__ */ new Map();
    bucket.forEach((ghost) => iterator(ghost));
  }
};

// vendor/simplenote/state/simperium/functions/tag-bucket.ts
var TagBucket = class {
  store;
  constructor(store) {
    this.store = store;
  }
  get(tagId, callback) {
    const tag = this.store.getState().data.tags.get(tagId);
    callback(null, { id: tagId, data: tag });
  }
  find(query, callback) {
    callback(
      null,
      [...this.store.getState().data.tags.entries()].map(([tagHash, tag]) => ({
        id: tagHash,
        data: tag
      }))
    );
  }
  remove(tagId, callback) {
    this.store.dispatch({
      type: "TAG_BUCKET_REMOVE",
      tagHash: tagId
    });
    callback(null);
  }
  update(tagId, tag, isIndexing, callback) {
    this.store.dispatch({
      type: "TAG_BUCKET_UPDATE",
      tagHash: tagId,
      tag,
      isIndexing
    });
    callback(null, { id: tagId, data: tag });
  }
};

// vendor/simplenote/state/simperium/functions/unconfirmed-changes.ts
var getUnconfirmedNotes = (state) => {
  const notes2 = [];
  state.data.notes.forEach((note, noteId) => {
    const ghost = state.simperium.ghosts[1].get("note")?.get(noteId);
    const ghostData = ghost?.data;
    if (!ghost || !notesAreEqual(note, ghostData)) {
      notes2.push(noteId);
    }
  });
  return notes2;
};
var getUnconfirmedPreferences = (state) => {
  return [];
};
var getUnconfirmedTags = (state) => {
  return [];
};
var getUnconfirmedChanges = (state) => {
  return {
    notes: getUnconfirmedNotes(state),
    preferences: getUnconfirmedPreferences(state),
    tags: getUnconfirmedTags(state)
  };
};

// vendor/simplenote/state/simperium/functions/connection-monitor.ts
var start = (client, { dispatch, getState }) => {
  let lastMessageAt = -Infinity;
  client.on("message", (data) => {
    lastMessageAt = Date.now();
    if (!/^\d+:/.test(data)) return;
    if (getState().simperium.connectionStatus !== "green") {
      dispatch({ type: "CHANGE_CONNECTION_STATUS", status: "green" });
    }
  });
  setInterval(() => {
    const timeSinceLastMessage = Date.now() - lastMessageAt;
    const currentStatus = getState().simperium.connectionStatus;
    if (timeSinceLastMessage > 8e3 && currentStatus === "green") {
      dispatch({ type: "CHANGE_CONNECTION_STATUS", status: "red" });
    }
  }, 1e3);
  window.addEventListener("online", () => {
    if (getState().simperium.connectionStatus === "offline") {
      dispatch({ type: "CHANGE_CONNECTION_STATUS", status: "red" });
    }
  });
  window.addEventListener("offline", () => {
    dispatch({ type: "CHANGE_CONNECTION_STATUS", status: "offline" });
  });
  client.on("disconnect", () => {
    dispatch({
      type: "CHANGE_CONNECTION_STATUS",
      status: navigator.onLine ? "red" : "offline"
    });
  });
};

// vendor/simplenote/state/simperium/functions/tab-close-confirmation.ts
var confirmBeforeClosingTab = () => Promise.resolve(true);

// vendor/simplenote/state/simperium/functions/username-monitor.ts
var getAccountName = (client) => new Promise((resolve) => {
  const usernameMonitor = (message) => {
    if (!message.startsWith("0:auth:")) {
      return;
    }
    const [prefix, accountName2] = message.split("0:auth:");
    client.off("message", usernameMonitor);
    resolve(accountName2);
  };
  client.on("message", usernameMonitor);
});

// vendor/simplenote/utils/platform.ts
var isElectron = false;

// vendor/simplenote/state/persistence.ts
var stopSyncing = () => {
};

// vendor/simplenote/state/simperium/middleware.ts
var debug = (0, import_debug2.default)("simperium-middleware");
var REVISION_ID_CAP = 5e3;
var initSimperium = (appId, logout3, token, username, clientOptions, ghostStoreProvider, noteEditDelayMs = 2e3) => (store) => {
  const { dispatch, getState } = store;
  const client = simperium_default(appId, token, {
    ...clientOptions,
    objectStoreProvider: (bucket) => {
      switch (bucket.name) {
        case "account":
          return new InMemoryBucket();
        case "note":
          return new NoteBucket(store);
        case "preferences":
          return new PreferencesBucket(store);
        case "tag":
          return new TagBucket(store);
      }
    },
    ghostStoreProvider: ghostStoreProvider ? ghostStoreProvider : (bucket) => {
      switch (bucket.name) {
        case "account":
          return new InMemoryGhost();
        default:
          return new ReduxGhost(bucket.name, store);
      }
    }
  });
  clientOptions?.onClient?.(client);
  client.on("unauthorized", () => logout3());
  getAccountName(client).then((accountName2) => {
    debug(`authenticated: ${accountName2}`);
    dispatch(actions_default.settings.setAccountName(accountName2));
  });
  start(client, store);
  if (!isElectron) {
    confirmBeforeClosingTab();
  }
  const noteBucket = client.bucket("note");
  noteBucket.channel.on(
    "update",
    (entityId, updatedEntity, original, patch, isIndexing) => {
      if (original && patch && "undefined" !== typeof isIndexing) {
        dispatch({
          type: "REMOTE_NOTE_UPDATE",
          noteId: entityId,
          note: updatedEntity,
          remoteInfo: {
            original,
            patch,
            isIndexing
          }
        });
      } else {
        dispatch({
          type: "REMOTE_NOTE_UPDATE",
          noteId: entityId,
          note: updatedEntity
        });
      }
    }
  );
  noteBucket.channel.on(
    "remove",
    (noteId) => dispatch({
      type: "REMOTE_NOTE_DELETE_FOREVER",
      noteId
    })
  );
  if ("Notification" in window) {
    import(
      /* webpackChunkName: 'change-announcer' */
      "./chunks/change-announcer-BLVXA55G.js"
    ).then(
      ({ announceNoteUpdates }) => noteBucket.channel.on("update", announceNoteUpdates())
    );
  }
  noteBucket.channel.localQueue.on("send", (change) => {
    dispatch({
      type: "SUBMIT_PENDING_CHANGE",
      entityId: change.id,
      ccid: change.ccid
    });
  });
  noteBucket.channel.on("acknowledge", (entityId, change) => {
    dispatch({
      type: "ACKNOWLEDGE_PENDING_CHANGE",
      entityId,
      ccid: change.ccid
    });
  });
  const tagBucket = client.bucket("tag");
  tagBucket.channel.on(
    "update",
    (entityId, updatedEntity, original, patch, isIndexing) => {
      if (original && patch && "undefined" !== typeof isIndexing) {
        dispatch({
          type: "REMOTE_TAG_UPDATE",
          tagHash: entityId,
          tag: updatedEntity,
          remoteInfo: {
            original,
            patch,
            isIndexing
          }
        });
      } else {
        dispatch({
          type: "REMOTE_TAG_UPDATE",
          tagHash: entityId,
          tag: updatedEntity
        });
      }
    }
  );
  tagBucket.channel.on(
    "remove",
    (tagId) => dispatch({
      type: "REMOTE_TAG_DELETE",
      tagHash: tagId
    })
  );
  const parseVerificationToken = (token2) => {
    try {
      const { username: username2, verified_at: verifiedAt } = JSON.parse(
        token2
      );
      return { username: username2, verifiedAt };
    } catch (e) {
      return null;
    }
  };
  const updateVerificationState = (entity) => {
    const { token: token2, sent_to } = entity;
    const parsedToken = parseVerificationToken(token2);
    const hasValidToken = parsedToken && parsedToken.username === username;
    const hasPendingEmail = sent_to === username;
    const state = hasValidToken ? "verified" : hasPendingEmail ? "pending" : "unverified";
    return dispatch({
      type: "UPDATE_ACCOUNT_VERIFICATION",
      state
    });
  };
  const accountBucket = client.bucket("account");
  accountBucket.on("update", (entityId, entity) => {
    if ("email-verification" === entityId) {
      updateVerificationState(entity);
    }
  });
  accountBucket.channel.on("ready", () => {
    if ("unknown" === getState().data.accountVerification) {
      dispatch({
        type: "UPDATE_ACCOUNT_VERIFICATION",
        state: "unverified"
      });
    }
  });
  const preferencesBucket = client.bucket("preferences");
  preferencesBucket.channel.on("update", (entityId, updatedEntity) => {
    if ("preferences-key" !== entityId) {
      return;
    }
    if (!!updatedEntity.analytics_enabled !== getState().data.analyticsAllowed) {
      dispatch({
        type: "REMOTE_ANALYTICS_UPDATE",
        allowAnalytics: !!updatedEntity.analytics_enabled
      });
    }
  });
  preferencesBucket.channel.once("ready", async () => {
    const preferences2 = await preferencesBucket.get("preferences-key");
    dispatch({
      type: "REMOTE_ANALYTICS_UPDATE",
      allowAnalytics: !!preferences2?.data?.analytics_enabled
    });
  });
  const noteQueue = new BucketQueue(noteBucket);
  const queueNoteUpdate = (noteId, delay = noteEditDelayMs) => noteQueue.add(noteId, Date.now() + delay);
  const hasRequestedRevisions = /* @__PURE__ */ new Set();
  const tagQueue = new BucketQueue(tagBucket);
  const queueTagUpdate = (tagHash, delay = 20) => tagQueue.add(tagHash, Date.now() + delay);
  const preferencesQueue = new BucketQueue(preferencesBucket);
  const queuePreferencesUpdate = (entityId, delay = 20) => preferencesQueue.add(entityId, Date.now() + delay);
  if (false) {
    window.account = accountBucket;
    window.noteBucket = noteBucket;
    window.tagBucket = tagBucket;
    window.noteQueue = noteQueue;
    window.tagQueue = tagQueue;
  }
  window.addEventListener("storage", (event) => {
    if (event.key === "simplenote_logout") {
      stopSyncing();
      client.end();
      logout3();
    }
  });
  return (next) => (action) => {
    const prevState = store.getState();
    const result = next(action);
    const nextState = store.getState();
    switch (action.type) {
      case "ADD_COLLABORATOR":
      case "ADD_NOTE_TAG": {
        const tagHash = tagHashOf(
          action.type === "ADD_COLLABORATOR" ? action.collaboratorAccount : action.tagName
        );
        if (!prevState.data.tags.has(tagHash)) {
          queueTagUpdate(tagHash);
        }
        queueNoteUpdate(action.noteId);
        return result;
      }
      case "REMOVE_COLLABORATOR":
      case "REMOVE_NOTE_TAG":
        queueNoteUpdate(action.noteId);
        return result;
      case "CREATE_NOTE_WITH_ID":
      case "INSERT_TASK_INTO_NOTE":
      case "EDIT_NOTE":
        queueNoteUpdate(action.noteId);
        return result;
      case "FILTER_NOTES":
      case "OPEN_NOTE":
      case "SELECT_NOTE": {
        const noteId = action.noteId ?? action.meta?.nextNoteToOpen ?? getState().ui.openedNote;
        if (noteId && !nextState.data.noteRevisions.get(noteId)?.size && !hasRequestedRevisions.has(noteId)) {
          hasRequestedRevisions.add(noteId);
          if (hasRequestedRevisions.size > REVISION_ID_CAP) {
            hasRequestedRevisions.delete(
              hasRequestedRevisions.values().next().value
            );
          }
          setTimeout(() => {
            if (getState().ui.openedNote === noteId && !getState().ui.showRevisions) {
              noteBucket.getRevisions(noteId).then((revisions) => {
                dispatch({
                  type: "LOAD_REVISIONS",
                  noteId,
                  revisions: revisions.map(({ data, version }) => [
                    version,
                    data
                  ]).sort((a, b) => a[0] - b[0])
                });
              });
            }
          }, 250);
        }
        return result;
      }
      case "REVISIONS_TOGGLE": {
        const showRevisions2 = nextState.ui.showRevisions;
        const noteId = nextState.ui.openedNote;
        if (noteId && showRevisions2) {
          noteBucket.getRevisions(noteId).then((revisions) => {
            dispatch({
              type: "LOAD_REVISIONS",
              noteId,
              revisions: revisions.map(({ data, version }) => [version, data]).sort((a, b) => a[0] - b[0])
            });
          });
        }
        return result;
      }
      case "RESTORE_NOTE_REVISION": {
        action.note.tags.map(tagHashOf).forEach((tagHash) => {
          if (!prevState.data.tags.has(tagHash)) {
            queueTagUpdate(tagHash, 10);
          }
        });
        queueNoteUpdate(action.noteId, 10);
        return result;
      }
      // other note editing actions however
      // should trigger an immediate sync
      case "MARKDOWN_NOTE":
      case "PIN_NOTE":
      case "PUBLISH_NOTE":
      case "RESTORE_NOTE":
      case "TRASH_NOTE":
        queueNoteUpdate(action.noteId, 10);
        return result;
      case "IMPORT_NOTE_WITH_ID": {
        action.note.tags.forEach((tag) => {
          const tagHash = tagHashOf(tag);
          if (!prevState.data.tags.has(tagHash)) {
            queueTagUpdate(tagHash, 10);
          }
        });
        queueNoteUpdate(action.noteId, 10);
        return result;
      }
      case "DELETE_NOTE_FOREVER":
        setTimeout(() => noteBucket.remove(action.noteId), 10);
        return result;
      case "RENAME_TAG": {
        const oldHash = tagHashOf(action.oldTagName);
        const newHash = tagHashOf(action.newTagName);
        if (newHash !== oldHash) {
          setTimeout(() => tagBucket.remove(oldHash), 10);
        }
        nextState.data.notes.forEach((note, noteId) => {
          if (prevState.data.notes.get(noteId) !== note) {
            queueNoteUpdate(noteId);
          }
        });
        queueTagUpdate(newHash);
        return result;
      }
      case "REORDER_TAG":
        nextState.data.tags.forEach((tag, tagHash) => {
          queueTagUpdate(tagHash);
        });
        return result;
      case "SET_ANALYTICS":
        queuePreferencesUpdate("preferences-key");
        return result;
      case "TRASH_TAG": {
        tagBucket.remove(tagHashOf(action.tagName));
        nextState.data.notes.forEach((note, noteId) => {
          if (prevState.data.notes.get(noteId) !== note) {
            queueNoteUpdate(noteId);
          }
        });
        return result;
      }
      case "CLOSE_WINDOW": {
        const changes = getUnconfirmedChanges(nextState);
        changes.notes.forEach((noteId) => noteQueue.add(noteId, Date.now()));
        if (changes.notes.length > 0) {
          store.dispatch({
            type: "SHOW_DIALOG",
            name: "CLOSE-WINDOW-CONFIRMATION"
          });
          return result;
        }
        store.dispatch({
          type: "REALLY_CLOSE_WINDOW"
        });
        return result;
      }
      case "LOGOUT": {
        const changes = getUnconfirmedChanges(nextState);
        changes.notes.forEach((noteId) => noteQueue.add(noteId, Date.now()));
        if (changes.notes.length > 0) {
          store.dispatch({
            type: "SHOW_DIALOG",
            name: "LOGOUT-CONFIRMATION"
          });
          return result;
        }
        stopSyncing();
        localStorage.setItem("simplenote_logout", Math.random().toString());
        client.end();
        logout3();
        return result;
      }
      case "REALLY_LOG_OUT":
        stopSyncing();
        localStorage.setItem("simplenote_logout", Math.random().toString());
        client.end();
        logout3();
        return result;
    }
    return result;
  };
};

// src/core/simperium-version-fix.ts
var UNDEFINED_REQUEST = /^e:(.+)\.undefined$/;
function installSimperiumVersionFix(client) {
  const withBuckets = client ?? { buckets: [] };
  for (const bucket of withBuckets.buckets ?? []) {
    const channel = bucket?.channel;
    if (!channel || typeof channel.send !== "function") {
      continue;
    }
    if (channel.send.__versionFix) {
      continue;
    }
    const originalSend = channel.send.bind(channel);
    const wrappedSend = function(data) {
      const match = typeof data === "string" ? data.match(UNDEFINED_REQUEST) : null;
      if (match && typeof channel.emit === "function") {
        const id = match[1];
        setTimeout(() => {
          channel.emit(`version.${id}.undefined`, {});
        }, 0);
        return void 0;
      }
      return originalSend(data);
    };
    wrappedSend.__versionFix = true;
    channel.send = wrappedSend;
  }
}

// src/core/simperium-reconnect-fix.ts
var openNetworkQueues = /* @__PURE__ */ new WeakMap();
function guardUntilIdle(obj, key, countOpen, beforeCall, invoke, capture) {
  const original = obj[key];
  if (typeof original !== "function" || original.__reconnectFix) {
    return;
  }
  const callOriginal = original.bind(obj);
  const wrapped = function(...args) {
    const captured = capture?.();
    const retry = () => {
      if (countOpen() === 0) {
        beforeCall?.(captured);
        if (invoke) invoke(captured, () => callOriginal(...args));
        else callOriginal(...args);
      } else {
        setTimeout(retry, 10);
      }
    };
    setTimeout(retry, 10);
    return void 0;
  };
  wrapped.__reconnectFix = true;
  obj[key] = wrapped;
}
function installOnChannel(channel) {
  const networkQueue = channel?.networkQueue;
  const localQueue = channel?.localQueue;
  if (!networkQueue || !localQueue) {
    return;
  }
  const originalQueueFor = networkQueue.queueFor;
  if (typeof originalQueueFor !== "function" || originalQueueFor.__reconnectFix) {
    return;
  }
  const open2 = openNetworkQueues.get(networkQueue) ?? /* @__PURE__ */ new Set();
  openNetworkQueues.set(networkQueue, open2);
  const countOpen = () => open2.size;
  const drainedSinceLastPurge = /* @__PURE__ */ new Set();
  const wrappedQueueFor = function(id) {
    const queue = originalQueueFor.call(this, id);
    if (!open2.has(id)) {
      open2.add(id);
      queue.on("finish", () => {
        open2.delete(id);
        drainedSinceLastPurge.add(id);
      });
    }
    return queue;
  };
  wrappedQueueFor.__reconnectFix = true;
  networkQueue.queueFor = wrappedQueueFor;
  const purgeStaleSent = (sentAtInvocation) => {
    const sent = localQueue.sent;
    if (!sent) {
      return;
    }
    for (const id of drainedSinceLastPurge) {
      if (id in sent && sent[id] === sentAtInvocation?.get(id) && !ackOnTheWay(sent[id])) {
        delete sent[id];
        localQueue.processQueue(id);
      }
    }
    drainedSinceLastPurge.clear();
  };
  let authGen = 0;
  const sentOnGen = /* @__PURE__ */ new WeakMap();
  channel?.message?.on("auth", (data) => {
    try {
      JSON.parse(data);
    } catch {
      authGen += 1;
    }
  });
  localQueue.on?.("send", (change) => {
    sentOnGen.set(change, authGen);
  });
  const sentOnCurrentConnection = (change) => authGen > 0 && typeof change === "object" && change !== null && sentOnGen.get(change) === authGen;
  const ackSeen = /* @__PURE__ */ new WeakSet();
  channel?.message?.on("c", (data) => {
    try {
      for (const change of JSON.parse(data)) {
        const own = !change?.error && change?.id !== void 0 ? localQueue.sent?.[change.id] : void 0;
        if (own && Array.isArray(change.ccids) && change.ccids.includes(own.ccid)) ackSeen.add(own);
      }
    } catch {
    }
  });
  const ackOnTheWay = (change) => sentOnCurrentConnection(change) && ackSeen.has(change);
  guardUntilIdle(localQueue, "start", countOpen);
  guardUntilIdle(
    localQueue,
    "resendSentChanges",
    countOpen,
    purgeStaleSent,
    // #337 — the vendored resend re-emits EVERY `sent` entry. A change that went
    // out after this resend was requested (a held change the hand-off dispatched
    // once the catch-up was applied, which `processQueue` already sent) is not
    // an in-flight leftover; re-emitting it sent the same ccid twice and the
    // server answered the copy 409. So the original sees only the entries that
    // existed at invocation and are still the same change; the rest are put back.
    (snapshot2, callOriginal) => {
      const sent = localQueue.sent;
      if (!sent || !snapshot2) {
        callOriginal();
        return;
      }
      const hidden2 = [];
      for (const id of Object.keys(sent)) {
        if (sent[id] !== snapshot2.get(id) || sentOnCurrentConnection(sent[id])) {
          hidden2.push([id, sent[id]]);
          delete sent[id];
        }
      }
      try {
        callOriginal();
      } finally {
        for (const [id, change] of hidden2) sent[id] = change;
      }
    },
    () => (
      // 'ready' is emitted synchronously in `onChanges` (channel.js:702-714)
      // before any queued change has run, so this synchronous snapshot holds
      // only entries from before this catch-up.
      new Map(Object.entries(localQueue.sent ?? {}))
    )
  );
}
function installSimperiumReconnectFix(client) {
  const withBuckets = client ?? {};
  for (const bucket of withBuckets.buckets ?? []) {
    installOnChannel(bucket?.channel);
  }
}
function whenCatchUpApplied(client, bucketName, fallback = true) {
  const buckets = (client ?? {}).buckets ?? [];
  const channel = buckets.find((b) => b?.name === bucketName)?.channel;
  if (!channel || typeof channel.once !== "function") {
    return Promise.resolve();
  }
  const FALLBACK_MS = 4e3;
  const clientEmitter = client ?? {};
  return new Promise((resolve) => {
    let settled = false;
    let fallbackTimer;
    const clearFallback = () => {
      if (fallbackTimer !== void 0) {
        clearTimeout(fallbackTimer);
        fallbackTimer = void 0;
      }
    };
    const finish = () => {
      if (settled) return;
      settled = true;
      clearFallback();
      channel.message?.off?.("auth", onAuthMessage);
      clientEmitter.off?.("disconnect", onDisconnect);
      resolve();
    };
    const onAuthMessage = (data) => {
      let isErrorReply = true;
      try {
        JSON.parse(data);
      } catch {
        isErrorReply = false;
      }
      if (isErrorReply) return;
      clearFallback();
      if (fallback) fallbackTimer = setTimeout(finish, FALLBACK_MS);
    };
    const onDisconnect = () => {
      clearFallback();
    };
    channel.message?.on("auth", onAuthMessage);
    clientEmitter.on?.("disconnect", onDisconnect);
    channel.once?.("ready", () => {
      const check = () => {
        if (settled) return;
        const open2 = channel.networkQueue ? openNetworkQueues.get(channel.networkQueue) : void 0;
        if (!open2 || open2.size === 0) finish();
        else setTimeout(check, 10);
      };
      setTimeout(check, 10);
    });
  });
}

// src/core/simperium-stale-delete-fix.ts
var installed = /* @__PURE__ */ new WeakSet();
function installOnChannel2(channel, store) {
  if (!channel || typeof channel.on !== "function") {
    return;
  }
  if (installed.has(channel)) {
    return;
  }
  installed.add(channel);
  const seenDuringIndex = /* @__PURE__ */ new Set();
  const reconcile = (queuePaused) => {
    if (!queuePaused) {
      return;
    }
    const { notes: notes2 } = store.getState().data;
    const { pendingNotes } = store.getState().simperium;
    for (const id of notes2.keys()) {
      if (seenDuringIndex.has(id) || Object.hasOwn(pendingNotes, id) || isHeld(store, id) || isUnsent(store, id)) {
        continue;
      }
      store.dispatch({
        type: "REMOTE_NOTE_DELETE_FOREVER",
        noteId: id
      });
      void channel.store?.remove(id);
    }
  };
  channel.on("indexingStateChange", (isIndexing) => {
    if (isIndexing) {
      seenDuringIndex.clear();
    }
  });
  channel.on("update", (id, _data, _original, _patch, isIndexing) => {
    if (isIndexing && typeof id === "string") {
      seenDuringIndex.add(id);
    }
  });
  channel.on("index", () => {
    reconcile(channel.isIndexing === false);
  });
}
function installSimperiumStaleDeleteFix(client, store) {
  const withBuckets = client ?? {};
  for (const bucket of withBuckets.buckets ?? []) {
    if (bucket?.name === "note") {
      installOnChannel2(bucket.channel, store);
    }
  }
}

// src/core/simperium-removed-note-fix.ts
var installed2 = /* @__PURE__ */ new WeakSet();
var REMOVED_ID_CAP = 5e3;
function installOnChannel3(channel) {
  if (!channel || typeof channel.on !== "function" || typeof channel.emit !== "function") {
    return;
  }
  if (installed2.has(channel)) {
    return;
  }
  installed2.add(channel);
  const removed = /* @__PURE__ */ new Set();
  channel.on("remove", (id) => {
    if (typeof id === "string") {
      removed.delete(id);
      removed.add(id);
      if (removed.size > REMOVED_ID_CAP) removed.delete(removed.values().next().value);
    }
  });
  const originalEmit = channel.emit.bind(channel);
  channel.emit = (event, ...args) => {
    if (typeof event === "string" && event.startsWith("version.")) {
      const id = event.slice("version.".length).split(".")[0];
      if (removed.has(id)) {
        return false;
      }
    }
    return originalEmit(event, ...args);
  };
}
function installSimperiumRemovedNoteFix(client) {
  const withBuckets = client ?? {};
  for (const bucket of withBuckets.buckets ?? []) {
    if (bucket?.name === "note") {
      installOnChannel3(bucket.channel);
    }
  }
}

// src/core/simperium-auth-watchdog.ts
var installed3 = /* @__PURE__ */ new WeakSet();
function installSimperiumAuthWatchdog(client, timeoutMs) {
  const c = client;
  if (!c || typeof c.on !== "function" || typeof c.disconnect !== "function") {
    return;
  }
  if (installed3.has(c)) {
    return;
  }
  installed3.add(c);
  const INIT = /^\d+:init:/;
  const AUTH = /^\d+:auth:/;
  let timer;
  let inits = 0;
  let auths = 0;
  let ignoredLogins = 0;
  const clear = () => {
    if (timer !== void 0) {
      clearTimeout(timer);
      timer = void 0;
    }
  };
  const arm = () => {
    clear();
    inits = 0;
    auths = 0;
    timer = setTimeout(() => {
      timer = void 0;
      if (auths >= inits) {
        return;
      }
      if (c.reconnect === false) {
        return;
      }
      ignoredLogins++;
      if (ignoredLogins >= 2) {
        publishProblem(`sync server ignored sign-in, retrying (attempt ${ignoredLogins})`);
      }
      c.disconnect();
    }, timeoutMs);
  };
  c.on("connect", arm);
  c.on("send", (data) => {
    if (typeof data === "string" && INIT.test(data)) {
      inits++;
    }
  });
  c.on("message", (data) => {
    if (typeof data === "string" && AUTH.test(data)) {
      auths++;
      ignoredLogins = 0;
    }
  });
  c.on("disconnect", clear);
  c.on("close", clear);
}

// src/core/connection-word.ts
function connectionWord(sim, socketOpen, failed = false) {
  if (sim.connected || sim.connectionStatus === "green") return "connected";
  if (sim.connectionStatus === "offline") return "offline";
  if (!sim.everConnected) return failed && !socketOpen ? "offline" : "connecting";
  return socketOpen ? "stale" : "offline";
}
var REASONS = {
  unreachable: "can't reach the sync server, retrying",
  unanswered: "sync server not answering, retrying",
  lost: "connection lost, retrying"
};
function offlineReason(word, failure2) {
  return word === "offline" ? REASONS[failure2 ?? "lost"] : void 0;
}

// src/core/websocket-provider.ts
import * as http from "node:http";
import * as https from "node:https";
import { isUtf8 } from "node:buffer";
import { createHash as createHash2, randomBytes } from "node:crypto";

// package.json
var package_default = {
  name: "snote",
  version: "0.2.13",
  description: "Simplenote client for Omarchy: keyboard-driven TUI on the official Simperium sync engine",
  license: "GPL-2.0-only",
  type: "module",
  bin: {
    snote: "dist/cli.js"
  },
  engines: {
    node: ">=22"
  },
  scripts: {
    typecheck: "tsc --noEmit",
    lint: "eslint --max-warnings 0 src test vendor",
    test: "vitest run",
    "test:keymap": "vitest run test/keymap.test.ts",
    "lint:ansi": "node scripts/lint-ansi.mjs",
    build: "node scripts/build.mjs",
    "build:plugin": "node scripts/build-plugin-dist.mjs",
    size: "vitest run test/packaging/size.test.ts",
    "smoke:real": "node scripts/smoke-real.mjs",
    dev: "tsx src/cli/index.ts"
  },
  dependencies: {
    debug: "^4.4.0",
    ink: "^7.1.1",
    lodash: "^4.17.21",
    react: "^19.0.0",
    "react-ink-textarea": "0.4.0",
    redux: "^4.2.1",
    "remove-markdown": "^0.6.0",
    simperium: "1.1.4"
  },
  devDependencies: {
    "@types/debug": "^4.1.12",
    "@types/lodash": "^4.17.13",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/ws": "^8.5.13",
    "@typescript-eslint/eslint-plugin": "^8.0.0",
    "@typescript-eslint/parser": "^8.0.0",
    "@vitest/mocker": "4.1.12",
    esbuild: "0.28.2",
    eslint: "^9.0.0",
    "ink-testing-library": "^4.0.0",
    tsx: "^4.19.0",
    typescript: "^5.6.0",
    vite: "7.3.7",
    vitest: "4.1.12",
    ws: "^8.18.0"
  },
  overrides: {
    minimatch: "^11.0.1"
  }
};

// src/cli/version.ts
var VERSION = package_default.version;

// src/core/websocket-provider.ts
var SNOTE_USER_AGENT = `snote/${VERSION}`;
var HANDSHAKE_TIMEOUT_MS = 15e3;
var CLOSE_GRACE_MS = 3e3;
var sockets = /* @__PURE__ */ new Set();
var unanswered = 0;
var failure = null;
function connectFailure() {
  return failure;
}
function startConnectSession() {
  failure = null;
  unanswered = 0;
}
function hasOpenSocket() {
  for (const s of sockets) if (s.readyState === s.OPEN) return true;
  return false;
}
function snoteWebsocketProvider(url, handshakeTimeoutMs = HANDSHAKE_TIMEOUT_MS) {
  const agent = socketScheme(url) === true ? new https.Agent() : new http.Agent();
  let tcp;
  const connect = agent.createConnection.bind(agent);
  agent.createConnection = (o, cb) => tcp = connect(o, cb);
  const socket = new SnoteSocket(url, { "User-Agent": SNOTE_USER_AGENT }, agent, Math.min(CLOSE_GRACE_MS, handshakeTimeoutMs));
  sockets.add(socket);
  const close = socket.close.bind(socket);
  socket.close = (code, reason) => {
    close(code, reason);
    setTimeout(() => {
      if (socket.readyState !== socket.CLOSED) tcp?.destroy();
    }, socket.closeGraceMs).unref();
  };
  let timedOut = false;
  const giveUp = setTimeout(() => {
    if (socket.readyState !== socket.CONNECTING) return;
    if (++unanswered >= 2) publishProblem(`sync server not answering, retrying (attempt ${unanswered})`);
    timedOut = true;
    socket.close();
  }, handshakeTimeoutMs);
  giveUp.unref();
  socket.addEventListener("open", () => {
    clearTimeout(giveUp);
    unanswered = 0;
  });
  socket.addEventListener("error", () => {
    failure = timedOut ? "unanswered" : "unreachable";
  });
  socket.addEventListener("open", () => {
    failure = null;
  });
  socket.addEventListener("close", () => {
    clearTimeout(giveUp);
    agent.destroy();
    sockets.delete(socket);
  });
  return socket;
}
var snoteSocketOptions = { websocketClientProvider: snoteWebsocketProvider };
var MAX_MESSAGE_BYTES = 8 * 1024 * 1024;
var MAX_FRAGMENTS = 1024;
var PIECE_BYTES = 4096;
function socketScheme(url) {
  let protocol;
  try {
    protocol = new URL(url).protocol;
  } catch {
    return null;
  }
  if (protocol === "wss:" || protocol === "https:") return true;
  return protocol === "ws:" || protocol === "http:" ? false : null;
}
var GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
function closeCodeOnWire(c) {
  return c >= 1e3 && c <= 1003 || c >= 1007 && c <= 1014 || c >= 3e3 && c <= 4999;
}
var SnoteSocket = class {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  CONNECTING = 0;
  OPEN = 1;
  CLOSING = 2;
  CLOSED = 3;
  readyState = 0;
  onopen = null;
  onmessage = null;
  onclose = null;
  onerror = null;
  listeners = [];
  req = null;
  sock = null;
  chunks = [];
  have = 0;
  parts = null;
  // the fragments of a text message being assembled
  partBytes = 0;
  closeCode = 1006;
  closeReason = "";
  opened = false;
  closeSeen = false;
  // the server's close frame has arrived: nothing after it is read (RFC 6455 5.5.2)
  pongBytes = 0;
  // pong bytes written and not yet handed to the kernel
  closeGraceMs;
  // #625: how long a closing socket waits for the server to end TCP
  grace = null;
  // armed by the server's close frame, cleared by finish()
  constructor(url, headers, agent, closeGraceMs = CLOSE_GRACE_MS) {
    this.closeGraceMs = closeGraceMs;
    const tls = socketScheme(url);
    if (tls === null) {
      setImmediate(() => this.finish("not a websocket url"));
      return;
    }
    const u = new URL(url);
    const key = randomBytes(16).toString("base64");
    const accept = createHash2("sha1").update(key + GUID).digest("base64");
    const opts = {
      hostname: u.hostname.replace(/^\[|\]$/g, ""),
      port: u.port || (tls ? 443 : 80),
      path: u.pathname + u.search,
      method: "GET",
      agent,
      headers: { ...headers, Upgrade: "websocket", Connection: "Upgrade", "Sec-WebSocket-Version": "13", "Sec-WebSocket-Key": key }
    };
    this.req = tls ? https.request(opts) : http.request(opts);
    this.req.on("error", (e) => this.finish(e.message));
    this.req.on("close", () => {
      if (!this.sock) this.finish("closed before the connection was established");
    });
    this.req.on("response", (res) => {
      res.destroy();
      this.finish(`unexpected server response: ${res.statusCode}`);
    });
    this.req.on("upgrade", (res, sock, head) => {
      this.sock = sock;
      sock.on("close", () => this.finish(this.closeCode === 1006 ? "connection closed" : null));
      sock.on("error", () => sock.destroy());
      const h = res.headers;
      if (this.readyState !== this.CONNECTING || res.statusCode !== 101 || String(h.upgrade).toLowerCase() !== "websocket" || !String(h.connection).split(",").some((t) => t.trim().toLowerCase() === "upgrade") || h["sec-websocket-accept"] !== accept || h["sec-websocket-extensions"] !== void 0 || h["sec-websocket-protocol"] !== void 0) {
        sock.destroy();
        return;
      }
      sock.setNoDelay(true);
      this.readyState = this.OPEN;
      this.opened = true;
      sock.on("data", (d) => this.receive(d));
      this.emit({ type: "open" });
      if (head.length > 0 && this.readyState === this.OPEN) this.receive(head);
    });
    this.req.end();
  }
  addEventListener(type, fn) {
    this.listeners.push({ type, fn });
  }
  removeEventListener(type, fn) {
    this.listeners = this.listeners.filter((l) => l.type !== type || l.fn !== fn);
  }
  send(data) {
    if (this.readyState !== this.OPEN || !this.sock) throw new Error("cannot send: the socket is not open");
    this.frame(1, Buffer.from(String(data), "utf8"));
  }
  close(code, reason) {
    if (this.readyState === this.CLOSING || this.readyState === this.CLOSED) return;
    if (this.readyState === this.CONNECTING || !this.sock) {
      this.readyState = this.CLOSING;
      this.req?.destroy();
      if (this.sock) this.sock.destroy();
      return;
    }
    this.readyState = this.CLOSING;
    const said = Buffer.from(reason ?? "", "utf8");
    const why = said.length <= 123 ? said : Buffer.alloc(0);
    const body = Buffer.alloc(2 + why.length);
    body.writeUInt16BE(code !== void 0 && closeCodeOnWire(code) ? code : 1e3, 0);
    why.copy(body, 2);
    this.frame(8, body);
  }
  emit(event) {
    const own = this[`on${event.type}`];
    if (typeof own === "function") own.call(this, event);
    for (const l of this.listeners.slice()) if (l.type === event.type) l.fn.call(this, event);
  }
  /** Ends the socket once: `error` first when the attempt never opened (#632 reads it as a failed attempt), then `close`. */
  finish(error) {
    if (this.readyState === this.CLOSED) return;
    this.readyState = this.CLOSED;
    if (this.grace) clearTimeout(this.grace);
    this.sock?.destroy();
    this.chunks = [];
    this.parts = null;
    if (error !== null && !this.opened) this.emit({ type: "error", message: error });
    this.emit({ type: "close", code: this.closeCode, reason: this.closeReason });
    this.listeners = [];
  }
  /** A protocol error from the server: drop the connection at once (fail closed). */
  fail(code) {
    this.closeCode = 1006;
    this.sock?.destroy();
    this.finish(`protocol error ${code}`);
  }
  frame(opcode, payload, pong = false) {
    const n = payload.length;
    const head = Buffer.alloc(n < 126 ? 6 : n < 65536 ? 8 : 14);
    head[0] = 128 | opcode;
    if (n < 126) head[1] = 128 | n;
    else if (n < 65536) {
      head[1] = 128 | 126;
      head.writeUInt16BE(n, 2);
    } else {
      head[1] = 128 | 127;
      head.writeUInt32BE(0, 2);
      head.writeUInt32BE(n, 6);
    }
    const mask = randomBytes(4);
    mask.copy(head, head.length - 4);
    const body = Buffer.allocUnsafe(n);
    for (let i = 0; i < n; i++) body[i] = payload[i] ^ mask[i & 3];
    if (!this.sock) return;
    const bytes = Buffer.concat([head, body]);
    if (!pong) return void this.sock.write(bytes);
    this.pongBytes += bytes.length;
    this.sock.write(bytes, () => {
      this.pongBytes -= bytes.length;
    });
  }
  peek(n) {
    let out = this.chunks[0];
    for (let i = 1; out.length < n && i < this.chunks.length; i++) out = Buffer.concat([out, this.chunks[i]]);
    return out.subarray(0, n);
  }
  take(n) {
    const out = Buffer.allocUnsafe(n);
    let at = 0;
    while (at < n) {
      const c = this.chunks[0];
      const k = Math.min(c.length, n - at);
      c.copy(out, at, 0, k);
      at += k;
      if (k === c.length) this.chunks.shift();
      else this.chunks[0] = c.subarray(k);
    }
    this.have -= n;
    return out;
  }
  receive(data) {
    if (this.closeSeen) return;
    const last = this.chunks[this.chunks.length - 1];
    if (last !== void 0 && last.length < PIECE_BYTES && data.length < PIECE_BYTES) this.chunks[this.chunks.length - 1] = Buffer.concat([last, data]);
    else this.chunks.push(data);
    this.have += data.length;
    while (this.sock && this.have >= 2 && (this.readyState === this.OPEN || this.readyState === this.CLOSING)) {
      const h = this.peek(Math.min(this.have, 10));
      const fin = (h[0] & 128) !== 0;
      const opcode = h[0] & 15;
      let len = h[1] & 127;
      let at = 2;
      if ((h[0] & 112) !== 0 || (h[1] & 128) !== 0) return this.fail(1002);
      if (len === 126) {
        if (h.length < 4) return;
        len = h.readUInt16BE(2);
        at = 4;
      } else if (len === 127) {
        if (h.length < 10) return;
        if (h.readUInt32BE(2) !== 0) return this.fail(1009);
        len = h.readUInt32BE(6);
        at = 10;
      }
      if (opcode >= 8 ? opcode > 10 || !fin || len > 125 : opcode > 2) return this.fail(1002);
      if (opcode === 2) return this.fail(1003);
      if (opcode < 8 && this.partBytes + len > MAX_MESSAGE_BYTES) return this.fail(1009);
      if (this.have < at + len) return;
      this.take(at);
      const payload = this.take(len);
      if (opcode === 9) {
        if (this.pongBytes > MAX_MESSAGE_BYTES) return this.fail(1008);
        this.frame(10, payload, true);
      } else if (opcode === 8) {
        if (payload.length === 1) return this.fail(1002);
        const code = payload.length >= 2 ? payload.readUInt16BE(0) : 1005;
        if (payload.length >= 2 && !closeCodeOnWire(code)) return this.fail(1002);
        if (!isUtf8(payload.subarray(2))) return this.fail(1007);
        this.closeCode = code;
        this.closeReason = payload.subarray(2).toString("utf8");
        this.closeSeen = true;
        this.chunks = [];
        this.have = 0;
        if (this.readyState === this.OPEN) {
          this.readyState = this.CLOSING;
          this.frame(8, payload.subarray(0, 2));
        }
        this.sock.end();
        this.grace = setTimeout(() => this.sock?.destroy(), this.closeGraceMs);
        this.grace.unref();
        return;
      } else if (opcode !== 10) {
        if (opcode === 0 === (this.parts === null)) return this.fail(1002);
        const parts = this.parts ?? [];
        if (parts.length >= MAX_FRAGMENTS) return this.fail(1009);
        parts.push(payload);
        this.partBytes += len;
        this.parts = parts;
        if (fin) {
          const text = Buffer.concat(parts);
          this.parts = null;
          this.partBytes = 0;
          if (!isUtf8(text)) return this.fail(1007);
          this.emit({ type: "message", data: text.toString("utf8") });
        }
      }
    }
  }
};

// src/core/stale-reconnect.ts
var STALE_RECONNECT_MS = 3e4;
var JUMP_MS = 5e3;
function installStaleReconnect(client, store, staleMs = STALE_RECONNECT_MS) {
  const c = client;
  const stale = () => connectionWord(store.getState().simperium, hasOpenSocket()) === "stale";
  let since;
  let wall = Date.now();
  let mono = performance.now();
  const reconnect = () => {
    since = void 0;
    publishProblem("sync connection went quiet, reconnecting");
    c.disconnect();
    return true;
  };
  const tick = setInterval(() => {
    if (c.reconnect === false) return clearInterval(tick);
    const now = performance.now();
    const jumped = Date.now() - wall - (now - mono) > JUMP_MS;
    wall = Date.now();
    mono = now;
    if (jumped && hasOpenSocket()) return void reconnect();
    if (!stale()) return void (since = void 0);
    since ??= now;
    if (now - since >= staleMs) reconnect();
  }, Math.min(1e3, staleMs / 4));
  tick.unref();
  return () => c.reconnect !== false && stale() && reconnect();
}

// src/core/simperium-revision-cache-fix.ts
var import_channel = __toESM(require_channel(), 1);
function usableCache() {
  const cache = import_channel.revisionCache;
  return cache instanceof Map ? cache : void 0;
}
function dropVersionsOf(id) {
  const cache = usableCache();
  if (!cache) {
    return;
  }
  const prefix = `${id}.`;
  for (const key of [...cache.keys()]) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
    }
  }
}
function installSimperiumRevisionCacheFix(client) {
  if (!usableCache()) {
    return;
  }
  const withBuckets = client ?? { buckets: [] };
  for (const bucket of withBuckets.buckets ?? []) {
    const channel = bucket?.channel;
    if (!channel || typeof channel.getRevisions !== "function") {
      continue;
    }
    if (channel.getRevisions.__revisionCacheFix) {
      continue;
    }
    const original = channel.getRevisions.bind(channel);
    const wrapped = (id) => original(id).then(
      (result) => {
        dropVersionsOf(id);
        return result;
      },
      (error) => {
        dropVersionsOf(id);
        throw error;
      }
    );
    wrapped.__revisionCacheFix = true;
    channel.getRevisions = wrapped;
  }
}

// src/core/simperium-local-queue-fix.ts
var bare = (m) => m && Object.getPrototypeOf(m) !== null ? Object.assign(/* @__PURE__ */ Object.create(null), m) : m;
function installSimperiumLocalQueueFix(client) {
  for (const b of client?.buckets ?? []) {
    const lq = b?.channel?.localQueue;
    const orig = lq?.queue;
    if (!lq || typeof orig !== "function" || orig.fixed) continue;
    lq.queues = bare(lq.queues);
    lq.sent = bare(lq.sent);
    const nq = b?.channel?.networkQueue;
    if (nq) nq.queues = bare(nq.queues);
    const fn = function(c) {
      orig.call(this, c);
      const q = this.queues?.[c.id];
      if (q && q.length > 1) q.splice(0, q.length, q.find((x) => x.type === "remove") ?? q[q.length - 1]);
    };
    fn.fixed = true;
    lq.queue = fn;
  }
}

// src/core/store.ts
var baseReducer = (0, import_redux4.combineReducers)({
  data: reducer_default,
  ui: reducer_default2,
  settings: reducer_default3,
  simperium: simperiumReducer,
  browser: (state = { windowWidth: 1024, windowHeight: 768, systemTheme: "light" }) => state
});
var rootReducer = (state, action) => {
  if (action.type === "TAG_BUCKET_UPDATE" || action.type === "REMOTE_TAG_UPDATE") {
    const tag = action.tag;
    if (!tag || typeof tag.name !== "string" || tag.name === "") {
      return state;
    }
  }
  const next = baseReducer(state, action);
  const wasOpen = state?.ui?.showRevisions === true;
  if (wasOpen && !next.ui?.showRevisions && (next.data?.noteRevisions?.size ?? 0) > 0) {
    return { ...next, data: { ...next.data, noteRevisions: /* @__PURE__ */ new Map() } };
  }
  if (action.type === "LOAD_REVISIONS") {
    if (wasOpen && state?.ui?.openedNote !== action.noteId) {
      return { ...next, data: { ...next.data, noteRevisions: state.data.noteRevisions } };
    }
    if (next.data.noteRevisions.size > 1) {
      const keep = next.data.noteRevisions.get(action.noteId);
      return { ...next, data: { ...next.data, noteRevisions: /* @__PURE__ */ new Map([[action.noteId, keep]]) } };
    }
  }
  return next;
};
var fillTags = (n) => Array.isArray(n.tags) && Array.isArray(n.systemTags) ? n : { ...n, tags: Array.isArray(n.tags) ? n.tags : [], systemTags: Array.isArray(n.systemTags) ? n.systemTags : [] };
var mendWrite = (cur, t) => {
  const n = t.endsWith(cur) ? t.length - cur.length : t.length;
  return t.slice(0, n).replace(new RegExp("\\p{Cs}", "gu"), "\uFFFD") + t.slice(n);
};
var mendMiddleware = (api) => (next) => (action0) => {
  const action = action0.note ? { ...action0, note: fillTags(action0.note) } : action0;
  const a = action;
  if (takeHandedOff(api.getState, a.type, a.noteId, a.note?.content)) return action;
  const key = a.changes ? "changes" : "note";
  const text = a[key]?.content;
  if (/^(EDIT|CREATE|IMPORT|RESTORE)_NOTE/.test(a.type) && typeof text === "string") {
    const content = mendWrite(api.getState().data.notes.get(a.noteId)?.content ?? "", text);
    if (content !== text) return next({ ...a, [key]: { ...a[key], content } });
  }
  return next(action);
};
function makeStore(opts = {}) {
  let middleware = (0, import_redux4.applyMiddleware)(mendMiddleware);
  let stopSync;
  let client;
  const armAuthWatchdog = (c) => {
    client = c;
    installSimperiumAuthWatchdog(c, opts.sync?.authWatchdogMs ?? 1e4);
  };
  if (opts.sync && !opts.stubClient) {
    startConnectSession();
    const logoutCallback = opts.sync.onLogout ? opts.sync.onLogout : () => {
      if (stopSync) stopSync();
    };
    const syncMiddleware = initSimperium(
      opts.sync.appId,
      logoutCallback,
      opts.sync.token,
      opts.sync.username,
      // pass onClient so the middleware hands us the constructed client (T80)
      { ...snoteSocketOptions, ...opts.sync.clientOptions, onClient: (c) => {
        client = c;
        installSimperiumAuthWatchdog(c, opts.sync.authWatchdogMs ?? 1e4);
      } },
      opts.sync.ghostStoreProvider,
      opts.sync.noteEditDelayMs
    );
    middleware = (0, import_redux4.applyMiddleware)(mendMiddleware, syncMiddleware);
  }
  const preloadedBase = opts.preloadedState || {};
  preloadedBase.data?.notes?.forEach((n, id, m) => m.set(id, fillTags(n)));
  const preloaded = opts.sync && !opts.stubClient && !preloadedBase.simperium ? { ...preloadedBase, simperium: { ...initialState, tracking: true } } : preloadedBase;
  const enhancedStore = (0, import_redux4.createStore)(rootReducer, preloaded, middleware);
  opts = { ...opts, preloadedState: void 0 };
  const store = enhancedStore;
  if (opts.sync && !opts.stubClient) {
    store.stopSync = () => {
      store.dispatch({ type: "LOGOUT" });
    };
    store.forceSync = () => {
      const steps = [];
      for (const bucket of client?.buckets ?? []) {
        const channel = bucket.channel;
        steps.push(
          Promise.resolve().then(() => channel?.store?.getChangeVersion?.()).then((cv) => {
            if (cv) {
              try {
                channel?.sendChangeVersionRequest?.(cv);
              } catch {
              }
            }
            return null;
          }, (err) => problemText("force sync failed", err))
        );
      }
      const noteBucket = (client?.buckets ?? []).find(
        (b) => b?.name === "note"
      );
      const pending = Object.keys(store.getState().simperium.pendingNotes);
      for (const id of pending) {
        try {
          steps.push(
            Promise.resolve(noteBucket?.touch?.(id)).then(
              () => null,
              (err) => problemText("could not re-send a pending note", err)
            )
          );
        } catch {
        }
      }
      void Promise.all(steps).then((texts) => {
        const failed = texts.filter((t) => t !== null);
        if (failed.length > 0) {
          publishProblem(
            `force sync: ${failed.length} step(s) failed (${failed[0]})`
          );
        }
      });
    };
    installSimperiumVersionFix(client);
    installSimperiumReconnectFix(client);
    installSimperiumStaleDeleteFix(client, store);
    installSimperiumRemovedNoteFix(client);
    installSimperiumRevisionCacheFix(client);
    installSimperiumLocalQueueFix(client);
    store.reconnectIfStale = installStaleReconnect(client, store, opts.sync.staleReconnectMs);
    store.client = client;
  }
  return store;
}

// src/core/ghost-store.ts
import { readFileSync as readFileSync4, existsSync as existsSync3 } from "node:fs";
import { join as join8 } from "node:path";
var COALESCE_WINDOW_MS = 100;
var logoutSweeps = 0;
function endGhostWrites() {
  logoutSweeps += 1;
}
var FileGhostStore = class {
  dir;
  filePath;
  cv;
  ghosts;
  // coalescing state.
  lastWrite = 0;
  timer = null;
  _dirExists = false;
  // OMARCHY: boundary cast
  sweepsAtStart = logoutSweeps;
  constructor(dir, bucketName) {
    this.dir = dir;
    this.filePath = join8(dir, `ghosts-${bucketName}.json`);
    this.cv = "";
    this.ghosts = /* @__PURE__ */ new Map();
    this._dirExists = existsSync3(this.dir);
    if (existsSync3(this.filePath)) {
      try {
        const raw = readFileSync4(this.filePath, "utf8");
        const file = JSON.parse(raw);
        if (file.version !== 1) {
          return;
        }
        this.cv = file.cv ?? "";
        for (const entry of file.ghosts) {
          this.ghosts.set(entry.key, {
            key: entry.key,
            version: entry.version,
            data: entry.data
          });
        }
      } catch {
      }
    }
  }
  persist() {
    if (this.sweepsAtStart !== logoutSweeps) return;
    if (!existsSync3(this.dir)) {
      if (this._dirExists) {
        return;
      }
      secureMkdir(this.dir);
      this._dirExists = true;
    }
    const file = {
      version: 1,
      cv: this.cv,
      ghosts: Array.from(this.ghosts.values()).map((g) => ({
        key: g.key,
        version: g.version,
        data: g.data
      }))
    };
    secureWriteFileSync(this.filePath, JSON.stringify(file));
    this._dirExists = true;
  }
  // write everything now, cancelling any delayed write.
  writeNow() {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    try {
      this.persist();
      this.lastWrite = Date.now();
    } catch (err) {
      publishProblem(problemText("could not save sync state", err));
    }
  }
  getChangeVersion() {
    return Promise.resolve(this.cv);
  }
  setChangeVersion(version) {
    this.cv = version;
    this.writeNow();
    return Promise.resolve();
  }
  get(entityId) {
    const ghost = this.ghosts.get(entityId);
    if (ghost) {
      return Promise.resolve(ghost);
    }
    return Promise.resolve({ key: entityId, version: 0, data: {} });
  }
  put(entityId, version, data) {
    const ghost = { key: entityId, version, data };
    this.ghosts.set(entityId, ghost);
    if (this.timer === null) {
      if (Date.now() - this.lastWrite >= COALESCE_WINDOW_MS) {
        this.writeNow();
      } else {
        this.timer = setTimeout(() => {
          this.timer = null;
          try {
            if (existsSync3(this.filePath)) {
              this.persist();
              this.lastWrite = Date.now();
            }
          } catch {
          }
        }, COALESCE_WINDOW_MS);
        this.timer.unref();
      }
    }
    return Promise.resolve(ghost);
  }
  remove(entityId) {
    const ghost = this.ghosts.get(entityId);
    this.ghosts.delete(entityId);
    this.writeNow();
    return Promise.resolve(ghost ?? { key: entityId, version: 0, data: {} });
  }
  eachGhost(iterator) {
    this.ghosts.forEach((ghost) => iterator(ghost));
  }
  flush() {
    this.writeNow();
    return Promise.resolve();
  }
};

// src/core/signal-flush.ts
function flushOnSignal(proc, unmount, flush) {
  const stop = () => {
    proc.off("SIGHUP", onHup);
    proc.off("SIGTERM", onTerm);
  };
  const listener2 = (sig) => () => {
    stop();
    try {
      unmount();
    } catch {
    }
    try {
      flush();
    } catch {
    }
    proc.kill(proc.pid, sig);
  };
  const onHup = listener2("SIGHUP");
  const onTerm = listener2("SIGTERM");
  proc.prependListener("SIGHUP", onHup);
  proc.prependListener("SIGTERM", onTerm);
  return stop;
}

// src/core/unsynced.ts
import * as fs3 from "node:fs";
import * as path2 from "node:path";
var UNSYNCED_FILE = "unsynced.json";
var UNSYNCED_NOTES_FILE = "unsynced-notes.json";
function loadUnsynced(dir) {
  const filePath = path2.join(dir, UNSYNCED_FILE);
  if (!fs3.existsSync(filePath)) {
    return idRecord();
  }
  try {
    const parsed = JSON.parse(fs3.readFileSync(filePath, "utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return idRecord();
    }
    const record = idRecord();
    for (const [id, date] of Object.entries(parsed)) {
      if (typeof date !== "number" || !Number.isFinite(date)) {
        return idRecord();
      }
      record[id] = date;
    }
    return record;
  } catch {
    return idRecord();
  }
}
function loadUnsyncedNotes(dir) {
  try {
    const parsed = JSON.parse(fs3.readFileSync(path2.join(dir, UNSYNCED_NOTES_FILE), "utf8"));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? Object.assign(idRecord(), Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v?.content === "string" && Number.isFinite(Number(v.modificationDate)) && v.modificationDate !== "" && v.modificationDate !== null))) : idRecord();
  } catch {
    return idRecord();
  }
}
function overlayUnsyncedNotes(preloaded, record, saved) {
  const notes2 = preloaded?.data?.notes;
  if (!preloaded || !notes2) {
    return preloaded;
  }
  let next;
  for (const [id, note] of Object.entries(saved)) {
    const recorded = record[id];
    const date = Number(note?.modificationDate);
    if (recorded !== void 0 && date < Number(recorded)) {
      continue;
    }
    const have = notes2.get(id);
    if (have !== void 0 && Number(have.modificationDate) >= date) {
      continue;
    }
    next ??= new Map(notes2);
    next.set(id, note);
  }
  return next ? { ...preloaded, data: { ...preloaded.data, notes: next } } : preloaded;
}
var writeJson = (dir, name, value) => {
  const filePath = path2.join(dir, name);
  try {
    secureMkdir(dir);
    secureWriteFileSync(filePath, JSON.stringify(value));
  } catch {
  }
};
var snapshot = (state) => {
  const found = /* @__PURE__ */ new Map();
  for (const id of Object.keys(state.simperium.pendingNotes)) {
    found.set(id, state.data.notes.get(id)?.modificationDate);
  }
  return found;
};
var recordEquals = (a, b) => {
  const aIds = Object.keys(a);
  if (aIds.length !== Object.keys(b).length) {
    return false;
  }
  return aIds.every((id) => Object.prototype.hasOwnProperty.call(b, id) && a[id] === b[id]);
};
function trackUnsynced(store, dir, stateBroken = false) {
  let stateGood = !stateBroken;
  let lastNotes = store.getState().data.notes;
  let carried = loadUnsynced(dir);
  let written = { ...carried };
  let savedNotes = loadUnsyncedNotes(dir);
  const seenPending = /* @__PURE__ */ new Set();
  const build = (snap) => {
    const next = idRecord();
    for (const [id, date] of Object.entries(carried)) {
      if (snap.has(id)) {
        seenPending.add(id);
        next[id] = snap.get(id);
      } else if (!seenPending.has(id) && store.getState().data.notes.has(id)) {
        next[id] = date;
      }
    }
    for (const [id, date] of snap) {
      if (date !== void 0) {
        next[id] = date;
      }
    }
    return next;
  };
  let stopped = false;
  const onStoreChange = () => {
    if (stopped) return;
    const prevNotes = lastNotes;
    lastNotes = store.getState().data.notes;
    const next = build(snapshot(store.getState()));
    if (recordEquals(next, written)) {
      return;
    }
    written = next;
    const notesNow = store.getState().data.notes;
    const keep = idRecord();
    for (const [id, date] of Object.entries(written)) {
      const note = notesNow.get(id);
      if (note !== void 0 && Number(note.modificationDate) === date) {
        keep[id] = note;
      } else if (savedNotes[id] !== void 0 && Number(savedNotes[id].modificationDate) === date) {
        keep[id] = savedNotes[id];
      }
    }
    savedNotes = keep;
    const back = Object.keys(written).some((id) => Number(notesNow.get(id)?.modificationDate) < Number(prevNotes.get(id)?.modificationDate));
    if (!stateGood || back || !fs3.existsSync(path2.join(dir, "state.json"))) {
      try {
        saveState(store.getState(), dir);
        stateGood = true;
      } catch {
      }
    }
    writeJson(dir, UNSYNCED_NOTES_FILE, savedNotes);
    writeJson(dir, UNSYNCED_FILE, written);
  };
  const unsubscribe = store.subscribe(onStoreChange);
  const settle = () => {
    const pending = new Set(snapshot(store.getState()).keys());
    for (const id of Object.keys(carried)) {
      if (!pending.has(id)) {
        delete carried[id];
      }
    }
    onStoreChange();
  };
  return { stop: () => {
    stopped = true;
    unsubscribe();
  }, settle };
}
function isUnsyncedCopy(record, id, note) {
  const recorded = record[id];
  return recorded !== void 0 && Number(note?.modificationDate) === Number(recorded);
}

// src/core/ghost-restore.ts
function restoreNotesFromGhosts(store, ghosts, unsynced = {}) {
  const restored = [];
  ghosts.eachGhost(({ key, data }) => {
    const note = data;
    if (!note || typeof note.content !== "string") {
      return;
    }
    const held2 = store.getState().data.notes.get(key);
    if (held2) {
      if (isUnsyncedCopy(unsynced, key, held2)) {
        return;
      }
      const ghostDate = Number(note.modificationDate);
      const heldDate = Number(held2.modificationDate);
      if (!(ghostDate > heldDate)) {
        return;
      }
    }
    store.dispatch({
      type: "REMOTE_NOTE_UPDATE",
      noteId: key,
      note: data
    });
    restored.push(key);
  });
  return restored;
}

// src/core/requeue.ts
var mendTags = (d) => ({ ...d, tags: Array.isArray(d.tags) ? d.tags : [], systemTags: Array.isArray(d.systemTags) ? d.systemTags : [] });
var mendGhost = (ghosts) => ({
  get: async (id) => {
    const r = await ghosts.get(id);
    const d = r.data;
    return d ? { ...r, data: mendTags(d) } : r;
  }
});
async function unsyncedNoteIds2(notes2, ghosts, unsynced = {}) {
  ghosts = mendGhost(ghosts);
  const result = [];
  for (const [id, note] of notes2) {
    const g = (await ghosts.get(id)).data;
    if (!g || !g.modificationDate) {
      result.push(id);
      continue;
    }
    if (isUnsyncedCopy(unsynced, id, note) && !noteFieldsEqual(note, g)) {
      result.push(id);
      continue;
    }
    if (!notesAreEqual(note, g) && note.modificationDate > g.modificationDate) {
      result.push(id);
    }
  }
  return result;
}
var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
var asSet = (items) => new Set(items);
var SET_FIELDS = /* @__PURE__ */ new Set(["tags", "systemTags"]);
var tagKey = (item) => tagHashOf(item);
var hashable = (item) => {
  try {
    tagKey(item);
    return true;
  } catch {
    return false;
  }
};
var tagList = (value) => Array.isArray(value) ? value.filter((item) => typeof item === "string" && hashable(item)) : [];
function mergeSet(into, from, to) {
  const a = tagList(from).map(tagKey);
  const b = tagList(to).map(tagKey);
  const seen2 = [];
  const out = [];
  for (const item of tagList(into)) {
    const key = tagKey(item);
    if (a.includes(key) && !b.includes(key) || seen2.includes(key)) continue;
    seen2.push(key);
    out.push(item);
  }
  for (const item of tagList(to)) {
    const key = tagKey(item);
    if (a.includes(key) || seen2.includes(key)) continue;
    seen2.push(key);
    out.push(item);
  }
  return out;
}
function sessionSet(into, held2, server, now) {
  const h = tagList(held2).map(tagKey);
  const s = tagList(server).map(tagKey);
  const n = tagList(now).map(tagKey);
  const out = tagList(into).filter((item) => {
    const key = tagKey(item);
    return n.includes(key) || !h.includes(key) || !s.includes(key);
  });
  const seen2 = out.map(tagKey);
  for (const item of tagList(now)) {
    const key = tagKey(item);
    if (h.includes(key) || s.includes(key) || seen2.includes(key)) continue;
    seen2.push(key);
    out.push(item);
  }
  return out;
}
function withSessionChanges(note, held2, current2, now) {
  const newest = Math.max(Number(held2.modificationDate) || 0, Number(current2.modificationDate) || 0);
  if (!(Number(now.modificationDate) > newest)) return note;
  const merged = { ...note };
  for (const key of Object.keys(held2)) {
    if (key === "content" || key === "modificationDate") continue;
    const k = key;
    if (SET_FIELDS.has(key)) merged[key] = sessionSet(merged[key], held2[k], current2[k], now[k]);
    else if (!same(now[k], held2[k]) && !same(now[k], current2[k])) merged[key] = now[k];
  }
  return merged;
}
function noteFieldsEqual(a, b) {
  return a.content === b.content && !!a.deleted === !!b.deleted && asSet(a.tags).size === asSet(b.tags ?? []).size && [...a.tags].every((tag) => asSet(b.tags ?? []).has(tag)) && asSet(a.systemTags).size === asSet(b.systemTags ?? []).size && [...a.systemTags].every((tag) => asSet(b.systemTags ?? []).has(tag));
}
function rebaseOfflineEdit(base, local, current2, notify = true) {
  const merged = { ...current2 };
  for (const key of Object.keys(local)) {
    if (key === "content") continue;
    const k = key;
    if (SET_FIELDS.has(key)) merged[key] = mergeSet(merged[key], base[k], local[k]);
    else if (!same(local[k], base[k])) merged[key] = local[k];
  }
  const kept = mergeKeepingText(String(base.content ?? ""), String(local.content ?? ""), String(current2.content ?? ""));
  if (kept.conflict && notify) publishProblem(`kept both versions of ${sanitizeForTerminal(kept.content.split("\n").find((line) => line.trim()) ?? "").trim().slice(0, 60)}`);
  merged.content = kept.content;
  merged.modificationDate = Math.max(Number(local.modificationDate) || 0, Date.now() / 1e3);
  return merged;
}
function handOff(h, current2, now, offlineCopy, pending, notify = true) {
  const { base, local: heldLocal } = h;
  if (!h.hadGhost) {
    if (current2.modificationDate) {
      return !noteFieldsEqual(heldLocal, current2) && heldLocal.modificationDate > current2.modificationDate ? heldLocal : null;
    }
    return heldLocal;
  }
  if (!now) return null;
  if (now.content !== heldLocal.content && now.content !== current2.content) return null;
  const offline = String((offlineCopy ?? heldLocal).content ?? "");
  const baseText = String(base.content ?? "");
  const currentText = String(current2.content ?? "");
  if (offline !== baseText && heldBase(baseText, offline, currentText) === offline) return null;
  const mergeBase = { ...base, content: heldBase(baseText, String(heldLocal.content ?? ""), currentText) };
  const note = withSessionChanges(rebaseOfflineEdit(mergeBase, heldLocal, current2, notify), heldLocal, current2, now);
  if (same({ ...note, modificationDate: 0 }, { ...current2, modificationDate: 0 })) return null;
  if (pending && noteFieldsEqual(note, now)) return null;
  return note;
}
async function requeueUnsynced(store, ghosts, whenCaughtUp, unsynced = {}, loadedNotes, saveNow) {
  ghosts = mendGhost(ghosts);
  const notes2 = store.getState().data.notes;
  const ids = await unsyncedNoteIds2(notes2, ghosts, unsynced);
  const held2 = [];
  for (const id of ids) {
    let note = store.getState().data.notes.get(id);
    if (!note) continue;
    const content = mendOwn("", note.content ?? "");
    if (content !== note.content) {
      note = { ...note, content };
      store.dispatch({ type: "REMOTE_NOTE_UPDATE", noteId: id, note });
    }
    const base = (await ghosts.get(id)).data;
    if (whenCaughtUp) {
      holdId(store, id);
      held2.push({
        id,
        base: base ?? {},
        local: note,
        hadGhost: Boolean(base && base.modificationDate)
      });
      continue;
    }
    store.dispatch({
      type: "IMPORT_NOTE_WITH_ID",
      noteId: id,
      note
    });
  }
  if (held2.length > 0 && whenCaughtUp) {
    const client = store.client;
    const holdBucket = client?.buckets?.find((b) => b?.name === "note");
    holdBucket?.beforeNetworkChange?.((id, data, base) => {
      const h = held2.find((x) => x.id === id);
      const cur = store.getState().data.notes.get(id);
      if (!h || !(same(cur, h.local) || h.mine && same(cur, h.mine))) return null;
      h.mine = void 0;
      if (saveNow && data && typeof data === "object") {
        try {
          const state = store.getState();
          const server = mendTags(data);
          const merged = handOff(h, server, h.local, loadedNotes?.get(h.id), false, false);
          const note = merged && { ...merged, content: mendWrite(String(server.content ?? ""), String(merged.content ?? "")), modificationDate: h.local.modificationDate };
          saveNow({ ...state, data: { ...state.data, notes: new Map(state.data.notes).set(h.id, note ?? server) } });
          if (note) {
            store.dispatch({ type: "REMOTE_NOTE_UPDATE", noteId: h.id, note });
            h.mine = store.getState().data.notes.get(h.id);
            markHandedOff(store.getState, h.id, String(server.content ?? ""));
          }
        } catch {
        }
      }
      return base;
    });
    await whenCaughtUp();
    let done = 0;
    try {
      for (const h of held2) {
        const current2 = (await ghosts.get(h.id)).data ?? h.base;
        const inStore = store.getState().data.notes.get(h.id);
        const now = h.mine && same(inStore, h.mine) ? h.local : inStore;
        const note = handOff(h, current2, now, loadedNotes?.get(h.id), Object.hasOwn(store.getState().simperium.pendingNotes, h.id));
        if (note) store.dispatch({ type: "IMPORT_NOTE_WITH_ID", noteId: h.id, note });
        done++;
      }
    } finally {
      keepUnsent(store, held2.slice(done).map((h) => h.id));
      releaseAll(store);
      holdBucket?.beforeNetworkChange?.(null);
      store.dispatch({ type: "HELD_RELEASED" });
    }
  }
  return ids;
}

// src/core/own-echoes.ts
var import_change2 = __toESM(require_change(), 1);

// src/core/sent-changes.ts
import * as fs4 from "node:fs";
import * as path3 from "node:path";
var SENT_CHANGES_FILE = "sent-changes.json";
function loadSentChanges(dir) {
  const filePath = path3.join(dir, SENT_CHANGES_FILE);
  if (!fs4.existsSync(filePath)) {
    return idRecord();
  }
  try {
    const parsed = JSON.parse(fs4.readFileSync(filePath, "utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return idRecord();
    }
    const record = idRecord();
    for (const [id, ccid] of Object.entries(parsed)) {
      if (typeof ccid !== "string") {
        continue;
      }
      record[id] = ccid;
    }
    return record;
  } catch {
    return idRecord();
  }
}
var writeRecord = (dir, record) => {
  const filePath = path3.join(dir, SENT_CHANGES_FILE);
  try {
    secureMkdir(dir);
    secureWriteFileSync(filePath, JSON.stringify(record));
  } catch {
  }
};
function createSentChanges(dir) {
  const loaded = loadSentChanges(dir);
  const fresh = /* @__PURE__ */ Object.create(null);
  const superseded = /* @__PURE__ */ Object.create(null);
  const current2 = () => ({ ...loaded, ...fresh });
  return {
    sent(id, ccid) {
      fresh[id] = ccid;
      if (loaded[id] !== void 0) superseded[id] = loaded[id];
      delete loaded[id];
      writeRecord(dir, current2());
    },
    acknowledged(id, ccid) {
      const record = current2();
      if (record[id] === ccid) {
        delete loaded[id];
        delete fresh[id];
      }
      writeRecord(dir, current2());
    },
    settle() {
      for (const id of Object.keys(loaded)) {
        delete loaded[id];
      }
      for (const id of Object.keys(superseded)) {
        delete superseded[id];
      }
      writeRecord(dir, current2());
    },
    echoes(data, inFlight) {
      let changes;
      try {
        changes = JSON.parse(data);
      } catch {
        return [];
      }
      if (!Array.isArray(changes)) {
        return [];
      }
      const found = [];
      for (const change of changes) {
        if (!change || typeof change !== "object" || Array.isArray(change)) {
          continue;
        }
        const id = change.id;
        if (typeof id !== "string" || "error" in change) {
          continue;
        }
        const flying = inFlight[id];
        const stale = typeof flying?.sv === "number" && flying.sv === change.sv || flying?.o === "-";
        const ccid = flying ? stale ? loaded[id] ?? superseded[id] : void 0 : loaded[id];
        if (ccid === void 0) {
          continue;
        }
        const { ccids } = change;
        if (Array.isArray(ccids) && ccids.includes(ccid)) {
          found.push({ id, ccid });
        }
      }
      return found;
    }
  };
}

// src/core/tombstones.ts
import * as fs5 from "node:fs";
import * as path4 from "node:path";
var TOMBSTONE_FILE = "tombstones.json";
function loadTombstones(dir) {
  const filePath = path4.join(dir, TOMBSTONE_FILE);
  if (!fs5.existsSync(filePath)) {
    return [];
  }
  try {
    const raw = fs5.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    for (const item of parsed) {
      if (typeof item !== "string") {
        return [];
      }
    }
    return parsed;
  } catch {
    return [];
  }
}
function saveTombstones(dir, ids) {
  const filePath = path4.join(dir, TOMBSTONE_FILE);
  secureMkdir(dir);
  secureWriteFileSync(filePath, JSON.stringify(ids));
}
function addTombstone(dir, id) {
  const list = loadTombstones(dir);
  if (!list.includes(id)) {
    list.push(id);
  }
  saveTombstones(dir, list);
}
async function tombstonesToResend(ids, ghosts) {
  const result = [];
  for (const id of ids) {
    const info = await ghosts.get(id);
    if (info.version && info.version > 0) {
      result.push(id);
    }
  }
  return result;
}
async function resendDeletions(store, dir, ghosts) {
  const ids = loadTombstones(dir);
  if (ids.length === 0) {
    return [];
  }
  const keep = await tombstonesToResend(ids, ghosts);
  saveTombstones(dir, keep);
  for (const id of keep) {
    store.dispatch({ type: "DELETE_NOTE_FOREVER", noteId: id });
  }
  return keep;
}
function trackDeletions(store, dir) {
  const originalDispatch = store.dispatch;
  store.dispatch = ((action) => {
    if (action.type === "DELETE_NOTE_FOREVER") {
      addTombstone(dir, action.noteId);
    }
    return originalDispatch(action);
  });
}
function dropTombstonedNotes(dir, loaded) {
  const ids = loadTombstones(dir);
  const notes2 = loaded?.data?.notes;
  if (!loaded || !notes2 || !ids.some((id) => notes2.has(id))) {
    return loaded;
  }
  const kept = new Map(notes2);
  for (const id of ids) {
    kept.delete(id);
  }
  const next = {
    ...loaded,
    data: { ...loaded.data, notes: kept }
  };
  try {
    saveState(next, dir);
  } catch (err) {
    publishProblem(problemText("could not save notes", err));
  }
  return next;
}

// src/core/own-echoes.ts
function trackOwnEchoes(client, dir, loadedNotes) {
  const record = createSentChanges(dir);
  let stopped = false;
  const sent = (id, ccid) => {
    if (!stopped) record.sent(id, ccid);
  };
  const acknowledged = (id, ccid) => {
    if (!stopped) record.acknowledged(id, ccid);
  };
  const buckets = client?.buckets ?? [];
  const bucket = buckets.find((b) => b?.name === "note");
  const channel = bucket?.channel ?? void 0;
  const notes2 = bucket?.store;
  const localCopy = (id) => {
    let local;
    notes2?.get(id, (_e, o) => {
      local = o?.data;
    });
    return local;
  };
  const same3 = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const notHeld = (change, ghost, alone) => {
    const keys = Object.keys(change.v ?? {});
    if (keys.length === 0) return [];
    const local = localCopy(change.id);
    try {
      const target = (0, import_change2.apply)(change.v, ghost);
      return keys.filter(
        (k) => !same3(local?.[k], target[k]) && !(alone && k === "modificationDate" && Number(local?.[k]) > Number(target[k]))
      );
    } catch {
      return void 0;
    }
  };
  const changedOnTop = (change, ghost, local) => {
    try {
      const target = (0, import_change2.apply)(change.v ?? {}, ghost);
      return Object.keys({ ...local, ...target }).some(
        (k) => k !== "modificationDate" && !same3(local[k], target[k])
      );
    } catch {
      return false;
    }
  };
  const setThisSession = (id, keys, ghost) => {
    const loaded = loadedNotes?.get(id);
    const local = localCopy(id);
    if (!loaded || !local) return false;
    const newest = Math.max(Number(loaded.modificationDate) || 0, Number(ghost.modificationDate) || 0);
    if (!(Number(local.modificationDate) > newest)) return false;
    const fields = keys.filter((k) => k !== "modificationDate");
    return fields.length > 0 && fields.every((k) => !same3(local[k], loaded[k]));
  };
  const savedOnTop = (change, keys, ghost) => {
    const loaded = loadedNotes?.get(change.id);
    const local = localCopy(change.id);
    if (!loaded || !local) return false;
    try {
      const target = (0, import_change2.apply)(change.v ?? {}, ghost);
      if (!(Number(loaded.modificationDate) > Number(target.modificationDate))) return false;
      const fields = keys.filter((k) => k !== "modificationDate");
      return fields.length > 0 && fields.every(
        (k) => k === "content" && editIncluded(String(ghost.content ?? ""), String(target.content ?? ""), String(local.content ?? ""))
      );
    } catch {
      return false;
    }
  };
  let seedEcho;
  let recordSend;
  let dropAck;
  if (channel?.message && channel.localQueue && channel.on) {
    seedEcho = (data) => {
      const inFlight = channel.localQueue.sent;
      for (const { id, ccid } of record.echoes(data, inFlight)) {
        const changes = JSON.parse(data);
        const at = changes.findIndex((c) => c?.id === id && Array.isArray(c.ccids) && c.ccids.includes(ccid));
        const change = changes[at];
        const alone = !changes.slice(at + 1).some((c) => c?.id === id);
        if (inFlight[id] !== void 0 && !alone) continue;
        let ghost;
        channel.store?.eachGhost((g) => {
          if (g.key === id) ghost = g;
        });
        const version = ghost?.version;
        if (!change || version !== void 0 && change.sv !== version) continue;
        const removing = loadTombstones(dir).includes(id);
        const keys = removing ? [] : notHeld(change, ghost?.data ?? {}, alone);
        if (keys === void 0) continue;
        const newer = keys.length > 0 && (setThisSession(id, keys, ghost?.data ?? {}) || savedOnTop(change, keys, ghost?.data ?? {}));
        if (keys.length > 0 && !newer) continue;
        const seed = { id, ccid, o: "M", v: {} };
        if (version !== void 0) seed.sv = version;
        channel.localQueue.sent[id] = seed;
        const local = localCopy(id);
        if (alone && local && !removing && changedOnTop(change, ghost?.data ?? {}, local))
          channel.localQueue.queue?.({ type: "modify", id, object: local });
      }
    };
    channel.message.prependListener("c", seedEcho);
    recordSend = (change) => {
      if (change && typeof change === "object" && change.id && change.ccid) {
        sent(change.id, change.ccid);
      }
    };
    channel.localQueue.on("send", recordSend);
    dropAck = (id, change) => {
      if (change?.ccid) {
        acknowledged(id, change.ccid);
      }
    };
    channel.on("acknowledge", dropAck);
  }
  return {
    settle: () => {
      if (!stopped) record.settle();
      loadedNotes = void 0;
    },
    stop: () => {
      stopped = true;
      if (channel?.message && seedEcho) channel.message.removeListener("c", seedEcho);
      if (channel?.localQueue && recordSend)
        channel.localQueue.removeListener("send", recordSend);
      if (channel?.on && dropAck) channel.removeListener("acknowledge", dropAck);
    }
  };
}

// src/core/simperium-tombstone-index-fix.ts
function withoutTombstoned(data, dir) {
  let page;
  try {
    page = JSON.parse(data);
  } catch {
    return data;
  }
  if (!page || typeof page !== "object" || !Array.isArray(page.index)) return data;
  const gone = new Set(loadTombstones(dir));
  if (gone.size === 0) return data;
  const index = page.index.filter((o) => !(o && typeof o.id === "string" && gone.has(o.id)));
  return index.length === page.index.length ? data : JSON.stringify({ ...page, index });
}
function installTombstoneIndexFix(client, dir) {
  const buckets = client?.buckets ?? [];
  const message = buckets.find((b) => b?.name === "note")?.channel?.message;
  if (!message || typeof message.listeners !== "function") return;
  for (const original of message.listeners("i")) {
    message.removeListener("i", original);
    message.on("i", (data) => original(withoutTombstoned(data, dir)));
  }
}

// src/core/simperium-stale-change-fix.ts
var import_change3 = __toESM(require_change(), 1);
var same2 = (a, b) => JSON.stringify(a) === JSON.stringify(b);
var empty = (d) => !d || Object.keys(d).length === 0;
function installStaleChangeFix(client) {
  for (const b of client?.buckets ?? []) {
    const ch = b?.channel;
    if (ch?.message && ch.store && !ch.staleFix) install(ch, b.store);
  }
}
function install(ch, live) {
  ch.staleFix = true;
  const records = /* @__PURE__ */ new Map();
  ch.message.prependListener("c", (frame) => {
    const now = Date.now();
    for (const [k, l] of records) if (now - l[0].at > 6e4) records.delete(k);
    try {
      for (const c of JSON.parse(frame)) {
        if (c?.o !== "M" || c.error || typeof c.sv !== "number" || typeof c.ev !== "number") continue;
        const k = c.id + "." + c.sv;
        records.set(k, [...records.get(k) ?? [], { c, at: now }]);
      }
    } catch {
    }
  });
  const out = /* @__PURE__ */ new WeakMap();
  ch.localQueue.on("send", (c) => {
    if (c.o !== "M" || out.has(c)) return;
    const r = { t: c.d, n: 0 };
    out.set(c, r);
    if (!c.d) void ch.store.get(c.id).then((g) => r.t = g?.data && (g.version ?? 0) === (c.sv ?? 0) ? (0, import_change3.apply)(c.v, g.data) : void 0).catch(() => void 0);
  });
  const put = ch.store.put.bind(ch.store);
  ch.store.put = (id, v, d) => {
    const r = out.get(ch.localQueue.sent[id]);
    if (r) r.g = d, r.n++;
    return put(id, v, d);
  };
  ch.on("acknowledge", (id, s) => {
    try {
      const { t, g, n } = out.get(s) ?? {};
      if (!t || !g || n !== 1 || same2(t, g)) return;
      const p = (0, import_change3.diff)(t, g);
      const rb = (o) => empty((0, import_change3.diff)(t, o)) ? g : (0, import_change3.apply)((0, import_change3.transform)((0, import_change3.diff)(t, o), p, t), g);
      let note = g;
      for (const q of ch.localQueue.queues[id] ?? []) if (q.object && q.type === "modify") note = q.object = rb(q.object);
      live?.get?.(id, (_e, o) => o?.data && (note = rb(o.data)));
      ch.emit("update", id, note, t, p, !!ch.isIndexing);
    } catch (f381) {
      return void f381;
    }
  });
  const send = ch.send.bind(ch);
  ch.send = (d) => {
    const m = /^e:(.+)\.(\d+)$/.exec(String(d));
    const k = m ? m[1] + "." + m[2] : "";
    const l = records.get(k);
    const fns = m ? ch.rawListeners("version." + k) : [];
    if (!l || !fns.length) return send(d);
    const { c } = l.shift();
    if (!l.length) records.delete(k);
    const fn = fns[fns.length - 1];
    ch.removeListener("version." + k, fn);
    const ask = () => (ch.once("version." + k, fn), send(d));
    void ch.store.get(c.id).then((g) => {
      if (typeof g?.version !== "number" || c.ev > g.version) return ask();
      const s = ch.localQueue.sent[c.id];
      if (s?.ccid && (c.ccids ?? []).includes(s.ccid)) {
        ch.localQueue.acknowledge(s);
        ch.emit("acknowledge", c.id, s);
      }
    }, ask);
    return void 0;
  };
  const before = ch.onBeforeNetworkChange.bind(ch);
  ch.onBeforeNetworkChange = async (id, data, base, patch) => {
    const local = await before(id, data, base, patch);
    const g = (await ch.store.get(id).catch(() => void 0))?.data;
    if (!local || !base || !g || same2(g, base) || same2(local, base)) return local;
    try {
      return fix(g, local, base);
    } catch {
      try {
        const w = wf(base);
        Object.assign(base, w);
        return fix(wf(g), wf(local), w);
      } catch {
        return local;
      }
    }
  };
}
var LONE = /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g;
var wf = (o) => JSON.parse(JSON.stringify(o), (_k, v) => typeof v === "string" ? v.replace(LONE, "\uFFFD") : v);
var fix = (g, l, b) => {
  const edits = (0, import_change3.diff)(g, l);
  if (empty(edits)) return b;
  const gap = (0, import_change3.diff)(g, b);
  return (0, import_change3.apply)(empty(gap) ? edits : (0, import_change3.transform)(edits, gap, g), b);
};

// src/cli/args.ts
import { parseArgs } from "node:util";
function splitNewFlag(argv) {
  return {
    args: argv.filter((a) => a !== "--new"),
    startNew: argv.includes("--new")
  };
}
function starPromptFlag(argv) {
  return {
    args: argv.filter((a) => a !== "--no-star-prompt"),
    noStarPrompt: argv.includes("--no-star-prompt")
  };
}
function splitNotifyFlag(argv) {
  return {
    args: argv.filter((a) => a !== "--notify-new" && a !== "--ask-update"),
    notifyNew: argv.includes("--notify-new"),
    askUpdate: argv.includes("--ask-update")
    // #30 L5b: the bar's update click; not in USAGE (the bar's own flag)
  };
}
function parseCli(argv) {
  const result = parseArgs({
    args: argv,
    options: {
      check: { type: "boolean" },
      logout: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      "data-dir": { type: "string" },
      "app-id": { type: "string" },
      server: { type: "string" }
    }
  });
  const values = result.values;
  return {
    check: values.check ?? false,
    logout: values.logout ?? false,
    help: values.help ?? false,
    dataDir: values["data-dir"] ?? void 0,
    appId: values["app-id"] ?? void 0,
    server: values.server ?? void 0
  };
}
function checkReport(info) {
  return [
    `editor: ${info.editor}`,
    `data dir: ${info.dataDir}`,
    `terminal: ${info.columns}x${info.rows}`
  ].join("\n");
}
var USAGE = [
  "usage: snote [options]",
  "",
  "Options:",
  "  --check          Check configuration and exit",
  "  --logout         Logout current account",
  "  --help, -h       Show this help message",
  "  --version, -v    Print the snote version and exit",
  "  --data-dir <value>   Data directory path",
  "  --app-id <value>     Simperium app ID",
  "  --server <value>     Simperium server URL",
  "  --report        Write a bundle for your coding agent",
  "  --new            Open the editor for a new note at start",
  "  --notify-new     Ask a running snote to open a new note, then exit",
  "  --screen-reader      Screen-reader mode: one linear column, no colour; Help and the editor hand-off work (or SNOTE_SCREEN_READER=1)",
  "  --no-screen-reader   Leave it off even when SNOTE_SCREEN_READER=1 is set",
  "  --no-star-prompt     Never show the one-time request to star snote on GitHub"
].join("\n");

// src/cli/screen-reader.ts
var SCREEN_READER_FLAG = "--screen-reader";
var NO_SCREEN_READER_FLAG = "--no-screen-reader";
function screenReaderMode(argv, env) {
  const off = argv.includes(NO_SCREEN_READER_FLAG);
  const on = argv.includes(SCREEN_READER_FLAG);
  const args = argv.filter((a) => a !== SCREEN_READER_FLAG && a !== NO_SCREEN_READER_FLAG);
  if (off) return { args, on: false };
  if (on) return { args, on: true };
  return { args, on: env.SNOTE_SCREEN_READER === "1" };
}

// src/core/status-file.ts
import * as fs6 from "node:fs";
import * as path5 from "node:path";
var MAX_TITLE_CHARS = 40;
var RELEASE_VERSION = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/;
function statusTitle(note) {
  let title = sanitizeForTerminal(note_utils_default(note).title);
  title = title.replace(/[\n\r\t]/g, " ").trim();
  if (title.length > MAX_TITLE_CHARS) {
    title = title.slice(0, MAX_TITLE_CHARS - 1) + "\u2026";
  }
  return title;
}
function buildStatus(state, synced, update, updateVersion) {
  const live = [];
  for (const [id, note] of state.data.notes) {
    if (!note.deleted) {
      live.push([id, note]);
    }
  }
  live.sort(([idA, a], [idB, b]) => {
    if (a.modificationDate !== b.modificationDate) {
      return b.modificationDate - a.modificationDate;
    }
    return idA.localeCompare(idB);
  });
  const lastEntry = live[0];
  const status = {
    version: 1,
    count: live.length,
    last: lastEntry ? {
      title: statusTitle(lastEntry[1]),
      modified: lastEntry[1].modificationDate
    } : null,
    synced
  };
  if (update) {
    status.update = update.kind;
    if (typeof updateVersion === "string" && RELEASE_VERSION.test(updateVersion)) {
      status.updateVersion = updateVersion;
    }
  }
  return status;
}
function writeStatusFile(dir, status) {
  ensureDir(dir);
  const filePath = path5.join(dir, "status.json");
  secureWriteFileSync(filePath, JSON.stringify(status) + "\n", { durable: false });
}
function statusDir(env) {
  const override = env.SNOTE_STATUS_DIR;
  if (override) {
    return override;
  }
  const base = env.XDG_DATA_HOME || path5.join(env.HOME ?? "", ".local", "share");
  return path5.join(base, "omarchy-snote-plugin");
}
function removeStatusFile(dir) {
  for (const name of ["status.json", "status.json.tmp"]) {
    try {
      secureUnlink(path5.join(dir, name));
    } catch {
    }
  }
}
var STOPPED_ALIVE = "1970-01-01T00:00:00.000Z";
function clearUpdateStatusFile(dir) {
  let fd;
  try {
    fd = secureOpenForRead(path5.join(dir, "status.json"), { nonBlock: true });
    const r = JSON.parse(fs6.readFileSync(fd, "utf8"));
    if (r === null || typeof r !== "object" || Array.isArray(r)) {
      return;
    }
    const o = r;
    const l = o.last;
    const clean = {
      version: 1,
      count: typeof o.count === "number" ? o.count : 0,
      last: l && typeof l.title === "string" && typeof l.modified === "number" ? { title: l.title, modified: l.modified } : null,
      synced: typeof o.synced === "string" ? o.synced : null,
      alive: STOPPED_ALIVE
    };
    writeStatusFile(dir, clean);
  } catch {
  } finally {
    if (fd !== void 0) fs6.closeSync(fd);
  }
}
function watchStatus(store, dir, opts) {
  const delayMs = opts?.delayMs ?? 1e3;
  const now = opts?.now ?? Date.now;
  const heartbeatMs = opts?.heartbeatMs ?? 3e4;
  let timer = null;
  let lastNotes = null;
  let lastSynced = false;
  let synced = null;
  const flush = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    try {
      const signal = currentUpdate();
      const update = signal !== null && signal.kind === "available" && runningIsNewestRelease() ? null : signal;
      const version = update === null ? null : update.kind === "restart" ? update.available : currentBanner()?.available ?? null;
      const status = buildStatus(store.getState(), synced, update, version);
      status.alive = new Date(now()).toISOString();
      writeStatusFile(dir, status);
    } catch {
    }
  };
  const schedule = () => {
    const state = store.getState();
    const notesChanged = state.data.notes !== lastNotes;
    lastNotes = state.data.notes;
    const isSynced = state.simperium.connected && unsentCount(store) === 0;
    const justSynced = isSynced && !lastSynced;
    lastSynced = isSynced;
    if (justSynced) {
      synced = new Date(now()).toISOString();
    }
    if (!notesChanged && !justSynced) {
      return;
    }
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(flush, delayMs);
  };
  const unsubscribe = store.subscribe(schedule);
  const scheduleSignalWrite = () => {
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(flush, delayMs);
  };
  const unsubscribeUpdate = onUpdate(scheduleSignalWrite);
  const unsubscribeBanner = onBanner(scheduleSignalWrite);
  schedule();
  const heartbeat = setInterval(() => {
    if (lastSynced) {
      synced = new Date(now()).toISOString();
    }
    flush();
  }, heartbeatMs);
  heartbeat.unref();
  return () => {
    clearInterval(heartbeat);
    unsubscribe();
    unsubscribeUpdate();
    unsubscribeBanner();
    if (timer !== null) {
      flush();
    }
  };
}

// src/core/shown-version.ts
var shown;
function setShownVersion(version) {
  shown = version;
}
function withVersion(title) {
  return shown === void 0 ? title : `${title}  snote ${shown}`;
}
function statusTag() {
  return shown === void 0 ? "" : `v${shown}`;
}

// src/core/token.ts
import * as fs7 from "node:fs";
import * as os from "node:os";
import * as path6 from "node:path";
function defaultDataDir() {
  const xdg = process.env.XDG_DATA_HOME;
  if (xdg && xdg !== "") {
    return path6.join(xdg, "snote");
  }
  return path6.join(os.homedir(), ".local", "share", "snote");
}
async function saveToken(dir, { email, token, server }) {
  const filePath = path6.join(dir, "auth.json");
  secureMkdir(dir);
  const payload = server === void 0 ? { email, token } : { email, token, server };
  const data = JSON.stringify(payload);
  secureWriteFileSync(filePath, data);
}
async function loadToken(dir) {
  const filePath = path6.join(dir, "auth.json");
  let raw;
  try {
    raw = fs7.readFileSync(filePath, "utf8");
  } catch {
    return null;
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== "object" || !("email" in parsed) || !("token" in parsed) || typeof parsed.email !== "string" || typeof parsed.token !== "string") {
    return null;
  }
  const server = parsed.server;
  return {
    email: parsed.email,
    token: parsed.token,
    ...typeof server === "string" ? { server } : {}
  };
}
var SNOTE_FILES = [
  "state.json",
  "tombstones.json",
  "ghosts-account.json",
  "ghosts-note.json",
  "ghosts-preferences.json",
  "ghosts-tag.json",
  "new-note.request",
  // #30 L5b - the bar's update ask: logout removes it with the others.
  "update-ask.request",
  // #30 L5c - a direct install's release check cache (a time and a version).
  "direct-release-check.json",
  "unsynced.json",
  // #336a — the notes behind the record.
  "unsynced-notes.json",
  // #545 — an unloadable state.json kept aside at start-up.
  "state.json.corrupt",
  // the owed-ack record: logout sweeps it like the others.
  "sent-changes.json",
  // #109 - the account id: logout removes it; a forced sign-out keeps it.
  "account.json"
  // every name but the lock also lists its `.tmp` sibling (#247)
].flatMap((n) => [n, n + ".tmp"]);
function sweepStaleTemps(dir) {
  for (const n of SNOTE_FILES) if (n.endsWith(".tmp") && !/^(new|acc)/.test(n)) removeIfFile(path6.join(dir, n));
}
function isSnoteFile(name) {
  return name === "instance.lock" || name === "instance.lock.sweep" || SNOTE_FILES.includes(name);
}
function removeIfFile(p) {
  try {
    secureUnlink(p);
  } catch (e) {
    const code = e.code;
    if (code !== "ENOENT" && code !== "EISDIR") {
      throw e;
    }
  }
}
async function logout2(dir) {
  logoutNow(dir);
}
function logoutShown(dir, show) {
  logout2(dir).catch((e) => show(problemText("could not log out", e)));
}
function logoutNow(dir) {
  endGhostWrites();
  if (fs7.existsSync(dir)) {
    for (const name of ["auth.json", "auth.json.tmp", "blog.json", "blog.json.tmp", "blog-sent.json", "blog-sent.json.tmp"]) {
      removeIfFile(path6.join(dir, name));
    }
    const entries = fs7.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && isSnoteFile(entry.name)) {
        removeIfFile(path6.join(dir, entry.name));
      }
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }
      const sub = path6.join(dir, entry.name);
      let removedAny = false;
      const drafts = path6.join(sub, "drafts");
      if (fs7.lstatSync(drafts, { throwIfNoEntry: false })?.isDirectory()) {
        for (const d of fs7.readdirSync(drafts, { withFileTypes: true })) {
          if (d.isDirectory() && /^snote-[A-Za-z0-9]{6}$/.test(d.name)) {
            secureRemoveTree(path6.join(drafts, d.name));
            removedAny = true;
          }
        }
        if (fs7.readdirSync(drafts).length === 0) secureRmdir(drafts);
      }
      for (const child of fs7.readdirSync(sub, { withFileTypes: true })) {
        if (child.isFile() && isSnoteFile(child.name)) {
          removeIfFile(path6.join(sub, child.name));
          removedAny = true;
        }
      }
      if (removedAny && fs7.readdirSync(sub).length === 0) {
        secureRmdir(sub);
      }
    }
  }
  secureMkdir(dir);
}
function forcedSignOut(dir) {
  endGhostWrites();
  for (const name of ["auth.json", "auth.json.tmp", "blog.json", "blog.json.tmp"]) {
    removeIfFile(path6.join(dir, name));
  }
}
var KEPT_FILES = ["unsynced.json", "sent-changes.json", "tombstones.json"];
function realDraftCount(dir) {
  try {
    if (!fs7.lstatSync(path6.join(dir, "drafts")).isDirectory()) return 0;
    return fs7.readdirSync(path6.join(dir, "drafts"), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name.startsWith("snote-")).length;
  } catch {
    return 0;
  }
}
function hasKept(dir) {
  for (const name of KEPT_FILES) {
    const st = fs7.lstatSync(path6.join(dir, name), { throwIfNoEntry: false });
    if (st?.isFile() && st.size > 2) return true;
  }
  return realDraftCount(dir) > 0;
}
function keptCount(dir) {
  const ids = /* @__PURE__ */ new Set();
  for (const name of KEPT_FILES) {
    const file = path6.join(dir, name);
    const st = fs7.lstatSync(file, { throwIfNoEntry: false });
    if (!st?.isFile() || st.size > 1e6) continue;
    try {
      const parsed = JSON.parse(fs7.readFileSync(file, "utf8"));
      const list = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" ? Object.keys(parsed) : [];
      for (const id of list) ids.add(String(id));
    } catch {
    }
  }
  return ids.size + realDraftCount(dir);
}
function unsyncedChanges(n) {
  return `${n} unsynced ${n === 1 ? "change" : "changes"}`;
}
function keptElsewhereCount(root2, ownFolder) {
  const own = path6.basename(ownFolder);
  let total = 0;
  try {
    for (const entry of fs7.readdirSync(root2, { withFileTypes: true })) {
      const sub = path6.join(root2, entry.name);
      if (entry.isDirectory() && entry.name !== own && hasKept(sub)) total += Math.max(1, keptCount(sub));
    }
  } catch {
    return Math.max(1, total);
  }
  return total;
}
function signOutByServer(root2, dir) {
  if (!hasKept(dir) && keptChangesNotice(root2, dir) === null) {
    try {
      logoutNow(root2);
    } catch (e) {
      return sanitizeForTerminal(problemText("could not log out", e));
    }
    return null;
  }
  forcedSignOut(root2);
  if (!hasKept(dir)) return null;
  const n = Math.max(1, keptCount(dir));
  return `Signed out by the server. ${unsyncedChanges(n)} ${n === 1 ? "is" : "are"} kept in ${sanitizeForTerminal(path6.basename(dir))}. Log in again to sync them, or log out to remove them.`;
}
function keptChangesNotice(root2, ownFolder) {
  const own = path6.basename(ownFolder);
  const kept = [];
  let entries = [];
  try {
    entries = fs7.readdirSync(root2, { withFileTypes: true });
  } catch {
    return null;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name === own) continue;
    if (hasKept(path6.join(root2, entry.name))) kept.push(sanitizeForTerminal(entry.name));
  }
  return kept.length === 0 ? null : `Unsynced changes from the previous account are kept on disk: ${kept.sort().join(", ")}`;
}
function accountDir(root2, email) {
  const name = email.trim().toLowerCase().replace(/[^a-z0-9 @._+\-]/g, "_");
  const safe = name === "" || name === "." || name === ".." ? "_" : name;
  return path6.join(root2, safe);
}
var LEGACY_ROOT_FILES = [
  "state.json",
  "tombstones.json",
  "ghosts-account.json",
  "ghosts-note.json",
  "ghosts-preferences.json",
  "ghosts-tag.json"
].flatMap((n) => [n, n + ".tmp"]);
function migrateLegacyData(root2, email) {
  if (!fs7.existsSync(root2)) {
    return [];
  }
  const acctPath = accountDir(root2, email);
  for (const name of ["blog.json", "blog-sent.json"]) {
    const from = path6.join(acctPath, name);
    const to = path6.join(root2, name);
    if (fs7.existsSync(from) && !fs7.existsSync(to)) {
      secureRename(from, to);
    }
  }
  const entries = fs7.readdirSync(root2, { withFileTypes: true });
  const files = entries.filter((e) => e.isFile());
  const filesToMove = files.filter((e) => LEGACY_ROOT_FILES.includes(e.name));
  if (filesToMove.length === 0) {
    return [];
  }
  secureMkdir(acctPath);
  const moved = [];
  for (const entry of filesToMove) {
    const from = path6.join(root2, entry.name);
    const to = path6.join(acctPath, entry.name);
    if (!fs7.existsSync(to)) {
      secureRename(from, to);
      moved.push(entry.name);
    }
  }
  return moved.sort();
}
async function prepareDataDir(root2) {
  const saved = await loadToken(root2);
  if (!saved) {
    return [];
  }
  return migrateLegacyData(root2, saved.email);
}

// src/core/data-root.ts
var root = null;
function setDataRoot(dir) {
  root = dir;
}
var account = null;
function setActiveAccount(root2, ownFolder) {
  account = { root: root2, ownFolder };
}
function keptElsewhere() {
  return account === null ? 0 : keptElsewhereCount(account.root, account.ownFolder);
}
function dataRoot() {
  return root ?? defaultDataDir();
}

// src/core/account-id.ts
import { createHash as createHash3 } from "node:crypto";
import * as fs8 from "node:fs";
import * as path7 from "node:path";

// src/core/instance-lock.ts
import { spawnSync as spawnSync2 } from "node:child_process";
import { closeSync as closeSync3, lstatSync as lstatSync4, readFileSync as readFileSync10, statSync } from "node:fs";
import { join as join14 } from "node:path";
var LOCK_FILE2 = "instance.lock";
var FLOCK_BIN = { linux: "/usr/bin/flock", darwin: "/opt/homebrew/opt/flock/bin/flock", "darwin-x64": "/usr/local/opt/flock/bin/flock" };
var flockBin = (platform = process.platform, arch = process.arch) => FLOCK_BIN[`${platform}-${arch}`] ?? FLOCK_BIN[platform] ?? "/usr/bin/flock";
var UNLOCKED_NOTICE = {
  missing: "No kernel lock (flock not installed): two copies started at once may both run.",
  refused: "No kernel lock (folder may refuse it): two copies started at once may both run.",
  timeout: "No kernel lock (flock timed out): two copies started at once may both run."
};
var heldByProcess = /* @__PURE__ */ new Set();
function isPidAlive2(pid) {
  if (!Number.isInteger(pid) || pid <= 0) {
    return false;
  }
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === "EPERM";
  }
}
var START_MARGIN_MS = 2e3;
var bootTimeMs;
function systemBootTimeMs() {
  if (bootTimeMs === void 0) {
    bootTimeMs = readBootTimeMs();
  }
  return bootTimeMs;
}
function readBootTimeMs() {
  try {
    for (const line of readFileSync10("/proc/stat", "utf8").split("\n")) {
      if (line.startsWith("btime ")) {
        const seconds = Number.parseInt(line.slice("btime ".length).trim(), 10);
        return Number.isFinite(seconds) ? seconds * 1e3 : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}
function processStartMs(pid) {
  if (process.platform === "darwin") {
    return darwinStartMs(pid);
  }
  try {
    const stat = readFileSync10(`/proc/${pid}/stat`, "utf8");
    const close = stat.lastIndexOf(")");
    const fields = stat.slice(close + 1).trim().split(/\s+/);
    const ticks = Number.parseInt(fields[19] ?? "", 10);
    if (!Number.isFinite(ticks)) {
      return null;
    }
    const boot = systemBootTimeMs();
    if (boot === null) {
      return null;
    }
    return boot + ticks / 100 * 1e3;
  } catch {
    return null;
  }
}
var LSTART_RE = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) +([0-9]{1,2}) ([0-9]{2}):([0-9]{2}):([0-9]{2}) ([0-9]{4})$/;
var LSTART_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function parseLstart(text) {
  const m = LSTART_RE.exec(text.trim());
  if (!m) {
    return null;
  }
  const month = LSTART_MONTHS.indexOf(m[2] ?? "");
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = Number(m[6]);
  const year = Number(m[7]);
  if (month < 0 || day < 1 || hour > 23 || minute > 59 || second > 59) {
    return null;
  }
  const started = Date.UTC(year, month, day, hour, minute, second);
  const back = new Date(started);
  if (back.getUTCFullYear() !== year || back.getUTCMonth() !== month || back.getUTCDate() !== day) {
    return null;
  }
  return started;
}
function darwinStartMs(n) {
  if (!Number.isSafeInteger(n) || n <= 0) {
    return null;
  }
  if (n === process.pid) {
    return Date.now() - process.uptime() * 1e3;
  }
  try {
    const r = spawnSync2("/bin/ps", ["-o", "lstart=", "-p", String(n)], { encoding: "utf8", env: { LC_ALL: "C", TZ: "UTC" }, timeout: 1e3, killSignal: "SIGKILL", maxBuffer: 1048576, shell: false });
    if (r.status !== 0 || typeof r.stdout !== "string") {
      return null;
    }
    return parseLstart(r.stdout);
  } catch {
    return null;
  }
}
function startedAfterLockWrite(pid, lockMtimeMs2, readStart = processStartMs) {
  if (lockMtimeMs2 === null) {
    return false;
  }
  const started = readStart(pid);
  return started !== null && started - lockMtimeMs2 > START_MARGIN_MS;
}
function lockMtimeMs(lockPath) {
  try {
    return statSync(lockPath).mtimeMs;
  } catch {
    return null;
  }
}
function readLockPid(lockPath) {
  return (readRegularText(lockPath) ?? "not a regular file").trim();
}
function acquireInstanceLock(dir) {
  const lockPath = join14(dir, LOCK_FILE2);
  const writeLock = () => {
    return secureExclusiveCreate(lockPath, String(process.pid));
  };
  const sweep = `${lockPath}.sweep`;
  let memoPid = 0;
  let memoStart = null;
  const startOf = (p) => {
    if (memoPid === p) {
      return memoStart;
    }
    const v = processStartMs(p);
    memoPid = p;
    memoStart = v;
    return v;
  };
  const live = () => {
    const owner = readLockPid(lockPath);
    const pid = Number.parseInt(owner, 10);
    return heldByProcess.has(lockPath) ? String(process.pid) : isPidAlive2(pid) && !startedAfterLockWrite(pid, lockMtimeMs(lockPath), startOf) ? String(pid) : !owner && young(lockPath) ? "?" : "";
  };
  const young = (path9) => Math.abs(Date.now() - (lockMtimeMs(path9) ?? Date.now())) < 2e3;
  const rm = (path9) => {
    try {
      secureUnlink(path9);
    } catch {
    }
  };
  let lockId = "";
  let sweepId = "";
  const rmMine = (path9, id) => {
    let st;
    try {
      st = lstatSync4(path9, { bigint: true, throwIfNoEntry: false });
    } catch {
      st = void 0;
    }
    if (st?.isFile() && id === fileId(st)) rm(path9);
  };
  let heldByKernel = false;
  const refuse = (pid) => {
    closeSync3(fd);
    const n = Number(pid);
    const clause = !heldByKernel && Number.isSafeInteger(n) && n > 0 && n !== process.pid && startOf(n) === null ? `. If that process is not snote, remove ${lockPath}` : "";
    throw new Error(`another snote is already using ${dir}${pid ? ` (pid ${pid})` : ""} \u2014 it holds the instance lock${clause}`);
  };
  const fd = secureOpenForRead(`${dir}/.`);
  let unlocked;
  for (let retry = 0; ; retry++) {
    const r = spawnSync2(flockBin(), ["-n", "0"], { stdio: [fd, "ignore", "ignore"], timeout: retry ? 5e3 : 1e3, killSignal: "SIGKILL", maxBuffer: 1048576 });
    const code = r.error?.code;
    if (r.status === 1) {
      heldByKernel = true;
      refuse(live());
    }
    unlocked = r.status === 0 ? void 0 : code === "ENOENT" ? "missing" : !code && typeof r.status === "number" ? "refused" : "timeout";
    if (unlocked !== "timeout" || retry) {
      break;
    }
  }
  for (let attempt = 0; ; attempt++) {
    try {
      lockId = writeLock();
      break;
    } catch (err) {
      if (err.code !== "EEXIST") {
        closeSync3(fd);
        throw err;
      }
      if (live() || attempt > 1) {
        refuse(live());
      }
      try {
        sweepId = secureExclusiveCreate(sweep, String(process.pid));
      } catch {
        if (!young(sweep)) {
          rm(sweep);
        }
        refuse("");
      }
      try {
        if (live()) {
          refuse(live());
        }
        rm(lockPath);
      } finally {
        rmMine(sweep, sweepId);
      }
    }
  }
  if (!young(sweep)) rm(sweep);
  heldByProcess.add(lockPath);
  let released = false;
  return {
    unlocked,
    release: () => {
      if (released) {
        return;
      }
      released = true;
      heldByProcess.delete(lockPath);
      try {
        rmMine(lockPath, lockId);
      } finally {
        closeSync3(fd);
      }
    }
  };
}

// src/core/account-id.ts
var ACCOUNT_ID_FILE = "account.json";
var DEFAULT_SERVER = "default";
var MAX_ID_BYTES = 2048;
var MAX_TRIES = 4;
var normaliseEmail = (email) => email.trim().normalize("NFC").toLowerCase();
function identityOf(email, server) {
  return { email: normaliseEmail(email), server: server === void 0 || server === "" ? DEFAULT_SERVER : server };
}
var hasControl = (s) => {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 32 || c >= 127 && c <= 159) return true;
  }
  return false;
};
function readAccountId(folder) {
  const p = path7.join(folder, ACCOUNT_ID_FILE);
  let raw;
  try {
    const st = fs8.lstatSync(p);
    if (!st.isFile() || st.size > MAX_ID_BYTES) return null;
    const fd = secureOpenForRead(p);
    try {
      raw = fs8.readFileSync(fd, "utf8");
    } finally {
      fs8.closeSync(fd);
    }
  } catch {
    return null;
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const o = parsed;
  if (o.v !== 1 || typeof o.email !== "string" || typeof o.server !== "string") return null;
  if (o.email === "" || o.server === "" || hasControl(o.email) || hasControl(o.server)) return null;
  if (o.email !== normaliseEmail(o.email)) return null;
  return { email: o.email, server: o.server };
}
var sameIdentity = (a, b) => a.email === b.email && a.server === b.server;
function resolveAccountDir(root2, email, server) {
  const want = identityOf(email, server);
  const suffix = createHash3("sha256").update(want.email + "\n" + want.server).digest("hex").slice(0, 12);
  let dir = accountDir(root2, email);
  for (let i = 0; i < MAX_TRIES; i++) {
    const id = readAccountId(dir);
    if (id === null || sameIdentity(id, want)) return dir;
    dir = dir + "~" + suffix;
  }
  throw new Error("Could not choose a data folder for this account.");
}
function writeAccountId(folder, id) {
  secureWriteFileSync(
    path7.join(folder, ACCOUNT_ID_FILE),
    JSON.stringify({ v: 1, email: id.email, server: id.server })
  );
}
function recordAccountId(folder, email, server) {
  const want = identityOf(email, server);
  const id = readAccountId(folder);
  if (id === null) writeAccountId(folder, want);
  else if (!sameIdentity(id, want)) throw new Error("This data folder belongs to another account.");
}
async function recordSavedAccountId(root2) {
  const saved = await loadToken(root2);
  if (!saved) return;
  let lock;
  let folder;
  try {
    folder = resolveAccountDir(root2, saved.email, saved.server);
    if (!fs8.lstatSync(folder).isDirectory() || readAccountId(folder) !== null) return;
    lock = acquireInstanceLock(folder);
  } catch {
    return;
  }
  try {
    writeAccountId(folder, identityOf(saved.email, saved.server));
  } catch {
  } finally {
    lock.release();
  }
}

// src/core/update-offer.ts
var VERSION_TEXT = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/;
var offerKind = null;
var requested = null;
function allowUpdateOffer(kind) {
  offerKind = kind;
}
function currentOffer() {
  const b = offerKind === null ? null : currentBanner();
  return b !== null && VERSION_TEXT.test(b.running) && VERSION_TEXT.test(b.available) ? b : null;
}
function requestHandOff() {
  if (currentOffer() === null) return false;
  requested = offerKind;
  return true;
}
function handOffRequested() {
  return requested;
}

// src/cli/login-calls.ts
var auth = () => import("./chunks/auth-VZ22J5Y4.js");
function loginCalls(server, appId) {
  let opts;
  if (server) {
    const base = server.replace(/^ws/, "http");
    opts = { accountBase: base, authBase: base, appId };
  } else {
    opts = { appId };
  }
  return {
    requestCode: async (email) => (await auth()).requestLoginCode(email, opts),
    completeLogin: async (email, code) => (await auth()).completeLogin(email, code, opts),
    passwordLogin: async (email, password) => (await auth()).loginWithPassword(email, password, opts)
  };
}

// src/tui/inline-editor-state.ts
var import_react3 = __toESM(require_react(), 1);
var editOpenNow = false;
var isInlineEditOpen = () => editOpenNow;
function useInlineEditorState() {
  const [open2, setOpen] = (0, import_react3.useState)(false);
  const [base, setBase] = (0, import_react3.useState)("");
  const session = (0, import_react3.useRef)({ entry: null, stored: "" });
  const openEdit = (entry) => {
    const content = entry.note.content ?? "";
    session.current = { entry, stored: content };
    setBase(content);
    setOpen(true);
  };
  const openNew = (id, top) => {
    session.current = { entry: null, stored: "", fresh: { id, top } };
    setBase("");
    setOpen(true);
  };
  const closeEdit = () => setOpen(false);
  (0, import_react3.useLayoutEffect)(() => {
    editOpenNow = open2;
    return () => {
      editOpenNow = false;
    };
  }, [open2]);
  return { open: open2, base, session, openEdit, openNew, closeEdit };
}
var INLINE_EDIT_MAX_LINE = 1e4;
var INLINE_EDIT_TOO_LONG = "A line is over 10,000 characters: press e to edit in your editor";
var INLINE_EDIT_MAX_NON_ASCII = 2e4;
var INLINE_EDIT_TOO_MANY_NON_ASCII = "The note has over 20,000 non-ASCII characters: press e to edit in your editor";
function inlineEditRefusal(content) {
  if (content.split("\n").some((l) => l.length > INLINE_EDIT_MAX_LINE)) return INLINE_EDIT_TOO_LONG;
  const nonAsciiChar = /[^\x00-\x7f]/gu;
  let nonAscii = 0;
  while (nonAsciiChar.exec(content) !== null) {
    if (++nonAscii > INLINE_EDIT_MAX_NON_ASCII) return INLINE_EDIT_TOO_MANY_NON_ASCII;
  }
  return null;
}

// src/tui/Root.tsx
var import_react24 = __toESM(require_react(), 1);

// src/tui/read-gate.ts
var import_react4 = __toESM(require_react(), 1);
var SEVERAL_KEYS = "Several keys at once: only the first was used";
var gates = /* @__PURE__ */ new WeakMap();
function wholeKey(read, input) {
  if (read.delivered > 0 || input !== read.text) return false;
  return [...input].length === 1 || input.startsWith("\x1B[") || input.startsWith("\x1BO");
}
function readOf(gate, data) {
  if (gate.read) return gate.read;
  const last = gate.last;
  gate.last = null;
  if (last && last.text.endsWith(data)) return last;
  return { text: data, delivered: 0, ended: false, reported: false };
}
function install2(stdin, em) {
  const realEmit = em.emit;
  const realRead = stdin.read;
  const ownRead = Object.prototype.hasOwnProperty.call(stdin, "read");
  const gate = { users: 0, read: null, last: null, roles: /* @__PURE__ */ new Set(), queue: [], pumping: false, restore: () => {
  } };
  stdin.read = function(...args) {
    const chunk = realRead.apply(this, args);
    gate.read = chunk === null || chunk === void 0 ? null : { text: String(chunk), delivered: 0, ended: false, reported: false };
    if (gate.read) gate.last = gate.read;
    return chunk;
  };
  const roles = () => [...gate.roles].map((r) => r.current);
  const emit2 = (ev, data, read) => {
    read.delivered += 1;
    realEmit.call(em, ev === "paste" && em.listenerCount("paste") === 0 ? "input" : ev, data);
  };
  const drop = (read) => {
    read.ended = true;
    if (read.reported) return;
    read.reported = true;
    roles().find((r) => r.onDropped)?.onDropped?.();
  };
  const step = (item, entry) => {
    const { ev, data, read } = item;
    if (read.ended) return drop(read);
    if (roles().some((r) => r.confirm)) {
      read.ended = true;
      return;
    }
    const mode = entry();
    if (ev === "paste") return read.delivered === 0 || mode !== null ? emit2(ev, data, read) : drop(read);
    if (read.text.includes(`\x1B[200~${data}\x1B[201~`)) return mode !== null ? emit2(ev, data, read) : drop(read);
    if (mode === "whole" || data.startsWith("\x1B")) {
      if (read.delivered > 0 && mode === null) return drop(read);
      return emit2(ev, data, read);
    }
    if (mode === null) {
      if (read.delivered > 0) return drop(read);
      const first = [...data][0];
      emit2(ev, first, read);
      if (data.length > first.length) gate.queue.unshift({ ev, data: data.slice(first.length), read });
      return;
    }
    const at = data.indexOf(mode);
    if (at === -1) return emit2(ev, data, read);
    if (at > 0) {
      emit2(ev, data.slice(0, at), read);
      gate.queue.unshift({ ev, data: data.slice(at), read });
      return;
    }
    emit2(ev, mode, read);
    read.ended = true;
    if (data.length > mode.length) drop(read);
  };
  const pump = () => {
    const entry = roles().find((r) => r.entry)?.entry;
    const item = gate.queue.shift();
    if (item && entry) step(item, entry);
    else if (item) emit2(item.ev, item.data, item.read);
    if (gate.queue.length > 0) queueMicrotask(pump);
    else gate.pumping = false;
  };
  em.emit = function(ev, ...a) {
    if (ev !== "input" && ev !== "paste") return realEmit.call(this, ev, ...a);
    const data = String(a[0]);
    const read = readOf(gate, data);
    const all = roles();
    const ctrlC = all.find((r) => r.onCtrlC)?.onCtrlC;
    if (ctrlC && ev === "input" && /^\x03+$/.test(data)) {
      if (/^\x03+$/.test(read.text)) ctrlC();
      read.ended = true;
      return false;
    }
    const small = all.find((r) => r.whileSmall)?.whileSmall;
    if (small) {
      if (ev === "input") small(data);
      return false;
    }
    if (all.some((r) => r.confirm)) {
      if (ev === "input" && wholeKey(read, data)) emit2(ev, data, read);
      else read.ended = true;
      return false;
    }
    const entry = all.find((r) => r.entry)?.entry;
    if (!entry) return realEmit.call(this, ev, ...a);
    gate.queue.push({ ev, data, read });
    if (gate.pumping) return false;
    gate.pumping = true;
    if (read.delivered > 0) queueMicrotask(pump);
    else pump();
    return false;
  };
  gate.restore = () => {
    em.emit = realEmit;
    if (ownRead) stdin.read = realRead;
    else delete stdin.read;
  };
  return gate;
}
function useReadGate(role) {
  const { stdin, internal_eventEmitter: em } = use_stdin_default();
  const roleRef = (0, import_react4.useRef)(role);
  roleRef.current = role;
  (0, import_react4.useLayoutEffect)(() => {
    if (!stdin || !em) return;
    const gate = gates.get(em) ?? install2(stdin, em);
    gates.set(em, gate);
    gate.users += 1;
    gate.roles.add(roleRef);
    return () => {
      gate.roles.delete(roleRef);
      gate.users -= 1;
      if (gate.users === 0) {
        gate.restore();
        gates.delete(em);
      }
    };
  }, [stdin, em]);
}

// src/tui/Login.tsx
var import_react5 = __toESM(require_react(), 1);

// src/tui/theme.ts
var theme2 = {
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

// src/core/hyperlink.ts
var SIGNUP_URL = "https://app.simplenote.com/signup/";
var SIGNUP_LINK = "\x1B]8;;" + SIGNUP_URL + "\x1B\\" + SIGNUP_URL + "\x1B]8;;\x1B\\";
function signupLink(terminal) {
  return terminal ? SIGNUP_LINK : SIGNUP_URL;
}

// src/tui/Login.tsx
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var hidden = (s) => sanitizeForTerminal(s) !== s;
var REFUSED = "Email or code has control or hidden characters";
function Login({
  width,
  height,
  requestCode,
  completeLogin,
  onLoggedIn,
  passwordLogin
}) {
  const [step, setStep] = (0, import_react5.useState)("email");
  const [email, setEmail] = (0, import_react5.useState)("");
  const [code, setCode] = (0, import_react5.useState)("");
  const [password, setPassword] = (0, import_react5.useState)("");
  const [error, setError] = (0, import_react5.useState)("");
  const [pending, setPending] = (0, import_react5.useState)(false);
  use_input_default((input, key) => {
    if (key.return) {
      if (step === "email") {
        if (email.trim() === "") return;
        if (hidden(email)) {
          setError(REFUSED);
          return;
        }
        setError("");
        setPending(true);
        requestCode(email.trim()).then(() => {
          setStep("code");
        }).catch((err) => {
          setError(err.message);
        }).finally(() => {
          setPending(false);
        });
      } else if (step === "code") {
        if (code.trim() === "") return;
        if (hidden(code)) {
          setError(REFUSED);
          return;
        }
        setError("");
        setPending(true);
        completeLogin(email.trim(), code.trim()).then((token) => {
          onLoggedIn({ email: email.trim(), token });
        }).catch((err) => {
          setError(err.message);
          setCode("");
        }).finally(() => {
          setPending(false);
        });
      } else if (step === "password") {
        if (password === "") return;
        if (hidden(email)) {
          setError(REFUSED);
          return;
        }
        setError("");
        setPending(true);
        passwordLogin(email.trim(), password).then((token) => {
          onLoggedIn({ email: email.trim(), token });
        }).catch((err) => {
          setError(err.message);
          setPassword("");
        }).finally(() => {
          setPending(false);
        });
      }
      return;
    }
    if (key.tab) {
      if (step === "email" && passwordLogin !== void 0 && email.trim() !== "") {
        setStep("password");
        setError("");
      }
      return;
    }
    if (key.escape) {
      if (step === "code") {
        setStep("email");
        setCode("");
        setError("");
      } else if (step === "password") {
        setStep("email");
        setPassword("");
        setError("");
      }
      return;
    }
    if (key.backspace || key.delete) {
      if (step === "email") {
        setEmail((prev) => prev.slice(0, -1));
      } else if (step === "code") {
        setCode((prev) => prev.slice(0, -1));
      } else if (step === "password") {
        setPassword((prev) => prev.slice(0, -1));
      }
      return;
    }
    if (input !== "" && !key.ctrl && !key.meta && !key.tab && !key.escape) {
      if (step === "email") {
        setEmail((prev) => prev + input);
      } else if (step === "code") {
        setCode((prev) => prev + input);
      } else if (step === "password") {
        setPassword((prev) => prev + input);
      }
    }
  });
  const signup = signupLink(process.stdout.isTTY === true);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Box_default, { flexDirection: "column", height, width, paddingX: 2, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { bold: true, children: "Simplenote login" }),
    step === "email" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
        "Email: ",
        sanitizeForTerminal(email)
      ] }),
      passwordLogin !== void 0 ? (
        // T70
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: "Tab: log in with a password" })
      ) : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { ...theme2.muted, children: [
        "No account? Sign up at ",
        signup
      ] })
    ] }) : step === "password" ? (
      // T70
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
          "Password login for ",
          sanitizeForTerminal(email)
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
          "Password: ",
          "*".repeat(password.length)
        ] })
      ] })
    ) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
        "Code sent to ",
        sanitizeForTerminal(email)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
        "Code: ",
        sanitizeForTerminal(code)
      ] })
    ] }),
    pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: "Contacting the server..." }) : null,
    error !== "" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { ...theme2.error, children: [
      "Error: ",
      sanitizeForTerminal(error)
    ] }) : null
  ] });
}

// src/tui/App.tsx
var import_react23 = __toESM(require_react(), 1);

// src/core/keymap.ts
var keymap = [
  { key: "j", action: "move_down", description: "Move down" },
  { key: "k", action: "move_up", description: "Move up" },
  { key: "Enter", action: "open_note", description: "Open note" },
  { key: "Tab", action: "next_pane", description: "Next pane" },
  { key: "q", action: "quit", description: "Quit" },
  { key: "v", action: "toggle_preview", description: "Toggle rendered markdown preview" },
  { key: "?", action: "help", description: "Show this help" },
  { key: "Escape", action: "close", description: "Close overlay / back" },
  { key: "e", action: "edit_note", description: "Edit in $EDITOR" },
  { key: "n", action: "new_note", description: "New note" },
  { key: "g", action: "edit_tags", description: "Edit tags of the selected note" },
  { key: "w", action: "export_note", description: "Export note to .md" },
  { key: "b", action: "send_blog", description: "Send to blog as draft" },
  { key: "L", action: "logout", description: "Log out (asks first)" },
  { key: "d", action: "trash_note", description: "Move to trash" },
  { key: "u", action: "restore_note", description: "Restore from trash (trash view)" },
  { key: "D", action: "delete_forever", description: "Delete forever (trash view)" },
  { key: "T", action: "toggle_trash", description: "Show trash / all notes" },
  { key: "E", action: "empty_trash", description: "Empty the trash (trash view)" },
  { key: "p", action: "toggle_pin", description: "Pin / unpin" },
  { key: "m", action: "toggle_markdown", description: "Markdown on / off" },
  { key: "s", action: "cycle_sort", description: "Sort: modified, created, a-z" },
  { key: "S", action: "reverse_sort", description: "Reverse the sort order" },
  { key: "/", action: "search", description: "Search notes" },
  { key: "t", action: "focus_tags", description: "Show / focus the tags pane" },
  { key: "J", action: "move_tag_down", description: "Move tag down (tags pane)" },
  { key: "K", action: "move_tag_up", description: "Move tag up (tags pane)" },
  { key: "R", action: "rename_tag", description: "Rename tag (tags pane)" },
  { key: "x", action: "delete_tag", description: "Delete tag (tags pane)" },
  { key: "r", action: "force_sync", description: "Sync now" },
  { key: "P", action: "toggle_publish", description: "Publish / unpublish" },
  { key: "y", action: "copy_link", description: "Copy the public link" },
  { key: "h", action: "history", description: "Note history (Enter restores)" },
  { key: "c", action: "toggle_check", description: "Tick / untick item (note)" },
  { key: "a", action: "add_check_item", description: "Add checklist item (note)" },
  { key: "U", action: "update_snote", description: "Update snote (when offered)" },
  { key: "i", action: "edit_note_inline", description: "Edit inline (built-in editor)" }
];
function keyNameFromEvent(key) {
  if (key.return) return "Enter";
  if (key.tab) return "Tab";
  if (key.escape) return "Escape";
  if (key.upArrow) return "upArrow";
  if (key.downArrow) return "downArrow";
  if (key.leftArrow) return "leftArrow";
  if (key.rightArrow) return "rightArrow";
  return null;
}

// src/tui/Help.tsx
var import_react6 = __toESM(require_react(), 1);

// src/core/help-sections.ts
var SECTIONS = [
  {
    name: "Navigate",
    actions: [
      "move_down",
      "move_up",
      "open_note",
      "next_pane",
      "search",
      "toggle_preview",
      "help",
      "close"
    ]
  },
  {
    name: "Notes",
    actions: [
      "new_note",
      "edit_note",
      "edit_note_inline",
      "toggle_pin",
      "toggle_markdown",
      "history",
      "toggle_check",
      "add_check_item",
      "export_note",
      "send_blog"
    ]
  },
  {
    name: "Tags",
    actions: [
      "edit_tags",
      "focus_tags",
      "move_tag_down",
      "move_tag_up",
      "rename_tag",
      "delete_tag"
    ]
  },
  {
    name: "Trash",
    actions: [
      "trash_note",
      "restore_note",
      "delete_forever",
      "toggle_trash",
      "empty_trash"
    ]
  },
  {
    name: "Sync & Sort",
    actions: [
      "cycle_sort",
      "reverse_sort",
      "force_sync",
      "toggle_publish",
      "copy_link"
    ]
  },
  {
    name: "App",
    actions: [
      "quit",
      "logout",
      "update_snote"
    ]
  }
];

// src/core/help-layout.ts
function layoutHelp(cols, rows, editor = "nvim") {
  const grouped = SECTIONS.map((section) => ({
    name: section.name,
    entries: keymap.filter((e) => section.actions.includes(e.action))
  }));
  const sectionLines = (groups) => {
    const lines = [];
    for (const g of groups) {
      lines.push(g.name);
      for (const entry of g.entries) {
        lines.push(entry.key.padEnd(8) + "  " + entry.description);
      }
    }
    return lines;
  };
  const footers = [
    "Found a bug? Run snote --report to save a report bundle.",
    "Editing: " + editorFinishHint(editor)
  ];
  if (cols >= 100) {
    const leftLines = sectionLines(grouped.slice(0, 3));
    const rightLines = sectionLines(grouped.slice(3));
    const colWidth = Math.floor((cols - 4) / 2);
    const rowCount = Math.max(leftLines.length, rightLines.length);
    const mergedRows = [];
    for (let i = 0; i < rowCount; i++) {
      const row = (leftLines[i] ?? "").padEnd(colWidth) + (rightLines[i] ?? "");
      mergedRows.push(row.replace(/\s+$/, ""));
    }
    return [
      "Help - Keyboard Shortcuts",
      ...mergedRows,
      ...footers
    ];
  }
  const totalEntryRows = grouped.reduce((sum, g) => sum + g.entries.length, 0);
  const availableContent = Math.max(1, rows - 4 - grouped.length);
  const stacked = [];
  for (const g of grouped) {
    const maxRows = Math.max(1, Math.round(availableContent * g.entries.length / totalEntryRows));
    stacked.push(g.name);
    for (const entry of g.entries.slice(0, maxRows)) {
      stacked.push(entry.key.padEnd(8) + "  " + entry.description);
    }
  }
  return [
    "Help - Keyboard Shortcuts",
    ...stacked,
    ...footers
  ];
}

// src/core/help-list.ts
function cutLine(s, w) {
  if (s.length <= w) return s;
  return w <= 1 ? s.slice(0, Math.max(0, w)) : s.slice(0, w - 1) + "\u2026";
}
function helpListLines(editor = "nvim") {
  const lines = [{ text: "Help - Keyboard Shortcuts", keyLen: 0, bold: true }];
  for (const section of SECTIONS) {
    lines.push({ text: section.name, keyLen: 0, bold: true });
    for (const e of keymap.filter((k) => section.actions.includes(k.action))) {
      lines.push({ text: e.key.padEnd(8) + "  " + e.description, keyLen: 8 });
    }
  }
  lines.push({ text: "Found a bug? Run snote --report to save a report bundle.", keyLen: 0 });
  lines.push({ text: "Editing: " + editorFinishHint(editor), keyLen: 0 });
  return lines;
}
function helpListWindow(lines, offset, innerWidth, innerHeight) {
  const visible = Math.max(1, innerHeight - 1);
  const start2 = Math.min(Math.max(0, offset), Math.max(0, lines.length - visible));
  const shown2 = lines.slice(start2, start2 + visible).map((l) => ({ ...l, text: cutLine(l.text, innerWidth) }));
  const last = start2 + shown2.length;
  const counter = cutLine(`${start2 + 1}-${last}/${lines.length} j/k scroll`, innerWidth);
  return { shown: shown2, counter, offset: start2 };
}

// src/core/help-fit.ts
function maxFitColumns(width) {
  return Math.max(0, Math.floor((width - 6) / 23));
}

// src/tui/Help.tsx
var import_jsx_runtime2 = __toESM(require_jsx_runtime(), 1);
function helpColumns(entries, rows) {
  const n = Math.max(1, rows);
  if (entries.length === 0) return [];
  const result = [];
  for (let i = 0; i < entries.length; i += n) {
    result.push(entries.slice(i, i + n));
  }
  return result;
}
function Section({
  name,
  entries,
  rowWidth,
  colCount
}) {
  const subCols = helpColumns(entries, Math.ceil(entries.length / colCount));
  const subColWidth = Math.floor(rowWidth / colCount);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Box_default, { flexDirection: "column", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { paddingX: 1, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { bold: true, children: name }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexDirection: "row", children: subCols.map((colEntries, ci) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexDirection: "column", width: subColWidth, children: colEntries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexDirection: "row", children: (() => {
      const full = entry.key.padEnd(8) + "  " + entry.description;
      const sliced = cutLine(full, full.length === subColWidth - 1 ? subColWidth - 2 : subColWidth - 1);
      const keyLen = Math.min(8, sliced.length);
      const keyPart = sliced.slice(0, keyLen);
      const restPart = sliced.slice(keyLen);
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { ...theme2.accent, children: keyPart }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { children: restPart })
      ] });
    })() }, entry.action)) }, ci)) })
  ] });
}
function Help({ width, height, entries, editor }) {
  const [scroll, setScroll] = (0, import_react6.useState)(0);
  const screenReader = use_is_screen_reader_enabled_default();
  const withVersion2 = (t) => withVersion(t) + (screenReader ? "  screen-reader mode" : "");
  const contentRows = Math.max(1, height - 4);
  const displayEntries = entries ?? keymap;
  const columns = helpColumns(displayEntries, contentRows);
  const colWidth = Math.floor((width - 6) / Math.max(1, columns.length));
  const sectionEntries = SECTIONS.map(
    (section) => keymap.filter((e) => section.actions.includes(e.action))
  );
  const twoCols = width >= 100;
  const leftSections = twoCols ? sectionEntries.slice(0, 3) : sectionEntries;
  const rightSections = twoCols ? sectionEntries.slice(3) : [];
  const sectionCount = twoCols ? 3 : SECTIONS.length;
  const innerWidth = Math.max(1, width - 6);
  const editorHint = editorFinishHint(editor ?? "nvim");
  const footerRows = [
    "Found a bug? Run snote --report to save a report bundle.",
    "Editing: " + editorHint
  ].reduce((n, l) => n + Math.ceil(l.length / innerWidth), 0);
  const availableContent = Math.max(1, height - 3 - footerRows - sectionCount);
  const rowsAt = (n) => (twoCols ? [sectionEntries.slice(0, 3), sectionEntries.slice(3)] : [sectionEntries]).reduce(
    (m, group) => Math.max(m, group.reduce((sum, s) => sum + Math.ceil(s.length / n), 0)),
    0
  );
  let sectionCols = 1;
  while (sectionCols < 4 && rowsAt(sectionCols) > availableContent) sectionCols++;
  const sectionRowWidth = twoCols ? width - 4 : innerWidth;
  const sectioned = width >= 100 && height >= 30 || width >= 80 && height >= 24 || width >= 50 && width < 100 && height >= 30 && sectionCols <= maxFitColumns(width);
  const list = entries === void 0 && !sectioned;
  const listLines = list ? helpListLines(editor ?? "nvim").map((l, i) => i === 0 ? { ...l, text: withVersion2(l.text) } : l) : [];
  const win = helpListWindow(listLines, scroll, Math.max(1, width - 2), Math.max(1, height - 2));
  use_input_default(
    (input, key) => {
      const top = Math.max(0, listLines.length - Math.max(1, height - 3));
      if (input === "j" || key.downArrow) setScroll((s) => Math.min(top, s + 1));
      else if (input === "k" || key.upArrow) setScroll((s) => Math.max(0, s - 1));
    },
    { isActive: list }
  );
  const wide = entries === void 0 && !list && width >= 100 && height >= 30;
  const wideLines = wide ? layoutHelp(width, height, editor ?? "nvim") : [];
  const flatContent = /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Box_default, { flexDirection: "column", width, height, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { bold: true, children: withVersion2("Help - Keyboard Shortcuts") }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexDirection: "row", paddingX: 2, children: columns.map((colEntries, ci) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexDirection: "column", width: colWidth, children: colEntries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexDirection: "row", children: (() => {
      const full = entry.key.padEnd(8) + "  " + entry.description;
      const sliced = full.slice(0, colWidth - 1);
      const keyLen = Math.min(8, sliced.length);
      const keyPart = sliced.slice(0, keyLen);
      const restPart = sliced.slice(keyLen);
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { ...theme2.accent, children: keyPart }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { children: restPart })
      ] });
    })() }, entry.action)) }, ci)) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { children: "Found a bug? Run snote --report to save a report bundle." }) })
  ] });
  const narrow = entries === void 0 && !list && height < 30;
  const narrowCols = narrow ? helpColumns(displayEntries, Math.ceil(displayEntries.length / 2)) : [];
  const narrowColWidth = narrow ? Math.floor((width - 6) / 2) : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    Box_default,
    {
      flexDirection: "column",
      width,
      height: wide ? Math.min(height, wideLines.length + 2) : height,
      borderStyle: "single",
      borderTop: !wide || height >= wideLines.length + 1,
      borderBottom: !wide || height >= wideLines.length + 2,
      children: list ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        win.shown.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Text, { bold: l.bold, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { ...theme2.accent, children: l.text.slice(0, l.keyLen) }),
          l.text.slice(l.keyLen)
        ] }, i)),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { children: win.counter })
      ] }) : wide ? wideLines.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { children: i === 0 ? withVersion2(line) : line }, i)) : narrow ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { bold: true, children: withVersion2("Help - Keyboard Shortcuts") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexDirection: "row", paddingX: 2, children: narrowCols.map((colEntries, ci) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexDirection: "column", width: narrowColWidth, children: colEntries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Box_default, { flexDirection: "row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { ...theme2.accent, children: entry.key.padEnd(8) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { children: cutLine(entry.description, narrowColWidth - 9) })
        ] }, entry.action)) }, ci)) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { children: "Found a bug? Run snote --report to save a report bundle." }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Text, { children: [
          "Editing: ",
          editorHint
        ] }) })
      ] }) : entries !== void 0 ? flatContent : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { bold: true, children: withVersion2("Help - Keyboard Shortcuts") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Box_default, { flexDirection: twoCols ? "row" : "column", paddingX: 2, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexDirection: "column", children: leftSections.map((sec, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            Section,
            {
              name: SECTIONS[i].name,
              entries: sec,
              rowWidth: sectionRowWidth,
              colCount: sectionCols
            },
            SECTIONS[i].name
          )) }),
          rightSections.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexDirection: "column", children: rightSections.map((sec, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            Section,
            {
              name: SECTIONS[i + 3].name,
              entries: sec,
              rowWidth: sectionRowWidth,
              colCount: sectionCols
            },
            SECTIONS[i + 3].name
          )) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { children: "Found a bug? Run snote --report to save a report bundle." }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Text, { children: [
          "Editing: ",
          editorHint
        ] }) })
      ] })
    }
  );
}

// src/tui/BottomArea.tsx
var import_react11 = __toESM(require_react(), 1);
import { join as join16 } from "node:path";

// src/tui/TagEditor.tsx
var import_react7 = __toESM(require_react(), 1);

// src/tui/tag-input.ts
function suggestTag(input, allTags, tags2) {
  if (input === "") return null;
  const inputLower = input.toLowerCase();
  const existingHashes = new Set(tags2.map((t) => tagHashOf(t)));
  for (const name of allTags) {
    if (name.toLowerCase().startsWith(inputLower)) {
      const hash = tagHashOf(name);
      if (!existingHashes.has(hash)) {
        return name;
      }
    }
  }
  return null;
}
function tagInputStep(text, input, key, tags2, allTags) {
  if (key.escape) {
    return { text, close: true };
  }
  if (key.return) {
    const t = text.trim();
    if (t === "") return { text };
    const tHash = tagHashOf(t);
    for (const tagName of tags2) {
      if (tagHashOf(tagName) === tHash) {
        return { text: "" };
      }
    }
    return { text: "", add: t };
  }
  if (key.tab) {
    const suggestion = suggestTag(text, allTags, tags2);
    return { text: suggestion ?? text };
  }
  if (key.backspace || key.delete) {
    if (text !== "") {
      return { text: text.slice(0, -1) };
    } else if (tags2.length > 0) {
      return { text: "", remove: tags2[tags2.length - 1] };
    } else {
      return { text: "" };
    }
  }
  if (key.ctrl || key.meta) {
    return { text };
  }
  if (input === "") {
    return { text };
  }
  return { text: text + input };
}

// src/tui/TagEditor.tsx
var import_jsx_runtime3 = __toESM(require_jsx_runtime(), 1);
function TagEditor({ tags: tags2, allTags, onAdd, onRemove, onClose }) {
  const [text, setText] = (0, import_react7.useState)("");
  const suggestion = suggestTag(text, allTags, tags2);
  use_input_default((input, key) => {
    const pasted = splitPastedInput(input);
    if (pasted) {
      let next = text;
      for (const ch of pasted) {
        const step2 = ch === "\r" ? tagInputStep(next, "", { ...key, return: true }, tags2, allTags) : tagInputStep(next, ch, key, tags2, allTags);
        next = step2.text;
        if (step2.add) onAdd(step2.add);
        if (step2.remove) onRemove(step2.remove);
        if (step2.close) onClose();
      }
      setText(next);
      return;
    }
    const step = tagInputStep(text, input, key, tags2, allTags);
    setText(step.text);
    if (step.add) onAdd(step.add);
    if (step.remove) onRemove(step.remove);
    if (step.close) onClose();
  });
  const displayTags = tags2.map((t) => `[${sanitizeForTerminal(t)}] `);
  let display = "tags: ";
  display += displayTags.join("");
  display += text === "" ? "+ type to add" : "+ ";
  if (suggestion) {
    const restOfSuggestion = sanitizeForTerminal(suggestion.slice(text.length));
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(Box_default, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(Text, { bold: true, inverse: true, children: [
        display,
        sanitizeForTerminal(text)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Text, { ...theme2.muted, children: restOfSuggestion })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Box_default, { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(Text, { bold: true, inverse: true, children: [
    display,
    sanitizeForTerminal(text)
  ] }) });
}

// src/tui/list-paste.ts
function useListPaste(active, onIgnored) {
  use_paste_default((text) => {
    recordKeyEvent(text, {}, true);
    onIgnored("Paste ignored \u2014 press / to search");
  }, { isActive: active });
}

// src/tui/StatusBar.tsx
var import_jsx_runtime4 = __toESM(require_jsx_runtime(), 1);
function fit(parts, width) {
  const total = parts.reduce((n, p) => n + p.text.length, 0);
  if (total <= width) return parts;
  const budget = Math.max(0, width - 1);
  const out = [];
  let used = 0;
  for (const p of parts) {
    const take = Math.min(p.text.length, budget - used);
    if (take > 0) out.push({ ...p, text: p.text.slice(0, take) });
    used += take;
    if (used >= budget) break;
  }
  const last = out[out.length - 1];
  if (last) last.text += "\u2026";
  else out.push({ text: "\u2026" });
  return out;
}
function StatusBar({ connected, word, count, width, label, pending, reason, synced }) {
  const shown2 = connected ? "connected" : word && word !== "connected" ? word : "offline";
  const parts = [
    { text: "[", role: theme2.muted },
    { text: shown2, role: connected ? theme2.success : theme2.error },
    { text: "]", role: theme2.muted },
    { text: " " },
    { text: `${count} ${count === 1 ? "note" : "notes"}`, role: theme2.muted }
  ];
  if (pending && pending > 0) parts.push({ text: ` ${pending} pending${connected ? "" : " (no sync)"}`, role: theme2.warning });
  if (label) parts.push({ text: ` ${label}`, role: theme2.warning });
  const dim = parts[0].role;
  const segs = [reason && { text: reason, role: theme2.error }, synced && { text: synced, role: dim }];
  const room = () => width - parts.reduce((n, p) => n + p.text.length, 0) - segs.reduce((n, p) => n + (p ? p.text.length + 3 : 0), 0);
  if (room() < 0) segs[1] = void 0;
  if (room() < 0) segs[0] = void 0;
  for (const p of segs.reverse()) if (p) parts.splice(4, 0, p, { text: " \xB7 ", role: dim });
  const tag = statusTag();
  const gap = width - parts.reduce((n, p) => n + p.text.length, 0) - tag.length;
  if (tag && width >= 80 && gap >= 1) parts.push({ text: " ".repeat(gap) }, { text: tag });
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Box_default, { children: fit(parts, width).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Text, { ...p.role, children: p.text }, i)) });
}

// src/tui/Prompt.tsx
var import_react8 = __toESM(require_react(), 1);

// src/core/cells.ts
var TAB_WIDTH = 4;
function cellWidth(g) {
  if (g.length === 0) return 0;
  if (g === "	") return TAB_WIDTH;
  const c = g.codePointAt(0) ?? 0;
  if (g.length === 1 && c >= 32 && c < 127) return 1;
  if (g.length === 1 && c < 32) return 0;
  if (new RegExp("\\p{Emoji_Presentation}", "u").test(g) || g.includes("\uFE0F") && new RegExp("\\p{Emoji}", "u").test(g)) return 2;
  if (new RegExp("^\\p{M}+$", "u").test(g)) return 0;
  const wide = c >= 4352 && c <= 4447 || c >= 11904 && c <= 42191 && c !== 12351 || c >= 44032 && c <= 55203 || c >= 63744 && c <= 64255 || c >= 65072 && c <= 65103 || c >= 65280 && c <= 65376 || c >= 65504 && c <= 65510 || c >= 131072 && c <= 262141;
  return wide ? 2 : 1;
}

// src/tui/caretMoves.ts
var AUTO_NEW_LINE_LIMIT = 3;
var INITIAL_LINE_COUNT = 2;
var segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
var isHigh = (c) => c >= 55296 && c <= 56319;
var isLow = (c) => c >= 56320 && c <= 57343;
var isCombining = (c) => c >= 768 && c <= 879 || c >= 6832 && c <= 6911 || c >= 7616 && c <= 7679 || c >= 8400 && c <= 8447 || c >= 65056 && c <= 65071;
function prevGrapheme(value, caret) {
  if (caret <= 0) return 0;
  const at = Math.min(caret, value.length);
  const prev = value.charCodeAt(at - 1);
  if (prev < 128 && !isLow(prev)) return at - 1;
  let last = 0;
  for (const seg of segmenter.segment(value)) {
    if (seg.index >= at) break;
    last = seg.index;
  }
  return last;
}
function nextGrapheme(value, caret) {
  if (caret >= value.length) return value.length;
  const at = Math.max(0, caret);
  const here = value.charCodeAt(at);
  const next = at + 1 < value.length ? value.charCodeAt(at + 1) : -1;
  if (here < 128 && !isHigh(here) && (next === -1 || !isCombining(next))) return at + 1;
  for (const seg of segmenter.segment(value)) {
    const end = seg.index + seg.segment.length;
    if (end > at) return end;
  }
  return value.length;
}
function lineStart(value, caret) {
  if (caret <= 0) return 0;
  const i = value.lastIndexOf("\n", caret - 1);
  return i === -1 ? 0 : i + 1;
}
function lineEnd(value, caret) {
  const i = value.indexOf("\n", caret);
  return i === -1 ? value.length : i;
}
function prevWord(value, caret) {
  let p = caret - 1;
  while (p >= 0 && /\s/.test(value[p])) p--;
  while (p >= 0 && !/\s/.test(value[p])) p--;
  return p + 1;
}
function nextWord(value, caret) {
  let p = caret;
  while (p < value.length && !/\s/.test(value[p])) p++;
  while (p < value.length && /\s/.test(value[p])) p++;
  return p;
}
function lineAndColumn(value, caret) {
  const before = value.slice(0, caret);
  const line = before.split("\n").length - 1;
  return { line, column: caret - (before.lastIndexOf("\n") + 1) };
}
function visualRows(lines, width, caretLine, caretColumn) {
  const rows = [];
  let absStart = 0;
  lines.forEach((text, lineIdx) => {
    if (width <= 0 || text.length === 0) {
      rows.push({ lineIdx, absStart, text, isVirtualLine: false });
    } else {
      let buf = "";
      let bufWidth = 0;
      let start2 = 0;
      let lastWidth = 0;
      const flush = () => {
        rows.push({ lineIdx, absStart: absStart + start2, text: buf, isVirtualLine: false });
        lastWidth = bufWidth;
        start2 += buf.length;
        buf = "";
        bufWidth = 0;
      };
      if (/^[\x20-\x7e]*$/.test(text)) {
        for (let i = 0; i < text.length; i += width) {
          buf = text.slice(i, i + width);
          bufWidth = buf.length;
          flush();
        }
      } else {
        for (const seg of segmenter.segment(text)) {
          const w = cellWidth(seg.segment);
          if (bufWidth + w > Math.max(1, width) && buf.length > 0) flush();
          buf += seg.segment;
          bufWidth += w;
        }
        flush();
      }
      if (lineIdx === caretLine && caretColumn === text.length && caretColumn > 0 && lastWidth === width) {
        rows.push({ lineIdx, absStart: absStart + text.length, text: "", isVirtualLine: false });
      }
    }
    absStart += text.length + 1;
  });
  for (let p = lines.length; p < INITIAL_LINE_COUNT; p++) {
    rows.push({ lineIdx: p, absStart, text: "", isVirtualLine: true });
  }
  return rows;
}
function rowForCaret(rows, line, column) {
  let lineAbsStart = -1;
  let pick = -1;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.lineIdx !== line || row.isVirtualLine) {
      if (lineAbsStart >= 0) break;
      continue;
    }
    if (lineAbsStart < 0) lineAbsStart = row.absStart;
    if (row.absStart - lineAbsStart <= column) pick = i;
    else break;
  }
  return pick;
}
function caretMove(value, caret, input, key, width) {
  const at = (c) => ({ caret: c, value });
  const stay = at(caret);
  if (key.return || key.ctrl && input === "j" || input.endsWith("~")) return null;
  const { line, column } = lineAndColumn(value, caret);
  const lastLine = () => {
    let trailing = 0;
    for (let i = value.length - 1; i >= 0 && value[i] === "\n"; i--) trailing++;
    if (trailing >= AUTO_NEW_LINE_LIMIT) return at(value.length);
    return { caret: value.length + 1, value: `${value}
` };
  };
  if (key.upArrow) {
    if (width > 0) {
      const rows = visualRows(value.split("\n"), width, line, column);
      const idx = rowForCaret(rows, line, column);
      if (idx <= 0) return stay;
      const prev = rows[idx - 1];
      if (prev.isVirtualLine) return at(lineStart(value, caret));
      return at(prev.absStart + Math.min(caret - rows[idx].absStart, prev.text.length));
    }
    if (line === 0) return stay;
    const prevEnd = lineStart(value, caret) - 1;
    const prevStart = lineStart(value, prevEnd);
    return at(prevStart + Math.min(column, prevEnd - prevStart));
  }
  if (key.downArrow) {
    if (width > 0) {
      const rows = visualRows(value.split("\n"), width, line, column);
      const idx = rowForCaret(rows, line, column);
      let next = idx + 1;
      while (next < rows.length && rows[next].isVirtualLine) next++;
      if (idx < 0 || next >= rows.length) return lastLine();
      return at(rows[next].absStart + Math.min(caret - rows[idx].absStart, rows[next].text.length));
    }
    const end = lineEnd(value, caret);
    if (end >= value.length) return lastLine();
    const nextEnd = lineEnd(value, end + 1);
    return at(end + 1 + Math.min(column, nextEnd - end - 1));
  }
  if (key.leftArrow) return at(prevGrapheme(value, caret));
  if (key.rightArrow) return at(nextGrapheme(value, caret));
  if (key.meta && input === "b") return at(prevWord(value, caret));
  if (key.meta && input === "f") return at(nextWord(value, caret));
  if (key.ctrl && input === "a") return at(lineStart(value, caret));
  if (key.ctrl && input === "e") return at(lineEnd(value, caret));
  if (key.delete && !key.ctrl && !key.meta && !key.super) return { caret, value: value.slice(0, caret) + value.slice(nextGrapheme(value, caret)) };
  return null;
}

// src/tui/Prompt.tsx
var import_jsx_runtime5 = __toESM(require_jsx_runtime(), 1);
function Prompt({ label, initial, onSubmit, onCancel, onKeep }) {
  const [text, setText] = import_react8.default.useState(initial);
  const [caret, setCaret] = import_react8.default.useState(initial.length);
  const textRef = import_react8.default.useRef(text);
  const caretRef = import_react8.default.useRef(initial.length);
  const write = (next2, at) => {
    textRef.current = next2;
    caretRef.current = at;
    setText(next2);
    setCaret(at);
  };
  const step = (at, dir) => caretMove(textRef.current, at, "", { [dir]: true }, 0)?.caret ?? at;
  const handle = (input, key) => {
    if (key.escape) {
      onCancel();
      return true;
    }
    if (key.return) {
      const trimmed = textRef.current.trim();
      if (trimmed === "" || trimmed === initial) {
        (trimmed !== "" && onKeep ? onKeep : onCancel)();
      } else {
        onSubmit(trimmed);
      }
      return true;
    }
    const t = textRef.current;
    const at = caretRef.current;
    if (key.backspace) {
      const p = step(at, "leftArrow");
      write(t.slice(0, p) + t.slice(at), p);
      return true;
    }
    if (key.ctrl && input === "u") {
      write("", 0);
      return true;
    }
    if (key.home || key.end) {
      write(t, key.home ? 0 : t.length);
      return true;
    }
    if (key.upArrow || key.downArrow) return true;
    const move = caretMove(t, at, input, key, 0);
    if (move) {
      write(move.value, move.caret);
      return true;
    }
    if (key.ctrl || key.meta) {
      return true;
    }
    if (input !== "") {
      write(t.slice(0, at) + input + t.slice(at), at + input.length);
    }
    return false;
  };
  use_input_default((input, key) => {
    const chars = splitPastedInput(input);
    if (chars) {
      for (const ch of chars) {
        const stop = ch === "\r" ? handle("", { ...key, return: true, escape: false }) : handle(ch, { ...key, return: false, escape: false });
        if (stop) return;
      }
      return;
    }
    handle(input, key);
  });
  const next = caretMove(text, caret, "", { rightArrow: true }, 0)?.caret ?? caret;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Box_default, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Text, { bold: true, inverse: true, children: [
      label,
      ": "
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Text, { bold: true, inverse: true, children: sanitizeForTerminal(text.slice(0, caret)) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Text, { bold: true, children: sanitizeForTerminal(text.slice(caret, next)) || " " }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Text, { bold: true, inverse: true, children: sanitizeForTerminal(text.slice(next)) })
  ] });
}
function Confirm({ question, onYes, onNo, destructive }) {
  useReadGate({ confirm: true });
  use_input_default((input, key) => {
    if (key.escape) {
      onNo();
      return;
    }
    if (input === "y" || input === "Y") {
      onYes();
      return;
    }
    if (input === "n" || input === "N") {
      onNo();
      return;
    }
  });
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Box_default, { children: destructive ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Text, { bold: true, ...theme2.error, children: [
    question,
    " y/n"
  ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Text, { children: [
    question,
    " y/n"
  ] }) });
}

// src/tui/dialog-actions.ts
var logoutWarning = (n, m) => `${unsyncedChanges(n)}${m > 0 ? ` (${m} more kept for other accounts)` : ""} will be deleted.`;
var logoutHandlers = (setLogoutAsk, onLogout) => {
  const yes = () => {
    setLogoutAsk(false);
    if (onLogout) {
      onLogout();
    }
  };
  const no = () => {
    setLogoutAsk(false);
  };
  const submit = (value) => {
    if (value === "logout") {
      yes();
    } else {
      setLogoutAsk(false);
    }
  };
  return { yes, no, submit };
};
var emptyTrashHandlers = (store, setEmptyAsk) => {
  const submit = (value) => {
    if (value === "empty") {
      for (const a of emptyTrashActions(store.getState())) {
        store.dispatch(a);
      }
    }
    setEmptyAsk(0);
  };
  const no = () => {
    setEmptyAsk(0);
  };
  return { submit, no };
};
var renameHandlers = (store, tagDialog, setTagDialog) => {
  const submit = (value) => {
    const tagName = tagDialog.tagName;
    store.dispatch({ type: "RENAME_TAG", oldTagName: tagName, newTagName: value });
    setTagDialog(null);
  };
  const cancel = () => {
    setTagDialog(null);
  };
  return { submit, cancel };
};
var deleteTagHandlers = (store, tagDialog, setTagDialog) => {
  const yes = () => {
    store.dispatch({ type: "TRASH_TAG", tagName: tagDialog.tagName });
    setTagDialog(null);
  };
  const no = () => {
    setTagDialog(null);
  };
  return { yes, no };
};

// src/tui/blog-send-ask.ts
var import_react9 = __toESM(require_react(), 1);
import { existsSync as existsSync8 } from "node:fs";
var bsm = null;
var FAIL = "send to blog failed";
var gen = 0;
var bsr = import("./chunks/blog-status-V3CQCOIN.js").then(
  (m) => bsm = m,
  () => null
);
var bst = (dir, id) => bsm ? bsm.blogStatusLine(bsm.loadBlogSend(dir, id)) : null;
var cell = {
  current: {
    blogSendAsk: null,
    setBlogSendAsk: () => void 0,
    closeBlogSend: () => void 0,
    blogOpen: false
  }
};
function useBlogSendAsk() {
  return cell.current;
}
function useBlogSendAskState(noteId, content, setNotice, setNoticeError) {
  const [phase, setPhase] = (0, import_react9.useState)(null);
  const pending = (0, import_react9.useRef)(null);
  const [tick, setTick] = (0, import_react9.useState)(0);
  const noteIdRef = (0, import_react9.useRef)(noteId);
  noteIdRef.current = noteId;
  const contentRef = (0, import_react9.useRef)(content);
  contentRef.current = content;
  const boundNoteIdRef = (0, import_react9.useRef)(null);
  const refused = (0, import_react9.useRef)(false);
  const opens = (0, import_react9.useRef)([]);
  import_react9.default.useLayoutEffect(() => {
    if (tick === 0) return;
    const next = pending.current;
    if (next === null) return;
    pending.current = null;
    const showRefused = refused.current;
    refused.current = false;
    setPhase(next === "close" ? null : next);
    if (showRefused) setNotice(STALE_NOTICES.send);
  }, [tick]);
  const request3 = (next) => {
    if (next === "close") gen += 1;
    pending.current = next;
    setTick((t) => t + 1);
  };
  useReadGate({ confirm: phase?.kind === "send" || phase?.kind === "resend" });
  use_input_default((input, key) => {
    if (key.escape) gen += 1;
    if (phase?.kind !== "send" && phase?.kind !== "resend") return;
    const resend = phase.kind === "resend";
    if (key.escape || input === "n" || input === "N") {
      request3("close");
      return;
    }
    if (input === "y" || input === "Y") {
      const askedId = boundNoteIdRef.current;
      if (!promptMayAct(askedId, noteIdRef.current)) {
        refused.current = true;
        request3("close");
        return;
      }
      const captured = contentRef.current;
      const dir = dataRoot();
      request3("close");
      void bsr.then((m) => {
        if (m === null) throw new Error(FAIL);
        const force = resend || Boolean(m.loadBlogSend(dir, askedId));
        return import("./chunks/blog-send-BRRI6APZ.js").then((m2) => m2.sendNoteToBlog({
          dir,
          noteId: askedId,
          content: captured,
          force,
          now: (/* @__PURE__ */ new Date()).toISOString()
        }));
      }).then(
        () => setNotice("draft sent to your blog"),
        (error) => {
          void import("./chunks/blog-send-BRRI6APZ.js").then(
            (m) => setNoticeError(m.blogSendFailureNotice(error)),
            () => setNoticeError(FAIL)
          );
        }
      );
    }
  });
  const setBlogSendAsk = (v) => {
    if (v === null) {
      request3("close");
      return;
    }
    const dir = dataRoot();
    const configured = existsSync8(`${dir}/blog.json`);
    boundNoteIdRef.current = noteIdRef.current;
    ++gen;
    if (!configured) return request3({ kind: "token", origin: blogOriginFromEnv(process.env) });
    opens.current.push({ t: gen, dir, id: boundNoteIdRef.current });
    const apply4 = (m) => {
      const cur = opens.current.find((o) => o.t === gen);
      opens.current = [];
      if (!cur) return;
      if (m === null) return setNoticeError(FAIL);
      request3({ kind: cur.id && m.loadBlogSend(cur.dir, cur.id) ? "resend" : "send" });
    };
    void bsr.then(apply4, () => apply4(null));
  };
  const closeBlogSend = () => request3("close");
  cell.current = {
    blogSendAsk: phase ? { onYes: () => void 0, onNo: closeBlogSend } : null,
    setBlogSendAsk,
    closeBlogSend,
    blogOpen: phase !== null
  };
  return { phase, request: request3 };
}

// src/tui/blog-send-dialog.tsx
var import_jsx_runtime6 = __toESM(require_jsx_runtime(), 1);
var SEND_QUESTION = "Send this note to your blog as a draft?";
var RESEND_QUESTION = "Already sent as a draft. Send again as a new draft?";
function BlogSendDialog({
  phase,
  setNoticeError,
  request: request3
}) {
  if (phase.kind === "origin") {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      Prompt,
      {
        label: "Blog origin",
        initial: "",
        onSubmit: (origin) => request3({ kind: "token", origin }),
        onCancel: () => request3("close")
      },
      "origin"
    );
  }
  if (phase.kind === "token") {
    const origin = phase.origin;
    const label = origin === DEFAULT_BLOG_ORIGIN ? "Skryf token (new? skryf.art/register, key: https://skryf.art/settings/keys)" : "Blog token";
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      Prompt,
      {
        label,
        initial: "",
        onSubmit: (token) => {
          const dir = dataRoot();
          import("./chunks/blog-config-L3LQXKHW.js").then((m) => m.saveBlogConfig(dir, { origin, token })).then(
            () => request3({ kind: "send" }),
            (error) => {
              const msg = error instanceof Error ? error.message : "blog setup failed";
              setNoticeError(msg);
              request3("close");
            }
          );
        },
        onCancel: () => request3("close")
      },
      "token"
    );
  }
  const resend = phase.kind === "resend";
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Box_default, { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Text, { children: (resend ? RESEND_QUESTION : SEND_QUESTION) + " y/n" }) });
}

// src/tui/KeyHints.tsx
var import_react10 = __toESM(require_react(), 1);
var import_jsx_runtime7 = __toESM(require_jsx_runtime(), 1);
var LIST_HINTS = [
  { key: "?", label: "Help" },
  { key: "n", label: "New" },
  { key: "e", label: "Edit" },
  { key: "g", label: "Add tag" },
  { key: "/", label: "Search" },
  { key: "q", label: "Quit" },
  { key: "Tab", label: "Tags" }
];
var TAGS_HINTS = [
  { key: "j/k", label: "Move" },
  { key: "Enter", label: "Select" },
  { key: "R", label: "Rename" },
  { key: "x", label: "Delete" },
  { key: "Escape", label: "Back" }
];
var TRASH_HINTS = [
  { key: "u", label: "Restore" },
  { key: "D", label: "Delete" },
  { key: "E", label: "Empty" },
  { key: "T", label: "Back" }
];
var EDITING_HINTS = [
  { key: "Enter", label: "Confirm" },
  { key: "Escape", label: "Cancel" }
];
function hintsForContext(ctx) {
  if (ctx === "tags") return TAGS_HINTS;
  if (ctx === "trash") return TRASH_HINTS;
  if (ctx === "editing") return EDITING_HINTS;
  return LIST_HINTS;
}
function visibleHints(entries, width) {
  let list = [...entries];
  while (list.length > 0) {
    const lineLen = list.map((e) => e.key + " " + e.label).join("  ").length;
    if (lineLen <= width) break;
    list = list.slice(0, -1);
  }
  return list;
}
function KeyHints({ context, width, pin }) {
  const base = hintsForContext(context);
  const withPin = context === "list" && pin ? [...base.slice(0, -1), { key: "p", label: pin }, ...base.slice(-1)] : base;
  const extra = context === "list" ? [{ key: "j/k", label: "Move" }, { key: "\u2190\u2192", label: "Panes" }] : context === "tags" ? [{ key: "Tab/\u2192", label: "Notes" }] : [];
  const hints = visibleHints([...withPin, ...extra], width);
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Box_default, { children: hints.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_react10.default.Fragment, { children: [
    i > 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Text, { children: "  " }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Text, { ...theme2.accent, children: h.key }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(Text, { children: [
      " ",
      h.label
    ] })
  ] }, h.key)) });
}

// src/tui/BottomArea.tsx
var import_jsx_runtime8 = __toESM(require_jsx_runtime(), 1);
var itemAskRef = {
  current: { itemAsk: false, setItemAsk: () => {
  }, itemIndex: 0 }
};
function useItemAsk() {
  return itemAskRef.current;
}
var exportAskRef = {
  current: { exportAsk: false, setExportAsk: () => {
  } }
};
function useExportAsk() {
  return exportAskRef.current;
}
function BottomArea({
  store,
  view,
  selectedEntry,
  width,
  onLogout,
  tagEditorOpen,
  setTagEditorOpen,
  tagDialog,
  setTagDialog,
  logoutAsk,
  setLogoutAsk,
  emptyAsk,
  setEmptyAsk,
  copyResult,
  tagsFocused,
  searchOpen,
  itemIndex = 0,
  inlineEditOpen = false,
  setNotice,
  setNoticeError
}) {
  const { allTagNames, connected, word, reason, synced, noteEntries, inTrash, sortLabelStr, pending } = view;
  const [, setBlogTick] = (0, import_react11.useState)(0);
  (0, import_react11.useEffect)(() => {
    let live = true;
    void bsr.then(() => live && setBlogTick((n) => n + 1), () => void 0);
    return () => {
      live = false;
    };
  }, []);
  const blogLine = selectedEntry ? bst(dataRoot(), String(selectedEntry.id)) : null;
  const [itemAsk, setItemAsk] = (0, import_react11.useState)(false);
  itemAskRef.current = { itemAsk, setItemAsk, itemIndex };
  const [exportAsk, setExportAsk] = (0, import_react11.useState)(false);
  exportAskRef.current = { exportAsk, setExportAsk };
  const exportPathRef = (0, import_react11.useRef)(null);
  const { phase, request: request3 } = useBlogSendAskState(
    selectedEntry ? String(selectedEntry.id) : null,
    selectedEntry?.note.content ?? "",
    (message) => setNotice?.(message),
    (message) => setNoticeError?.(message)
  );
  const logout3 = logoutHandlers(setLogoutAsk, onLogout);
  const emptyTrash2 = emptyTrashHandlers(store, setEmptyAsk);
  const rename = tagDialog?.kind === "rename" ? renameHandlers(store, tagDialog, setTagDialog) : null;
  const deleteTag = tagDialog?.kind === "delete" ? deleteTagHandlers(store, tagDialog, setTagDialog) : null;
  useListPaste(!(searchOpen || tagEditorOpen || tagDialog || emptyAsk || logoutAsk || itemAsk || exportAsk || phase || inlineEditOpen), (m) => setNotice?.(m));
  const initialFor = (kind) => {
    if (kind === "rename") return sanitizeForTerminal(tagDialog.tagName);
    if (exportPathRef.current === null) {
      const base = exportFileName(selectedEntry?.note.content ?? "");
      exportPathRef.current = join16(documentsDir(), `${base}.md`);
    }
    return exportPathRef.current;
  };
  const closeExport = () => {
    exportPathRef.current = null;
    setExportAsk(false);
    clearPromptNote();
  };
  const finishExport = (entry, value) => {
    if (entry === null) setNotice?.(STALE_NOTICES.export);
    exportSelectedNote({ selectedEntry: entry, value, setNotice: (v) => setNotice?.(v), setNoticeError: (v) => setNoticeError?.(v) });
    closeExport();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_jsx_runtime8.Fragment, { children: tagEditorOpen ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
      TagEditor,
      {
        tags: boundNoteTags(store),
        allTags: allTagNames,
        onAdd: (name) => addBoundTag({ store, selectedEntry, name, setNotice, close: () => setTagEditorOpen(false) }),
        onRemove: (name) => removeBoundTag({ store, selectedEntry, name, setNotice, close: () => setTagEditorOpen(false) }),
        onClose: () => {
          clearPromptNote();
          setTagEditorOpen(false);
        }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(KeyHints, { context: "editing", width })
  ] }) : tagDialog?.kind === "rename" ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
      Prompt,
      {
        label: "rename tag",
        initial: initialFor("rename"),
        onSubmit: rename.submit,
        onCancel: rename.cancel
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(KeyHints, { context: "editing", width })
  ] }) : tagDialog?.kind === "delete" ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
    Confirm,
    {
      question: "delete tag " + sanitizeForTerminal(tagDialog.tagName) + "?",
      onYes: deleteTag.yes,
      onNo: deleteTag.no,
      destructive: true
    }
  ) : itemAsk ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
      Prompt,
      {
        label: "new check item",
        initial: "",
        onSubmit: (value) => submitBoundItem({ store, selectedEntry, itemIndex, value, setNotice, close: () => setItemAsk(false) }),
        onCancel: () => {
          clearPromptNote();
          setItemAsk(false);
        }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(KeyHints, { context: "editing", width })
  ] }) : exportAsk ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
      Prompt,
      {
        label: "export",
        initial: initialFor("export"),
        onSubmit: (value) => finishExport(entryIfBound(selectedEntry), value),
        onCancel: closeExport,
        onKeep: () => finishExport(entryIfBound(selectedEntry), initialFor("export"))
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(KeyHints, { context: "editing", width })
  ] }) : phase ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
    BlogSendDialog,
    {
      phase,
      setNoticeError: (message) => setNoticeError?.(message),
      request: request3
    }
  ) : logoutAsk ? unsentCount(store) > 0 || keptElsewhere() > 0 ? (() => {
    const unsynced = unsentCount(store);
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
      Prompt,
      {
        label: "log out: " + logoutWarning(unsynced, keptElsewhere()) + " Please type 'logout' to confirm",
        initial: "",
        onSubmit: logout3.submit,
        onCancel: logout3.no
      }
    );
  })() : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
    Confirm,
    {
      question: "log out and delete local data?",
      onYes: logout3.yes,
      onNo: logout3.no,
      destructive: true
    }
  ) : emptyAsk ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
    Prompt,
    {
      label: "empty trash (" + emptyAsk + " notes) - type 'empty' to confirm",
      initial: "",
      onSubmit: emptyTrash2.submit,
      onCancel: emptyTrash2.no
    }
  ) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
    blogLine ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Text, { children: blogLine }) : null,
    selectedEntry && (() => {
      const sl = sharedLine(selectedEntry.note);
      return sl ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Text, { children: sl }) : null;
    })(),
    selectedEntry && selectedEntry.note.systemTags?.includes("published") ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(Text, { children: [
      "published: " + (publishLink(selectedEntry.note) ?? "waiting for link"),
      copyResult?.noteId === selectedEntry.id ? copyResult.ok ? " (copied)" : " (copy failed)" : ""
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(KeyHints, { context: tagsFocused ? "tags" : inTrash ? "trash" : "list", width, pin: selectedEntry ? selectedEntry.note.systemTags.includes("pinned") ? "Unpin" : "Pin" : void 0 }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StatusBar, { connected, word, reason, synced, count: noteEntries.length, width, label: inTrash ? sortLabelStr && sortLabelStr !== "sort: modified" ? "trash  " + sortLabelStr : "trash" : sortLabelStr && sortLabelStr !== "sort: modified" ? sortLabelStr : void 0, pending })
  ] }) });
}

// src/tui/Divider.tsx
var import_jsx_runtime9 = __toESM(require_jsx_runtime(), 1);
function Divider({ height }) {
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Box_default, { width: 1, height, flexDirection: "column", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Text, { ...theme2.muted, children: Array.from({ length: Math.max(0, height) }, () => "\u2502").join("\n") }) });
}

// src/tui/PaneHeading.tsx
var import_jsx_runtime10 = __toESM(require_jsx_runtime(), 1);
function PaneHeading({ label, focused = false, width }) {
  if (focused && width !== void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Box_default, { height: 1, overflow: "hidden", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Text, { ...theme2.headingFocused, ...theme2.accent, children: label.padEnd(width) }) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Text, { ...focused ? theme2.headingFocused : { ...theme2.accent, ...theme2.heading }, children: label });
}

// src/tui/TagPane.tsx
var import_jsx_runtime11 = __toESM(require_jsx_runtime(), 1);
function TagPane({
  tags: tags2,
  selectedIndex,
  focused,
  width,
  height,
  trashRow = false,
  divider = false
}) {
  const rows = trashRow ? ["All notes", ...tags2, "Untagged", "Trash"] : ["All notes", ...tags2, "Untagged"];
  const visibleStart = Math.max(0, selectedIndex - Math.floor((height - 1) / 2));
  const visibleEnd = Math.min(rows.length, visibleStart + height - 1);
  const hiddenAbove = visibleStart;
  const hiddenBelow = rows.length - visibleEnd;
  const moreAboveSlot = hiddenAbove > 0 ? 0 : -1;
  const moreBelowSlot = hiddenBelow > 0 ? Math.max(visibleEnd - visibleStart - 1, 0) : -1;
  const labels = rows.slice(visibleStart, visibleEnd).map((tag, idx) => {
    if (idx === moreAboveSlot) return "\u2026 " + hiddenAbove + " more";
    if (idx === moreBelowSlot && idx !== moreAboveSlot) return "\u2026 " + hiddenBelow + " more";
    return sanitizeForTerminal(String(tag ?? ""));
  });
  const content = /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(Box_default, { flexDirection: "column", width, height, children: [
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(PaneHeading, { label: "Tags", focused, width: divider ? width - 1 : width }),
    labels.map((label, idx) => {
      const actualIndex = visibleStart + idx;
      const isSelected = actualIndex === selectedIndex;
      const isMore = idx === moreAboveSlot || idx === moreBelowSlot && idx !== moreAboveSlot;
      const isSystem = actualIndex === 0 || actualIndex === rows.length - 1 || trashRow && actualIndex === rows.length - 2;
      const labelStyle = isSelected ? focused ? { ...theme2.selection, ...theme2.accent } : theme2.accent : isSystem && !isMore ? theme2.muted : {};
      return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(Box_default, { children: [
        isMore ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Text, { children: "\xA0" }) : isSelected ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Text, { ...focused ? { ...theme2.selection, ...theme2.accent } : { bold: true }, children: ">" }) : actualIndex === 0 || actualIndex === rows.length - 1 || trashRow && actualIndex === rows.length - 2 ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Text, { children: "\xB7" }) : /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Text, { children: " " }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Text, { ...labelStyle, children: label.length > width - 2 ? label.slice(0, width - 3) + "\u2026" : label })
      ] }, actualIndex);
    })
  ] });
  if (divider) {
    return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(Box_default, { flexDirection: "row", width, height, children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Box_default, { flexDirection: "column", width: width - 1, height, children: content }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Divider, { height })
    ] });
  }
  return content;
}

// src/core/wrap.ts
var segmenter2 = new Intl.Segmenter("en", { granularity: "grapheme" });
function cellCut(text, w) {
  let cells = 0;
  for (const { segment, index } of segmenter2.segment(text)) {
    cells += cellWidth(segment);
    if (cells > w) return index > 0 ? index : segment.length < text.length ? segment.length : -1;
  }
  return -1;
}
function wrapLines(content, width) {
  const w = Math.max(1, width);
  const lines = content.split("\n");
  const result = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line === "") {
      result.push({ text: "", line: i });
    } else {
      let rest = line;
      const ascii = /^[\x20-\x7e]*$/.test(line);
      const rowEnd = (text) => ascii ? text.length > w ? w : -1 : cellCut(text, w);
      for (let end = rowEnd(rest); end !== -1; end = rowEnd(rest)) {
        const cut = rest.lastIndexOf(" ", end);
        if (cut <= 0) {
          result.push({ text: rest.slice(0, end).trimEnd(), line: i });
          rest = rest.slice(end).replace(/^ +/, "");
        } else {
          result.push({ text: rest.slice(0, cut).trimEnd(), line: i });
          rest = rest.slice(cut).replace(/^ +/, "");
        }
      }
      result.push({ text: rest, line: i });
    }
  }
  return result;
}

// src/core/note-row.ts
var segmenter3 = new Intl.Segmenter("en", { granularity: "grapheme" });
function displayCells(s) {
  let cells = 0;
  for (const { segment } of segmenter3.segment(s)) cells += cellWidth(segment);
  return cells;
}
function noteRow(note, width, query) {
  const { title: rawTitle, preview: rawPreview } = note_utils_default(note, query);
  const title = sanitizeForTerminal(rawTitle);
  const preview = sanitizeForTerminal(rawPreview);
  const truncatedTitle = displayCells(title) > width - 2 ? wrapLines(title, width - 4)[0].text + ".." : title;
  const marker = "";
  const rows = wrapLines(preview, width - 4);
  const previewLines = rows.slice(0, 2).map((r) => r.text).filter((t) => t !== "");
  return { title: truncatedTitle, marker, previewLines };
}

// src/tui/NoteList.tsx
var import_jsx_runtime12 = __toESM(require_jsx_runtime(), 1);
function listColWidth(width) {
  return Math.min(Math.floor(width * 0.4), 60);
}
function isBoundary(notes2, i) {
  return i > 0 && notes2[i - 1].systemTags.includes("pinned") && !notes2[i].systemTags.includes("pinned");
}
function NoteList({
  notes: notes2,
  selectedIndex,
  width,
  height,
  query,
  focused = false
}) {
  const listHeight = height - 2;
  const colWidth = listColWidth(width);
  const bodyHeight = listHeight - 1;
  const perNote = 4;
  const boundaryExists = notes2.some((_, i) => isBoundary(notes2, i));
  const labelExists = notes2.length > 0 && notes2[0].systemTags.includes("pinned");
  const visibleCount = Math.max(
    1,
    Math.floor((listHeight - (boundaryExists ? 1 : 0) - (labelExists ? 1 : 0)) / perNote)
  );
  const maxStart = Math.max(0, notes2.length - visibleCount);
  let visibleStart = Math.min(
    Math.max(0, selectedIndex - Math.floor(visibleCount / 2)),
    maxStart
  );
  const visibleEnd = Math.min(notes2.length, visibleStart + visibleCount);
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(Box_default, { flexDirection: "column", height: listHeight, width: colWidth, children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(PaneHeading, { label: "Notes", focused, width: colWidth }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Box_default, { flexDirection: "column", height: bodyHeight, children: notes2.slice(visibleStart, visibleEnd).map((note, idx) => {
      const actualIndex = visibleStart + idx;
      const isSelected = actualIndex === selectedIndex;
      const { title, marker, previewLines } = noteRow(note, colWidth, query);
      const lines = [];
      if (labelExists && actualIndex === 0) {
        lines.push(
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Text, { wrap: "truncate", ...theme2.muted, children: "Pinned" }, "pinned-label")
        );
      }
      if (isBoundary(notes2, actualIndex)) {
        lines.push(
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Text, { wrap: "truncate", ...theme2.muted, children: "\u2500".repeat(colWidth - 2) }, `rule-${idx}`)
        );
      }
      lines.push(
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(Box_default, { children: [
          isSelected && focused ? /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Text, { ...theme2.selection, ...theme2.accent, children: ">" }) : isSelected ? /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Text, { bold: true, ...theme2.accent, children: ">" }) : /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Text, { children: " " }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(Text, { ...isSelected && focused ? theme2.selection : theme2.heading, ...isSelected ? theme2.accent : {}, children: [
            title,
            marker
          ] })
        ] }, `title-${idx}`)
      );
      for (let p = 0; p < previewLines.length; p++) {
        lines.push(
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Box_default, { marginLeft: 4, children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Text, { ...theme2.muted, children: previewLines[p] }) }, `preview-${idx}-${p}`)
        );
      }
      lines.push(/* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Text, { children: " " }, `blank-${idx}`));
      return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Box_default, { flexDirection: "column", children: lines }, idx);
    }) })
  ] });
}

// src/tui/History.tsx
var import_jsx_runtime13 = __toESM(require_jsx_runtime(), 1);
function History({
  rows,
  selectedIndex,
  loading,
  width,
  height
}) {
  const listHeight = height - 3;
  const colWidth = Math.floor(width * 0.4);
  const visibleStart = Math.max(0, selectedIndex - Math.floor(listHeight / 2));
  const visibleEnd = Math.min(rows.length, visibleStart + listHeight);
  const truncate = (text) => {
    if (text.length > colWidth - 2) {
      return text.slice(0, colWidth - 4) + "..";
    }
    return text;
  };
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(Box_default, { flexDirection: "column", height: listHeight, width: colWidth, children: [
    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(PaneHeading, { label: "History", focused: true, width: colWidth }),
    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Box_default, { flexDirection: "column", children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Box_default, { children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Text, { children: loading ? "loading..." : "no earlier versions" }) }) : rows.slice(visibleStart, visibleEnd).map((row, idx) => {
      const actualIndex = visibleStart + idx;
      const isSelected = actualIndex === selectedIndex;
      const truncated = truncate(row);
      return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(Box_default, { children: [
        isSelected && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Text, { bold: true, children: ">" }),
        !isSelected && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Text, { children: " " }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Text, { children: truncated })
      ] }, idx);
    }) })
  ] });
}

// src/core/md-inline.ts
var import_remove_markdown2 = __toESM(require_remove_markdown(), 1);
var LINK_OPEN = "\uE000";
var LINK_CLOSE = "\uE001";
var CODE_OPEN = "\uE002";
var CODE_CLOSE = "\uE003";
var BULLET = "\uE004";
var CHECK_EMPTY = "\uE005";
var CHECK_DONE = "\uE006";
var IMG_OPEN = "\uE007";
var IMG_CLOSE = "\uE008";
var OWN_SENTINELS = new RegExp(`[${LINK_OPEN}-${IMG_CLOSE}]`, "g");
function expandMasked(stripped, markerPrefix) {
  const spans = [];
  let text = "";
  let openStart = -1;
  let openKind = null;
  for (const ch of stripped) {
    if (ch === LINK_OPEN || ch === CODE_OPEN) {
      openStart = text.length;
      openKind = ch === LINK_OPEN ? "link" : "code";
    } else if (ch === LINK_CLOSE || ch === CODE_CLOSE) {
      if (openStart >= 0 && openKind !== null && text.length > openStart) {
        spans.push({ start: openStart, end: text.length, kind: openKind });
      }
      openStart = -1;
      openKind = null;
    } else if (ch === IMG_OPEN) {
    } else if (ch === IMG_CLOSE) {
      openStart = -1;
      openKind = null;
    } else if (ch === BULLET || ch === CHECK_EMPTY || ch === CHECK_DONE) {
      text += markerPrefix;
    } else {
      text += ch;
    }
  }
  return { text, spans };
}
function headingLevel(raw) {
  return /^(#{1,6})\s/.exec(raw.replace(OWN_SENTINELS, ""))?.[1].length ?? 0;
}
function markdownBodyLine(raw) {
  const clean = raw.replace(OWN_SENTINELS, "");
  const masked = clean.replace(/^#{1,6}\s+/, "").replace(
    /^([-*])\s+\[([ xX])\]\s+/,
    (_match, _marker, state) => state === " " ? CHECK_EMPTY : CHECK_DONE
  ).replace(/^([-*])\s+/, BULLET).replace(/!\[([^\]]*)\]\([^)]*\)/g, (_match, alt) => IMG_OPEN + alt + IMG_CLOSE).replace(/\[([^\]]*)\]\([^)]*\)/g, (_match, label) => LINK_OPEN + label + LINK_CLOSE).replace(/`([^`]*)`/g, (_match, content) => CODE_OPEN + content + CODE_CLOSE);
  const stripped = (0, import_remove_markdown2.default)(masked);
  const isHeading = headingLevel(clean) > 0;
  const markerPrefix = stripped.startsWith(CHECK_EMPTY) ? "\u2610 " : stripped.startsWith(CHECK_DONE) ? "\u2611 " : stripped.startsWith(BULLET) ? "\u2022 " : "";
  const { text, spans } = expandMasked(stripped, markerPrefix);
  return { text, isHeading, spans };
}
function rowSpans(lineText, rows, spans) {
  const ranges = [];
  let searchFrom = 0;
  for (const row of rows) {
    const at = lineText.indexOf(row, searchFrom);
    const start2 = at < 0 ? searchFrom : at;
    const end = start2 + row.length;
    ranges.push([start2, end]);
    searchFrom = end;
  }
  return ranges.map(([rowStart, rowEnd]) => {
    const out = [];
    for (const span of spans) {
      const start2 = Math.max(span.start, rowStart);
      const end = Math.min(span.end, rowEnd);
      if (start2 < end) {
        out.push({ start: start2 - rowStart, end: end - rowStart, kind: span.kind });
      }
    }
    return out;
  });
}
function bodyRowSpans(lines, rows) {
  const byLine = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const texts = byLine.get(row.line);
    if (texts) {
      texts.push(row.text);
    } else {
      byLine.set(row.line, [row.text]);
    }
  }
  const perLine = /* @__PURE__ */ new Map();
  for (const [line, rowTexts] of byLine) {
    const source = lines[line];
    perLine.set(line, rowSpans(source.text, rowTexts, source.spans));
  }
  const next = /* @__PURE__ */ new Map();
  return rows.map(({ line }) => {
    const index = next.get(line) ?? 0;
    next.set(line, index + 1);
    return perLine.get(line)?.[index] ?? [];
  });
}

// src/tui/md-row.tsx
var import_jsx_runtime14 = __toESM(require_jsx_runtime(), 1);
function glyphOf(text) {
  if (text.startsWith("\u2610")) return { char: "\u2610", end: 1 };
  if (text.startsWith("\u2611")) return { char: "\u2611", end: 1 };
  return null;
}
function clip(spans, from) {
  const out = [];
  for (const span of spans) {
    const start2 = Math.max(span.start, from);
    if (start2 < span.end) out.push({ start: start2, end: span.end, kind: span.kind });
  }
  return out;
}
function bodyPieces(text, spans, glyphEnd) {
  const pieces = [];
  let cursor = glyphEnd;
  for (const span of clip(spans, glyphEnd)) {
    if (span.start > cursor) pieces.push(text.slice(cursor, span.start));
    pieces.push(
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Text, { ...span.kind === "link" ? theme2.link : theme2.code, children: text.slice(span.start, span.end) }, pieces.length)
    );
    cursor = span.end;
  }
  pieces.push(text.slice(cursor));
  return pieces;
}
function MdRowText({ text, spans }) {
  const glyph = glyphOf(text);
  if (!glyph) return /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Text, { children: bodyPieces(text, spans, 0) });
  const glyphStyle = glyph.char === "\u2611" ? theme2.success : theme2.muted;
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(import_jsx_runtime14.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Text, { children: " " }, "sp"),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Text, { ...glyphStyle, children: glyph.char }, "g"),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Text, { children: bodyPieces(text, spans, glyph.end) }, "b")
  ] });
}

// src/tui/Preview.tsx
var import_jsx_runtime15 = __toESM(require_jsx_runtime(), 1);
function previewColWidth(width) {
  return Math.min(Math.floor(width * 0.6) - 1, 100);
}
function isMarkdownNote(note) {
  return note.systemTags.includes("markdown");
}
function Preview({ note, width, height, rendered = false, cursorLine, focused, inTrash = false }) {
  const previewHeight = height - 2;
  const colWidth = previewColWidth(width);
  if (!note) {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(Box_default, { flexDirection: "row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Divider, { height: previewHeight }),
      /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
        Box_default,
        {
          flexDirection: "column",
          height: previewHeight,
          width: colWidth,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(PaneHeading, { label: "Preview", focused, width: colWidth }),
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Box_default, { flexDirection: "column", children: /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Text, { children: "Select a note to preview" }) })
          ]
        }
      )
    ] });
  }
  const title = sanitizeForTerminal(note_utils_default(note).title);
  const content = sanitizeForTerminal(note.content || "");
  let displayContent;
  let processedLines = [];
  let levels = [];
  if (typeof cursorLine === "number") {
    displayContent = content;
  } else if (rendered && isMarkdownNote(note)) {
    const raw = content.split("\n");
    processedLines = raw.map(markdownBodyLine);
    levels = raw.map(headingLevel);
    displayContent = processedLines.map((p) => p.text).join("\n");
  } else {
    displayContent = content;
  }
  let bodyContent;
  let bodyHeadingFlags = [];
  let bodyLines = [];
  if (typeof cursorLine !== "number") {
    const nl = displayContent.indexOf("\n");
    const firstLine = nl === -1 ? displayContent : displayContent.slice(0, nl);
    if (firstLine === title) {
      bodyContent = nl === -1 ? "" : displayContent.slice(nl + 1);
      bodyLines = processedLines.length > 1 ? processedLines.slice(1) : [];
      levels = levels.slice(1);
    } else {
      bodyContent = displayContent;
      bodyLines = processedLines;
    }
  } else {
    bodyContent = displayContent;
    bodyLines = processedLines;
  }
  bodyHeadingFlags = bodyLines.map((p) => p.isHeading);
  const rows = wrapLines(bodyContent, colWidth);
  const isRenderedMarkdown = processedLines.length > 0;
  const rowSpansByRow = isRenderedMarkdown ? bodyRowSpans(bodyLines, rows).map(
    (spans, i) => bodyHeadingFlags[rows[i].line] ? [] : spans
  ) : [];
  let cursorRowIndex = null;
  if (typeof cursorLine === "number") {
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].line === cursorLine) {
        cursorRowIndex = i;
        break;
      }
    }
  }
  const shownTags = note.tags.filter((t) => !is_email_tag_default(t)).map((t) => sanitizeForTerminal(t));
  const avail = shownTags.length > 0 ? previewHeight - 3 : previewHeight - 2;
  let start2 = 0;
  let gutterRows = [];
  if (cursorRowIndex !== null && cursorRowIndex !== void 0) {
    const at = cursorRowIndex;
    start2 = at < avail ? 0 : at - avail + 1;
    gutterRows = rows.map((r, i) => {
      if (i - start2 < 0) return null;
      if (r.line === cursorLine) return ">";
      return " ";
    });
  }
  const visibleRows = rows.slice(start2, start2 + avail);
  const titleText = /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(PaneHeading, { label: "Preview: " + title, focused, width: colWidth });
  return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(Box_default, { flexDirection: "row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Divider, { height: previewHeight }),
    /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
      Box_default,
      {
        flexDirection: "column",
        height: previewHeight,
        width: colWidth,
        children: [
          titleText,
          shownTags.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Text, { children: shownTags.map((t) => "#" + t).join(" ") }) : null,
          inTrash ? /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Text, { children: " " }) : /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(Text, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Text, { ...theme2.accent, children: "g" }),
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Text, { ...theme2.muted, children: " add tag" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Box_default, { flexDirection: "column", children: visibleRows.map((row, idx) => {
            const gutter = gutterRows[start2 + idx] ?? "";
            const rowText = row.text || " ";
            const isHeading = bodyHeadingFlags[row.line] ?? false;
            const level = levels[row.line] ?? 0;
            const spans = rowSpansByRow[start2 + idx] ?? [];
            return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
              Text,
              {
                bold: isHeading,
                ...isHeading ? headingStyle(level) : {},
                wrap: "truncate",
                children: [
                  gutter,
                  /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(MdRowText, { text: rowText, spans })
                ]
              },
              idx
            );
          }) })
        ]
      }
    )
  ] });
}

// src/tui/InlineEditor.tsx
var import_react18 = __toESM(require_react(), 1);

// node_modules/react-ink-textarea/dist/TextArea.js
var import_jsx_runtime16 = __toESM(require_jsx_runtime(), 1);
var import_react16 = __toESM(require_react(), 1);

// node_modules/react-ink-textarea/dist/constants.js
var DEFAULT_CURSOR_INTERVAL = 500;
var DEFAULT_TYPING_PAUSE = 450;
var DEFAULT_MAX_UNDO = 128;
var DEFAULT_UNDO_GROUP_DELAY = 750;
var DEFAULT_AUTO_NEW_LINE_LIMIT = 3;
var DEFAULT_INITIAL_LINE_COUNT = 2;
var DEFAULT_TAB_WIDTH = 4;
var DEFAULT_KEYBINDINGS = {
  Enter: true,
  "Ctrl+J": true,
  "Ctrl+Enter": true,
  "Shift+Enter": true,
  "Alt+Enter": true,
  Up: true,
  Down: true,
  Left: true,
  Right: true,
  "Alt+B": true,
  "Alt+F": true,
  "Ctrl+A": true,
  "Ctrl+E": true,
  "Ctrl+W": true,
  "Ctrl+U": true,
  "Ctrl+K": true,
  Backspace: true,
  Delete: true,
  "Alt+Backspace": true,
  "Ctrl+Z": true,
  "Ctrl+Y": true
};
var NAV_KEYBINDINGS = [
  "Up",
  "Down",
  "Left",
  "Right",
  "Alt+B",
  "Alt+F",
  "Ctrl+A",
  "Ctrl+E"
];

// node_modules/react-ink-textarea/dist/textUtils.js
var segmenter4 = new Intl.Segmenter("en", { granularity: "grapheme" });
var graphemeWidth = (g, tabWidth = 1) => {
  if (g.length === 0)
    return 0;
  if (g === "	")
    return Math.max(1, tabWidth);
  const c = g.charCodeAt(0);
  if (g.length === 1) {
    if (c >= 32 && c < 127)
      return 1;
    if (c < 32)
      return 0;
  }
  return stringWidth(g);
};
var COMBINING_RANGES = [
  [768, 879],
  [6832, 6911],
  [7616, 7679],
  [8400, 8447],
  [65056, 65071]
];
var isLikelyCombining = (code) => {
  for (const [lo, hi] of COMBINING_RANGES) {
    if (code >= lo && code <= hi)
      return true;
  }
  return false;
};
var isHighSurrogate = (code) => code >= 55296 && code <= 56319;
var isLowSurrogate2 = (code) => code >= 56320 && code <= 57343;
var prevGraphemeOffset = (value, cursor) => {
  if (cursor <= 0)
    return 0;
  if (cursor > value.length)
    cursor = value.length;
  const prev = value.charCodeAt(cursor - 1);
  if (prev < 128 && !isLowSurrogate2(prev)) {
    return cursor - 1;
  }
  let lastStart = 0;
  for (const seg of segmenter4.segment(value)) {
    if (seg.index >= cursor)
      break;
    lastStart = seg.index;
  }
  return lastStart;
};
var nextGraphemeOffset = (value, cursor) => {
  if (cursor >= value.length)
    return value.length;
  if (cursor < 0)
    cursor = 0;
  const here = value.charCodeAt(cursor);
  const next = cursor + 1 < value.length ? value.charCodeAt(cursor + 1) : -1;
  if (here < 128 && !isHighSurrogate(here) && (next === -1 || !isLikelyCombining(next))) {
    return cursor + 1;
  }
  for (const seg of segmenter4.segment(value)) {
    const segEnd = seg.index + seg.segment.length;
    if (segEnd > cursor)
      return segEnd;
  }
  return value.length;
};
var countTrailingEmptyLines = (text) => {
  let count = 0;
  for (let i = text.length - 1; i >= 0; i--) {
    if (text[i] === "\n") {
      count++;
    } else {
      break;
    }
  }
  return count;
};
var findLineStart = (value, cursor) => {
  if (cursor <= 0)
    return 0;
  const idx = value.lastIndexOf("\n", cursor - 1);
  return idx === -1 ? 0 : idx + 1;
};
var findLineEnd = (value, cursor) => {
  const idx = value.indexOf("\n", cursor);
  return idx === -1 ? value.length : idx;
};
var findPrevWordBoundary = (value, cursor) => {
  let pos = cursor - 1;
  while (pos >= 0 && /\s/.test(value[pos])) {
    pos -= 1;
  }
  while (pos >= 0 && !/\s/.test(value[pos])) {
    pos -= 1;
  }
  return pos + 1;
};
var findNextWordBoundary = (value, cursor) => {
  let pos = cursor;
  while (pos < value.length && !/\s/.test(value[pos])) {
    pos += 1;
  }
  while (pos < value.length && /\s/.test(value[pos])) {
    pos += 1;
  }
  return pos;
};
var getCursorLineAndColumn = (value, cursor) => {
  let line = 0;
  let lastLineStart = 0;
  for (let i = 0; i < cursor; i++) {
    if (value[i] === "\n") {
      line += 1;
      lastLineStart = i + 1;
    }
  }
  return { line, column: cursor - lastLineStart };
};
var computeVisualUpCursor = (value, cursor, lineWidth, rows) => {
  if (rows && rows.length > 0 && lineWidth > 0) {
    const { line, column } = getCursorLineAndColumn(value, cursor);
    const idx = visualRowForCursor(rows, line, column, lineWidth);
    if (idx <= 0)
      return findLineStart(value, cursor);
    const cur = rows[idx];
    const prev = rows[idx - 1];
    if (prev.isVirtualLine)
      return findLineStart(value, cursor);
    const offsetInCur = cursor - cur.absStart;
    return prev.absStart + Math.min(offsetInCur, prev.text.length);
  }
  const { line: currentLine, column: col } = getCursorLineAndColumn(value, cursor);
  const vRow = Math.floor(col / lineWidth);
  const vCol = col % lineWidth;
  if (vRow > 0) {
    const lineStart2 = findLineStart(value, cursor);
    const lineEnd2 = findLineEnd(value, cursor);
    return Math.min(lineStart2 + (vRow - 1) * lineWidth + vCol, lineEnd2);
  }
  if (currentLine === 0)
    return findLineStart(value, cursor);
  const prevLineEnd = findLineStart(value, cursor) - 1;
  const prevLineStart = findLineStart(value, prevLineEnd);
  const prevLineLength = prevLineEnd - prevLineStart;
  const prevLastVRow = Math.floor(prevLineLength / lineWidth);
  return Math.min(prevLineStart + prevLastVRow * lineWidth + vCol, prevLineStart + prevLineLength);
};
var computeVisualDownCursor = (value, cursor, lineWidth, rows) => {
  if (rows && rows.length > 0 && lineWidth > 0) {
    const { line, column: column2 } = getCursorLineAndColumn(value, cursor);
    const idx = visualRowForCursor(rows, line, column2, lineWidth);
    if (idx < 0)
      return null;
    let nextIdx = idx + 1;
    while (nextIdx < rows.length && rows[nextIdx].isVirtualLine)
      nextIdx += 1;
    if (nextIdx >= rows.length)
      return null;
    const cur = rows[idx];
    const next = rows[nextIdx];
    const offsetInCur = cursor - cur.absStart;
    return next.absStart + Math.min(offsetInCur, next.text.length);
  }
  const { column } = getCursorLineAndColumn(value, cursor);
  const currentLineStart = findLineStart(value, cursor);
  const currentLineEnd = findLineEnd(value, cursor);
  const currentLineLength = currentLineEnd - currentLineStart;
  const vRow = Math.floor(column / lineWidth);
  const vCol = column % lineWidth;
  const lastVRow = Math.floor(currentLineLength / lineWidth);
  if (vRow < lastVRow) {
    return Math.min(currentLineStart + (vRow + 1) * lineWidth + vCol, currentLineEnd);
  }
  if (currentLineEnd >= value.length)
    return null;
  const nextLineStart = currentLineEnd + 1;
  const nextLineEnd = findLineEnd(value, nextLineStart);
  return Math.min(nextLineStart + vCol, nextLineEnd);
};
var computeLabels = (value, labels) => {
  if (labels.length === 0 || value.length === 0)
    return [];
  const out = new Array(value.length).fill("text");
  for (const rule of labels) {
    const flags = rule.pattern.flags.includes("g") ? rule.pattern.flags : rule.pattern.flags + "g";
    const re = new RegExp(rule.pattern.source, flags);
    for (const m of value.matchAll(re)) {
      const start2 = m.index ?? 0;
      const end = start2 + m[0].length;
      if (end === start2)
        continue;
      const resolved = typeof rule.label === "string" ? rule.label : rule.label(m);
      if (!resolved)
        continue;
      for (let i = start2; i < end; i++) {
        if (out[i] === "text")
          out[i] = resolved;
      }
    }
  }
  return out;
};
var computeSegments = (labelByChar) => {
  const segs = [];
  if (labelByChar.length === 0)
    return segs;
  let start2 = 0;
  for (let i = 1; i <= labelByChar.length; i++) {
    if (i === labelByChar.length || labelByChar[i] !== labelByChar[start2]) {
      segs.push({ start: start2, end: i, label: labelByChar[start2] });
      start2 = i;
    }
  }
  return segs;
};
var getLabelAt = (labelByChar, cursor) => {
  if (cursor < 0 || cursor >= labelByChar.length)
    return "text";
  return labelByChar[cursor];
};
var findSegmentIndex = (segments, cursor) => {
  if (segments.length === 0)
    return 0;
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    if (cursor >= s.start && cursor < s.end)
      return i;
  }
  return segments.length;
};
var buildVisualRows = (lines, lineWidthAt, cursorLine, cursorColumn, initialLineCount, tabWidth = 1) => {
  const rows = [];
  let absStart = 0;
  const resolveWidth = typeof lineWidthAt === "function" ? lineWidthAt : () => lineWidthAt;
  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const lineText = lines[lineIdx];
    const lineAbsStart = absStart;
    const firstWidth = resolveWidth(lineIdx, 0);
    if (firstWidth <= 0 || lineText.length === 0) {
      rows.push({
        lineIdx,
        chunkIdx: 0,
        absStart: lineAbsStart,
        text: lineText,
        isLastChunkOfLine: true,
        isVirtualLine: false
      });
    } else {
      let chunkBuf = "";
      let chunkVisualWidth = 0;
      let chunkSliceStart = 0;
      let chunkIdx = 0;
      let lastChunkVisualWidth = 0;
      const widthForCurrentChunk = () => Math.max(1, resolveWidth(lineIdx, chunkIdx));
      const flushChunk = (isLast) => {
        rows.push({
          lineIdx,
          chunkIdx,
          absStart: lineAbsStart + chunkSliceStart,
          text: chunkBuf,
          isLastChunkOfLine: isLast,
          isVirtualLine: false
        });
        lastChunkVisualWidth = chunkVisualWidth;
        chunkIdx += 1;
        chunkSliceStart += chunkBuf.length;
        chunkBuf = "";
        chunkVisualWidth = 0;
      };
      const isAsciiSimple = (() => {
        for (let i = 0; i < lineText.length; i++) {
          const c = lineText.charCodeAt(i);
          if (c >= 128 || c < 32)
            return false;
        }
        return true;
      })();
      if (isAsciiSimple) {
        let i = 0;
        while (i < lineText.length) {
          const w = widthForCurrentChunk();
          chunkBuf = lineText.slice(i, i + w);
          chunkVisualWidth = chunkBuf.length;
          i += chunkBuf.length;
          flushChunk(i >= lineText.length);
        }
      } else {
        for (const seg of segmenter4.segment(lineText)) {
          const g = seg.segment;
          const gw = graphemeWidth(g, tabWidth);
          if (chunkVisualWidth + gw > widthForCurrentChunk() && chunkBuf.length > 0) {
            flushChunk(false);
          }
          chunkBuf += g;
          chunkVisualWidth += gw;
        }
        flushChunk(true);
      }
      const isCursorLine = lineIdx === cursorLine;
      const lastChunkWidth = resolveWidth(lineIdx, Math.max(0, chunkIdx - 1));
      const cursorWantsExtraRow = isCursorLine && cursorColumn === lineText.length && cursorColumn > 0 && lastChunkVisualWidth === lastChunkWidth;
      if (cursorWantsExtraRow) {
        const prev = rows[rows.length - 1];
        rows[rows.length - 1] = { ...prev, isLastChunkOfLine: false };
        rows.push({
          lineIdx,
          chunkIdx,
          absStart: lineAbsStart + lineText.length,
          text: "",
          isLastChunkOfLine: true,
          isVirtualLine: false
        });
      }
    }
    absStart = lineAbsStart + lineText.length + 1;
  }
  const padCount = Math.max(0, initialLineCount - lines.length);
  for (let p = 0; p < padCount; p++) {
    rows.push({
      lineIdx: lines.length + p,
      chunkIdx: 0,
      absStart,
      text: "",
      isLastChunkOfLine: true,
      isVirtualLine: true
    });
  }
  return rows;
};
var visualRowForCursor = (rows, cursorLine, cursorColumn, lineWidth) => {
  if (lineWidth <= 0) {
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (row.lineIdx === cursorLine && !row.isVirtualLine)
        return i;
    }
    return -1;
  }
  let lineAbsStart = -1;
  let pick = -1;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.lineIdx !== cursorLine || row.isVirtualLine) {
      if (lineAbsStart >= 0)
        break;
      continue;
    }
    if (lineAbsStart < 0)
      lineAbsStart = row.absStart;
    const chunkStartCol = row.absStart - lineAbsStart;
    if (chunkStartCol <= cursorColumn) {
      pick = i;
    } else {
      break;
    }
  }
  return pick;
};
var getCursorFromLineColumn = (value, line, column) => {
  const lines = value.split("\n");
  const numLines = lines.length;
  const clampedLine = Math.max(0, Math.min(line, numLines - 1));
  const targetLine = lines[clampedLine] ?? "";
  let clampedCol;
  if (line > numLines - 1) {
    clampedCol = targetLine.length;
  } else {
    clampedCol = Math.max(0, Math.min(column, targetLine.length));
  }
  let cursor = 0;
  for (let i = 0; i < clampedLine; i++) {
    cursor += lines[i].length + 1;
  }
  cursor += clampedCol;
  return { cursor, clampedLine, clampedCol };
};

// node_modules/react-ink-textarea/dist/hooks/useCursorState.js
var import_react12 = __toESM(require_react(), 1);
var normalizeNewlines = (s) => s.indexOf("\r") === -1 ? s : s.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
var useCursorState = ({ controlledValue, controlledPosition, onChange, onCursorAttempt }) => {
  const isControlled = controlledValue !== void 0;
  const [internalValue, setInternalValue] = (0, import_react12.useState)("");
  const [internalCursor, setInternalCursor] = (0, import_react12.useState)(0);
  const rawValue = isControlled ? controlledValue : internalValue;
  const value = normalizeNewlines(rawValue);
  const valueRef = (0, import_react12.useRef)(value);
  (0, import_react12.useEffect)(() => {
    valueRef.current = value;
  }, [value]);
  const processExternalPosition = () => {
    if (controlledPosition === void 0) {
      const clamped = Math.max(0, Math.min(internalCursor, value.length));
      return { cursor: clamped, wasClamped: clamped !== internalCursor };
    }
    const [line, col] = controlledPosition;
    const { cursor: cursor2, clampedLine, clampedCol } = getCursorFromLineColumn(value, line, col);
    return {
      cursor: cursor2,
      wasClamped: line !== clampedLine || col !== clampedCol
    };
  };
  const { cursor, wasClamped } = processExternalPosition();
  const lastClampDispatchRef = (0, import_react12.useRef)(null);
  (0, import_react12.useEffect)(() => {
    if (!wasClamped)
      return;
    if (lastClampDispatchRef.current === cursor)
      return;
    lastClampDispatchRef.current = cursor;
    onCursorAttempt?.(cursor);
  }, [wasClamped, cursor]);
  const setValue = (updater) => {
    const newValue = typeof updater === "function" ? updater(value) : updater;
    if (!isControlled) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
  };
  const isCursorControlled = controlledPosition !== void 0;
  const setCursor = (updater, valueForCalculation) => {
    const newCursor = typeof updater === "function" ? updater(cursor) : updater;
    if (!isCursorControlled) {
      setInternalCursor(newCursor);
    }
    if (onCursorAttempt) {
      onCursorAttempt(newCursor, valueForCalculation);
    }
  };
  return { value, cursor, setValue, setCursor };
};

// node_modules/react-ink-textarea/dist/hooks/useUndo.js
var import_react13 = __toESM(require_react(), 1);
var useUndo = ({ maxUndo, undoGroupDelay }) => {
  const undoStack = (0, import_react13.useRef)([]);
  const redoStack = (0, import_react13.useRef)([]);
  const lastMutationTime = (0, import_react13.useRef)(0);
  const lastMutationType = (0, import_react13.useRef)(null);
  const pushCapped = (stack, entry) => {
    if (stack.length >= maxUndo) {
      stack.shift();
    }
    stack.push(entry);
  };
  const pushUndo = (type, value, cursor) => {
    redoStack.current.length = 0;
    const now = Date.now();
    const elapsed = now - lastMutationTime.current;
    const sameType = type === lastMutationType.current;
    lastMutationTime.current = now;
    lastMutationType.current = type;
    if (elapsed < undoGroupDelay && sameType) {
      return;
    }
    pushCapped(undoStack.current, { value, cursor });
  };
  const undo = (value, cursor) => {
    const entry = undoStack.current.pop();
    if (entry) {
      pushCapped(redoStack.current, { value, cursor });
    }
    return entry;
  };
  const redo = (value, cursor) => {
    const entry = redoStack.current.pop();
    if (entry) {
      pushCapped(undoStack.current, { value, cursor });
    }
    return entry;
  };
  const resetMutationTracking = () => {
    lastMutationTime.current = 0;
    lastMutationType.current = null;
  };
  return { pushUndo, undo, redo, resetMutationTracking };
};

// node_modules/react-ink-textarea/dist/hooks/useCursorBlink.js
var import_react14 = __toESM(require_react(), 1);
var useCursorBlink = ({ isActive, cursorInterval, typingPause, disableCursorBlink }) => {
  const [cursorVisible, setCursorVisible] = (0, import_react14.useState)(true);
  const blinkIntervalRef = (0, import_react14.useRef)(null);
  const typingTimeoutRef = (0, import_react14.useRef)(null);
  const isActiveRef = (0, import_react14.useRef)(isActive);
  (0, import_react14.useEffect)(() => {
    isActiveRef.current = isActive;
  }, [isActive]);
  const clearAll = () => {
    if (blinkIntervalRef.current) {
      clearInterval(blinkIntervalRef.current);
      blinkIntervalRef.current = null;
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  };
  (0, import_react14.useEffect)(() => {
    if (!isActive || disableCursorBlink) {
      clearAll();
      setCursorVisible(true);
      return;
    }
    blinkIntervalRef.current = setInterval(() => {
      setCursorVisible((prev) => !prev);
    }, cursorInterval);
    return clearAll;
  }, [isActive, cursorInterval, disableCursorBlink]);
  const resetBlink = () => {
    setCursorVisible(true);
    clearAll();
    if (disableCursorBlink)
      return;
    typingTimeoutRef.current = setTimeout(() => {
      typingTimeoutRef.current = null;
      if (!isActiveRef.current)
        return;
      blinkIntervalRef.current = setInterval(() => {
        setCursorVisible((prev) => !prev);
      }, cursorInterval);
    }, typingPause);
  };
  return { cursorVisible, resetBlink };
};

// node_modules/react-ink-textarea/dist/hooks/useKeyboardInput.js
var useKeyboardInput = ({ isActive, value, cursor, keybindings, autoNewLineLimit, onSubmit, onFirstLineUp, onLastLineDown, onFirstCharacterLeft, onLastCharacterRight, onTab, setValue, setCursor, pushUndo, undo, redo, resetMutationTracking, resetBlink, lineWidth, visualRows: visualRows2 }) => {
  use_paste_default((text) => {
    const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (!normalized)
      return;
    resetBlink();
    pushUndo("insert", value, cursor);
    const newValue = value.slice(0, cursor) + normalized + value.slice(cursor);
    setValue(newValue);
    setCursor(cursor + normalized.length, newValue);
    resetMutationTracking();
  }, { isActive });
  use_input_default((input, key) => {
    const isCtrlJ = key.ctrl && input === "j";
    const isCtrlEnter = key.return && key.ctrl || input === "\x1B[27;5;13~" || input.endsWith("[27;5;13~");
    const isShiftEnter = key.return && key.shift || input === "\x1B[27;2;13~" || input.endsWith("[27;2;13~");
    const isAltEnter = key.return && key.meta || input === "\x1B[27;3;13~" || input.endsWith("[27;3;13~");
    const newlineChord = isCtrlJ ? "Ctrl+J" : isCtrlEnter ? "Ctrl+Enter" : isShiftEnter ? "Shift+Enter" : isAltEnter ? "Alt+Enter" : null;
    if (newlineChord) {
      if (!keybindings[newlineChord])
        return;
      resetBlink();
      pushUndo("insert", value, cursor);
      const newValue = value.slice(0, cursor) + "\n" + value.slice(cursor);
      setValue(newValue);
      setCursor(cursor + 1, newValue);
      return;
    }
    if (key.return) {
      if (!keybindings.Enter)
        return;
      onSubmit(value);
      return;
    }
    if (key.upArrow) {
      if (!keybindings.Up)
        return;
      const { line, column } = getCursorLineAndColumn(value, cursor);
      if (lineWidth > 0) {
        const idx = visualRowForCursor(visualRows2, line, column, lineWidth);
        if (idx <= 0) {
          if (onFirstLineUp)
            onFirstLineUp();
          return;
        }
        resetBlink();
        setCursor((c) => computeVisualUpCursor(value, c, lineWidth, visualRows2));
      } else {
        if (line === 0) {
          if (onFirstLineUp)
            onFirstLineUp();
          return;
        }
        resetBlink();
        setCursor((c) => {
          const { line: currentLine, column: col } = getCursorLineAndColumn(value, c);
          if (currentLine === 0)
            return findLineStart(value, c);
          const prevLineEnd = findLineStart(value, c) - 1;
          const prevLineStart = findLineStart(value, prevLineEnd);
          const prevLineLength = prevLineEnd - prevLineStart;
          return prevLineStart + Math.min(col, prevLineLength);
        });
      }
      return;
    }
    if (key.downArrow) {
      if (!keybindings.Down)
        return;
      resetBlink();
      if (lineWidth > 0) {
        const newPos = computeVisualDownCursor(value, cursor, lineWidth, visualRows2);
        if (newPos !== null) {
          setCursor(newPos);
        } else {
          const trailingEmpty = countTrailingEmptyLines(value);
          if (trailingEmpty >= autoNewLineLimit) {
            if (onLastLineDown) {
              onLastLineDown();
              return;
            }
            setCursor(value.length);
            return;
          }
          pushUndo("insert", value, cursor);
          const newValue = value + "\n";
          setValue(newValue);
          setCursor(newValue.length, newValue);
        }
      } else {
        const currentLineEnd = findLineEnd(value, cursor);
        const isOnLastLine = currentLineEnd >= value.length;
        if (isOnLastLine) {
          const trailingEmpty = countTrailingEmptyLines(value);
          if (trailingEmpty >= autoNewLineLimit) {
            if (onLastLineDown) {
              onLastLineDown();
              return;
            }
            setCursor(value.length);
            return;
          }
          pushUndo("insert", value, cursor);
          const newValue = value + "\n";
          setValue(newValue);
          setCursor(newValue.length, newValue);
        } else {
          setCursor((c) => {
            const { column } = getCursorLineAndColumn(value, c);
            const nextLineStart = currentLineEnd + 1;
            const nextLineEnd = findLineEnd(value, nextLineStart);
            const nextLineLength = nextLineEnd - nextLineStart;
            return nextLineStart + Math.min(column, nextLineLength);
          });
        }
      }
      return;
    }
    if (key.leftArrow) {
      if (!keybindings.Left)
        return;
      if (cursor === 0) {
        if (onFirstCharacterLeft)
          onFirstCharacterLeft();
        return;
      }
      resetBlink();
      setCursor((c) => prevGraphemeOffset(value, c));
      return;
    }
    if (key.rightArrow) {
      if (!keybindings.Right)
        return;
      if (cursor === value.length) {
        if (onLastCharacterRight)
          onLastCharacterRight();
        return;
      }
      resetBlink();
      setCursor((c) => nextGraphemeOffset(value, c));
      return;
    }
    if (key.meta && input === "b") {
      if (!keybindings["Alt+B"])
        return;
      resetBlink();
      setCursor((c) => findPrevWordBoundary(value, c));
      return;
    }
    if (key.meta && input === "f") {
      if (!keybindings["Alt+F"])
        return;
      resetBlink();
      setCursor((c) => findNextWordBoundary(value, c));
      return;
    }
    if (key.ctrl && input === "a") {
      if (!keybindings["Ctrl+A"])
        return;
      resetBlink();
      setCursor((c) => findLineStart(value, c));
      return;
    }
    if (key.ctrl && input === "e") {
      if (!keybindings["Ctrl+E"])
        return;
      resetBlink();
      setCursor((c) => findLineEnd(value, c));
      return;
    }
    if (key.ctrl && input === "w") {
      if (!keybindings["Ctrl+W"])
        return;
      resetBlink();
      pushUndo("delete", value, cursor);
      const boundary = findPrevWordBoundary(value, cursor);
      const newValue = value.slice(0, boundary) + value.slice(cursor);
      setValue(newValue);
      setCursor(boundary, newValue);
      resetMutationTracking();
      return;
    }
    const killToLineStart = () => {
      resetBlink();
      const lineStart2 = findLineStart(value, cursor);
      if (lineStart2 === cursor) {
        if (cursor === 0)
          return;
        pushUndo("delete", value, cursor);
        const target = cursor - 1;
        const newValue2 = value.slice(0, target) + value.slice(cursor);
        setValue(newValue2);
        setCursor(target, newValue2);
        resetMutationTracking();
        return;
      }
      pushUndo("delete", value, cursor);
      const newValue = value.slice(0, lineStart2) + value.slice(cursor);
      setValue(newValue);
      setCursor(lineStart2, newValue);
      resetMutationTracking();
    };
    if (key.ctrl && input === "u") {
      if (!keybindings["Ctrl+U"])
        return;
      killToLineStart();
      return;
    }
    if (key.ctrl && input === "k") {
      if (!keybindings["Ctrl+K"])
        return;
      resetBlink();
      pushUndo("delete", value, cursor);
      const lineEnd2 = findLineEnd(value, cursor);
      const killEnd = value[lineEnd2] === "\n" ? lineEnd2 + 1 : lineEnd2;
      const newValue = value.slice(0, cursor) + value.slice(killEnd);
      setValue(newValue);
      setCursor(cursor, newValue);
      resetMutationTracking();
      return;
    }
    if (key.backspace || key.delete) {
      if (key.super && key.backspace) {
        if (!keybindings["Ctrl+U"])
          return;
        killToLineStart();
        return;
      }
      if (key.meta) {
        if (!keybindings["Alt+Backspace"])
          return;
        resetBlink();
        pushUndo("delete", value, cursor);
        const boundary = findPrevWordBoundary(value, cursor);
        const newValue = value.slice(0, boundary) + value.slice(cursor);
        setValue(newValue);
        setCursor(boundary, newValue);
        resetMutationTracking();
        return;
      }
      const chord = key.backspace ? "Backspace" : "Delete";
      if (!keybindings[chord])
        return;
      if (cursor > 0) {
        resetBlink();
        pushUndo("delete", value, cursor);
        const target = prevGraphemeOffset(value, cursor);
        const newValue = value.slice(0, target) + value.slice(cursor);
        setValue(newValue);
        setCursor(target, newValue);
      }
      return;
    }
    if (key.ctrl && input === "z") {
      if (!keybindings["Ctrl+Z"])
        return;
      resetBlink();
      const entry = undo(value, cursor);
      if (entry) {
        setValue(entry.value);
        setCursor(entry.cursor);
      }
      resetMutationTracking();
      return;
    }
    if (key.ctrl && input === "y") {
      if (!keybindings["Ctrl+Y"])
        return;
      resetBlink();
      const entry = redo(value, cursor);
      if (entry) {
        setValue(entry.value);
        setCursor(entry.cursor);
      }
      resetMutationTracking();
      return;
    }
    if (key.tab) {
      if (onTab)
        onTab(!!key.shift);
      return;
    }
    if (key.ctrl || key.escape) {
      return;
    }
    if (input && input.length > 0) {
      resetBlink();
      pushUndo("insert", value, cursor);
      const newValue = value.slice(0, cursor) + input + value.slice(cursor);
      setValue(newValue);
      setCursor(cursor + input.length, newValue);
    }
  }, { isActive });
};

// node_modules/react-ink-textarea/dist/hooks/useViewport.js
var import_react15 = __toESM(require_react(), 1);
var useViewport = ({ rowCount, viewportLines, cursorRowIndex }) => {
  const [scrollOffset, setScrollOffset] = (0, import_react15.useState)(0);
  const cap = Number.isFinite(viewportLines) ? Math.max(1, viewportLines) : Number.POSITIVE_INFINITY;
  (0, import_react15.useEffect)(() => {
    if (!Number.isFinite(cap)) {
      if (scrollOffset !== 0)
        setScrollOffset(0);
      return;
    }
    const maxOffset = Math.max(0, rowCount - cap);
    let next = scrollOffset;
    if (cursorRowIndex >= 0 && cursorRowIndex < scrollOffset) {
      next = cursorRowIndex;
    } else if (cursorRowIndex >= scrollOffset + cap) {
      next = cursorRowIndex - cap + 1;
    }
    next = Math.min(maxOffset, Math.max(0, next));
    if (next !== scrollOffset)
      setScrollOffset(next);
  }, [cursorRowIndex, rowCount, cap, scrollOffset]);
  if (!Number.isFinite(cap)) {
    return { visibleRowStart: 0, visibleRowEnd: rowCount };
  }
  const start2 = Math.min(scrollOffset, Math.max(0, rowCount - cap));
  const end = Math.min(rowCount, start2 + cap);
  return { visibleRowStart: start2, visibleRowEnd: end };
};

// node_modules/react-ink-textarea/dist/TextArea.js
var MAX_MEASURE_PASSES = 24;
var DEFAULT_TEXT_STYLE = {};
var DEFAULT_INVISIBLE_STYLE = { color: "gray", dim: true };
var mergeStyleProps = (base, override) => ({ ...base, ...override ?? {} });
var resolveStyles = (input) => {
  const byLabel = {};
  if (input) {
    for (const [k, v] of Object.entries(input)) {
      if (k === "text" || k === "invisibleCharacter" || !v)
        continue;
      byLabel[k] = { ...v };
    }
  }
  return {
    text: mergeStyleProps(DEFAULT_TEXT_STYLE, input?.text),
    invisibleCharacter: mergeStyleProps(DEFAULT_INVISIBLE_STYLE, input?.invisibleCharacter),
    byLabel
  };
};
var styleToTextProps = (s) => ({
  color: s.color,
  bold: s.bold,
  italic: s.italic,
  underline: s.underline,
  strikethrough: s.strikethrough,
  dimColor: s.dim,
  inverse: s.inverse,
  backgroundColor: s.bgColor
});
var graphemeSegmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
var isAsciiOnly = (s) => {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 128 || c < 32)
      return false;
  }
  return true;
};
var renderRowBody = ({ chunk, chunkAbsStart, cursorPos, cursorVisible, isCursorAtLineEnd, inv, showAnyInvisible, invisibleProps, labelByChar, labelTextProps, tabWidth }) => {
  const nodes = [];
  let buf = "";
  let bufKey = null;
  let segIdx = 0;
  const propsForKey = (key) => {
    const sep = key.indexOf("|");
    const label = key.slice(0, sep);
    const mode = key.slice(sep + 1);
    if (mode === "I")
      return invisibleProps;
    return label && label !== "text" ? labelTextProps[label] : void 0;
  };
  const flush = () => {
    if (buf.length === 0)
      return;
    const props = propsForKey(bufKey);
    nodes.push((0, import_jsx_runtime16.jsx)(Text, { ...props, children: buf }, `s${segIdx++}`));
    buf = "";
    bufKey = null;
  };
  const steps = [];
  if (isAsciiOnly(chunk)) {
    for (let i = 0; i < chunk.length; i++) {
      steps.push({ unit: chunk[i], codeUnitOffset: i });
    }
  } else {
    for (const seg of graphemeSegmenter.segment(chunk)) {
      steps.push({ unit: seg.segment, codeUnitOffset: seg.index });
    }
  }
  for (const step of steps) {
    const g = step.unit;
    const i = step.codeUnitOffset;
    let isInv;
    let display;
    if (g === "	") {
      if (showAnyInvisible && inv.tab) {
        display = "\u2192" + " ".repeat(Math.max(0, tabWidth - 1));
        isInv = true;
      } else {
        display = " ".repeat(Math.max(1, tabWidth));
        isInv = false;
      }
    } else {
      isInv = showAnyInvisible && g === " " && inv.space;
      display = isInv ? "\xB7" : g;
    }
    const charLabel = isInv ? "" : labelByChar[chunkAbsStart + i] ?? "text";
    const isCur = i === cursorPos;
    const cellStr = isCur ? cursorVisible ? g === "	" ? `\x1B[7m${display.charAt(0)}\x1B[27m${display.slice(1)}` : `\x1B[7m${display}\x1B[27m` : display === " " && isCursorAtLineEnd ? " " : display : display;
    const key = `${charLabel}|${isInv ? "I" : "T"}`;
    if (key !== bufKey)
      flush();
    bufKey = key;
    buf += cellStr;
  }
  if (cursorPos === chunk.length) {
    const cursorStr = cursorVisible ? "\x1B[7m \x1B[27m" : " ";
    const key = "text|T";
    if (key !== bufKey)
      flush();
    bufKey = key;
    buf += cursorStr;
  }
  flush();
  return nodes;
};
var TextArea = ({ ref, focus: isActive, onSubmit, placeholder, linePrefix, lineSuffix, cursorInterval = DEFAULT_CURSOR_INTERVAL, typingPause = DEFAULT_TYPING_PAUSE, maxUndo = DEFAULT_MAX_UNDO, undoGroupDelay = DEFAULT_UNDO_GROUP_DELAY, autoNewLineLimit = DEFAULT_AUTO_NEW_LINE_LIMIT, highlightActiveLine = false, activeLineColor = void 0, disableArrowNavigation = false, disableCursorBlink = false, value: controlledValue, cursorPosition: controlledPosition, onChange, onCursorChange, onFirstLineUp, onLastLineDown, onFirstCharacterLeft, onLastCharacterRight, onTab, initialLineCount = DEFAULT_INITIAL_LINE_COUNT, viewportLines, tabWidth = DEFAULT_TAB_WIDTH, onDimensions, showInvisibles = false, styles, labels, keybindings }) => {
  const resolvedKeybindings = (0, import_react16.useMemo)(() => {
    const merged = {
      ...DEFAULT_KEYBINDINGS,
      ...keybindings ?? {}
    };
    if (disableArrowNavigation === true) {
      for (const k of NAV_KEYBINDINGS)
        merged[k] = false;
    }
    return merged;
  }, [keybindings, disableArrowNavigation]);
  const resolvedStyles = (0, import_react16.useMemo)(() => resolveStyles(styles), [styles]);
  const textProps = (0, import_react16.useMemo)(() => styleToTextProps(resolvedStyles.text), [resolvedStyles.text]);
  const invisibleProps = (0, import_react16.useMemo)(() => styleToTextProps(resolvedStyles.invisibleCharacter), [resolvedStyles.invisibleCharacter]);
  const labelTextProps = (0, import_react16.useMemo)(() => {
    const out = {};
    for (const [k, v] of Object.entries(resolvedStyles.byLabel)) {
      out[k] = styleToTextProps(v);
    }
    return out;
  }, [resolvedStyles.byLabel]);
  const inv = typeof showInvisibles === "boolean" ? {
    space: showInvisibles,
    tab: showInvisibles,
    newline: showInvisibles
  } : {
    space: !!showInvisibles.space,
    tab: !!showInvisibles.tab,
    newline: !!showInvisibles.newline
  };
  const showAnyInvisible = inv.space || inv.tab || inv.newline;
  const dispatchCursorRef = (0, import_react16.useRef)(null);
  const { value, cursor, setValue, setCursor } = useCursorState({
    controlledValue,
    controlledPosition,
    onChange,
    onCursorAttempt: (newCursor, valueForCalc) => {
      dispatchCursorRef.current?.(newCursor, valueForCalc);
    }
  });
  (0, import_react16.useImperativeHandle)(ref, () => ({
    insert: (text) => {
      if (!text)
        return;
      const newValue = value.slice(0, cursor) + text + value.slice(cursor);
      setValue(newValue);
      setCursor(cursor + text.length, newValue);
    }
  }), [value, cursor, setValue, setCursor]);
  const lines = (0, import_react16.useMemo)(() => value.split("\n"), [value]);
  const placeholderLines = (0, import_react16.useMemo)(() => placeholder ? placeholder.split("\n") : [], [placeholder]);
  const placeholderLineStartOffsets = (0, import_react16.useMemo)(() => {
    const offsets = new Array(placeholderLines.length);
    let offset = 0;
    for (let i = 0; i < placeholderLines.length; i++) {
      offsets[i] = offset;
      offset += placeholderLines[i].length + 1;
    }
    return offsets;
  }, [placeholderLines]);
  const contentRef = (0, import_react16.useRef)(null);
  const { width: measuredWidth } = use_box_metrics_default(contentRef);
  const [lineWidth, setLineWidth] = (0, import_react16.useState)(0);
  (0, import_react16.useEffect)(() => {
    if (measuredWidth > 0) {
      setLineWidth((prev) => prev === measuredWidth ? prev : measuredWidth);
    }
  }, [measuredWidth]);
  (0, import_react16.useEffect)(() => {
    if (measuredWidth > 0) {
      onDimensions?.(measuredWidth);
    }
  }, [measuredWidth, onDimensions]);
  const measurePerLine = linePrefix != null || lineSuffix != null;
  const chunkKey = (lineIdx, chunkIdx) => `${lineIdx}:${chunkIdx}`;
  const chunkRefs = (0, import_react16.useRef)(/* @__PURE__ */ new Map());
  const getChunkRef = (lineIdx, chunkIdx) => {
    const key = chunkKey(lineIdx, chunkIdx);
    let r = chunkRefs.current.get(key);
    if (!r) {
      r = { current: null };
      chunkRefs.current.set(key, r);
    }
    return r;
  };
  const [chunkWidths, setChunkWidths] = (0, import_react16.useState)({});
  const [baseLineWidth, setBaseLineWidth] = (0, import_react16.useState)(0);
  const recentLayoutsRef = (0, import_react16.useRef)([]);
  const measureHardCapRef = (0, import_react16.useRef)(0);
  const getChunkWidth = (lineIdx, chunkIdx) => {
    if (!measurePerLine)
      return lineWidth;
    const w = chunkWidths[chunkKey(lineIdx, chunkIdx)];
    if (w != null && w > 0)
      return w;
    return baseLineWidth > 0 ? baseLineWidth : lineWidth;
  };
  (0, import_react16.useEffect)(() => {
    if (!measurePerLine) {
      if (baseLineWidth !== 0)
        setBaseLineWidth(0);
      setChunkWidths((prev) => Object.keys(prev).length ? {} : prev);
      return;
    }
    const next = {};
    let base = 0;
    for (const [key, ref2] of chunkRefs.current) {
      const node = ref2.current;
      if (!node)
        continue;
      const { width } = measure_element_default(node);
      if (width > 0) {
        next[key] = width;
        if (width > base)
          base = width;
      }
    }
    const baseChanged = base !== baseLineWidth;
    const nextKeys = Object.keys(next);
    const prevKeys = Object.keys(chunkWidths);
    const widthsChanged = prevKeys.length !== nextKeys.length || !nextKeys.every((k) => chunkWidths[k] === next[k]);
    if (!baseChanged && !widthsChanged) {
      recentLayoutsRef.current = [];
      measureHardCapRef.current = 0;
      return;
    }
    const sig = base + "|" + nextKeys.sort().map((k) => k + ":" + next[k]).join(",");
    if (recentLayoutsRef.current.includes(sig) || measureHardCapRef.current >= MAX_MEASURE_PASSES) {
      return;
    }
    recentLayoutsRef.current.push(sig);
    if (recentLayoutsRef.current.length > 8)
      recentLayoutsRef.current.shift();
    measureHardCapRef.current += 1;
    if (baseChanged)
      setBaseLineWidth(base);
    if (widthsChanged)
      setChunkWidths(next);
  });
  const { pushUndo, undo, redo, resetMutationTracking } = useUndo({
    maxUndo,
    undoGroupDelay
  });
  const { cursorVisible, resetBlink } = useCursorBlink({
    isActive,
    cursorInterval,
    typingPause,
    disableCursorBlink
  });
  const { line: cursorLine, column: cursorColumn } = getCursorLineAndColumn(value, cursor);
  const visualRows2 = (0, import_react16.useMemo)(
    () => buildVisualRows(lines, getChunkWidth, isActive ? cursorLine : -1, isActive ? cursorColumn : 0, initialLineCount, tabWidth),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      lines,
      lineWidth,
      chunkWidths,
      baseLineWidth,
      measurePerLine,
      isActive,
      cursorLine,
      cursorColumn,
      initialLineCount,
      tabWidth
    ]
  );
  useKeyboardInput({
    isActive,
    value,
    cursor,
    keybindings: resolvedKeybindings,
    autoNewLineLimit,
    onSubmit,
    onFirstLineUp,
    onLastLineDown,
    onFirstCharacterLeft,
    onLastCharacterRight,
    onTab,
    setValue,
    setCursor,
    pushUndo,
    undo,
    redo,
    resetMutationTracking,
    resetBlink,
    lineWidth: getChunkWidth(cursorLine, 0),
    visualRows: visualRows2
  });
  const totalLines = Math.max(lines.length, initialLineCount);
  const hasContent = value.length > 0;
  const labelByChar = (0, import_react16.useMemo)(() => computeLabels(value, labels ?? []), [value, labels]);
  const segments = (0, import_react16.useMemo)(() => computeSegments(labelByChar), [labelByChar]);
  const placeholderLabelByChar = (0, import_react16.useMemo)(() => computeLabels(placeholder ?? "", labels ?? []), [placeholder, labels]);
  const renderPlaceholderLine = (lineText, absStart, keyPrefix) => {
    if (lineText.length === 0) {
      return [
        (0, import_jsx_runtime16.jsx)(Text, { ...textProps, dimColor: true, children: " " }, `${keyPrefix}-empty`)
      ];
    }
    const nodes = [];
    let buf = "";
    let bufLabel = null;
    let segCounter = 0;
    const flush = () => {
      if (buf.length > 0) {
        const lp = bufLabel !== null && bufLabel !== "text" ? labelTextProps[bufLabel] : void 0;
        nodes.push((0, import_jsx_runtime16.jsx)(Text, { ...textProps, ...lp, dimColor: true, children: buf }, `${keyPrefix}-${segCounter++}`));
        buf = "";
        bufLabel = null;
      }
    };
    for (let i = 0; i < lineText.length; i++) {
      const charLabel = placeholderLabelByChar[absStart + i] ?? "text";
      if (bufLabel !== null && bufLabel !== charLabel)
        flush();
      buf += lineText[i];
      bufLabel = charLabel;
    }
    flush();
    return nodes;
  };
  const lastDispatchRef = (0, import_react16.useRef)(null);
  const prevCursorRef = (0, import_react16.useRef)(cursor);
  const dispatchCursor = (targetCursor, valueForCalc) => {
    if (!onCursorChange)
      return;
    const v = valueForCalc ?? value;
    const { line, column } = getCursorLineAndColumn(v, targetCursor);
    const type = targetCursor === 0 ? "text" : getLabelAt(labelByChar, targetCursor - 1);
    const idx = targetCursor === 0 ? 0 : findSegmentIndex(segments, targetCursor - 1);
    const last = lastDispatchRef.current;
    if (last !== null && last.line === line && last.col === column && last.type === type && last.idx === idx) {
      return;
    }
    lastDispatchRef.current = { line, col: column, type, idx };
    onCursorChange([line, column], type, idx);
  };
  dispatchCursorRef.current = dispatchCursor;
  (0, import_react16.useEffect)(() => {
    if (prevCursorRef.current !== cursor) {
      dispatchCursorRef.current?.(cursor);
    }
    prevCursorRef.current = cursor;
  }, [cursor]);
  const renderLine = (content, key, lineNumber, totalLinesArg, isVirtualLine, ref2, isContinuationLine, continuationIndex, isActiveLine, isLastChunkOfLine) => {
    const decorationProps = {
      lineNumber,
      totalLines: totalLinesArg,
      isActiveLine,
      isVirtualLine,
      isContinuationLine,
      continuationIndex,
      isLastChunkOfLine
    };
    const prefix = typeof linePrefix === "function" ? linePrefix(decorationProps) : linePrefix;
    const suffix = typeof lineSuffix === "function" ? lineSuffix(decorationProps) : lineSuffix;
    const hasPrefix = !!prefix;
    const hasSuffix = !!suffix;
    const isHighlighted = highlightActiveLine && isActiveLine;
    const contentBoxRef = measurePerLine && !isVirtualLine ? getChunkRef(lineNumber, continuationIndex) : ref2;
    if (!hasPrefix && !hasSuffix) {
      return (0, import_jsx_runtime16.jsx)(Box_default, { width: "100%", backgroundColor: isHighlighted ? activeLineColor : void 0, children: (0, import_jsx_runtime16.jsx)(Box_default, { ref: contentBoxRef, flexGrow: 1, children: content }) }, key);
    }
    return (0, import_jsx_runtime16.jsxs)(Box_default, { width: "100%", flexDirection: "row", backgroundColor: isHighlighted ? activeLineColor : void 0, children: [hasPrefix ? (0, import_jsx_runtime16.jsx)(Box_default, { flexShrink: 0, children: prefix }) : null, (0, import_jsx_runtime16.jsx)(Box_default, { ref: contentBoxRef, flexGrow: 1, children: content }), hasSuffix ? (0, import_jsx_runtime16.jsx)(Box_default, { flexShrink: 0, children: suffix }) : null] }, key);
  };
  const cursorRowIndex = isActive ? visualRowForCursor(visualRows2, cursorLine, cursorColumn, getChunkWidth(cursorLine, 0)) : -1;
  const { stdout } = use_stdout_default();
  const [terminalRows, setTerminalRows] = (0, import_react16.useState)(stdout?.rows ?? 0);
  (0, import_react16.useEffect)(() => {
    if (!stdout)
      return;
    const onResize = () => setTerminalRows(stdout.rows);
    stdout.on("resize", onResize);
    return () => {
      stdout.off("resize", onResize);
    };
  }, [stdout]);
  const resolvedViewportLines = viewportLines ?? (terminalRows > 0 ? Math.max(1, Math.floor(terminalRows * 0.5)) : Number.POSITIVE_INFINITY);
  const { visibleRowStart, visibleRowEnd } = useViewport({
    rowCount: Math.max(visualRows2.length, initialLineCount),
    viewportLines: resolvedViewportLines,
    cursorRowIndex
  });
  if (value.length === 0 && !isActive && placeholderLines.length > 0) {
    const visibleCount = Math.max(0, visibleRowEnd - visibleRowStart);
    return (0, import_jsx_runtime16.jsx)(Box_default, { flexDirection: "column", width: "100%", children: Array.from({ length: visibleCount }, (_, k) => {
      const i = visibleRowStart + k;
      return renderLine((0, import_jsx_runtime16.jsx)(Text, { children: renderPlaceholderLine(placeholderLines[i] ?? " ", placeholderLineStartOffsets[i] ?? 0, `ph-${i}`) }), i, i, initialLineCount, i > 0, k === 0 ? contentRef : void 0, false, 0, false, true);
    }) });
  }
  if (value.length === 0 && isActive) {
    const visibleCount = Math.max(0, visibleRowEnd - visibleRowStart);
    return (0, import_jsx_runtime16.jsx)(Box_default, { flexDirection: "column", width: "100%", children: Array.from({ length: visibleCount }, (_, k) => {
      const i = visibleRowStart + k;
      const phLine = placeholderLines[i];
      const isCursorRow = i === cursorLine && cursorVisible;
      let content;
      if (phLine && phLine.length > 0) {
        const firstChar = phLine[0];
        const restOffset = (placeholderLineStartOffsets[i] ?? 0) + 1;
        const rest = phLine.slice(1);
        content = (0, import_jsx_runtime16.jsxs)(Text, { ...textProps, children: [isCursorRow ? (0, import_jsx_runtime16.jsx)(Text, { children: `\x1B[7m${firstChar}\x1B[27m` }, "cur") : renderPlaceholderLine(firstChar, placeholderLineStartOffsets[i] ?? 0, `ph-${i}-h`), rest.length > 0 ? renderPlaceholderLine(rest, restOffset, `ph-${i}-r`) : null] });
      } else {
        content = (0, import_jsx_runtime16.jsx)(Text, { ...textProps, children: isCursorRow ? "\x1B[7m \x1B[27m" : " " });
      }
      return renderLine(content, i, i, initialLineCount, i > 0, k === 0 ? contentRef : void 0, false, 0, isActive && i === cursorLine, true);
    }) });
  }
  const renderedLines = [];
  const cursorLineStartAbs = cursor - cursorColumn;
  let cursorChunkIdx = 0;
  let cursorPosInChunk = cursorColumn;
  if (isActive) {
    for (const r of visualRows2) {
      if (r.isVirtualLine || r.lineIdx !== cursorLine)
        continue;
      const chunkStartCol = r.absStart - cursorLineStartAbs;
      if (chunkStartCol <= cursorColumn) {
        cursorChunkIdx = r.chunkIdx;
        cursorPosInChunk = cursorColumn - chunkStartCol;
      } else {
        break;
      }
    }
  }
  for (let i = visibleRowStart; i < visibleRowEnd; i++) {
    const row = visualRows2[i];
    const lineIdx = row.lineIdx;
    const c = row.chunkIdx;
    const isVirtualLine = row.isVirtualLine;
    const lineText = isVirtualLine ? "" : lines[lineIdx] ?? "";
    const isCursorLine = isActive && !isVirtualLine && lineIdx === cursorLine;
    const isContinuation = c > 0;
    const isActiveRow = isCursorLine && c === cursorChunkIdx;
    const hasTrailingNewline = !isVirtualLine && lineIdx < lines.length - 1;
    const showNewlineGlyph = inv.newline && row.isLastChunkOfLine && hasTrailingNewline;
    const cursorPos = isActiveRow ? cursorPosInChunk : -1;
    const isCursorAtLineEnd = cursorColumn >= lineText.length;
    const chunkAbsStart = row.absStart;
    const showPlaceholder = !isContinuation && !!placeholderLines[lineIdx] && !hasContent;
    if (isVirtualLine) {
      renderedLines.push(renderLine((0, import_jsx_runtime16.jsx)(Text, { children: showPlaceholder ? renderPlaceholderLine(placeholderLines[lineIdx], placeholderLineStartOffsets[lineIdx] ?? 0, `ph-pad-${lineIdx}`) : " " }), `pad-${lineIdx}`, lineIdx, totalLines, true, void 0, false, 0, false, false));
      continue;
    }
    const chunk = row.text;
    const bodyNodes = renderRowBody({
      chunk,
      chunkAbsStart,
      cursorPos,
      cursorVisible,
      isCursorAtLineEnd,
      inv,
      showAnyInvisible,
      invisibleProps,
      labelByChar,
      labelTextProps,
      tabWidth
    });
    if (bodyNodes.length === 0 && !showNewlineGlyph && !showPlaceholder) {
      bodyNodes.push((0, import_jsx_runtime16.jsx)(Text, { children: " " }, "b"));
    }
    renderedLines.push(renderLine((0, import_jsx_runtime16.jsxs)(Text, { ...textProps, wrap: measurePerLine ? "truncate" : "wrap", children: [bodyNodes, showNewlineGlyph ? (0, import_jsx_runtime16.jsx)(Text, { ...invisibleProps, children: "\u21B5" }, "nl") : null, showPlaceholder ? renderPlaceholderLine(placeholderLines[lineIdx], placeholderLineStartOffsets[lineIdx] ?? 0, `ph-${lineIdx}`) : null] }), `${lineIdx}-${c}`, lineIdx, totalLines, false, i === visibleRowStart ? contentRef : void 0, isContinuation, c, isActiveRow, row.isLastChunkOfLine));
  }
  return (0, import_jsx_runtime16.jsx)(Box_default, { flexDirection: "column", width: "100%", children: renderedLines });
};

// src/tui/standin.ts
function standInUnit(code) {
  if (code === 9 || code === 10) return String.fromCharCode(code);
  if (code < 32) return String.fromCharCode(9216 + code);
  if (code === 127) return "\u2421";
  if (code >= 128 && code <= 159) return "\uFFFD";
  if (isShownInvisible(code)) return "\uFFFD";
  return String.fromCharCode(code);
}
function standInText(text) {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const cp = text.codePointAt(i);
    const flag = keptFlagAt(text, i);
    if (flag > 0) {
      out += text.slice(i, i + flag);
      i += flag - 1;
      continue;
    }
    if (cp > 65535 && isShownInvisible(cp)) {
      out += "\uFFFD\uFFFD";
      i += 1;
      continue;
    }
    out += standInUnit(text.charCodeAt(i));
  }
  return out;
}
function remapEdit(real, before, after, shownCursor) {
  let p = 0;
  const n = Math.min(before.length, after.length);
  while (p < n && before[p] === after[p]) p++;
  let s = 0;
  while (s < n - p && before[before.length - 1 - s] === after[after.length - 1 - s]) s++;
  const typed = after.slice(p, after.length - s);
  const realCursor = Math.max(0, Math.min(p, real.length));
  return real.slice(0, realCursor) + typed + real.slice(real.length - s);
}

// src/tui/inline-autosave.ts
var import_react17 = __toESM(require_react(), 1);
var AUTOSAVE_MS = 1500;
var AUTOSAVE_MAX_MS = 5e3;
function useInlineAutosave(text, store) {
  const storeRef = (0, import_react17.useRef)(store);
  storeRef.current = store;
  const ref = (0, import_react17.useRef)(null);
  if (!ref.current) ref.current = { stored: text.current, seen: text.current, live: true, last: void 0, max: void 0 };
  const s = ref.current;
  const flush = () => {
    clearTimeout(s.last);
    clearTimeout(s.max);
    s.last = s.max = void 0;
    const now = text.current;
    if (s.live && now !== s.stored) {
      s.stored = now;
      storeRef.current(now);
    }
  };
  const changed = () => {
    if (!s.live || text.current === s.seen) return;
    s.seen = text.current;
    clearTimeout(s.last);
    s.last = setTimeout(flush, AUTOSAVE_MS);
    if (!s.max) s.max = setTimeout(flush, AUTOSAVE_MAX_MS);
  };
  const close = () => {
    flush();
    s.live = false;
  };
  (0, import_react17.useLayoutEffect)(() => close, []);
  return { changed, close };
}

// src/core/last-sync.ts
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var DAY_MS = 864e5;
var two = (n) => String(n).padStart(2, "0");
function clockTime(at) {
  const d = new Date(at);
  return two(d.getHours()) + ":" + two(d.getMinutes());
}
function syncedText(at, now) {
  if (at === null) return void 0;
  const d = new Date(at);
  const time = clockTime(at);
  return now - at > DAY_MS ? `synced ${d.getDate()} ${MONTHS[d.getMonth()]} ${time}` : `synced ${time}`;
}
var TICK_MS = 6e4;
function syncClock(current2, show, now = Date.now) {
  let at = null;
  const update = () => {
    if (current2()) at = now();
    show(syncedText(at, now()));
  };
  const tick = setInterval(update, TICK_MS);
  tick.unref();
  return { update, stop: () => clearInterval(tick) };
}

// src/tui/InlineEditor.tsx
var import_jsx_runtime17 = __toESM(require_jsx_runtime(), 1);
function endPosition(text) {
  const lines = text.split("\n");
  const last = lines.length - 1;
  return [last, lines[last].length];
}
function positionAt(text, at) {
  return endPosition(text.slice(0, at));
}
function offsetAt(text, [line, col]) {
  const lines = text.split("\n");
  const l = Math.max(0, Math.min(line, lines.length - 1));
  let at = 0;
  for (let i = 0; i < l; i++) at += lines[i].length + 1;
  return at + Math.max(0, Math.min(col, lines[l].length));
}
function caretEdit(prev, caret, next) {
  const grow = next.length - prev.length;
  if (grow > 0 && next.startsWith(prev.slice(0, caret)) && next.endsWith(prev.slice(caret))) {
    return { before: 0, after: 0, text: next.slice(caret, caret + grow), caret: caret + grow };
  }
  const cut = -grow;
  if (cut > 0 && caret >= cut && next === prev.slice(0, caret - cut) + prev.slice(caret)) {
    return { before: cut, after: 0, text: "", caret: caret - cut };
  }
  if (cut > 0 && next === prev.slice(0, caret) + prev.slice(caret + cut)) {
    return { before: 0, after: cut, text: "", caret };
  }
  return null;
}
function KeyHook({ active, onKey }) {
  use_input_default(onKey, { isActive: active });
  return null;
}
var FOOTER_HINT = "Autosaves \xB7 Esc close \xB7 Ctrl+S save now";
var savedHint = (at) => "Autosaved at " + clockTime(at) + " \xB7 Esc close \xB7 Ctrl+S save";
var HEADING_LABELS = [{ pattern: /^#{1,6}[ \t].*$/gm, label: (m) => "heading" + Math.min(headingLevel(m[0]), 3) }];
var HEADING_STYLES = headingTheme;
function InlineEditor({ note, width, height, base, onClose, onSave }) {
  const colWidth = previewColWidth(width);
  const rows = Math.max(1, height - 2);
  const [savedAt, setSavedAt] = (0, import_react18.useState)(null);
  const footer = savedAt === null ? FOOTER_HINT : savedHint(savedAt);
  const footerRows = Math.max(1, Math.ceil(footer.length / Math.max(1, colWidth)));
  const [cursorPosition, setCursorPosition] = (0, import_react18.useState)(() => endPosition(base));
  const ref = (0, import_react18.useRef)(null);
  const realRef = (0, import_react18.useRef)(base);
  const autosave = useInlineAutosave(realRef, (text) => {
    onSave(text);
    setSavedAt(Date.now());
  });
  const shownRef = (0, import_react18.useRef)(standInText(base));
  const [value, setValueState] = (0, import_react18.useState)(shownRef.current);
  const caretRef = (0, import_react18.useRef)(shownRef.current.length);
  const reportedRef = (0, import_react18.useRef)(null);
  const reportModeRef = (0, import_react18.useRef)(null);
  const moveRef = (0, import_react18.useRef)(null);
  const widthRef = (0, import_react18.useRef)(0);
  const renderedCaret = offsetAt(value, cursorPosition);
  const stale = () => shownRef.current !== value || caretRef.current !== renderedCaret;
  const show = (nextReal, caret) => {
    realRef.current = nextReal;
    autosave.changed();
    shownRef.current = standInText(nextReal);
    caretRef.current = Math.max(0, Math.min(caret, shownRef.current.length));
    setValueState(shownRef.current);
    setCursorPosition(positionAt(shownRef.current, caretRef.current));
  };
  const setValue = (next) => {
    if (next === value) return;
    if (moveRef.current) return;
    const edit = caretEdit(value, renderedCaret, next);
    if (!edit) {
      const fresh2 = !stale();
      realRef.current = remapEdit(realRef.current, shownRef.current, next, next.length);
      autosave.changed();
      shownRef.current = standInText(realRef.current);
      setValueState(shownRef.current);
      reportModeRef.current = fresh2 ? "absolute" : "skip";
      return;
    }
    const fresh = !stale();
    const shown2 = shownRef.current;
    const at = caretRef.current;
    const from = Math.max(0, at - edit.before);
    const after = shown2.slice(0, from) + edit.text + shown2.slice(Math.min(shown2.length, at + edit.after));
    show(remapEdit(realRef.current, shown2, after, from + edit.text.length), from + edit.text.length);
    if (fresh) reportModeRef.current = "absolute";
    else reportModeRef.current = String(positionAt(next, edit.caret)) !== reportedRef.current ? "skip" : null;
  };
  const setCursor = (position) => {
    reportedRef.current = String(position);
    const mode = reportModeRef.current;
    reportModeRef.current = null;
    if (moveRef.current === "stale") return;
    if (moveRef.current === "fresh") {
      caretRef.current = offsetAt(shownRef.current, position);
      setCursorPosition(position);
      return;
    }
    if (mode === "skip") return;
    if (mode === "absolute" || !stale()) {
      caretRef.current = offsetAt(shownRef.current, position);
      setCursorPosition(position);
      return;
    }
    const moved = caretRef.current + offsetAt(value, position) - renderedCaret;
    caretRef.current = Math.max(0, Math.min(moved, shownRef.current.length));
    setCursorPosition(positionAt(shownRef.current, caretRef.current));
  };
  const beforeTextArea = (input, key) => {
    moveRef.current = null;
    const fresh = !stale();
    const move = caretMove(shownRef.current, caretRef.current, input, key, widthRef.current);
    if (!move) return;
    moveRef.current = key.delete ? "stale" : fresh ? "fresh" : "stale";
    if (move.value !== shownRef.current) {
      show(remapEdit(realRef.current, shownRef.current, move.value, move.caret), move.caret);
      return;
    }
    if (move.caret === caretRef.current) return;
    caretRef.current = move.caret;
    setCursorPosition(positionAt(shownRef.current, move.caret));
  };
  const afterTextArea = () => {
    moveRef.current = null;
  };
  use_input_default((input, key) => {
    if (key.ctrl && input === "s" || key.escape) {
      autosave.close();
      onClose();
    }
  });
  return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(Box_default, { flexDirection: "row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Divider, { height: rows }),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(Box_default, { flexDirection: "column", width: colWidth, height: rows, children: [
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(KeyHook, { active: true, onKey: beforeTextArea }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
        TextArea,
        {
          ref,
          focus: true,
          viewportLines: Math.max(1, rows - footerRows),
          onSubmit: () => ref.current?.insert("\n"),
          labels: note !== null && isMarkdownNote(note) ? HEADING_LABELS : void 0,
          styles: HEADING_STYLES,
          value,
          cursorPosition,
          onChange: setValue,
          onCursorChange: setCursor,
          onDimensions: (w) => {
            widthRef.current = w;
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(KeyHook, { active: true, onKey: afterTextArea }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Text, { children: footer })
    ] })
  ] });
}

// src/tui/MainPanes.tsx
var import_jsx_runtime18 = __toESM(require_jsx_runtime(), 1);
function MainPanes({
  store,
  view,
  width,
  height,
  tagsOpen,
  tagsFocused,
  tagIndex,
  rendered,
  searchOpen,
  selectedNote,
  historyOpen,
  historyIndex,
  reading = false,
  noteFocused = false,
  cursorLine = null,
  inlineEditOpen = false,
  onCloseEdit = () => {
  },
  inlineEditBase = "",
  onSaveEdit = () => {
  }
}) {
  const { noteEntries, selectedIndex, tagNames, query, collection: collection2 } = view;
  const selectedId = noteEntries[selectedIndex]?.id ?? null;
  const revisions = historyOpen && selectedId ? revisionsOf(store.getState(), selectedId) : [];
  const previewNote = historyOpen ? revisions[historyIndex]?.note ?? selectedNote : selectedNote;
  const layout = paneLayout(width, tagsOpen, tagsFocused, reading);
  return /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(import_jsx_runtime18.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(Box_default, { flexDirection: "row", children: [
      layout.tagsWidth > 0 ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
        TagPane,
        {
          tags: tagNames,
          selectedIndex: tagIndex,
          focused: tagsFocused,
          width: layout.tagsWidth,
          height: height - 4,
          trashRow: true,
          divider: true
        }
      ) : null,
      layout.listWidthProp > 0 ? historyOpen ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
        History,
        {
          rows: revisions.map(revisionLabel),
          selectedIndex: historyIndex,
          loading: revisions.length === 0,
          width: layout.listWidthProp,
          height: layout.tagsWidth > 0 ? height - 2 : height - 1
        }
      ) : /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
        NoteList,
        {
          notes: noteEntries.map((e) => e.note),
          selectedIndex,
          width: layout.listWidthProp,
          height: layout.tagsWidth > 0 ? height - 2 : height - 1,
          query,
          focused: !tagsFocused && !noteFocused
        }
      ) : null,
      layout.previewWidthProp > 0 ? inlineEditOpen ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(InlineEditor, { note: previewNote, width: layout.previewWidthProp, height: layout.tagsWidth > 0 ? height - 2 : height - 1, base: inlineEditBase, onClose: onCloseEdit, onSave: onSaveEdit }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(Preview, { note: previewNote, width: layout.previewWidthProp, height: layout.tagsWidth > 0 ? height - 2 : height - 1, rendered, cursorLine, focused: noteFocused, inTrash: collection2.type === "trash" }) : null
    ] }),
    tagsFocused ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(Text, { children: "focus: tags" }) : noteFocused ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(Text, { children: "focus: preview" }) : searchOpen || query !== "" ? (() => {
      const full = "search: " + sanitizeForTerminal(query);
      const shown2 = full.length > width - 2 ? full.slice(0, width - 4) + ".." : full;
      return /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(Text, { bold: true, inverse: searchOpen, children: shown2 });
    })() : collection2.type === "tag" ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(Text, { children: "tag: " + sanitizeForTerminal(collection2.tagName ?? "") }) : collection2.type === "untagged" ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(Text, { children: "filter: untagged" }) : null
  ] });
}

// src/tui/useAppState.ts
var import_react19 = __toESM(require_react(), 1);

// src/tui/app-model.ts
function sortEntries(entries, sortType2, sortReversed2, inTrash) {
  const filtered = entries.filter((entry) => Boolean(entry.note.deleted) === inTrash);
  return [...filtered].sort((a, b) => {
    const aPinned = a.note.systemTags.includes("pinned");
    const bPinned = b.note.systemTags.includes("pinned");
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    let comparison = 0;
    switch (sortType2) {
      case "modificationDate":
        comparison = b.note.modificationDate - a.note.modificationDate;
        break;
      case "creationDate":
        comparison = b.note.creationDate - a.note.creationDate;
        break;
      case "alphabetical":
        comparison = noteTitleAndPreview(a.note).title.localeCompare(noteTitleAndPreview(b.note).title);
        break;
      default:
        comparison = b.note.modificationDate - a.note.modificationDate;
    }
    if (comparison === 0) {
      return a.id.localeCompare(b.id);
    }
    const result = sortReversed2 ? -comparison : comparison;
    return result;
  });
}

// src/core/search.ts
var TAG_TOKEN_PATTERN = /(?:\btag:)([^\s,]+)/g;
function parseQuery(query) {
  const tags2 = /* @__PURE__ */ new Set();
  const terms = getTerms(query).map((t) => t.toLocaleLowerCase());
  for (const match of query.matchAll(TAG_TOKEN_PATTERN)) {
    tags2.add(tagHashOf(match[1]));
  }
  return { terms, tags: tags2 };
}
function matchParsed(note, parsed) {
  const contentLower = (note.content ?? "").toLocaleLowerCase();
  for (const term of parsed.terms) {
    if (!contentLower.includes(term)) {
      return false;
    }
  }
  const untaggedHash = "untagged";
  if (parsed.tags.has(untaggedHash)) {
    if (note.tags.length !== 0) {
      return false;
    }
  } else {
    for (const tagHash of parsed.tags) {
      const matches = note.tags.some(
        (nTag) => tagHashOf(nTag) === tagHash
      );
      if (!matches) {
        return false;
      }
    }
  }
  return true;
}

// src/tui/useAppState.ts
function useAppState(store) {
  const [noteEntries, setNoteEntries] = (0, import_react19.useState)([]);
  const selectedIdRef = (0, import_react19.useRef)(null);
  const openedRef = (0, import_react19.useRef)(null);
  const [selectedIndex, setSelectedIndex] = (0, import_react19.useState)(0);
  const [connected, setConnected] = (0, import_react19.useState)(false);
  const [word, setWord] = (0, import_react19.useState)("connecting");
  const [pending, setPending] = (0, import_react19.useState)(0);
  const [reason, setReason] = (0, import_react19.useState)();
  const [synced, setSynced] = (0, import_react19.useState)();
  const [allTagNames, setAllTagNames] = (0, import_react19.useState)([]);
  const [query, setQuery] = (0, import_react19.useState)("");
  const [tagNames, setTagNames] = (0, import_react19.useState)([]);
  const [collection2, setCollection] = (0, import_react19.useState)({ type: "all" });
  const [inTrash, setInTrash] = (0, import_react19.useState)(false);
  const [sortLabelStr, setSortLabelStr] = (0, import_react19.useState)("");
  const sortCacheRef = (0, import_react19.useRef)(null);
  const externalSelectRef = (0, import_react19.useRef)(null);
  (0, import_react19.useEffect)(() => {
    if (externalSelectRef.current !== null) return;
    selectedIdRef.current = noteEntries[selectedIndex]?.id ?? null;
  }, [noteEntries, selectedIndex]);
  (0, import_react19.useEffect)(() => {
    const clock = syncClock(() => {
      return store.getState().simperium.connected && unsentCount(store) === 0;
    }, setSynced);
    const render = () => {
      const state = store.getState();
      const inTrashNow = state.ui.collection.type === "trash";
      const cache = sortCacheRef.current;
      let sorted;
      if (cache && cache.key[0] === state.data.notes && cache.key[1] === state.settings.sortType && cache.key[2] === state.settings.sortReversed && cache.key[3] === inTrashNow) {
        sorted = cache.sorted;
      } else {
        const allEntries = [];
        for (const [id, note] of state.data.notes) {
          allEntries.push({ id, note });
        }
        sorted = sortEntries(
          allEntries,
          state.settings.sortType,
          state.settings.sortReversed,
          inTrashNow
        );
        sortCacheRef.current = {
          key: [state.data.notes, state.settings.sortType, state.settings.sortReversed, inTrashNow],
          sorted
        };
      }
      const q = state.ui.searchQuery;
      setQuery(q);
      let filtered = sorted;
      if (q) {
        const parsed = parseQuery(q);
        filtered = sorted.filter((e) => matchParsed(e.note, parsed));
      }
      filtered = filtered.filter(
        (e) => inCollection(e.note, state.ui.collection, q !== "")
      );
      setNoteEntries(filtered);
      setInTrash(inTrashNow);
      setSortLabelStr(sortLabel(state));
      const opened = state.ui.openedNote;
      if (opened !== openedRef.current) {
        openedRef.current = opened;
        if (opened && filtered.some((e) => e.id === opened)) {
          selectedIdRef.current = opened;
        }
      }
      const ext = externalSelectRef.current;
      if (ext) {
        const at = filtered.findIndex((e) => e.id === ext);
        if (at >= 0) {
          selectedIdRef.current = ext;
          setSelectedIndex(at);
          externalSelectRef.current = null;
        }
      } else {
        const at = filtered.findIndex((e) => e.id === selectedIdRef.current);
        if (at >= 0) {
          setSelectedIndex(at);
        } else {
          setSelectedIndex((i) => Math.max(0, Math.min(i, filtered.length - 1)));
        }
      }
      setConnected(state.simperium.connected);
      const failure2 = connectFailure();
      const w = connectionWord(state.simperium, hasOpenSocket(), failure2 !== null);
      const p = unsentCount(store);
      setWord(w);
      setReason(offlineReason(w, failure2));
      clock.update();
      setPending(p);
      const tags2 = [];
      for (const [, tag] of state.data.tags) {
        tags2.push(tag.name);
      }
      setAllTagNames(tags2);
      setTagNames(tagRowsStored(state.data.tags));
      setCollection(state.ui.collection);
    };
    render();
    const unsubscribe = store.subscribe(render);
    return () => {
      unsubscribe();
      clock.stop();
    };
  }, [store]);
  const setExternalSelect = (id) => {
    externalSelectRef.current = id;
  };
  return { noteEntries, selectedIndex, setSelectedIndex, setExternalSelect, connected, word, reason, synced, pending, allTagNames, query, setQuery, tagNames, collection: collection2, inTrash, sortLabelStr };
}
function noteKeyOrNotice(input, id, state, setNotice) {
  if (input === "d" && !id) setNotice("Nothing selected");
  return noteKeyAction(input, id, state);
}

// src/tui/notice.ts
var import_react20 = __toESM(require_react(), 1);
function useNotice() {
  const [notice, setNoticeState] = (0, import_react20.useState)(() => {
    const info = currentProblemIsInfo();
    const problem = currentProblem();
    if (problem !== null) {
      return { message: problem, isError: !info };
    }
    const update = currentUpdate();
    return update ? { message: updateMessage(update), isError: false, isUpdate: true } : null;
  });
  const setNotice = (message) => setNoticeState({ message, isError: false });
  const setNoticeError = (message) => setNoticeState({ message, isError: true });
  const clearNotice = () => setNoticeState(null);
  (0, import_react20.useEffect)(() => {
    const offUpdate = onUpdate(
      (u) => setNoticeState({ message: updateMessage(u), isError: false, isUpdate: true })
    );
    const offProblem = onProblem((message, info) => setNoticeState({ message, isError: !info }));
    return () => {
      offUpdate();
      offProblem();
    };
  }, []);
  return { notice, setNotice, setNoticeError, clearNotice };
}
function updateMessage(u) {
  if (u.kind === "restart") {
    return `snote ${u.available} is downloaded: restart snote / the bar to use the update`;
  }
  if (u.offPlugin) {
    return "update available: a newer snote is out, see github.com/donnishcomau/snote/releases";
  }
  return "update available: omarchy plugin update io.github.donnishcomau.snote-simplenote\nthen click the bar button, then run omarchy-restart-shell";
}
function noticeColor(notice) {
  if (notice.isError) {
    return theme2.error.color;
  }
  return notice.isUpdate ? theme2.warning.color : theme2.success.color;
}

// src/tui/banner.tsx
var import_react21 = __toESM(require_react(), 1);
var import_jsx_runtime19 = __toESM(require_jsx_runtime(), 1);
function BannerRow() {
  const [banner, setBanner] = (0, import_react21.useState)(currentBanner);
  (0, import_react21.useEffect)(() => {
    setBanner(currentBanner());
    return onBanner(() => setBanner(currentBanner()));
  }, []);
  if (banner === null) {
    return null;
  }
  return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(Text, { color: theme2.warning.color, wrap: "truncate-end", children: sanitizeForTerminal(`Update available: ${banner.running} -> ${banner.available}`) });
}
function dismissOnEscape(keyName) {
  if (keyName === "Escape" && currentBanner() !== null) {
    dismissBanner();
    return true;
  }
  return false;
}

// src/tui/update-ask.tsx
var import_react22 = __toESM(require_react(), 1);
var import_jsx_runtime20 = __toESM(require_jsx_runtime(), 1);
var open = false;
var seen = false;
var redraw = null;
var set = (v) => {
  if (v) seen = true;
  open = v;
  redraw?.();
};
function updateAskSeen() {
  return seen;
}
var starNote = () => {
};
var starKey = () => false;
var starBlock = () => false;
var starTake = () => "";
var starDraw = null;
function bindStarRuntime(note, key, block, take, _consent) {
  starNote = note;
  starKey = key;
  starBlock = block;
  starTake = take;
}
function starKeyHeld(input, escape) {
  return starKey(input, escape);
}
function pokeStar() {
  starDraw?.();
}
function useStarHost(load, snap) {
  const [Pane, setPane] = (0, import_react22.useState)(null);
  const [, setTick] = (0, import_react22.useState)(0);
  const ref = (0, import_react22.useRef)(snap);
  ref.current = snap;
  (0, import_react22.useEffect)(() => {
    const mine = () => setTick((n) => n + 1);
    starDraw = mine;
    let live = true;
    void import("./chunks/star-prompt-5ZLQ5RGC.js").then((m) => {
      if (live) m.attachStarUi({ poke: pokeStar, askOpen: updateAskOpen, askSeen: updateAskSeen, bind: bindStarRuntime, read: () => ref.current(), handed: () => handOffRequested() !== null });
    });
    return () => {
      live = false;
      if (starDraw === mine) {
        starDraw = null;
        starNote = () => {
        };
      }
    };
  }, []);
  (0, import_react22.useEffect)(() => {
    starNote();
    const line = starTake();
    if (line) ref.current().setNotice(line);
    if (starBlock() && !Pane) void load().then((m) => setPane(() => m.StarPrompt));
  });
  if (!Pane) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(Pane, { useReadGate, useInput: use_input_default, renderLine: (line) => /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(Text, { color: theme2.warning.color, wrap: "truncate-end", children: sanitizeForTerminal(line) }) });
}
var offerGone = () => open && currentOffer() === null;
function updateAskOpen() {
  if (!offerGone()) return open;
  set(false);
  return true;
}
var busy = () => true;
var guardUntil = 0;
function openUpdateAskFromBar() {
  if (busy() !== null || open || currentOffer() === null || starBlock()) return;
  guardUntil = Date.now() + 300;
  set(true);
}
function openUpdateAskOnU(input) {
  if (input !== "U" || currentOffer() === null || starBlock()) return false;
  set(true);
  return true;
}
function UpdateAsk({ quit, entry }) {
  const [, tick] = (0, import_react22.useState)(0);
  busy = entry;
  (0, import_react22.useEffect)(() => {
    const draw = () => tick((t) => t + 1);
    const l = () => {
      if (offerGone()) open = false;
      draw();
    };
    redraw = draw;
    const off = onBanner(l);
    return () => {
      off();
      if (redraw === draw) redraw = null;
      open = false;
      busy = () => true;
    };
  }, []);
  const offered = currentOffer();
  const offer = open ? offered : null;
  useReadGate({ confirm: offer !== null });
  use_input_default((input, key) => {
    if (offer === null || Date.now() < guardUntil) return;
    if (key.escape || input === "n" || input === "N") queueMicrotask(() => set(false));
    else if (input === "y" || input === "Y") {
      queueMicrotask(() => set(false));
      if (requestHandOff()) quit();
    }
  });
  if (offer === null) {
    return offered === null ? /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(BannerRow, {}) : /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(Text, { color: theme2.warning.color, wrap: "truncate-end", children: sanitizeForTerminal(`Update available: ${offered.running} -> ${offered.available}, press U to update`) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(Box_default, { flexShrink: 0, children: /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(Text, { color: theme2.warning.color, children: sanitizeForTerminal(`Update snote ${offer.running} to ${offer.available}? (y/n)`) }) });
}

// src/tui/note-focus.ts
function handleNoteKey(input, keyName, ctx) {
  const { store, selectedEntry, itemIndex, setItemIndex, setItemAsk, setNotice, setExportAsk, setBlogSendAsk } = ctx;
  const items = selectedEntry ? checklistItems(selectedEntry.note.content ?? "") : [];
  const at = Math.min(itemIndex, items.length - 1);
  if (keyName === "downArrow" || input === "j") {
    if (items.length === 0) return false;
    setItemIndex(Math.min(at + 1, items.length - 1));
    return true;
  }
  if (keyName === "upArrow" || input === "k") {
    if (items.length === 0) return false;
    setItemIndex(Math.max(at - 1, 0));
    return true;
  }
  if (input === "c") {
    if (selectedEntry && items.length > 0 && !selectedEntry.note.deleted) {
      const content = toggleChecklistItem(selectedEntry.note.content ?? "", at);
      store.dispatch({
        type: "EDIT_NOTE",
        noteId: selectedEntry.id,
        changes: { content }
      });
    }
    return true;
  }
  if (input === "a") {
    if (selectedEntry && !selectedEntry.note.deleted) {
      bindPromptNote(String(selectedEntry.id));
      setItemAsk?.(true);
    } else if (selectedEntry?.note.deleted) {
      setNotice?.("In trash: press u to restore first");
    }
    return true;
  }
  if (input === "w") {
    if (selectedEntry && !selectedEntry.note.deleted) {
      bindPromptNote(String(selectedEntry.id));
      setExportAsk?.(true);
    } else if (selectedEntry?.note.deleted) {
      setNotice?.("In trash: press u to restore first");
    }
    return true;
  }
  if (input === "b") {
    if (selectedEntry?.note.deleted) {
      setNotice?.("In trash: press u to restore first");
    } else if (selectedEntry) {
      setBlogSendAsk?.({ onYes: () => {
      }, onNo: () => setBlogSendAsk(null) });
    }
    return true;
  }
  return false;
}

// src/tui/pane-arrows.ts
function handlePaneArrow(keyName, ctx) {
  if (keyName === "leftArrow") {
    if (ctx.noteFocused) ctx.setNoteFocused(false);
    else {
      ctx.setTagsOpen(true);
      ctx.setTagsFocused(true);
    }
    return true;
  }
  if (keyName === "rightArrow") {
    if (!ctx.noteFocused) ctx.setNoteFocused(true);
    return true;
  }
  return false;
}

// src/tui/use-reselect.ts
function useReselect(ctx) {
  const store = ctx.store;
  return (id) => {
    if (id === null) {
      store.dispatch({ type: "SEARCH", searchQuery: "" });
      ctx.setExternalSelect(null);
      return;
    }
    ctx.setExternalSelect(id);
    store.dispatch({ type: "SEARCH", searchQuery: "" });
  };
}

// src/tui/inline-new-note.ts
var newNoteRoute = (env = process.env) => env.SNOTE_NEW_NOTE_EDITOR === "inline" ? "inline" : "external";
var newNoteInline = (width, tagsOpen, tagsFocused, reading) => newNoteRoute() === "inline" && paneLayout(width, tagsOpen, tagsFocused, reading).previewWidthProp > 0;
var NOTHING_TYPED = "Nothing typed, so no note was created";
function saveInlineSession(ctx) {
  const { store, session, local, onEditorError, onNotice } = ctx;
  const s = session.current;
  if (!s.entry) {
    if (!s.fresh || local.trim() === "") return;
    const { id, top } = s.fresh;
    const fields = newNoteFields(store.getState().ui.collection, top);
    try {
      store.dispatch({ type: "CREATE_NOTE_WITH_ID", noteId: id, note: { content: local, systemTags: fields.systemTags, tags: fields.tags }, meta: { nextNoteToOpen: id } });
    } finally {
      const note = store.getState().data.notes.get(id);
      if (note) {
        s.entry = { id, note };
        s.stored = note.content;
      }
    }
    return;
  }
  saveInlineEdit({ store, selectedEntry: s.entry, base: s.stored, local, onEditorError, onNotice });
  s.stored = mendOwn(s.stored, local);
}
function finishInlineNew(ctx) {
  const { store, session, setNotice, setNoticeError } = ctx;
  const s = session.current;
  if (!s.fresh) return;
  s.fresh = null;
  if (!s.entry) return setNotice(NOTHING_TYPED);
  if ((store.getState().data.notes.get(s.entry.id)?.content ?? "").trim() === "") {
    store.dispatch({ type: "TRASH_NOTE", noteId: s.entry.id });
    return setNoticeError("Empty note moved to trash");
  }
  setNotice("New note saved \u2014 press g to add tags");
}

// src/tui/App.tsx
var import_jsx_runtime21 = __toESM(require_jsx_runtime(), 1);
function App({ store, width, height, onQuit, onLogout, runEditor, onForceSync, copyText, startNew }) {
  const { exit, suspendTerminal } = use_app_default();
  const { setRawMode } = use_stdin_default();
  const view = useAppState(store);
  const { noteEntries, selectedIndex, setSelectedIndex, pending, word, allTagNames, query, setQuery, tagNames, collection: collection2, inTrash, sortLabelStr } = view;
  const [rendered, setRendered] = (0, import_react23.useState)(false);
  const [helpOpen, setHelpOpen] = (0, import_react23.useState)(false);
  const [tagEditorOpen, setTagEditorOpen] = (0, import_react23.useState)(false);
  const [logoutAsk, setLogoutAsk] = (0, import_react23.useState)(false);
  const [searchOpen, setSearchOpen] = (0, import_react23.useState)(false);
  const [tagsOpen, setTagsOpen] = (0, import_react23.useState)(false);
  const [tagsFocused, setTagsFocused] = (0, import_react23.useState)(false);
  const [noteFocused, setNoteFocused] = (0, import_react23.useState)(false);
  const [itemIndex, setItemIndex] = (0, import_react23.useState)(0);
  const [tagIndex, setTagIndex] = (0, import_react23.useState)(0);
  const [tagDialog, setTagDialog] = (0, import_react23.useState)(null);
  const [emptyAsk, setEmptyAsk] = (0, import_react23.useState)(0);
  const [copyResult, setCopyResult] = (0, import_react23.useState)(null);
  const [historyOpen, setHistoryOpen] = (0, import_react23.useState)(false);
  const [historyIndex, setHistoryIndex] = (0, import_react23.useState)(0);
  const [reading, setReading] = (0, import_react23.useState)(false);
  const { itemAsk, setItemAsk } = useItemAsk();
  const { exportAsk, setExportAsk } = useExportAsk();
  const { setBlogSendAsk } = useBlogSendAsk();
  const { open: inlineEditOpen, base: inlineEditBase, session: inlineSession, openEdit: openInlineEdit, openNew: openInlineNew, closeEdit: closeInlineEdit } = useInlineEditorState();
  const { notice, setNotice, setNoticeError, clearNotice } = useNotice();
  const [syncedAt, setSyncedAt] = (0, import_react23.useState)(null);
  const syncedTimerRef = (0, import_react23.useRef)(null);
  const tagsAutoOpenedRef = (0, import_react23.useRef)(false);
  useAppEffects(width, tagNames.length, setTagsOpen, syncedTimerRef, () => handleKey("n", EXTERNAL_KEY), startNew);
  const handleKey = (input, key) => {
    recordKeyEvent(input, key, Boolean(searchOpen || tagEditorOpen || tagDialog?.kind === "rename" || emptyAsk || logoutAsk || useItemAsk().itemAsk || useExportAsk().exportAsk || useBlogSendAsk().blogOpen || inlineEditOpen));
    if (starKeyHeld(input, key.escape === true)) return;
    if (notice) clearNotice();
    if (updateAskOpen()) return;
    const keyName = keyNameFromEvent(key);
    if (helpOpen) {
      if (keyName === "Escape" || input === "?") {
        setHelpOpen(false);
      }
      return;
    }
    if (historyOpen) {
      handleHistoryKey(input, keyName, { store, noteEntries, selectedIndex, historyIndex, setHistoryIndex, setHistoryOpen });
      return;
    }
    if (emptyAsk || tagEditorOpen || logoutAsk || tagDialog || useItemAsk().itemAsk || useExportAsk().exportAsk || useBlogSendAsk().blogOpen || inlineEditOpen || key === EXTERNAL_KEY && searchOpen) return;
    if (reading && !tagsFocused && !searchOpen && (keyName === "Escape" || keyName === "Enter")) {
      setReading(false);
      return;
    }
    if (searchOpen) {
      handleSearchKey(input, key, {
        store,
        setSearchOpen,
        setQuery,
        setSelectedIndex,
        rememberSelection: () => remember(noteEntries[selectedIndex]?.id ?? null, query !== "")
      });
      return;
    }
    if (input === "/") {
      setSearchOpen(true);
      return;
    }
    if (handleSearchClearKey(keyName, { store, query, selectedId: selectedEntry?.id ?? null, remember })) return;
    if (tagsFocused) {
      handleTagsKey(input, keyName, { store, tagNames, tagIndex, setTagIndex, setSelectedIndex, setTagsFocused, setTagsOpen, setTagDialog });
      return;
    }
    if (input === "t") {
      setTagsOpen(true);
      setTagsFocused(true);
      return;
    }
    if (handlePaneArrow(keyName, { tagsOpen, noteFocused, setTagsOpen, setTagsFocused, setNoteFocused })) return;
    if (keyName === "Tab" && tagsOpen) {
      setTagsFocused(true);
      return;
    }
    if (noteFocused) {
      if (keyName === "Escape" || keyName === "Tab") {
        setNoteFocused(false);
        return;
      }
      const noteKeyCtx = { store, selectedEntry, itemIndex, setItemIndex, setItemAsk, setNotice, setExportAsk, setBlogSendAsk };
      if (handleNoteKey(input, keyName, noteKeyCtx)) return;
    }
    const action = dismissOnEscape(keyName) || openUpdateAskOnU(input) ? null : noteKeyOrNotice(input, selectedEntry?.id ?? null, store.getState(), setNotice);
    if (action) {
      store.dispatch(action);
      if (action.type === "SELECT_TRASH") setTagIndex(tagNames.length + 2);
      else if (action.type === "SHOW_ALL_NOTES") setTagIndex(0);
      return;
    }
    if (inTrash && selectedEntry && "gpPhmw".includes(input)) {
      setNotice("In trash: press u to restore first");
      return;
    }
    handleIdleKey(input, {
      store,
      selectedEntry,
      onForceSync,
      copyText,
      syncedTimerRef,
      setSyncedAt,
      setCopyResult,
      setTagEditorOpen,
      setEmptyAsk,
      setExportAsk,
      setNotice
    });
    if (input === "h") {
      openHistory({ store, selectedEntry, setHistoryOpen, setHistoryIndex });
    } else if (input === "e") {
      editSelectedNote({ store, selectedEntry, setRawMode, runEditor, onEditorError: setNoticeError, suspend: suspendTerminal });
    } else if (input === "n") {
      if (newNoteInline(width, tagsOpen, tagsFocused, reading)) openInlineNew(crypto.randomUUID(), noteEntries[0]?.note ?? null);
      else createNote({ store, topNote: noteEntries[0]?.note, setRawMode, runEditor, setSelectedIndex, onEditorError: setNoticeError, onNoteCreated: () => setNotice("New note saved \u2014 press g to add tags"), suspend: suspendTerminal });
    } else if (input === "j" || keyName === "downArrow") {
      setSelectedIndex((i) => Math.min(i + 1, noteEntries.length - 1));
    } else if (input === "k" || keyName === "upArrow") {
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (keyName === "Enter") {
      if (width < 50) setReading(true);
      else setRendered((r) => !r);
    } else if (keyName === "Tab") {
      setNoteFocused(true);
    } else if (input === "q") {
      if (onQuit) {
        onQuit();
      } else {
        exit();
      }
    } else if (input === "v") {
      setRendered((r) => !r);
    } else if (input === "?") {
      setHelpOpen(true);
    } else if (input === "L") {
      if (onLogout) {
        setLogoutAsk(true);
      }
    } else if (input === "i") {
      if (selectedEntry) {
        const c = selectedEntry.note.content ?? "";
        const r = inlineEditRefusal(c);
        if (r) setNotice(r);
        else openInlineEdit(selectedEntry);
      }
    }
  };
  const remember = useReselect({ store, setExternalSelect: view.setExternalSelect });
  const entry = () => inlineEditOpen ? "" : searchOpen || tagDialog || emptyAsk || logoutAsk || useItemAsk().itemAsk || useExportAsk().exportAsk || useBlogSendAsk().blogOpen ? "\r" : tagEditorOpen ? "whole" : null;
  useReadGate({ entry, onDropped: () => setNotice(SEVERAL_KEYS) });
  const starPane = useStarHost(() => import("./chunks/StarPrompt-K56546NC.js"), () => ({ message: notice?.message, pending, word, busy: entry() !== null || helpOpen || historyOpen, setNotice }));
  use_input_default((input, key) => {
    for (const ch of splitPastedInput(input) ?? [input]) handleKey(ch, key);
  }, { isActive: emptyAsk === 0 });
  const listCount = import_react23.default.useMemo(() => {
    const st = store.getState();
    let count = 0;
    for (const note of st.data.notes.values()) {
      if (Boolean(note.deleted) === false) count++;
    }
    return count;
  }, [store, view.noteEntries]);
  const selectedEntry = noteEntries[selectedIndex] || null;
  const selectedNote = selectedEntry?.note ?? null;
  const noteItems = noteFocused && selectedEntry ? checklistItems(selectedEntry.note.content ?? "") : [];
  const cursorLine = noteItems.length > 0 ? noteItems[Math.min(itemIndex, noteItems.length - 1)].line : null;
  return /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Box_default, { flexDirection: "column", height, children: helpOpen ? /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Help, { width, height, editor: selectEditor(process.env) }) : /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(import_jsx_runtime21.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(UpdateAsk, { entry, quit: () => onQuit ? onQuit() : exit() }),
    starPane,
    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
      MainPanes,
      {
        store,
        view,
        width,
        height,
        tagsOpen,
        tagsFocused,
        tagIndex,
        rendered,
        searchOpen,
        selectedNote,
        historyOpen,
        historyIndex,
        reading,
        noteFocused,
        cursorLine,
        inlineEditOpen,
        onCloseEdit: () => {
          closeInlineEdit();
          finishInlineNew({ store, session: inlineSession, setNotice, setNoticeError });
        },
        inlineEditBase,
        onSaveEdit: (value) => saveInlineSession({ store, session: inlineSession, local: value, onEditorError: setNoticeError, onNotice: setNotice })
      }
    ),
    notice ? /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Text, { color: noticeColor(notice), wrap: "truncate-end", children: sanitizeForTerminal(notice.message) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
      BottomArea,
      {
        store,
        view: {
          ...view,
          noteEntries: view.noteEntries.slice(0, listCount),
          sortLabelStr: syncedAt ? syncedAt : view.sortLabelStr
        },
        selectedEntry,
        width,
        onLogout,
        tagEditorOpen,
        setTagEditorOpen,
        tagDialog,
        setTagDialog,
        logoutAsk,
        setLogoutAsk,
        emptyAsk,
        setEmptyAsk,
        copyResult,
        tagsFocused,
        searchOpen,
        itemIndex,
        setNotice,
        setNoticeError,
        inlineEditOpen
      }
    )
  ] }) });
}

// src/tui/HeaderBar.tsx
var import_jsx_runtime22 = __toESM(require_jsx_runtime(), 1);
function HeaderBar() {
  if (use_is_screen_reader_enabled_default()) return /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(Text, { children: "snote" });
  return /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)(Text, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(Text, { ...theme2.accent, children: ">_" }),
    /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(Text, { bold: true, children: " snote" })
  ] });
}

// src/tui/Root.tsx
var import_jsx_runtime23 = __toESM(require_jsx_runtime(), 1);
var MIN_W = 20;
var MIN_H = 7;
var TOO_SMALL = `snote needs at least ${MIN_W}x${MIN_H} \u2014 make the window bigger`;
function smallLines(cols, rows) {
  const w = Math.max(1, cols);
  const out = [];
  for (let i = 0; i < TOO_SMALL.length && out.length < Math.max(1, rows); i += w) {
    out.push(TOO_SMALL.slice(i, i + w));
  }
  return out;
}
function endSyncClient(s) {
  try {
    s?.client?.end?.();
  } catch {
  }
}
function Root(props) {
  const [phase, setPhase] = (0, import_react24.useState)("loading");
  const [store, setStore] = (0, import_react24.useState)(null);
  const [error, setError] = (0, import_react24.useState)("");
  const [forced, setForced] = (0, import_react24.useState)(null);
  const userLogoutRef = (0, import_react24.useRef)(false);
  const [lockMessage, setLockMessage] = (0, import_react24.useState)(null);
  const [size, setSize] = (0, import_react24.useState)({
    width: props.width,
    height: props.height
  });
  const { stdout } = use_stdout_default();
  const { exit } = use_app_default();
  const tooSmall = size.width < MIN_W || size.height < MIN_H;
  const roomy = (0, import_react24.useRef)(size);
  if (!tooSmall) roomy.current = size;
  const quitRef = (0, import_react24.useRef)(() => {
  });
  quitRef.current = props.onQuit ?? exit;
  useReadGate({
    onCtrlC: () => quitRef.current(),
    // Ctrl+C quits only as a read of its own
    whileSmall: tooSmall ? (input) => {
      if (input === "q" && !isInlineEditOpen()) quitRef.current();
    } : void 0
  });
  (0, import_react24.useEffect)(() => {
    const onResize = () => {
      setSize({
        width: stdout.columns ?? props.width,
        height: stdout.rows ?? size.height
      });
    };
    stdout.on("resize", onResize);
    return () => {
      stdout.off("resize", onResize);
    };
  }, [stdout, props.width, size.height]);
  (0, import_react24.useEffect)(() => {
    let cancelled = false;
    loadToken(props.dataDir).then((auth2) => {
      if (cancelled) return;
      if (auth2 === null || auth2.server !== props.server) {
        setPhase("login");
      } else {
        let made = null;
        const onLogout = () => {
          if (!userLogoutRef.current) endSyncClient(made);
          if (userLogoutRef.current) logoutShown(props.dataDir, setError);
          else setForced(signOutByServer(props.dataDir, resolveAccountDir(props.dataDir, auth2.email, props.server)));
          setStore(null);
          if (!userLogoutRef.current) {
            setError("Your session has expired or was revoked. Log in again.");
          }
          setPhase("login");
        };
        made = props.makeStoreFor(auth2, onLogout);
        setActiveAccount(props.dataDir, resolveAccountDir(props.dataDir, auth2.email, props.server));
        setStore(made);
        setPhase("app");
      }
    }).catch((e) => {
      if (cancelled) return;
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes("holds the instance lock")) {
        setLockMessage(msg);
        props.onLockError?.(msg);
        return;
      }
      setPhase("login");
    });
    return () => {
      cancelled = true;
    };
  }, [props.dataDir, props.server, props.makeStoreFor]);
  const handleLogout = (0, import_react24.useCallback)(() => {
    logoutShown(props.dataDir, setError);
    setStore(null);
    setPhase("login");
  }, [props.dataDir]);
  const onLoggedIn = (0, import_react24.useCallback)(
    async (auth2) => {
      try {
        await saveToken(props.dataDir, { ...auth2, server: props.server });
        userLogoutRef.current = false;
        setError("");
        setForced(null);
        clearProblem();
        let made = null;
        const onLogout = () => {
          if (!userLogoutRef.current) endSyncClient(made);
          if (userLogoutRef.current) logoutShown(props.dataDir, setError);
          else setForced(signOutByServer(props.dataDir, resolveAccountDir(props.dataDir, auth2.email, props.server)));
          setStore(null);
          if (!userLogoutRef.current) {
            setError("Your session has expired or was revoked. Log in again.");
          }
          setPhase("login");
        };
        made = props.makeStoreFor(auth2, onLogout);
        setActiveAccount(props.dataDir, resolveAccountDir(props.dataDir, auth2.email, props.server));
        setStore(made);
        setPhase("app");
        const kept = keptChangesNotice(props.dataDir, resolveAccountDir(props.dataDir, auth2.email, props.server));
        if (kept) publishProblem(kept);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (msg.includes("holds the instance lock")) {
          setLockMessage(msg);
          props.onLockError?.(msg);
          return;
        }
        setError(msg);
      }
    },
    [props.dataDir, props.makeStoreFor]
  );
  let screen;
  if (phase === "loading") {
    screen = /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(Box_default, { flexDirection: "column", children: [
      /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(Text, { children: "Loading..." }),
      lockMessage ? /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(Text, { ...theme2.error, children: sanitizeForTerminal(lockMessage) }) : null
    ] });
  } else if (phase === "login") {
    screen = /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(Box_default, { flexDirection: "column", children: [
      /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
        Login,
        {
          width: roomy.current.width,
          height: roomy.current.height,
          requestCode: props.requestCode,
          completeLogin: props.completeLogin,
          passwordLogin: props.passwordLogin,
          onLoggedIn
        }
      ),
      error ? /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(Text, { ...theme2.error, children: [
        "Error: ",
        sanitizeForTerminal(error)
      ] }) : null,
      forced ? /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(Text, { children: forced }) : null
    ] });
  } else {
    const header = roomy.current.height >= 8;
    screen = /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(Box_default, { flexDirection: "column", children: [
      header ? /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(HeaderBar, {}) : null,
      /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
        App,
        {
          store,
          width: roomy.current.width,
          height: roomy.current.height - (header ? 1 : 0),
          onQuit: props.onQuit,
          startNew: props.startNew,
          onLogout: () => {
            userLogoutRef.current = true;
            store.dispatch({ type: "REALLY_LOG_OUT" });
            void handleLogout();
          }
        }
      )
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(Box_default, { flexDirection: "column", children: [
    tooSmall ? /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(Box_default, { flexDirection: "column", children: smallLines(size.width, size.height).map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(Text, { children: l }, i)) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(Box_default, { display: tooSmall ? "none" : "flex", flexDirection: "column", children: screen })
  ] });
}

// src/core/output-guard.ts
import { StringDecoder } from "node:string_decoder";
var ESC = 27;
var MAX_HELD = 64;
var DISPLAY_FINALS = new Set("ABCDEFGHJKSTfmsu");
var MODES_KEPT = /* @__PURE__ */ new Set(["25", "1049", "2004", "2026"]);
var STRING_INTRODUCERS = /* @__PURE__ */ new Set(["]", "P", "X", "^", "_"]);
var C1_STRING_INTRODUCERS = /* @__PURE__ */ new Set([144, 152, 157, 158, 159]);
var plain = false;
function setPlainOutput(on) {
  plain = on;
}
function keepCsi(params, final) {
  if (plain && final === "m") return false;
  if (final === "h" || final === "l") {
    return params.startsWith("?") && params.slice(1).split(";").every((m) => MODES_KEPT.has(m));
  }
  return DISPLAY_FINALS.has(final) && /^[0-9;:]*$/.test(params);
}
function createFilter() {
  let held2 = "";
  let inString = false;
  return (input) => {
    const s = held2 + input;
    held2 = "";
    let out = "";
    let i = 0;
    while (i < s.length) {
      const c = s.charCodeAt(i);
      if (inString) {
        if (c === ESC) {
          if (i + 1 >= s.length) {
            held2 = s.slice(i);
            break;
          }
          inString = false;
          if (s.charCodeAt(i + 1) === 92) i += 2;
          continue;
        }
        if (c === 7 || c === 156 || c === 24 || c === 26) inString = false;
        i += 1;
        continue;
      }
      if (c === ESC) {
        if (i + 1 >= s.length) {
          held2 = s.slice(i);
          break;
        }
        const next = s[i + 1];
        if (!plain && next === "]" && s.startsWith(SIGNUP_LINK, i)) {
          out += SIGNUP_LINK;
          i += SIGNUP_LINK.length;
          continue;
        }
        if (STRING_INTRODUCERS.has(next)) {
          inString = true;
          i += 2;
          continue;
        }
        let j = i + 1;
        if (next === "[") {
          j = i + 2;
          while (j < s.length && s.charCodeAt(j) >= 48 && s.charCodeAt(j) <= 63) j += 1;
        }
        while (j < s.length && s.charCodeAt(j) >= 32 && s.charCodeAt(j) <= 47) j += 1;
        if (j >= s.length) {
          if (s.length - i <= MAX_HELD) held2 = s.slice(i);
          break;
        }
        const f = s.charCodeAt(j);
        if (next === "[" && (f < 64 || f > 126)) {
          i = j;
          continue;
        }
        if (next === "[" && keepCsi(s.slice(i + 2, j), s[j])) out += s.slice(i, j + 1);
        i = j + 1;
        continue;
      }
      if (C1_STRING_INTRODUCERS.has(c)) {
        inString = true;
      } else if (c >= 32 ? c < 127 || c > 159 : c === 9 || c === 10 || c === 13) {
        const flag = plain ? keptFlagAt(s, i) : 0;
        if (!plain) out += s[i];
        else if (flag > 0) {
          out += s.slice(i, i + flag);
          i += flag - 1;
        } else if (s.codePointAt(i) > 65535 && isShownInvisible(s.codePointAt(i))) i += 1;
        else if (!(c === 13 || isShownInvisible(c))) out += s[i];
      }
      i += 1;
    }
    return out;
  };
}
function guardOutputStream(stream) {
  const original = stream.write.bind(stream);
  const filter = createFilter();
  const decoder = new StringDecoder("utf8");
  stream.write = (chunk, ...args) => {
    const encoding = typeof args[0] === "string" ? args[0] : "utf8";
    let text;
    if (typeof chunk === "string") {
      const utf8 = /^utf-?8$/i.test(encoding) || !Buffer.isEncoding(encoding);
      text = utf8 ? chunk : decoder.write(Buffer.from(chunk, encoding));
    } else if (ArrayBuffer.isView(chunk)) {
      text = decoder.write(Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength));
    } else {
      return original(chunk, ...args);
    }
    const rest = typeof args[0] === "string" ? args.slice(1) : args;
    return original(filter(text), ...rest);
  };
  return stream;
}

// src/core/quit-target.ts
function quitTarget() {
  let current2;
  return {
    current: () => current2,
    track(onLogout) {
      let mine;
      return {
        onLogout: () => {
          if (mine !== void 0 && current2 === mine) current2 = void 0;
          onLogout();
        },
        bind: (store) => {
          mine = store;
          current2 = store;
        }
      };
    }
  };
}

// src/cli/main.tsx
function buildStore(opts, auth2, onLogout) {
  const startNotices = { aside: "", drafts: "", lock: "" };
  const startNotice = (kind, text) => {
    startNotices[kind] = text;
    publishInfo([startNotices.aside, startNotices.drafts, startNotices.lock].filter((t) => t !== "").join(". ").replaceAll(".. ", ". "));
  };
  const instanceLock = acquireInstanceLock(opts.dataDir);
  if (instanceLock.unlocked) startNotice("lock", UNLOCKED_NOTICE[instanceLock.unlocked]);
  sweepStaleTemps(opts.dataDir);
  let stopSaving = () => {
    instanceLock.release();
    return true;
  };
  let noteGhosts;
  const unsynced = loadUnsynced(opts.dataDir);
  const loadedState = loadState(opts.dataDir);
  const savedNotes = loadUnsyncedNotes(opts.dataDir);
  const basisState = loadedState ?? (Object.keys(savedNotes).length > 0 ? { data: { notes: /* @__PURE__ */ new Map() } } : void 0);
  const preloadedState = dropTombstonedNotes(opts.dataDir, overlayUnsyncedNotes(basisState, unsynced, savedNotes));
  const store = makeStore({
    preloadedState,
    sync: {
      appId: opts.appId,
      token: auth2.token,
      username: auth2.email,
      clientOptions: opts.server ? { url: opts.server } : void 0,
      ghostStoreProvider: (b) => {
        const g = new FileGhostStore(opts.dataDir, b.name);
        if (b.name === "note") {
          noteGhosts = g;
        }
        return g;
      },
      noteEditDelayMs: opts.noteEditDelayMs,
      authWatchdogMs: opts.authWatchdogMs,
      onLogout: () => {
        stopSaving();
        if (opts.statusDir) {
          removeStatusFile(opts.statusDir);
        }
        onLogout();
      }
    }
  });
  const ownEchoes = trackOwnEchoes(store.client, opts.dataDir, preloadedState?.data?.notes);
  const startSaving = persistOnChange(store, opts.dataDir);
  setDraftsDir(path8.join(opts.dataDir, "drafts"));
  setTimeout(() => {
    const tooLarge = [];
    const report = { changed: 0 };
    const notice = recoveryNotice(recoverDrafts(store, draftsDir(), tooLarge, report), tooLarge, report.changed);
    if (notice !== null) startNotice("drafts", notice);
  }, 0);
  const unsyncedTracker = trackUnsynced(store, opts.dataDir, loadedState === void 0 && fs9.existsSync(path8.join(opts.dataDir, "state.json")));
  if (loadedState === void 0) {
    try {
      secureRename(path8.join(opts.dataDir, "state.json"), path8.join(opts.dataDir, "state.json.corrupt"));
      startNotice("aside", SET_ASIDE_NOTICE);
    } catch {
    }
  }
  const stopUnsynced = unsyncedTracker.stop;
  const stopStatus = opts.statusDir ? watchStatus(store, opts.statusDir, { delayMs: opts.statusDelayMs }) : () => {
  };
  const stopNewRequests = watchNewRequests(opts.dataDir, emitNewRequest, {
    pollMs: opts.newRequestPollMs
  });
  const stopUpdateAsks = watchNewRequests(opts.dataDir, openUpdateAskFromBar, { pollMs: opts.newRequestPollMs, file: UPDATE_ASK_FILE });
  let saving = true;
  stopSaving = () => {
    saving = false;
    const saved = startSaving();
    stopUnsynced();
    ownEchoes.stop();
    stopStatus();
    if (opts.statusDir) clearUpdateStatusFile(opts.statusDir);
    stopNewRequests();
    stopUpdateAsks();
    instanceLock.release();
    return saved;
  };
  if (noteGhosts)
    void requeueUnsynced(
      store,
      noteGhosts,
      // offline edits wait for the note bucket's catch-up, then rebase
      () => whenCatchUpApplied(store.client, "note"),
      // a change the record says the server never confirmed is
      // re-sent even when the ghost's date is newer.
      unsynced,
      preloadedState?.data?.notes,
      // #657b — a held note's hand-off is on disk before the catch-up moves its ghost
      (state) => saving && saveState(state, opts.dataDir)
    ).then(
      // the start-up re-send is over: a carried entry that never went
      // pending with it was found equal to its ghost, so it leaves the record.
      () => unsyncedTracker.settle(),
      (err) => {
        publishProblem(problemText("could not re-send offline edits", err));
      }
    );
  void whenCatchUpApplied(store.client, "note", false).then(
    () => ownEchoes.settle(),
    () => ownEchoes.settle()
  );
  void whenCatchUpApplied(store.client, "note").then(() => {
    store[/* @__PURE__ */ Symbol.for("snote.noteCatchUpApplied")] = true;
  });
  if (noteGhosts) restoreNotesFromGhosts(store, noteGhosts, unsynced);
  trackDeletions(store, opts.dataDir);
  installTombstoneIndexFix(store.client, opts.dataDir);
  installStaleChangeFix(store.client);
  if (noteGhosts) {
    void resendDeletions(
      store,
      opts.dataDir,
      noteGhosts
    ).catch((err) => {
      publishProblem(problemText("could not re-send deletions", err));
    });
  }
  return { store, stopSaving };
}
function accountStore(opts, auth2, onLogout) {
  const dir = resolveAccountDir(opts.dataDir, auth2.email, opts.server);
  secureMkdir(dir);
  const built = buildStore({ ...opts, dataDir: dir }, auth2, onLogout);
  try {
    recordAccountId(dir, auth2.email, opts.server);
  } catch (e) {
    built.stopSaving();
    throw e;
  }
  return built;
}
function stateDir() {
  const xdg = process.env.XDG_STATE_HOME;
  if (xdg && xdg !== "") {
    return path8.join(xdg, "snote");
  }
  return path8.join(os2.homedir(), ".local", "state", "snote");
}
async function writeReport(log, dataDir) {
  const dir = stateDir();
  let bundle;
  try {
    const crashes = fs9.readdirSync(dir).filter((f) => f.startsWith("crash-") && f.endsWith(".json")).sort();
    if (crashes.length > 0) {
      const raw = fs9.readFileSync(path8.join(dir, crashes.at(-1)), "utf8");
      bundle = storedCrashBundle(JSON.parse(raw), os2.homedir());
    }
  } catch (err) {
    if (err.code !== "ENOENT") {
      log("could not be saved");
      return 0;
    }
  }
  if (!bundle) {
    try {
      const saved = await loadToken(dataDir);
      const stateFolder = saved ? resolveAccountDir(dataDir, saved.email, saved.server) : dataDir;
      const store = makeStore({ preloadedState: loadState(stateFolder), stubClient: {} });
      const session = sessionSnapshot(store.getState(), getKeyLog(), {
        columns: process.stdout.columns ?? 80,
        rows: process.stdout.rows ?? 24,
        version: "0.0.1"
      });
      bundle = { source: "live", session };
    } catch {
      log("could not be saved");
      return 0;
    }
  }
  const file = path8.join(
    dir,
    `report-${(/* @__PURE__ */ new Date()).toISOString().replaceAll(":", "-")}.json`
  );
  try {
    secureMkdir(dir);
    secureWriteFileSync(file, JSON.stringify(bundle, null, 2));
  } catch {
    log("could not be saved");
    return 0;
  }
  log(file);
  log(
    'Hand this file to your coding agent and say: "reproduce and fix this". It knows what to do (.claude/skills/snote-fix).'
  );
  return 0;
}
async function main(argv, io) {
  const rawLog = io?.log ?? console.log;
  const log = (text) => rawLog(sanitizeForTerminal(text));
  if (argv[0] === "--verify-release") return (await import("./chunks/release-check-cli-3MZ52X65.js")).releaseCheck(argv.slice(1), VERSION, process.argv[1], log);
  const reportOnly = argv.includes("--report");
  const { args: argsWithoutReport, notifyNew, askUpdate } = splitNotifyFlag(
    argv.filter((a) => a !== "--report")
  );
  const { args: argsWithoutNew, startNew } = splitNewFlag(argsWithoutReport);
  const { args, on: screenReader } = screenReaderMode(argsWithoutNew, process.env);
  const { args: cliArgs, noStarPrompt } = starPromptFlag(args);
  if (argv.includes("--version") || argv.includes("-v")) {
    log(`snote ${VERSION}`);
    return 0;
  }
  let o;
  try {
    o = parseCli(cliArgs);
  } catch (e) {
    log(`error: ${e.message}`);
    log(USAGE);
    return 2;
  }
  if (reportOnly) {
    return writeReport(log, o.dataDir ?? defaultDataDir());
  }
  const dataDir = o.dataDir ?? defaultDataDir();
  setDataRoot(dataDir);
  setShownVersion(VERSION);
  const appId = o.appId ?? APP_ID;
  if (o.help) {
    log(USAGE);
    return 0;
  }
  if ([dataDir, statusDir(process.env)].some(isSymlinkFolder)) {
    log("snote data folder is a symlink: remove it and start again");
    return 2;
  }
  const endpoints = checkEndpoints(process.env);
  for (const w of endpoints.warnings) log(w);
  if (endpoints.errors.length > 0) {
    for (const e of endpoints.errors) log(e);
    return 2;
  }
  if (o.check) {
    log(
      checkReport({
        editor: process.env.EDITOR ?? "nvim",
        dataDir,
        columns: process.stdout.columns ?? 80,
        rows: process.stdout.rows ?? 24
      })
    );
    log(envReport(process.env));
    log(await installLines());
    return 0;
  }
  if (o.logout) {
    await logout2(dataDir);
    removeStatusFile(statusDir(process.env));
    log("logged out");
    return 0;
  }
  if (notifyNew || askUpdate) {
    const saved2 = await loadToken(dataDir);
    if (!saved2) {
      return 3;
    }
    return requestNewNote(resolveAccountDir(dataDir, saved2.email, saved2.server), askUpdate ? UPDATE_ASK_FILE : void 0) === "sent" ? 0 : 3;
  }
  await prepareDataDir(dataDir);
  await recordSavedAccountId(dataDir);
  const calls = loginCalls(o.server, appId);
  let stopSaving = () => true;
  let saved = true;
  let lastStore;
  const quit = quitTarget();
  const makeStoreFor = (auth2, onLogout) => {
    const tracked = quit.track(onLogout);
    const dir = statusDir(process.env);
    const built = accountStore(
      { dataDir, appId, server: o.server, statusDir: fs9.existsSync(dir) ? dir : void 0 },
      auth2,
      tracked.onLogout
    );
    stopSaving = () => saved = built.stopSaving();
    lastStore = built.store;
    tracked.bind(built.store);
    if (process.env.SNOTE_UPDATE_CHECK !== "disabled") {
      void (async () => {
        const { updateCheckEnabled } = await import("./chunks/update-check-GMOBTE6O.js");
        if (!updateCheckEnabled(process.env)) return;
        const { canOfferUpdate, homepageGuard, runningInstallKind, updateChecksFor, updateStateDir } = await import("./chunks/install-kind-GXULZLGT.js");
        if (!updateChecksFor(runningInstallKind())) return;
        if (canOfferUpdate(runningInstallKind())) allowUpdateOffer(runningInstallKind());
        const { runUpdateChecks } = await import("./chunks/update-run-2BC3ETSZ.js");
        const { startUpdateWatch } = await import("./chunks/update-watch-3SURBZ2E.js");
        const kind = runningInstallKind();
        const stateDir2 = updateStateDir(kind, statusDir(process.env), dataDir);
        void runUpdateChecks({ version: VERSION, home: os2.homedir(), env: process.env, stateDir: stateDir2, offPlugin: kind !== "plugin", run: homepageGuard() }).catch(() => {
        });
        if (kind === "direct") return (await import("./chunks/direct-download-TUPPCBZ2.js")).startDirectWatch(dataDir, os2.homedir(), startUpdateWatch);
        startUpdateWatch({ version: VERSION, home: os2.homedir(), env: process.env, stateDir: stateDir2, run: homepageGuard() });
      })().catch(() => {
      });
    }
    if (!noStarPrompt && process.env.SNOTE_STAR_PROMPT !== "off" && process.env.SNOTE_STAR_PROMPT !== "0") void import("./chunks/star-prompt-5ZLQ5RGC.js").then((m) => m.armStar(dataDir)).catch(() => {
    });
    return built.store;
  };
  let locked = false;
  setPlainOutput(screenReader);
  guardOutputStream(process.stdout);
  guardOutputStream(process.stderr);
  const { waitUntilExit, unmount, clear } = render_default(
    import_react25.default.createElement(Root, {
      dataDir,
      server: o.server,
      width: process.stdout.columns ?? 80,
      height: process.stdout.rows ?? 24,
      makeStoreFor,
      startNew,
      requestCode: calls.requestCode,
      completeLogin: calls.completeLogin,
      passwordLogin: calls.passwordLogin,
      // when another process holds the instance lock, show the message
      // and return non-zero instead of swallowing into the login screen.
      onLockError: (msg) => {
        try {
          log(msg);
          locked = true;
          try {
            unmount();
          } catch {
          }
        } catch {
        }
      }
    }),
    // #17 — Ink's screen-reader output path is taken only on the opt-in
    // above, never from the environment Ink reads (an explicit boolean beats it); the
    // output guard filters that path too. Ink's own exit on Ctrl+C
    // is off; Root quits on Ctrl+C through the read gate, only when Ctrl+C is
    // a read of its own.
    { isScreenReaderEnabled: screenReader, exitOnCtrlC: false }
  );
  const stopSignalFlush = flushOnSignal(process, () => unmount(), () => stopSaving());
  let crashed;
  const crash = (err) => {
    if (crashed) return crashed;
    if (locked) {
      if (isLockError(err)) return Promise.resolve(1);
    }
    const report = crashReport(err, {
      version: "0.0.1",
      columns: process.stdout.columns ?? 80,
      rows: process.stdout.rows ?? 24,
      when: /* @__PURE__ */ new Date(),
      home: os2.homedir()
    });
    const dir = stateDir();
    const file = path8.join(
      dir,
      `crash-${report.record.when.replaceAll(":", "-")}.json`
    );
    let session;
    try {
      if (lastStore) {
        session = sessionSnapshot(lastStore.getState(), getKeyLog(), {
          columns: process.stdout.columns ?? 80,
          rows: process.stdout.rows ?? 24,
          version: "0.0.1"
        });
      } else {
        session = {
          version: "0.0.1",
          terminal: `${process.stdout.columns ?? 80}x${process.stdout.rows ?? 24}`,
          noteCount: 0,
          noteLengths: [],
          tagCount: 0,
          collectionType: "all",
          keys: getKeyLog()
        };
      }
    } catch {
      session = {
        version: "0.0.1",
        terminal: `${process.stdout.columns ?? 80}x${process.stdout.rows ?? 24}`,
        noteCount: 0,
        noteLengths: [],
        tagCount: 0,
        collectionType: "all",
        keys: []
      };
    }
    let pathText;
    try {
      secureMkdir(dir);
      secureWriteFileSync(file, JSON.stringify({ ...report.record, session: { ...session, keysMasked: true } }, null, 2));
      pathText = file;
    } catch {
      pathText = "could not be saved";
    }
    try {
      unmount();
    } catch {
    }
    try {
      clear();
    } catch {
    }
    process.stderr.write(report.message.replace("{path}", pathText) + "\n");
    try {
      fs9.fsyncSync(1);
    } catch {
    }
    process.exit(1);
  };
  const onUncaught = (err) => {
    process.exitCode = 1;
    void crash(err);
  };
  const onRejection = (reason) => {
    process.exitCode = 1;
    void crash(reason);
  };
  process.on("uncaughtException", onUncaught);
  process.on("unhandledRejection", onRejection);
  const win = globalThis;
  if (win.window && typeof win.window.addEventListener === "function") {
    const g = globalThis;
    const listeners2 = /* @__PURE__ */ new Map();
    g.addEventListener ??= (type, l) => {
      let set2 = listeners2.get(type);
      if (!set2) {
        set2 = /* @__PURE__ */ new Set();
        listeners2.set(type, set2);
      }
      set2.add(l);
    };
    g.dispatchEvent ??= (e) => {
      const type = e.type ?? "error";
      for (const l of listeners2.get(type) ?? []) l(e);
      return e.defaultPrevented !== true;
    };
    win.window.error ??= class ErrorEvent {
      type;
      message;
      error;
      defaultPrevented = false;
      constructor(type, opts) {
        this.type = type ?? "error";
        this.message = opts?.message ?? "";
        this.error = opts?.error;
      }
      preventDefault() {
        this.defaultPrevented = true;
      }
    };
    win.window.addEventListener("error", (event) => {
      const e = event;
      if (e.defaultPrevented === true) return;
      e.preventDefault?.();
      onUncaught(e.error ?? new Error(String(e.message)));
    });
  }
  let code = 0;
  try {
    await waitUntilExit();
  } catch (err) {
    code = await crash(err);
  }
  process.off("uncaughtException", onUncaught);
  process.off("unhandledRejection", onRejection);
  if (code !== 0) return code;
  const quitStore = quit.current();
  if (quitStore && !locked && !crashed) {
    try {
      (await import("./chunks/editor-write-watch-7EGQOFVS.js")).settleDraftWrites();
    } catch {
    }
    try {
      const { sendBeforeQuit, unsentLine } = await import("./chunks/quit-send-JTY42C5K.js");
      await sendBeforeQuit(quitStore);
      const unsent2 = unsentCount(quitStore);
      if (unsent2 > 0) log(unsentLine(unsent2));
    } catch {
    }
    try {
      (await import("./chunks/editor-write-watch-7EGQOFVS.js")).settleDraftWrites();
    } catch {
    }
  }
  stopSignalFlush();
  stopSaving();
  if (locked) return 1;
  const handOff2 = handOffRequested();
  if (handOff2 === null) return 0;
  const started = await (await import("./chunks/update-handoff-GG3FKXTL.js")).startHandOff({ kind: handOff2, saved, log });
  if (started.line !== "") log(started.line);
  return started.code;
}

// src/cli/index.ts
main(process.argv.slice(2)).then((code) => process.exit(code));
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
