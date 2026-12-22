#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  guardOutputStream,
  setPlainOutput
} from "./chunks/chunk-NPMV7K3T.js";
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
  tagHashOf,
  tagNameOf,
  withTag,
  withoutTag
} from "./chunks/chunk-VKQLQAZT.js";
import {
  FileGhostStore,
  accountDir,
  clearProblem,
  currentProblem,
  currentProblemIsInfo,
  dataRoot,
  defaultDataDir,
  endGhostWrites,
  hasKept,
  keptChangesNotice,
  keptElsewhere,
  loadToken,
  logout,
  logoutShown,
  onProblem,
  prepareDataDir,
  problemText,
  publishInfo,
  publishProblem,
  saveToken,
  setActiveAccount,
  setDataRoot,
  signOutByServer,
  sweepStaleTemps,
  unsyncedChanges
} from "./chunks/chunk-B2UTDOS7.js";
import {
  splitPastedInput
} from "./chunks/chunk-WTNNMZA2.js";
import {
  PaneHeading
} from "./chunks/chunk-LZBXGT2O.js";
import {
  Divider
} from "./chunks/chunk-5AOUEJZC.js";
import {
  cellWidth
} from "./chunks/chunk-JWNN23RD.js";
import {
  keyNameFromEvent,
  setShownVersion,
  statusTag
} from "./chunks/chunk-M6FISLXP.js";
import "./chunks/chunk-DY5DUY5Y.js";
import "./chunks/chunk-F5Y5NT2X.js";
import {
  setExtraInk
} from "./chunks/chunk-XS2CKYPY.js";
import {
  headingStyle,
  require_jsx_runtime,
  setInk,
  theme
} from "./chunks/chunk-JEIENNCC.js";
import {
  CRASH_NOTICE,
  hasUnreportedCrash,
  markCrashHandedOff
} from "./chunks/chunk-26PJ3FBM.js";
import {
  APP_ID
} from "./chunks/chunk-S4I2QST2.js";
import {
  checkEndpoints,
  idRecord,
  isAllowed
} from "./chunks/chunk-2ZBJ7SS7.js";
import {
  sanitizeForTerminal
} from "./chunks/chunk-MRU7ONUA.js";
import {
  blogOriginFromEnv
} from "./chunks/chunk-35YNABTO.js";
import {
  expectNote,
  releaseDraftsAfterSave
} from "./chunks/chunk-YIGIWR5D.js";
import {
  editorFinishHint,
  isTerminalEditor,
  selectEditor
} from "./chunks/chunk-FEKZGOGO.js";
import {
  copyToClipboard
} from "./chunks/chunk-ILZ6VJOP.js";
import {
  clearAfterSave,
  draftsDir,
  setDraftsDir,
  setSaverStopped,
  takeAfterSave
} from "./chunks/chunk-S6EX7GRT.js";
import {
  documentsDir,
  exportFileName
} from "./chunks/chunk-SBKO4XSA.js";
import "./chunks/chunk-C2S7DXWY.js";
import {
  pushKeyEvent
} from "./chunks/chunk-JHP7YQLL.js";
import {
  Box_default,
  Text,
  init_supports_color,
  render_default,
  supports_color_exports,
  use_app_default,
  use_input_default,
  use_is_screen_reader_enabled_default,
  use_paste_default,
  use_stdin_default,
  use_stdout_default
} from "./chunks/chunk-F34XEIIX.js";
import "./chunks/chunk-HXF2MP2Z.js";
import {
  require_react
} from "./chunks/chunk-EKR3KJML.js";
import "./chunks/chunk-GGREWLKO.js";
import {
  require_change,
  require_channel,
  require_jsondiff,
  require_jsondiff2,
  simperium_default
} from "./chunks/chunk-75NT2IYU.js";
import {
  ensureDir,
  fileId,
  isSymlinkFolder,
  readRegularText,
  sameDevIno,
  secureExclusiveCreate,
  secureLink,
  secureMkdir,
  secureOpenForRead,
  secureRename,
  secureTouchIfId,
  secureUnlink,
  secureWriteFileSync
} from "./chunks/chunk-TW2E4AGF.js";
import {
  __commonJS,
  __export,
  __require,
  __toCommonJS,
  __toESM
} from "./chunks/chunk-JU3QH7IU.js";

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
        var listeners = currentListeners = nextListeners;
        for (var i = 0; i < listeners.length; i++) {
          var listener2 = listeners[i];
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

// debug-supports-color:supports-color
var require_supports_color = __commonJS({
  "debug-supports-color:supports-color"(exports, module) {
    var sc = (init_supports_color(), __toCommonJS(supports_color_exports));
    module.exports = sc && sc.default ? sc.default : sc;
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
      function extend(namespace, delimiter) {
        const newDebug = createDebug(this.namespace + (typeof delimiter === "undefined" ? ":" : delimiter) + namespace);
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

// src/cli/quiet-warnings.ts
process.noDeprecation = true;
process.removeAllListeners("warning");

// src/cli/terminal-env.ts
if (process.stdout.isTTY === true) {
  delete process.env.CI;
  delete process.env.CONTINUOUS_INTEGRATION;
}

// src/cli/main.tsx
var import_react19 = __toESM(require_react(), 1);
import fs7 from "node:fs";
import os from "node:os";
import path8 from "node:path";

// src/tui/app-keys.ts
var import_react6 = __toESM(require_react(), 1);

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
function inCollection(note, collection2, hasQuery = false, tagHash) {
  if (collection2.type === "all" || collection2.type === "trash") {
    return true;
  }
  if (collection2.type === "untagged") {
    return note.tags.length === 0;
  }
  if (hasQuery) {
    return true;
  }
  const tags2 = note.tags;
  if (tags2.length === 0) {
    return false;
  }
  const hash = tagHash ?? tagHashOf(collection2.tagName);
  for (let i = 0; i < tags2.length; i++) {
    if (tagHashOf(tags2[i]) === hash) {
      return true;
    }
  }
  return false;
}
function moveTagActions(rows, tagName, delta) {
  const targetHash = tagHashOf(tagName);
  const i = rows.findIndex(
    (name) => tagHashOf(name) === targetHash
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
  if (reading && !(tagsOpen && tagsFocused)) {
    return { tagsWidth: 0, listWidthProp: 0, previewWidthProp: Math.ceil((width - 1) / 0.6) };
  }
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
import { basename, join as join2 } from "node:path";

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
var conflictBlock = (local, current) => `${local}

--- conflicting change from another device ---
${current}`;
var MERGE_MAX_CHARS = 5e4;
function wholeMerge(base, local, current, merged) {
  const expected = current.length + local.length - base.length;
  return Math.abs(merged.length - expected) <= Math.max(1024, Math.max(base.length, local.length, current.length) / 4);
}
var mendOwn = (base, own) => own === base ? own : own.replace(new RegExp("\\p{Cs}", "gu"), "\uFFFD");
function mergeEditorReturn(base, edited, current, maxChars = MERGE_MAX_CHARS) {
  const local = mendOwn(base, edited);
  if (current === base) {
    return { content: local, conflict: false };
  }
  if (local === base) {
    return { content: current, conflict: false };
  }
  if (local === current && !new RegExp("\\p{Cs}", "u").test(base)) {
    return { content: current, conflict: false };
  }
  if (Math.max(base.length, local.length, current.length) > maxChars || new RegExp("\\p{Cs}", "u").test(`${base} ${current}`)) {
    return { content: conflictBlock(local, current), conflict: true };
  }
  const b = { content: base };
  const l = { content: local };
  const c = { content: current };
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
  if (merged && typeof merged.content === "string" && wholeMerge(base, local, current, merged.content)) {
    return { content: merged.content, conflict: false };
  }
  return {
    content: conflictBlock(local, current),
    conflict: true
  };
}

// src/core/line-inclusion.ts
function lineCounts(text) {
  const counts = /* @__PURE__ */ new Map();
  for (const line of text.split("\n")) counts.set(line, (counts.get(line) ?? 0) + 1);
  return counts;
}
function editIncluded(base, edited, current) {
  const b = lineCounts(base);
  const l = lineCounts(edited);
  const c = lineCounts(current);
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
function heldBase(base, edited, current) {
  const b = base.split("\n");
  const e = edited.split("\n");
  const c = current.split("\n");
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
function mergeKeepingText(base, edited, current) {
  const local = mendOwn(base, edited);
  const char = mergeEditorReturn(base, local, current);
  if (char.conflict || !mergeLoses(base, local, current, char.content)) return char;
  const lines = mergeLines(base, local, current);
  return lines === void 0 ? { content: conflictBlock(local, current), conflict: true } : { content: lines, conflict: false };
}
function mergeEditorKeepingText(base, edited, current) {
  const local = mendOwn(base, edited);
  const char = mergeEditorReturn(base, local, current);
  return char.conflict || !mergeLoses(base, local, current, char.content) ? char : { content: conflictBlock(local, current), conflict: true };
}
function noteWriter(store, noteId, initial) {
  let base = initial;
  let conflict = false;
  return {
    write(text) {
      const current = store.getState().data.notes.get(noteId)?.content ?? "";
      const merged = mergeEditorKeepingText(base, text, current);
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
var lazyEditInEditor = (initial, opts) => import("./chunks/editor-JVTQARSD.js").then((m) => m.editInEditor(initial, opts));
function editSelectedNote(ctx) {
  const { store, selectedEntry, setRawMode, runEditor, onEditorError, suspend } = ctx;
  if (selectedEntry && !editorOpen) {
    editorOpen = true;
    setRawMode(false);
    const editor = runEditor ?? lazyEditInEditor;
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
        const current = store.getState().data.notes.get(selectedEntry.id)?.content ?? "";
        const merged = mergeEditorKeepingText(w.base(), result, current);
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
  const editor = runEditor ?? lazyEditInEditor;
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
  const displayName = sanitizeForTerminal(basename(first)).replace(/^./, (c) => c.toUpperCase());
  process.stdout.write(`Editing in ${displayName} \u2014 ${editorFinishHint(cmd)}
`);
}
function exportSelectedNote(ctx) {
  const { selectedEntry, value, setNotice, setNoticeError } = ctx;
  if (!selectedEntry) return;
  const target = value.trim() !== "" ? value : join2(documentsDir(), `${exportFileName(selectedEntry.note.content ?? "")}.md`);
  import("./chunks/export-note-2THT4RRQ.js").then((m) => m.exportTo(selectedEntry.note, target)).then((path9) => setNotice(`exported: ${path9}`)).catch(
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

// src/tui/pane-arrows.ts
var lastTagsSetter = null;
var lastNoteSetter = null;
var focusedStore = null;
var boundStore = null;
var boundNoteSetter = null;
function syncNoteFocus(store, focused) {
  if (focused) {
    focusedStore = store;
    if (lastNoteSetter) {
      boundStore = store;
      boundNoteSetter = lastNoteSetter;
    }
  } else if (focusedStore === store) {
    focusedStore = null;
  }
}
function clearSyncedNoteFocus(store) {
  if (focusedStore === store) focusedStore = null;
}
function isNoteFocused(store) {
  return focusedStore === store;
}
function clearNoteFocusForStore(store) {
  if (boundStore === store && boundNoteSetter) boundNoteSetter(false);
  if (focusedStore === store) focusedStore = null;
}
function clearNoteFocusForTags(setTagsFocused) {
  if (lastTagsSetter === setTagsFocused && lastNoteSetter) {
    lastNoteSetter(false);
    lastTagsSetter = null;
    lastNoteSetter = null;
  }
}
function handlePaneArrow(keyName, ctx) {
  lastTagsSetter = ctx.setTagsFocused;
  lastNoteSetter = ctx.setNoteFocused;
  if (keyName === "Tab" && ctx.noteFocused) {
    ctx.setNoteFocused(false);
    return true;
  }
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

// src/tui/report-ask.tsx
var import_react4 = __toESM(require_react(), 1);
import path from "node:path";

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

// src/tui/read-gate.ts
var import_react = __toESM(require_react(), 1);
var MAX_HELD = 16;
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
function install(stdin, em) {
  const realEmit = em.emit;
  const realRead = stdin.read;
  const ownRead = Object.prototype.hasOwnProperty.call(stdin, "read");
  const gate = { users: 0, read: null, last: null, roles: /* @__PURE__ */ new Set(), queue: [], pumping: false, resume: () => {
  }, restore: () => {
  } };
  stdin.read = function(...args) {
    const chunk = realRead.apply(this, args);
    gate.read = chunk === null || chunk === void 0 ? null : { text: String(chunk), delivered: 0, ended: false, reported: false };
    if (gate.read) gate.last = gate.read;
    return chunk;
  };
  const roles = () => [...gate.roles].map((r) => r.current);
  const emit = (ev, data, read) => {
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
    if (ev === "paste") return read.delivered === 0 || mode !== null ? emit(ev, data, read) : drop(read);
    if (read.text.includes(`\x1B[200~${data}\x1B[201~`)) return mode !== null ? emit(ev, data, read) : drop(read);
    if (mode === "whole" || data.startsWith("\x1B")) {
      if (read.delivered > 0 && mode === null) return drop(read);
      return emit(ev, data, read);
    }
    if (mode === null) {
      if (read.delivered > 0) return drop(read);
      const first = [...data][0];
      emit(ev, first, read);
      if (data.length > first.length) gate.queue.unshift({ ev, data: data.slice(first.length), read });
      return;
    }
    const at = data.indexOf(mode);
    if (at === -1) return emit(ev, data, read);
    if (at > 0) {
      emit(ev, data.slice(0, at), read);
      gate.queue.unshift({ ev, data: data.slice(at), read });
      return;
    }
    emit(ev, mode, read);
    read.ended = true;
    if (data.length > mode.length) drop(read);
  };
  const pump = () => {
    if (roles().some((r) => r.hold)) {
      gate.pumping = false;
      return;
    }
    const entry = roles().find((r) => r.entry)?.entry;
    const item = gate.queue.shift();
    if (!item) {
      gate.pumping = false;
      return;
    }
    if (entry) step(item, entry);
    else emit(item.ev, item.data, item.read);
    if (!roles().some((r) => r.hold)) queueMicrotask(pump);
    else gate.pumping = false;
  };
  gate.resume = () => {
    if (gate.pumping || gate.queue.length === 0 || roles().some((r) => r.hold)) return;
    gate.pumping = true;
    pump();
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
    if (all.some((r) => r.hold)) {
      if (all.some((r) => r.confirm)) {
        if (ev === "input" && (data === "\x1B" || data === "n" || data === "N") && wholeKey(read, data)) {
          gate.queue.length = 0;
          all.find((r) => r.onHoldCancel)?.onHoldCancel?.();
        }
        read.ended = true;
        return false;
      }
      if (ev === "input" && data === "\x1B" && wholeKey(read, data) && gate.queue.length === 0) {
        const cancel = all.find((r) => r.onHoldCancel)?.onHoldCancel;
        if (cancel) {
          cancel();
          return false;
        }
      }
      if (gate.queue.length < MAX_HELD) gate.queue.push({ ev, data, read });
      return false;
    }
    if (all.some((r) => r.confirm)) {
      if (ev === "input" && wholeKey(read, data)) emit(ev, data, read);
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
    gate.queue.length = 0;
    em.emit = realEmit;
    if (ownRead) stdin.read = realRead;
    else delete stdin.read;
  };
  return gate;
}
function useReadGate(role) {
  const { stdin, internal_eventEmitter: em } = use_stdin_default();
  const roleRef = (0, import_react.useRef)(role);
  roleRef.current = role;
  (0, import_react.useLayoutEffect)(() => {
    if (!stdin || !em) return;
    const gate = gates.get(em) ?? install(stdin, em);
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
function useHoldInput(holding, opts) {
  const { stdin, setRawMode, internal_eventEmitter: em } = use_stdin_default();
  const role = (0, import_react.useRef)({});
  const meta = (0, import_react.useRef)({ gate: null, held: false, drop: false });
  meta.current.drop = Boolean(opts?.drop);
  role.current.confirm = holding && Boolean(opts?.confirm);
  role.current.onHoldCancel = holding ? opts?.onCancel : void 0;
  (0, import_react.useEffect)(() => {
    if (!holding || !setRawMode) return;
    setRawMode(true);
    return () => {
      setRawMode(false);
    };
  }, [holding, setRawMode]);
  (0, import_react.useLayoutEffect)(() => {
    if (!stdin || !em) return;
    const gate = gates.get(em) ?? install(stdin, em);
    gates.set(em, gate);
    meta.current.gate = gate;
    gate.users += 1;
    gate.roles.add(role);
    return () => {
      if (meta.current.held) {
        gate.queue.length = 0;
        meta.current.held = false;
      }
      role.current.hold = false;
      role.current.confirm = false;
      gate.roles.delete(role);
      gate.users -= 1;
      if (gate.users === 0) {
        gate.restore();
        gates.delete(em);
      }
      meta.current.gate = null;
    };
  }, [stdin, em]);
  (0, import_react.useLayoutEffect)(() => {
    if (holding) {
      role.current.hold = true;
      meta.current.held = true;
    }
  }, [holding]);
  (0, import_react.useEffect)(() => {
    if (holding || !meta.current.held) return;
    meta.current.held = false;
    role.current.hold = false;
    role.current.confirm = false;
    const gate = meta.current.gate;
    if (!gate) return;
    if (meta.current.drop) {
      gate.queue.length = 0;
      return;
    }
    gate.resume();
  }, [holding]);
}

// src/tui/update-ask.tsx
var import_react3 = __toESM(require_react(), 1);

// src/core/update-offer.ts
var VERSION_TEXT = /^[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}(?:\.[0-9]{1,6})?$/;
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

// src/tui/banner.tsx
var import_react2 = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
function BannerRow() {
  const [banner, setBanner] = (0, import_react2.useState)(currentBanner);
  (0, import_react2.useEffect)(() => {
    setBanner(currentBanner());
    return onBanner(() => setBanner(currentBanner()));
  }, []);
  if (banner === null) {
    return null;
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { color: theme.warning.color, wrap: "truncate-end", children: sanitizeForTerminal(`Update available: ${banner.running} -> ${banner.available}`) });
}
function dismissOnEscape(keyName) {
  if (keyName === "Escape" && currentBanner() !== null) {
    dismissBanner();
    return true;
  }
  return false;
}

// src/tui/update-ask.tsx
var import_jsx_runtime2 = __toESM(require_jsx_runtime(), 1);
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
  const [Pane, setPane] = (0, import_react3.useState)(null);
  const [, setTick] = (0, import_react3.useState)(0);
  const ref = (0, import_react3.useRef)(snap);
  ref.current = snap;
  (0, import_react3.useEffect)(() => {
    const mine = () => setTick((n) => n + 1);
    starDraw = mine;
    let live = true;
    void import("./chunks/star-prompt-KII4RE22.js").then((m) => {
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
  (0, import_react3.useEffect)(() => {
    starNote();
    const line = starTake();
    if (line) ref.current().setNotice(line);
    if (starBlock() && !Pane) void load().then((m) => setPane(() => m.StarPrompt));
  });
  if (!Pane) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Pane, { useReadGate, useInput: use_input_default, renderLine: (line) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { color: theme.warning.color, wrap: "truncate-end", children: sanitizeForTerminal(line) }) });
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
  const [, tick] = (0, import_react3.useState)(0);
  busy = entry;
  (0, import_react3.useEffect)(() => {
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
    return offered === null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BannerRow, {}) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { color: theme.warning.color, wrap: "truncate-end", children: sanitizeForTerminal(`Update available: ${offered.running} -> ${offered.available}, press U to update`) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Box_default, { flexShrink: 0, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text, { color: theme.warning.color, children: sanitizeForTerminal(`Update snote ${offer.running} to ${offer.available}? (y/n)`) }) });
}

// src/tui/report-ask.tsx
var import_jsx_runtime3 = __toESM(require_jsx_runtime(), 1);
var cell = null;
var seq = 0;
var gen = 0;
var closing = false;
var extraRows = 0;
var extraListener = null;
var fold = (s) => s.replace(/[\r\n\t]/g, " ");
var clean = (s) => sanitizeForTerminal(fold(s));
function setExtraRows(n) {
  if (extraRows === n) return;
  extraRows = n;
  extraListener?.();
}
function useReportFooterExtra() {
  return (0, import_react4.useSyncExternalStore)(
    (cb) => {
      extraListener = cb;
      return () => {
        if (extraListener === cb) extraListener = null;
      };
    },
    () => extraRows
  );
}
function wrappedRows(text, width) {
  const w = Math.max(1, width);
  if (!text) return 1;
  let rows = 1;
  let col = 0;
  for (const seg of text.split(/( +)/)) {
    if (!seg) continue;
    let p = seg;
    if (col > 0 && col + p.length > w) {
      if (p.trim() === "") continue;
      rows += 1;
      col = 0;
    }
    while (col + p.length > w) {
      p = p.slice(w - col);
      rows += 1;
      col = 0;
    }
    col += p.length;
  }
  return rows;
}
var askLines = (ask) => [
  clean(`Report saved (${ask.sizeLabel}): ${ask.path}`),
  "Open in your agent? (y/n)"
];
var fbLines = (info) => [
  clean(`Report saved (${info.sizeLabel}): ${info.path}`),
  clean(`${info.reason === "launch-failed" ? "Could not start agent" : "No agent configured"}. Run: ${info.command}`)
];
var extraFor = (a, b, width) => Math.max(0, wrappedRows(a, width) + wrappedRows(b, width) - 2);
function reportAskOpen() {
  return cell?.active === true && !cell.blocked && !updateAskOpen();
}
function triggerReportAsk(store, fb) {
  const t = cell;
  if (t?.blocked || updateAskOpen()) return;
  const state = store.getState();
  const keyLog2 = getKeyLog();
  const g = ++gen;
  const stale = () => g !== gen || updateAskOpen() || t !== null && (cell === null || cell.owner !== t.owner || cell.blocked);
  void import("./chunks/report-agent-HXWWA6PG.js").then(
    async (m) => {
      if (stale()) return;
      const r = await m.prepareTuiReport({ state, keyLog: keyLog2 });
      if (stale()) return;
      const live = t ? cell : null;
      live?.clearCrash();
      if (r.ok === false) (live ? live.setErr : fb)?.(r.error);
      else if (!r.agent) {
        if (r.source === "crash") markCrashHandedOff(path.dirname(r.path), r.path);
        const info = { path: r.path, sizeLabel: r.sizeLabel, command: m.fallbackCommand(r.path), reason: "no-agent" };
        if (live) {
          const [a, b] = fbLines(info);
          setExtraRows(extraFor(a, b, live.width));
          live.setFb(info);
        } else fb?.(m.noAgentNotice(r.path, r.sizeLabel));
      } else {
        closing = false;
        const prompt = { path: r.path, sizeLabel: r.sizeLabel, agent: r.agent, source: r.source };
        if (live) {
          const [a, b] = askLines(prompt);
          setExtraRows(extraFor(a, b, live.width));
          live.setAsk(prompt);
        } else fb?.(`${clean(r.path)} (${clean(r.sizeLabel)})`);
      }
    },
    () => {
      if (!stale()) (t && cell ? cell.setErr : fb)?.("could not be saved");
    }
  );
}
function useReportAskState(owns, blocked, width, setNotice, setErr) {
  const [owner] = (0, import_react4.useState)(() => ++seq);
  const [ask, setAsk] = (0, import_react4.useState)(null);
  const [fallback, setFb] = (0, import_react4.useState)(null);
  const [crashNotice, setCrash] = (0, import_react4.useState)(() => hasUnreportedCrash());
  const prev = (0, import_react4.useRef)(false);
  if (owns && blocked && !prev.current) gen += 1;
  prev.current = blocked;
  const active = owns && !blocked;
  const wantExtra = !active ? 0 : ask ? extraFor(...askLines(ask), width) : fallback ? extraFor(...fbLines(fallback), width) : crashNotice ? 1 : 0;
  (0, import_react4.useEffect)(() => {
    if (owns) setExtraRows(wantExtra);
  }, [owns, wantExtra]);
  (0, import_react4.useEffect)(() => {
    if (owns && blocked && (ask !== null || fallback !== null)) {
      closing = false;
      setAsk(null);
      setFb(null);
    }
  }, [owns, blocked, ask, fallback]);
  (0, import_react4.useEffect)(() => () => {
    if (cell?.owner === owner) {
      cell = null;
      gen += 1;
      closing = false;
      setExtraRows(0);
    }
  }, [owner]);
  useReadGate({ confirm: active && ask !== null });
  const dismiss = () => {
    closing = true;
    setExtraRows(0);
    queueMicrotask(() => {
      closing = false;
      setAsk(null);
    });
  };
  use_input_default((input, key) => {
    if (key.escape) gen += 1;
    if (input === "U") queueMicrotask(() => {
      if (updateAskOpen()) gen += 1;
    });
    if (fallback !== null && ask === null) {
      setExtraRows(0);
      setFb(null);
    }
    if (ask === null || closing || !active || updateAskOpen()) return;
    const plain = !key.ctrl && !key.meta;
    if (key.escape || plain && (input === "n" || input === "N")) {
      dismiss();
      return;
    }
    if (plain && (input === "y" || input === "Y")) {
      const c = ask;
      dismiss();
      void import("./chunks/report-agent-HXWWA6PG.js").then(
        async (m) => {
          if (await m.launchCodingAgent(c.agent, c.path)) {
            if (c.source === "crash") markCrashHandedOff(path.dirname(c.path), c.path);
            setNotice("Opened report in your coding agent");
          } else if (cell?.owner === owner && !cell.blocked) {
            const info = { path: c.path, sizeLabel: c.sizeLabel, command: m.fallbackCommand(c.path), reason: "launch-failed" };
            const [a, b] = fbLines(info);
            setExtraRows(extraFor(a, b, cell.width));
            setFb(info);
          } else {
            setErr(`Could not start agent. Run: ${m.fallbackCommand(c.path)}`);
          }
        },
        () => setErr("Could not start agent")
      );
    }
  }, { isActive: active });
  if (owns) cell = { owner, active: ask !== null && !blocked, blocked, width, setAsk, setFb, clearCrash: () => setCrash(false), setErr };
  return { ask, fallback, crashNotice };
}
function WrappedLines({ color, a, b }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(Box_default, { flexDirection: "column", flexShrink: 0, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Text, { color, wrap: "wrap", children: sanitizeForTerminal(fold(a)) }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Text, { color, wrap: "wrap", children: sanitizeForTerminal(fold(b)) })
  ] });
}
function ReportAskBar({ ask }) {
  const [a, b] = askLines(ask);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(WrappedLines, { color: theme.warning.color, a, b });
}
function ReportFallbackNotice({ info }) {
  const [a, b] = fbLines(info);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(WrappedLines, { color: info.reason === "launch-failed" ? theme.error.color : theme.success.color, a, b });
}

// src/tui/key-ring-listener.ts
var import_react5 = __toESM(require_react(), 1);
function useKeyRingTextListener() {
  const emitter = use_stdin_default().internal_eventEmitter;
  import_react5.default.useEffect(() => {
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
  clearNoteFocusForStore(store);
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
  if (keyName !== "Escape" || !ctx.query || (ctx.noteFocused ?? isNoteFocused(ctx.store))) return false;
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
  clearNoteFocusForTags(setTagsFocused);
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
  if (input === "t" || keyName === "Escape" || keyName === "leftArrow") {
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
var closeHistoryFn = null;
function closeHistory() {
  const f = closeHistoryFn;
  closeHistoryFn = null;
  f?.();
}
function openHistory(ctx) {
  const { store, selectedEntry, setHistoryOpen, setHistoryIndex } = ctx;
  if (selectedEntry) {
    store.dispatch({ type: "OPEN_NOTE", noteId: selectedEntry.id });
    store.dispatch({ type: "REVISIONS_TOGGLE" });
    closeHistoryFn = () => {
      store.dispatch({ type: "CLOSE_REVISION" });
      setHistoryOpen(false);
    };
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
  } else if (input === "r") forceSyncNow({ store, onForceSync: ctx.onForceSync, timerRef: ctx.syncedTimerRef, setSyncedAt: ctx.setSyncedAt });
  else if (input === "E") {
    const n = emptyTrashActions(store.getState()).length;
    if (n > 0) ctx.setEmptyAsk(n);
  } else if (input === "!") triggerReportAsk(store, ctx.setNotice);
}
function useNewRequestEffect(onNew, startNew) {
  const latest = import_react6.default.useRef(onNew);
  latest.current = onNew;
  import_react6.default.useEffect(() => {
    if (startNew) latest.current();
  }, []);
  import_react6.default.useEffect(() => onNewRequest(() => latest.current()), []);
}
function useAppEffects(width, tagCount, setTagsOpen, syncedTimerRef, onNew, startNew) {
  useKeyRingTextListener();
  const autoOpened = import_react6.default.useRef(false);
  import_react6.default.useEffect(() => {
    if (!autoOpened.current && shouldAutoOpenTags(width, tagCount)) {
      autoOpened.current = true;
      setTagsOpen(true);
    }
  }, [width, tagCount]);
  useNewRequestEffect(onNew, startNew);
  import_react6.default.useEffect(() => () => {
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
var theme2 = (state = "system", action) => {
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
  theme: theme2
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
  const h = held.get(store);
  if (h) {
    for (const id of h) if (!Object.hasOwn(pending, id)) n++;
  }
  const u = unsent.get(store);
  if (u) {
    for (const id of u) if (!Object.hasOwn(pending, id)) n++;
  }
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

// src/core/notes-map.ts
var MAX_DELTA_WALK = 16;
var MAX_CHAIN_DEPTH = 512;
var NotesMap = class _NotesMap extends Map {
  core;
  next = null;
  deltaKey = void 0;
  deltaHad = false;
  deltaVal = void 0;
  chainDepth;
  pinned = false;
  forEachDepth = 0;
  constructor(core, chainDepth = 0) {
    super();
    this.core = core;
    this.chainDepth = chainDepth;
  }
  /** Adopt a plain Map once (defensive copy) or pass through an existing NotesMap. */
  static from(source) {
    if (source instanceof _NotesMap) return source;
    return new _NotesMap(new Map(source));
  }
  materialize() {
    if (this.core !== null) return this.core;
    const chain = [];
    let cur = this;
    while (cur.core === null) {
      chain.push(cur);
      cur = cur.next;
    }
    const copy = new Map(cur.core);
    for (let i = chain.length - 1; i >= 0; i--) {
      const node = chain[i];
      if (node.deltaHad) copy.set(node.deltaKey, node.deltaVal);
      else copy.delete(node.deltaKey);
    }
    this.core = copy;
    this.next = null;
    this.deltaKey = void 0;
    this.deltaVal = void 0;
    this.pinned = true;
    return copy;
  }
  withSet(key, value) {
    const core = this.core ?? this.materialize();
    if (core.has(key) && Object.is(core.get(key), value)) return this;
    if (this.pinned || this.forEachDepth > 0 || this.chainDepth >= MAX_CHAIN_DEPTH) {
      const copy = new Map(core);
      copy.set(key, value);
      return new _NotesMap(copy);
    }
    const had = core.has(key);
    const prev = core.get(key);
    core.set(key, value);
    const head = new _NotesMap(core, this.chainDepth + 1);
    this.core = null;
    this.next = head;
    this.deltaKey = key;
    this.deltaHad = had;
    this.deltaVal = prev;
    this.chainDepth = 0;
    return head;
  }
  withDelete(key) {
    const core = this.core ?? this.materialize();
    if (!core.has(key)) return this;
    if (this.pinned || this.forEachDepth > 0 || this.chainDepth >= MAX_CHAIN_DEPTH) {
      const copy = new Map(core);
      copy.delete(key);
      return new _NotesMap(copy);
    }
    const prev = core.get(key);
    core.delete(key);
    const head = new _NotesMap(core, this.chainDepth + 1);
    this.core = null;
    this.next = head;
    this.deltaKey = key;
    this.deltaHad = true;
    this.deltaVal = prev;
    this.chainDepth = 0;
    return head;
  }
  set(_key, _value) {
    throw new TypeError("NotesMap is immutable; use withSet/withDelete");
  }
  delete(_key) {
    throw new TypeError("NotesMap is immutable; use withSet/withDelete");
  }
  clear() {
    throw new TypeError("NotesMap is immutable; use withSet/withDelete");
  }
  get size() {
    return (this.core ?? this.materialize()).size;
  }
  get(key) {
    if (this.core !== null) return this.core.get(key);
    let cur = this;
    for (let steps = 0; cur.core === null && steps < MAX_DELTA_WALK; steps++) {
      if (Object.is(cur.deltaKey, key) || cur.deltaKey === key) {
        return cur.deltaHad ? cur.deltaVal : void 0;
      }
      cur = cur.next;
    }
    return cur.core !== null ? cur.core.get(key) : this.materialize().get(key);
  }
  has(key) {
    if (this.core !== null) return this.core.has(key);
    let cur = this;
    for (let steps = 0; cur.core === null && steps < MAX_DELTA_WALK; steps++) {
      if (Object.is(cur.deltaKey, key) || cur.deltaKey === key) {
        return cur.deltaHad;
      }
      cur = cur.next;
    }
    return cur.core !== null ? cur.core.has(key) : this.materialize().has(key);
  }
  entries() {
    const core = this.core ?? this.materialize();
    this.pinned = true;
    return core.entries();
  }
  keys() {
    const core = this.core ?? this.materialize();
    this.pinned = true;
    return core.keys();
  }
  values() {
    const core = this.core ?? this.materialize();
    this.pinned = true;
    return core.values();
  }
  [Symbol.iterator]() {
    const core = this.core ?? this.materialize();
    this.pinned = true;
    return core[Symbol.iterator]();
  }
  forEach(callbackfn, thisArg) {
    const core = this.core ?? this.materialize();
    this.forEachDepth++;
    try {
      core.forEach((v, k) => callbackfn.call(thisArg, v, k, this));
    } finally {
      this.forEachDepth--;
    }
  }
};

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
  logout: () => logout2,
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
var logout2 = () => ({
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
  min = null;
  // OMARCHY: #1146 a lower bound on the earliest due time, so add() does not walk the queue; null: walk once
  cursor = null;
  // OMARCHY: #1432 keep the Map iterator across runs; restart after add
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
    this.min = this.min === null ? null : Math.min(this.min, nextDeadline);
    this.cursor = null;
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
    if (this.min !== null) return this.min === Infinity ? null : this.min;
    let next = Infinity;
    for (const deadline of this.queue.values()) {
      next = Math.min(next, deadline);
    }
    this.min = next;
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
      this.min = null;
      return;
    }
    this.log(`telling bucket to sync ${entityId}`);
    this.queue.delete(entityId);
    this.bucket.touch(entityId).then(() => this.log(`sync'd ${entityId}`));
  }
  getNextNote() {
    const now = Date.now();
    if (this.cursor === null) this.cursor = this.queue[Symbol.iterator]();
    for (; ; ) {
      const step = this.cursor.next();
      if (step.done) {
        this.cursor = null;
        return null;
      }
      const [entityId, deadline] = step.value;
      if (deadline <= now) return entityId;
    }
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
  const monitor = setInterval(() => {
    if (client.reconnect === false) return clearInterval(monitor);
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
      "./chunks/change-announcer-AOUMF7SG.js"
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
var drainWaiters = /* @__PURE__ */ new WeakMap();
var onDrained = (nq, fn) => {
  let l = drainWaiters.get(nq);
  if (!l) drainWaiters.set(nq, l = { h: void 0 });
  const node = { fn, n: l.h };
  if (l.h) l.h.p = node;
  l.h = node;
  return () => {
    if (node.p) node.p.n = node.n;
    else if (l.h === node) l.h = node.n;
    if (node.n) node.n.p = node.p;
    node.p = node.n = void 0;
  };
};
var firstCatchUps = /* @__PURE__ */ new WeakMap();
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
  let firstReady = false;
  let resolveFirst;
  const tryFirst = () => {
    if (!firstReady || resolveFirst === void 0 || open2.size !== 0) return;
    const done = resolveFirst;
    resolveFirst = void 0;
    done();
  };
  const once = channel.once;
  if (typeof once === "function") {
    firstCatchUps.set(channel, new Promise((resolve) => {
      resolveFirst = resolve;
      once.call(channel, "ready", () => {
        firstReady = true;
        setTimeout(tryFirst, 0);
      });
    }));
  }
  const drainedSinceLastPurge = /* @__PURE__ */ new Set();
  const wrappedQueueFor = function(id) {
    const queue = originalQueueFor.call(this, id);
    if (!open2.has(id)) {
      open2.add(id);
      queue.on("finish", () => {
        open2.delete(id);
        drainedSinceLastPurge.add(id);
        tryFirst();
        if (open2.size === 0) for (let c = drainWaiters.get(networkQueue)?.h; c; ) {
          const n = c.n;
          c.fn();
          c = n;
        }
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
    const sent = localQueue.sent;
    if (!sent || authGen === 0) return;
    let active = false;
    for (const id in sent) if (Object.prototype.hasOwnProperty.call(sent, id) && sentOnCurrentConnection(sent[id])) {
      active = true;
      break;
    }
    if (!active) return;
    try {
      for (const change of JSON.parse(data)) {
        const own = !change?.error && change?.id !== void 0 && Object.prototype.hasOwnProperty.call(sent, change.id) ? sent[change.id] : void 0;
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
      const hidden = [];
      for (const id of Object.keys(sent)) {
        if (sent[id] !== snapshot2.get(id) || sentOnCurrentConnection(sent[id])) {
          hidden.push([id, sent[id]]);
          delete sent[id];
        }
      }
      try {
        callOriginal();
      } finally {
        for (const [id, change] of hidden) sent[id] = change;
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
    let readyTimer;
    let removeDrainWaiter;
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
      if (readyTimer !== void 0) {
        clearTimeout(readyTimer);
        readyTimer = void 0;
      }
      removeDrainWaiter?.();
      removeDrainWaiter = void 0;
      (channel.off ?? channel.removeListener)?.call(channel, "ready", onReady);
      channel.message?.off?.("auth", onAuthMessage);
      clientEmitter.off?.("disconnect", onDisconnect);
      resolve();
    };
    const tryDrain = () => {
      if (settled) return;
      const open2 = channel.networkQueue ? openNetworkQueues.get(channel.networkQueue) : void 0;
      if (!open2 || open2.size === 0) finish();
    };
    const onReady = () => {
      if (settled) return;
      readyTimer = setTimeout(() => {
        readyTimer = void 0;
        if (settled) return;
        const nq = channel.networkQueue;
        const open2 = nq ? openNetworkQueues.get(nq) : void 0;
        if (!open2 || open2.size === 0) finish();
        else if (nq) removeDrainWaiter = onDrained(nq, tryDrain);
      }, 10);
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
    channel.once?.("ready", onReady);
  });
}
function whenFirstCatchUpApplied(client, bucketName) {
  const buckets = (client ?? {}).buckets ?? [];
  const channel = buckets.find((b) => b?.name === bucketName)?.channel;
  return channel && firstCatchUps.get(channel) || Promise.resolve();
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
  const clearSeen = () => {
    seenDuringIndex.clear();
  };
  const reconcile = (queuePaused) => {
    if (!queuePaused) {
      return;
    }
    try {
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
    } finally {
      clearSeen();
    }
  };
  channel.on("indexingStateChange", (isIndexing) => {
    if (isIndexing) {
      clearSeen();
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
  refused: "sync address not allowed",
  // #1313: not "retrying"; retries make no request
  lost: "connection lost, retrying"
};
function offlineReason(word, failure2) {
  const text = word === "offline" ? REASONS[failure2 ?? "lost"] : void 0;
  return text === void 0 ? void 0 : sanitizeForTerminal(text);
}

// src/core/websocket-provider.ts
import * as http from "node:http";
import * as https from "node:https";
import { isUtf8 } from "node:buffer";
import { createHash, randomBytes } from "node:crypto";

// package.json
var package_default = {
  name: "snote",
  version: "0.2.16",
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
    vite: "7.3.8",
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
  socket.addEventListener("error", (e) => {
    failure = timedOut ? "unanswered" : e.message === SYNC_SOCKET_REFUSED ? "refused" : "unreachable";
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
var SYNC_SOCKET_REFUSED = "sync url refused: use wss://, or ws:// to localhost, 127.0.0.1 or [::1], with no user name or password";
function socketAllowed(url) {
  const tls = socketScheme(url);
  if (tls === null) return false;
  const u = new URL(url);
  u.protocol = tls ? "https:" : "http:";
  return isAllowed(u.href);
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
    if (!socketAllowed(url)) {
      setImmediate(() => this.finish(SYNC_SOCKET_REFUSED));
      return;
    }
    const u = new URL(url);
    const key = randomBytes(16).toString("base64");
    const accept = createHash("sha1").update(key + GUID).digest("base64");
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
          try {
            this.emit({ type: "message", data: text.toString("utf8") });
          } catch {
            return this.fail(1002);
          }
        }
      }
    }
  }
};

// src/core/stale-reconnect.ts
var STALE_RECONNECT_MS = 3e4;
var QUIET_NOTICE = "sync connection went quiet, reconnecting";
var JUMP_MS = 5e3;
function installStaleReconnect(client, store, staleMs = STALE_RECONNECT_MS) {
  const c = client;
  const stale = () => connectionWord(store.getState().simperium, hasOpenSocket()) === "stale";
  let since;
  let wall = Date.now();
  let mono = performance.now();
  const reconnect = () => {
    since = void 0;
    publishProblem(QUIET_NOTICE);
    c.disconnect();
    return true;
  };
  const unsubscribe = store.subscribe(() => {
    if (store.getState().simperium.connected) clearProblem(QUIET_NOTICE);
  });
  const tick = setInterval(() => {
    if (c.reconnect === false) {
      unsubscribe();
      return clearInterval(tick);
    }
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

// src/core/simperium-list-diff-fix.ts
var jd = __toESM(require_jsondiff2(), 1);
var import_jsondiff = __toESM(require_jsondiff(), 1);
function instance() {
  const ns = jd;
  for (const c of [ns.default, ns.default?.default]) {
    if (c && typeof c.apply_list_diff === "function" && Object.hasOwn(c, "apply_list_diff")) return c;
  }
  return void 0;
}
function applyDelta(dmp2, cur, delta) {
  return dmp2.diff_text2(dmp2.diff_fromDelta(cur, delta));
}
function applyListDiff(library, s, diffs) {
  const copy = this.deepCopy(s);
  if (!Array.isArray(copy)) return library(s, diffs);
  const cap = copy.length + Object.keys(diffs).length;
  const indexes = Object.keys(diffs).filter((k) => /^(0|[1-9][0-9]{0,15})$/.test(k) && Number(k) <= cap).sort((a, b) => Number(a) - Number(b));
  const left = [];
  const right = copy.reverse();
  const dmp2 = import_jsondiff.JSONDiff.dmp;
  let deleted = 0;
  for (const index of indexes) {
    const op = diffs[index];
    const i = Number(index) - deleted;
    while (left.length < i && right.length) left.push(right.pop());
    while (left.length > i) right.push(left.pop());
    if (op["o"] === "+") {
      left.push(op["v"]);
      continue;
    }
    if (op["o"] === "-") {
      if (right.length) right.pop();
      deleted++;
      continue;
    }
    const cur = right.length ? right[right.length - 1] : left[i];
    let next;
    switch (op["o"]) {
      case "r":
        next = op["v"];
        break;
      case "I":
        next = cur + op["v"];
        break;
      case "L":
        next = this.apply_list_diff(cur, op["v"]);
        break;
      case "O":
        next = this.apply_object_diff(cur, op["v"]);
        break;
      case "d":
        next = applyDelta(dmp2, cur, op["v"]);
        break;
      default:
        continue;
    }
    if (right.length) right[right.length - 1] = next;
    else left[i] = next;
  }
  while (right.length) left.push(right.pop());
  return left;
}
function installListDiffFix() {
  const inst = instance();
  if (inst?.options) inst.options.list_diff = true;
  if (inst && inst.apply_list_diff && !inst.apply_list_diff.__listDiffFix) {
    const fixed = applyListDiff.bind(inst, inst.apply_list_diff);
    fixed.__listDiffFix = true;
    inst.apply_list_diff = fixed;
  }
  const dmp2 = import_jsondiff.JSONDiff.dmp;
  if (dmp2 && !dmp2.__snoteDeltaFix && typeof dmp2.patch_make === "function" && typeof dmp2.patch_apply === "function" && typeof dmp2.diff_text2 === "function") {
    const origMake = dmp2.patch_make;
    const origApply = dmp2.patch_apply;
    dmp2.patch_make = function(a, b, c) {
      if (c === void 0 && typeof a === "string" && Array.isArray(b) && b.length > 0) {
        const fast = [];
        fast.__snoteDelta = { base: a, diffs: b };
        return fast;
      }
      return origMake.call(dmp2, a, b, c);
    };
    dmp2.patch_apply = function(patches, text) {
      const meta = patches?.__snoteDelta;
      if (meta) {
        if (text === meta.base) {
          return [dmp2.diff_text2(meta.diffs), [true]];
        }
        return origApply.call(dmp2, origMake.call(dmp2, meta.base, meta.diffs), text);
      }
      return origApply.call(dmp2, patches, text);
    };
    dmp2.__snoteDeltaFix = true;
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
  if (state !== void 0 && !action.meta) {
    if (action.type === "REMOTE_NOTE_UPDATE" && state.ui.editorSelection.size === 0 || action.type === "NOTE_BUCKET_UPDATE") {
      const prevNotes = state.data.notes;
      if (prevNotes.has(action.noteId) && prevNotes.get(action.noteId) === action.note) {
        return state;
      }
      const nextNotes = NotesMap.from(prevNotes).withSet(action.noteId, action.note);
      return { ...state, data: { ...state.data, notes: nextNotes } };
    }
    if (action.type === "NOTE_BUCKET_REMOVE" || action.type === "REMOTE_NOTE_DELETE_FOREVER") {
      const prevNotes = state.data.notes;
      const nextNotes = prevNotes.has(action.noteId) ? NotesMap.from(prevNotes).withDelete(action.noteId) : prevNotes;
      const nextSimperium = action.type === "REMOTE_NOTE_DELETE_FOREVER" ? simperiumReducer(state.simperium, action) : state.simperium;
      if (nextNotes === prevNotes && nextSimperium === state.simperium) {
        return state;
      }
      return {
        ...state,
        data: nextNotes === prevNotes ? state.data : { ...state.data, notes: nextNotes },
        simperium: nextSimperium
      };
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
  const note0 = action0.note;
  const filled = note0 ? fillTags(note0) : note0;
  const action = filled !== note0 ? { ...action0, note: filled } : action0;
  const a = action;
  if (takeHandedOff(api.getState, a.type, a.noteId, a.note?.content)) return action;
  const notes2 = api.getState().data.notes;
  if (!a.meta && (a.type === "NOTE_BUCKET_UPDATE" || a.type === "REMOTE_NOTE_UPDATE" && api.getState().ui.editorSelection.size === 0) && a.note !== void 0 && notes2.has(a.noteId) && notes2.get(a.noteId) === a.note) {
    return action;
  }
  if (!a.meta && a.type === "NOTE_BUCKET_REMOVE" && !notes2.has(a.noteId)) return action;
  const key = a.changes ? "changes" : "note";
  const text = a[key]?.content;
  if (/^(EDIT|CREATE|IMPORT|RESTORE)_NOTE/.test(a.type) && typeof text === "string") {
    const content = mendWrite(api.getState().data.notes.get(a.noteId)?.content ?? "", text);
    if (content !== text) return next({ ...a, [key]: { ...a[key], content } });
  }
  return next(action);
};
function endSyncClient(s) {
  try {
    const c = s?.client;
    c?.end();
    c?.socket?.close();
  } catch {
  }
}
function flushGhostStores(s) {
  try {
    const buckets = s?.client?.buckets;
    for (const bucket of buckets ?? []) void bucket.channel?.store?.flush?.();
  } catch {
  }
}
function normalizePreloadedNotes(preloadedBase) {
  const src = preloadedBase.data?.notes;
  if (!src) return preloadedBase;
  if (src instanceof NotesMap) {
    let next = src;
    src.forEach((n, id) => {
      const filled = fillTags(n);
      if (filled !== n) next = next.withSet(id, filled);
    });
    return next === src ? preloadedBase : { ...preloadedBase, data: { ...preloadedBase.data, notes: next } };
  }
  src.forEach((n, id, m) => {
    const filled = fillTags(n);
    if (filled !== n) m.set(id, filled);
  });
  return preloadedBase;
}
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
  const preloadedBase = normalizePreloadedNotes(opts.preloadedState || {});
  const preloaded = opts.sync && !opts.stubClient && !preloadedBase.simperium ? { ...preloadedBase, simperium: { ...initialState, tracking: true } } : preloadedBase;
  const enhancedStore = (0, import_redux4.createStore)(rootReducer, preloaded, middleware);
  opts = { ...opts, preloadedState: void 0 };
  const store = enhancedStore;
  if (opts.sync && !opts.stubClient) {
    store.stopSync = () => {
      flushGhostStores(store);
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
    installListDiffFix();
    store.reconnectIfStale = installStaleReconnect(client, store, opts.sync.staleReconnectMs);
    store.client = client;
  }
  return store;
}

// src/core/persistence.ts
import * as fs from "node:fs";
import * as path2 from "node:path";
function isStringArray(arr) {
  for (let i = 0; i < arr.length; i++) {
    if (typeof arr[i] !== "string") {
      return false;
    }
  }
  return true;
}
function reviver(_key, value) {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    if ("__map" in value) {
      const entries = value.__map;
      const map = /* @__PURE__ */ new Map();
      if (Array.isArray(entries)) {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          let k;
          let v;
          if (Array.isArray(entry)) {
            k = entry[0];
            v = entry[1];
          } else {
            [k, v] = entry;
          }
          if (v !== null && typeof v === "object") {
            const vo = v;
            map.set(k, vo.__map !== void 0 || vo.__set !== void 0 ? reviver("", v) : v);
          } else {
            map.set(k, v);
          }
        }
      } else {
        for (const [k, v] of entries) {
          map.set(k, reviver("", v));
        }
      }
      return map;
    }
    if ("__set" in value) {
      return new Set(value.__set);
    }
  }
  return value;
}
function encodeForJson(value) {
  if (value instanceof Map) {
    const entries = new Array(value.size);
    let i = 0;
    for (const [k, v] of value) {
      entries[i++] = [
        typeof k === "string" ? k : String(k),
        v instanceof Map || v instanceof Set ? encodeForJson(v) : v
      ];
    }
    return { __map: entries };
  }
  if (value instanceof Set) {
    const items = new Array(value.size);
    let i = 0;
    for (const v of value) {
      items[i++] = v instanceof Map || v instanceof Set ? encodeForJson(v) : v;
    }
    return { __set: items };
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
    toSave[key] = encodeForJson(value);
  }
  const file = { version: 1, data: toSave };
  const filePath = path2.join(dir, "state.json");
  const replacer = void 0;
  secureMkdir(dir);
  secureWriteFileSync(filePath, JSON.stringify(file, replacer));
}
var SET_ASIDE_NOTICE = "Could not read saved data: kept it as state.json.corrupt. Offline notes kept.";
function loadState(dir) {
  const filePath = path2.join(dir, "state.json");
  if (!fs.existsSync(filePath)) {
    return void 0;
  }
  let raw;
  try {
    raw = fs.readFileSync(filePath, "utf8");
  } catch {
    return void 0;
  }
  let file;
  try {
    file = JSON.parse(raw);
  } catch {
    return void 0;
  }
  if (file?.version !== 1 || !file.data || typeof file.data !== "object" || Array.isArray(file.data)) {
    return void 0;
  }
  const revivedData = {};
  let drawable = false;
  try {
    for (const [key, value] of Object.entries(file.data)) {
      if (key === "__proto__") continue;
      revivedData[key] = reviver(key, value);
    }
    let valid = true;
    for (const n of Map.prototype.values.call(revivedData.notes)) {
      if (typeof n.content !== "string" || Array.isArray(n.tags) && !isStringArray(n.tags) || Array.isArray(n.systemTags) && !isStringArray(n.systemTags)) {
        valid = false;
        break;
      }
    }
    drawable = valid;
  } catch {
  }
  if (!drawable || "noteTags" in revivedData && !(revivedData.noteTags instanceof Map) || "preferences" in revivedData && !(revivedData.preferences instanceof Map) || "tags" in revivedData && !(revivedData.tags instanceof Map)) {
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
function persistOnChange(store, dir, delayMs = 500) {
  let timer = null;
  let lastState = null;
  setSaverStopped(false);
  const flush = () => {
    if (lastState) {
      try {
        saveState(lastState, dir);
        lastState = null;
        const waiting = takeAfterSave();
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
  const unsubscribeAndFlush = (failed) => {
    unsubscribe();
    if (timer !== null) clearTimeout(timer);
    if (failed) lastState = null;
    else flush();
    const saved = lastState === null;
    lastState = null;
    clearAfterSave();
    setSaverStopped(true);
    return saved;
  };
  return unsubscribeAndFlush;
}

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
import * as fs2 from "node:fs";
import * as path3 from "node:path";
var UNSYNCED_FILE = "unsynced.json";
var UNSYNCED_NOTES_FILE = "unsynced-notes.json";
function loadUnsynced(dir) {
  const filePath = path3.join(dir, UNSYNCED_FILE);
  if (!fs2.existsSync(filePath)) {
    return idRecord();
  }
  try {
    const parsed = JSON.parse(fs2.readFileSync(filePath, "utf8"));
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
    const parsed = JSON.parse(fs2.readFileSync(path3.join(dir, UNSYNCED_NOTES_FILE), "utf8"));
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
  const filePath = path3.join(dir, name);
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
function trackUnsynced(store, dir, stateBroken = false, onConfirm) {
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
  const hasOwnKey = (o) => {
    for (const k in o) {
      if (Object.hasOwn(o, k)) return true;
    }
    return false;
  };
  let stopped = false;
  const onStoreChange = () => {
    if (stopped) return;
    const state = store.getState();
    const prevNotes = lastNotes;
    lastNotes = state.data.notes;
    if (!hasOwnKey(state.simperium.pendingNotes) && !hasOwnKey(carried) && !hasOwnKey(written)) {
      return;
    }
    const next = build(snapshot(state));
    if (recordEquals(next, written)) {
      return;
    }
    const prevWritten = written;
    written = next;
    const notesNow = store.getState().data.notes;
    if (onConfirm && Object.keys(prevWritten).some((id) => !Object.prototype.hasOwnProperty.call(written, id) && notesNow.has(id))) {
      onConfirm();
    }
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
    if (!stateGood || back || !fs2.existsSync(path3.join(dir, "state.json"))) {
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
  const a = new Set(tagList(from).map(tagKey));
  const b = new Set(tagList(to).map(tagKey));
  const seen2 = /* @__PURE__ */ new Set();
  const out = [];
  for (const item of tagList(into)) {
    const key = tagKey(item);
    if (a.has(key) && !b.has(key) || seen2.has(key)) continue;
    seen2.add(key);
    out.push(item);
  }
  for (const item of tagList(to)) {
    const key = tagKey(item);
    if (a.has(key) || seen2.has(key)) continue;
    seen2.add(key);
    out.push(item);
  }
  return out;
}
function sessionSet(into, held2, server, now) {
  const h = new Set(tagList(held2).map(tagKey));
  const s = new Set(tagList(server).map(tagKey));
  const n = new Set(tagList(now).map(tagKey));
  const out = tagList(into).filter((item) => {
    const key = tagKey(item);
    return n.has(key) || !h.has(key) || !s.has(key);
  });
  const seen2 = new Set(out.map(tagKey));
  for (const item of tagList(now)) {
    const key = tagKey(item);
    if (h.has(key) || s.has(key) || seen2.has(key)) continue;
    seen2.add(key);
    out.push(item);
  }
  return out;
}
function withSessionChanges(note, held2, current, now) {
  const newest = Math.max(Number(held2.modificationDate) || 0, Number(current.modificationDate) || 0);
  if (!(Number(now.modificationDate) > newest)) return note;
  const merged = { ...note };
  for (const key of Object.keys(held2)) {
    if (key === "content" || key === "modificationDate") continue;
    const k = key;
    if (SET_FIELDS.has(key)) merged[key] = sessionSet(merged[key], held2[k], current[k], now[k]);
    else if (!same(now[k], held2[k]) && !same(now[k], current[k])) merged[key] = now[k];
  }
  return merged;
}
function noteFieldsEqual(a, b) {
  const aTags = asSet(a.tags);
  const bTags = asSet(b.tags ?? []);
  const aSys = asSet(a.systemTags);
  const bSys = asSet(b.systemTags ?? []);
  return a.content === b.content && !!a.deleted === !!b.deleted && aTags.size === bTags.size && [...aTags].every((tag) => bTags.has(tag)) && aSys.size === bSys.size && [...aSys].every((tag) => bSys.has(tag));
}
function rebaseOfflineEdit(base, local, current, notify = true) {
  const merged = { ...current };
  for (const key of Object.keys(local)) {
    if (key === "content") continue;
    const k = key;
    if (SET_FIELDS.has(key)) merged[key] = mergeSet(merged[key], base[k], local[k]);
    else if (!same(local[k], base[k])) merged[key] = local[k];
  }
  const kept = mergeKeepingText(String(base.content ?? ""), String(local.content ?? ""), String(current.content ?? ""));
  if (kept.conflict && notify) publishProblem(`kept both versions of ${sanitizeForTerminal(kept.content.split("\n").find((line) => line.trim()) ?? "").trim().slice(0, 60)}`);
  merged.content = kept.content;
  merged.modificationDate = Math.max(Number(local.modificationDate) || 0, Date.now() / 1e3);
  return merged;
}
function handOff(h, current, now, offlineCopy, pending, notify = true) {
  const { base, local: heldLocal } = h;
  if (!h.hadGhost) {
    if (current.modificationDate) {
      return !noteFieldsEqual(heldLocal, current) && heldLocal.modificationDate > current.modificationDate ? heldLocal : null;
    }
    return heldLocal;
  }
  if (!now) return null;
  if (now.content !== heldLocal.content && now.content !== current.content) return null;
  const offline = String((offlineCopy ?? heldLocal).content ?? "");
  const baseText = String(base.content ?? "");
  const currentText = String(current.content ?? "");
  if (offline !== baseText && heldBase(baseText, offline, currentText) === offline) return null;
  const mergeBase = { ...base, content: heldBase(baseText, String(heldLocal.content ?? ""), currentText) };
  const note = withSessionChanges(rebaseOfflineEdit(mergeBase, heldLocal, current, notify), heldLocal, current, now);
  if (same({ ...note, modificationDate: 0 }, { ...current, modificationDate: 0 })) return null;
  if (pending && noteFieldsEqual(note, now)) return null;
  return note;
}
async function requeueUnsynced(store, ghosts, whenCaughtUp, unsynced = {}, loadedNotes, saveNow) {
  const gated = saveNow && ghosts.gate ? ghosts : void 0;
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
    const saveHeld = () => {
      const due = held2.filter((h) => h.pending);
      if (due.length === 0 || !saveNow) return;
      const state = store.getState();
      const notes3 = new Map(state.data.notes);
      for (const h of due) {
        const { merged, server, at } = h.pending;
        const note = merged && { ...merged, content: mendWrite(String(server.content ?? ""), String(merged.content ?? "")), modificationDate: h.local.modificationDate };
        if (notes3.get(h.id) === at) notes3.set(h.id, note ?? server);
      }
      saveNow({ ...state, data: { ...state.data, notes: notes3 } });
      for (const h of due) {
        const { merged, server, at } = h.pending;
        h.pending = void 0;
        const note = merged && { ...merged, content: mendWrite(String(server.content ?? ""), String(merged.content ?? "")), modificationDate: h.local.modificationDate };
        if (!note) h.mine = void 0;
        else if (store.getState().data.notes.get(h.id) === at) {
          store.dispatch({ type: "REMOTE_NOTE_UPDATE", noteId: h.id, note });
          h.mine = store.getState().data.notes.get(h.id);
        }
      }
    };
    gated?.gate?.(saveHeld);
    holdBucket?.beforeNetworkChange?.((id, data, base) => {
      const h = held2.find((x) => x.id === id);
      const cur = store.getState().data.notes.get(id);
      if (!h || !(same(cur, h.local) || h.mine && same(cur, h.mine))) return null;
      if (!gated) h.mine = void 0;
      if (saveNow && data && typeof data === "object") {
        try {
          const state = store.getState();
          const server = mendTags(data);
          const merged = handOff(h, server, h.local, loadedNotes?.get(h.id), false, false);
          if (gated) {
            h.pending = { merged, server, at: cur };
            if (merged) markHandedOff(store.getState, h.id, String(server.content ?? ""));
            return base;
          }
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
      await gated?.flush?.();
      try {
        saveHeld();
      } catch {
      }
      for (const h of held2) {
        const current = (await ghosts.get(h.id)).data ?? h.base;
        const inStore = store.getState().data.notes.get(h.id);
        const now = h.mine && same(inStore, h.mine) ? h.local : inStore;
        const note = handOff(h, current, now, loadedNotes?.get(h.id), Object.hasOwn(store.getState().simperium.pendingNotes, h.id));
        if (note) store.dispatch({ type: "IMPORT_NOTE_WITH_ID", noteId: h.id, note });
        done++;
      }
    } finally {
      keepUnsent(store, held2.slice(done).map((h) => h.id));
      releaseAll(store);
      holdBucket?.beforeNetworkChange?.(null);
      gated?.gate?.(null);
      store.dispatch({ type: "HELD_RELEASED" });
    }
  }
  return ids;
}

// src/core/own-echoes.ts
var import_change2 = __toESM(require_change(), 1);

// src/core/sent-changes.ts
import * as fs3 from "node:fs";
import * as path4 from "node:path";
var SENT_CHANGES_FILE = "sent-changes.json";
function loadSentChanges(dir) {
  const filePath = path4.join(dir, SENT_CHANGES_FILE);
  if (!fs3.existsSync(filePath)) {
    return idRecord();
  }
  try {
    const parsed = JSON.parse(fs3.readFileSync(filePath, "utf8"));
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
  const filePath = path4.join(dir, SENT_CHANGES_FILE);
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
  const current = () => ({ ...loaded, ...fresh });
  return {
    sent(id, ccid) {
      fresh[id] = ccid;
      if (loaded[id] !== void 0) superseded[id] = loaded[id];
      delete loaded[id];
      writeRecord(dir, current());
    },
    acknowledged(id, ccid) {
      const record = current();
      if (record[id] === ccid) {
        delete loaded[id];
        delete fresh[id];
      }
      writeRecord(dir, current());
    },
    settle() {
      for (const id of Object.keys(loaded)) {
        delete loaded[id];
      }
      for (const id of Object.keys(superseded)) {
        delete superseded[id];
      }
      writeRecord(dir, current());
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
import * as fs4 from "node:fs";
import * as path5 from "node:path";
var TOMBSTONE_FILE = "tombstones.json";
var MAX_TOMBSTONES_BYTES = 1024 * 1024;
var MAX_TOMBSTONES_READ_BYTES = 8 * 1024 * 1024;
var TOMBSTONE_QUEUE_FULL = "could not record the deletion: the list is full";
var TOMBSTONE_QUEUE_UNREADABLE = "could not record the deletion: the list cannot be read";
function loadTombstones(dir) {
  const filePath = path5.join(dir, TOMBSTONE_FILE);
  let fd;
  try {
    fd = secureOpenForRead(filePath, { nonBlock: true });
    const st = fs4.fstatSync(fd);
    if (!st.isFile() || st.size > MAX_TOMBSTONES_READ_BYTES) {
      return [];
    }
    const chunks = [];
    let total = 0;
    const chunk = Buffer.alloc(64 * 1024);
    while (true) {
      const n = fs4.readSync(fd, chunk, 0, chunk.length, null);
      if (n === 0) break;
      chunks.push(Buffer.from(chunk.subarray(0, n)));
      total += n;
      if (total > MAX_TOMBSTONES_READ_BYTES) {
        return [];
      }
    }
    const raw = Buffer.concat(chunks, total).toString("utf8");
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
  } finally {
    if (fd !== void 0) fs4.closeSync(fd);
  }
}
function existingTombstonesHostile(dir) {
  const filePath = path5.join(dir, TOMBSTONE_FILE);
  let fd;
  try {
    fd = secureOpenForRead(filePath, { nonBlock: true });
    const st = fs4.fstatSync(fd);
    return st.isFile() && st.size > MAX_TOMBSTONES_READ_BYTES;
  } catch (e) {
    const code = e.code;
    if (code === "ENOENT" || code === "ELOOP" || code === "ENOTDIR" || code === "ENXIO") {
      return false;
    }
    return true;
  } finally {
    if (fd !== void 0) fs4.closeSync(fd);
  }
}
function saveTombstones(dir, ids) {
  if (existingTombstonesHostile(dir)) {
    return TOMBSTONE_QUEUE_UNREADABLE;
  }
  const payload = JSON.stringify(ids);
  if (Buffer.byteLength(payload, "utf8") > MAX_TOMBSTONES_BYTES) {
    return TOMBSTONE_QUEUE_FULL;
  }
  const filePath = path5.join(dir, TOMBSTONE_FILE);
  secureMkdir(dir);
  secureWriteFileSync(filePath, JSON.stringify(ids));
  return true;
}
var replayingDeletions = 0;
function addTombstone(dir, id) {
  if (replayingDeletions > 0) return true;
  const list = loadTombstones(dir);
  if (list.includes(id)) return true;
  list.push(id);
  return saveTombstones(dir, list);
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
async function resendDeletions(store, dir, ghosts, live = () => true) {
  const ids = loadTombstones(dir);
  if (ids.length === 0) {
    return [];
  }
  const keep = await tombstonesToResend(ids, ghosts);
  if (!live()) return [];
  saveTombstones(dir, keep);
  replayingDeletions++;
  try {
    for (const id of keep) {
      store.dispatch({ type: "DELETE_NOTE_FOREVER", noteId: id });
    }
  } finally {
    replayingDeletions--;
  }
  return keep;
}
function trackDeletions(store, dir, live = () => true) {
  const originalDispatch = store.dispatch;
  store.dispatch = ((action) => {
    if (action.type === "DELETE_NOTE_FOREVER" && live()) {
      const recorded = addTombstone(dir, action.noteId);
      if (recorded !== true) {
        publishProblem(recorded);
        return action;
      }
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
      const found = record.echoes(data, inFlight);
      if (!found.length) return;
      const changes = JSON.parse(data);
      const first = /* @__PURE__ */ new Map();
      const last = /* @__PURE__ */ new Map();
      changes.forEach((c, i) => {
        last.set(c?.id, i);
        if (!Array.isArray(c?.ccids)) return;
        for (const x of c.ccids) {
          const k = JSON.stringify([c.id, x]);
          if (!first.has(k)) first.set(k, i);
        }
      });
      let tombs;
      let ghosts;
      for (const { id, ccid } of found) {
        const key = JSON.stringify([id, ccid]);
        if (!first.has(key)) continue;
        const at = first.get(key);
        first.delete(key);
        const change = changes[at];
        const alone = !(last.get(id) > at);
        if (inFlight[id] !== void 0 && !alone) continue;
        if (!ghosts) {
          const m = ghosts = /* @__PURE__ */ new Map();
          channel.store?.eachGhost((g) => m.set(g.key, g));
        }
        const ghost = ghosts.get(id);
        const version = ghost?.version;
        if (!change || version !== void 0 && change.sv !== version) continue;
        const removing = (tombs ??= new Set(loadTombstones(dir))).has(id);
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
var import_jsondiff2 = __toESM(require_jsondiff(), 1);
var SURROGATE_RE = /[\ud800-\udfff]/;
function jsonStrLen(s) {
  const n = s.length;
  let extra = 2;
  for (let i = 0; i < n; i++) {
    const c = s.charCodeAt(i);
    if (c > 92) {
      if (c < 55296 || c > 57343) continue;
      if (c <= 56319 && i + 1 < n && s.charCodeAt(i + 1) >= 56320 && s.charCodeAt(i + 1) <= 57343) {
        i++;
        continue;
      }
      extra += 5;
    } else if (c >= 32) {
      if (c === 34 || c === 92) extra++;
    } else extra += c === 10 || c === 9 || c === 13 || c === 8 || c === 12 ? 1 : 5;
  }
  return n + extra;
}
function intLen(n) {
  let l = 1;
  if (n < 0) {
    l = 2;
    n = -n;
  }
  if (n >= 1e8) {
    l += 8;
    n = Math.floor(n / 1e8);
  }
  if (n >= 1e4) {
    l += 4;
    n = Math.floor(n / 1e4);
  }
  if (n >= 100) {
    l += 2;
    n = Math.floor(n / 100);
  }
  return n >= 10 ? l + 1 : l;
}
function estimateJsonLength(v, depth = 0, noEsc = false) {
  if (depth > 32) return Infinity;
  if (v === null) return 4;
  const t = typeof v;
  if (t === "string") return noEsc ? v.length + 2 : jsonStrLen(v);
  if (t === "number") return Number.isFinite(v) ? Number.isSafeInteger(v) ? intLen(v) : 25 : 4;
  if (t === "boolean") return v ? 4 : 5;
  if (t !== "object" || typeof v.toJSON === "function" || boxed(v)) return Infinity;
  if (Array.isArray(v)) {
    let total2 = v.length ? v.length + 1 : 2;
    for (let i = 0; i < v.length; i++) {
      const e = v[i], et = typeof e;
      total2 += e === void 0 || et === "function" || et === "symbol" ? 4 : estimateJsonLength(e, depth + 1, noEsc);
      if (total2 === Infinity) return Infinity;
    }
    return total2;
  }
  const o = v;
  let total = 2, n = 0;
  for (const k in o) {
    if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
    const val = o[k], vt = typeof val;
    if (val === void 0 || vt === "function" || vt === "symbol") continue;
    if (n++) total++;
    total += (noEsc ? k.length + 2 : jsonStrLen(k)) + 1 + estimateJsonLength(val, depth + 1, noEsc);
    if (total === Infinity) return Infinity;
  }
  return total;
}
var prim = (v) => v === null || typeof v === "string" || typeof v === "boolean" || typeof v === "number" && Number.isFinite(v);
var boxed = (v) => v instanceof Number || v instanceof Boolean || v instanceof String;
var same2 = (a, b) => {
  if (a === b) return true;
  if (prim(a) && prim(b)) return false;
  if (a && b && typeof a === "object" && typeof b === "object" && typeof a.toJSON !== "function" && typeof b.toJSON !== "function" && !boxed(a) && !boxed(b)) {
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return prim(a[i]) && prim(b[i]) ? false : JSON.stringify(a) === JSON.stringify(b);
      return true;
    }
    const ao2 = a, bo = b, ka = Object.keys(ao2), kb = Object.keys(bo);
    if (ka.length === kb.length) {
      for (let i = 0; i < ka.length; i++) {
        const k = ka[i];
        if (k !== kb[i]) return JSON.stringify(a) === JSON.stringify(b);
        if (ao2[k] !== bo[k]) return prim(ao2[k]) && prim(bo[k]) ? false : JSON.stringify(a) === JSON.stringify(b);
      }
      return true;
    }
  }
  return JSON.stringify(a) === JSON.stringify(b);
};
var empty = (d) => !d || Object.keys(d).length === 0;
function installStaleChangeFix(client) {
  for (const b of client?.buckets ?? []) {
    const ch = b?.channel;
    if (ch?.message && ch.store && !ch.staleFix) install2(ch, b.store, b.name === "note");
  }
}
function install2(ch, live, isNote) {
  const records = /* @__PURE__ */ new Map();
  const h = ch.staleFix = { n: 0, b: 0 };
  let swept = 0;
  const take = (k) => {
    const l = records.get(k);
    const r = l.shift();
    h.n--;
    h.b -= r.b;
    if (!l.length) records.delete(k);
    return r;
  };
  ch.message.prependListener("c", (frame) => {
    const now = Date.now();
    if (now - swept > 1e3) {
      swept = now;
      for (const [k, l] of records) if (now - l[0].at > 6e4) while (records.has(k)) take(k);
    }
    try {
      const noEscapes = frame.indexOf("\\") === -1 && !SURROGATE_RE.test(frame);
      for (const c of JSON.parse(frame)) {
        const s = c?.o === "M" && !c.error ? ch.localQueue.sent[c.id] : void 0;
        const r = s?.ccid && Array.isArray(c.ccids) && c.ccids.includes(s.ccid) ? out.get(s) : void 0;
        if (r) r.a = c.v && typeof c.v === "object" ? c.v : {};
        if (c?.o !== "M" || c.error || typeof c.sv !== "number" || typeof c.ev !== "number") continue;
        const k = c.id + "." + c.sv;
        const l = records.get(k) ?? [];
        if (l.length > 63) continue;
        const est = estimateJsonLength(c, 0, noEscapes);
        const b = est > 4194304 || h.b + est > 4194304 ? JSON.stringify(c).length : est;
        if (!l.length) records.set(k, l);
        l.push({ c, at: now, b });
        h.n++;
        h.b += b;
        while (h.n > 1e4 || h.b > 4194304) take(records.keys().next().value);
      }
    } catch {
    }
  });
  const out = /* @__PURE__ */ new WeakMap();
  ch.localQueue.on("send", (c) => {
    if (c.o !== "M" || out.has(c)) return;
    const r = { t: c.d, n: 0 };
    out.set(c, r);
    void ch.store.get(c.id).then((g) => {
      const at = g?.data && (g.version ?? 0) === (c.sv ?? 0) ? g.data : void 0;
      r.b = at;
      if (!c.d) r.t = at && (0, import_change3.apply)(c.v, at);
    }).catch(() => void 0);
  });
  const put = ch.store.put.bind(ch.store);
  ch.store.put = (id, v, d) => {
    const r = out.get(ch.localQueue.sent[id]);
    if (r) r.g = d, r.n++;
    return put(id, v, d);
  };
  ch.on("acknowledge", (id, s) => {
    try {
      const { t, g, n, b, a } = out.get(s) ?? {};
      if (!t || !g || n !== 1 || same2(t, g)) return;
      if (isNote && b && a && s.v && serverDropped(b, t, g, s.v, a)) {
        let latest = t;
        for (const q of ch.localQueue.queues[id] ?? []) if (q.object && q.type === "modify") latest = q.object;
        live?.get?.(id, (_e, o) => o?.data && (latest = o.data));
        const kept = rebaseOfflineEdit(b, latest, g);
        let queued = false;
        for (const q of ch.localQueue.queues[id] ?? []) if (q.object && q.type === "modify") q.object = kept, queued = true;
        if (!queued) ch.localQueue.queue({ type: "modify", id, object: kept });
        ch.emit("update", id, kept, t, (0, import_change3.diff)(t, kept), !!ch.isIndexing);
        return;
      }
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
    const { c } = take(k);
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
  const rebased = async (id, data, base, patch) => {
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
  if (isNote) {
    const keptNotes = /* @__PURE__ */ new WeakMap();
    ch.onBeforeNetworkChange = async (id, data, base, patch) => {
      const local = await rebased(id, data, base, patch);
      keptNotes.delete(base);
      if (local && base && data && !same2(local, base) && libraryLoses(base, local, data, patch)) keptNotes.set(base, rebaseOfflineEdit(base, local, data));
      return local;
    };
    const emit = ch.emit.bind(ch);
    ch.emit = (e, ...a) => {
      const id = a[0];
      const note = e === "update" && a[2] && typeof a[2] === "object" ? keptNotes.get(a[2]) : void 0;
      if (note === void 0) return emit(e, ...a);
      keptNotes.delete(a[2]);
      ch.localQueue.queue({ type: "modify", id, object: note });
      return emit(e, id, note, ...a.slice(2));
    };
  } else {
    ch.onBeforeNetworkChange = rebased;
  }
}
var LONE = /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g;
var wf = (o) => JSON.parse(JSON.stringify(o), (_k, v) => typeof v === "string" ? v.replace(LONE, "\uFFFD") : v);
var fix = (g, l, b) => {
  const edits = (0, import_change3.diff)(g, l);
  if (empty(edits)) return b;
  const gap = (0, import_change3.diff)(g, b);
  return (0, import_change3.apply)(empty(gap) ? edits : (0, import_change3.transform)(edits, gap, g), b);
};
var libraryLoses = (base, local, data, patch) => {
  let out;
  try {
    const t = (0, import_change3.transform)((0, import_change3.diff)(base, local), patch, base);
    out = t ? (0, import_change3.apply)(t, data) : data;
  } catch {
    return false;
  }
  for (const k of Object.keys(local)) {
    if (!same2(local[k], base[k]) && same2(data[k], base[k]) && !same2(out[k], local[k])) return true;
  }
  const [b, l, r, m] = [base.content, local.content, data.content, out.content];
  if (typeof b !== "string" || typeof l !== "string" || typeof r !== "string" || l === b) return false;
  if (typeof m !== "string") return true;
  try {
    const diffs = dmp.diff_main(b, l);
    if (diffs.length > 2) dmp.diff_cleanupEfficiency(diffs);
    return dmp.patch_apply(dmp.patch_make(b, diffs), r)[1].some((placed) => !placed);
  } catch {
    return false;
  }
};
var dmp = import_jsondiff2.JSONDiff.dmp;
var serverDropped = (b, t, g, sent, ack) => Object.keys(sent).some((k) => !Object.prototype.hasOwnProperty.call(ack, k) && !same2(t[k], b[k]) && !same2(g[k], t[k]));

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
function splitSuggestFlag(argv) {
  return { args: argv.filter((a) => a !== "--suggest"), suggest: argv.includes("--suggest") };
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
import * as fs5 from "node:fs";
import * as path6 from "node:path";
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
  let count = 0;
  let bestId = null;
  let bestNote = null;
  for (const [id, note] of state.data.notes) {
    if (note.deleted) continue;
    count++;
    if (bestNote === null || note.modificationDate > bestNote.modificationDate || note.modificationDate === bestNote.modificationDate && id.localeCompare(bestId) < 0) {
      bestId = id;
      bestNote = note;
    }
  }
  const status = {
    version: 1,
    count,
    last: bestNote ? {
      title: statusTitle(bestNote),
      modified: bestNote.modificationDate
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
  const filePath = path6.join(dir, "status.json");
  secureWriteFileSync(filePath, JSON.stringify(status) + "\n", { durable: false });
}
function statusDir(env) {
  const override = env.SNOTE_STATUS_DIR;
  if (override) {
    return override;
  }
  const base = env.XDG_DATA_HOME || path6.join(env.HOME ?? "", ".local", "share");
  return path6.join(base, "omarchy-snote-plugin");
}
function removeStatusFile(dir) {
  for (const name of ["status.json", "status.json.tmp"]) {
    try {
      secureUnlink(path6.join(dir, name));
    } catch {
    }
  }
}
var STOPPED_ALIVE = "1970-01-01T00:00:00.000Z";
function clearUpdateStatusFile(dir) {
  let fd;
  try {
    fd = secureOpenForRead(path6.join(dir, "status.json"), { nonBlock: true });
    const r = JSON.parse(fs5.readFileSync(fd, "utf8"));
    if (r === null || typeof r !== "object" || Array.isArray(r)) {
      return;
    }
    const o = r;
    const l = o.last;
    const clean2 = {
      version: 1,
      count: typeof o.count === "number" ? o.count : 0,
      last: l && typeof l.title === "string" && typeof l.modified === "number" ? { title: l.title, modified: l.modified } : null,
      synced: typeof o.synced === "string" ? o.synced : null,
      alive: STOPPED_ALIVE
    };
    writeStatusFile(dir, clean2);
  } catch {
  } finally {
    if (fd !== void 0) fs5.closeSync(fd);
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
  return (drop) => {
    clearInterval(heartbeat);
    unsubscribe();
    unsubscribeUpdate();
    unsubscribeBanner();
    if (timer !== null) {
      if (drop) clearTimeout(timer);
      else flush();
    }
  };
}

// src/core/account-id.ts
import { createHash as createHash2 } from "node:crypto";
import * as fs6 from "node:fs";
import * as path7 from "node:path";

// src/core/instance-lock.ts
import { spawnSync } from "node:child_process";
import { randomBytes as randomBytes2 } from "node:crypto";
import { lstatSync as lstatSync2, readdirSync, readFileSync as readFileSync5 } from "node:fs";
import { join as join8 } from "node:path";
var LOCK_FILE2 = "instance.lock";
var SWEEP_PREFIX = `${LOCK_FILE2}.sweep`;
var SWEEP_GEN_RE = /^instance\.lock\.sweep\.([1-9]\d*)$/;
var MAX_SWEEP_GEN = 1e6;
var TEMP_PREFIX = ".instance.lock.";
var YOUNG_MS = 2e3;
var LOCK_READ_MAX_BYTES = 256;
var MAX_TIMER_MS = 2147483647;
function parseSweepGen(name) {
  if (name === SWEEP_PREFIX) return 0;
  const m = SWEEP_GEN_RE.exec(name);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isSafeInteger(n) ? n : MAX_SWEEP_GEN + 1;
}
var HEARTBEAT_INTERVAL_MS = 1e4;
var HEARTBEAT_TTL_MS = 6e4;
var positiveFiniteOr = (value, fallback) => typeof value === "number" && Number.isFinite(value) && value > 0 ? value : fallback;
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
    for (const line of readFileSync5("/proc/stat", "utf8").split("\n")) {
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
    const stat = readFileSync5(`/proc/${pid}/stat`, "utf8");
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
    const r = spawnSync("/bin/ps", ["-o", "lstart=", "-p", String(n)], { encoding: "utf8", env: { LC_ALL: "C", TZ: "UTC" }, timeout: 1e3, killSignal: "SIGKILL", maxBuffer: 1048576, shell: false });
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
function isHeartbeatExpired(mtimeMs, ttlMs) {
  return mtimeMs !== null && Number.isFinite(mtimeMs) && Number.isFinite(ttlMs) && ttlMs > 0 && Date.now() - mtimeMs > ttlMs;
}
function lockMtimeMs(lockPath) {
  try {
    const st = lstatSync2(lockPath, { throwIfNoEntry: false });
    return st?.isFile() ? st.mtimeMs : null;
  } catch {
    return null;
  }
}
function entryMtimeMs(path9) {
  try {
    return lstatSync2(path9, { throwIfNoEntry: false })?.mtimeMs ?? null;
  } catch {
    return null;
  }
}
function lstatFileId(path9) {
  try {
    const st = lstatSync2(path9, { bigint: true, throwIfNoEntry: false });
    return st ? fileId(st) : "";
  } catch {
    return "";
  }
}
function readLockPid(lockPath) {
  return (readRegularText(lockPath, LOCK_READ_MAX_BYTES) ?? "not a regular file").trim();
}
function acquireInstanceLock(dir, opts) {
  const lockPath = join8(dir, LOCK_FILE2);
  const sweep = `${lockPath}.sweep`;
  const heartbeatIntervalMs = Math.min(
    positiveFiniteOr(opts?.heartbeatIntervalMs, HEARTBEAT_INTERVAL_MS),
    MAX_TIMER_MS
  );
  const heartbeatTtlMs = positiveFiniteOr(opts?.heartbeatTtlMs, HEARTBEAT_TTL_MS);
  const rm = (path9) => {
    try {
      secureUnlink(path9);
    } catch {
    }
  };
  const writeLock = () => {
    const tmpPath = join8(dir, `${TEMP_PREFIX}${process.pid}.${randomBytes2(6).toString("hex")}`);
    const tmpId = secureExclusiveCreate(tmpPath, String(process.pid));
    try {
      secureLink(tmpPath, lockPath);
    } catch (err) {
      const code = err.code;
      if (code === "EPERM" || code === "ENOTSUP" || code === "EOPNOTSUPP" || code === "EXDEV" || code === "ENOSYS") {
        rm(tmpPath);
        return secureExclusiveCreate(lockPath, String(process.pid));
      }
      throw err;
    } finally {
      rm(tmpPath);
    }
    const st = lstatSync2(lockPath, { bigint: true, throwIfNoEntry: false });
    if (!st?.isFile() || !sameDevIno(tmpId, st)) {
      throw Object.assign(new Error(`EEXIST: lock replaced during link '${lockPath}'`), { code: "EEXIST" });
    }
    return fileId(st);
  };
  const readStart = opts?.pidStartTime ?? processStartMs;
  let memoPid = 0;
  let memoStart = null;
  const startOf = (p) => {
    if (memoPid === p) {
      return memoStart;
    }
    const v = readStart(p);
    memoPid = p;
    memoStart = v;
    return v;
  };
  const young = (path9) => Math.abs(Date.now() - (entryMtimeMs(path9) ?? Date.now())) < YOUNG_MS;
  const live = () => {
    const owner = readLockPid(lockPath);
    const pid = Number.parseInt(owner, 10);
    const mtime = lockMtimeMs(lockPath);
    return heldByProcess.has(lockPath) ? String(process.pid) : isPidAlive2(pid) && !startedAfterLockWrite(pid, mtime, startOf) && !(isHeartbeatExpired(mtime, heartbeatTtlMs) && startOf(pid) === null) ? String(pid) : !owner && young(lockPath) ? "?" : "";
  };
  const sweepPathFor = (gen3) => gen3 === 0 ? sweep : `${sweep}.${gen3}`;
  const sweepLive = (path9) => {
    const owner = readLockPid(path9);
    const pid = Number.parseInt(owner, 10);
    const mtime = lockMtimeMs(path9);
    if (isPidAlive2(pid)) {
      if (!isHeartbeatExpired(mtime, heartbeatTtlMs)) {
        return true;
      }
      if (startOf(pid) !== null && !startedAfterLockWrite(pid, mtime, startOf)) {
        return true;
      }
    }
    return !owner && young(path9);
  };
  const scanSweeps = () => {
    const entries = [];
    for (const name of readdirSync(dir)) {
      const gen3 = parseSweepGen(name);
      if (gen3 === null) continue;
      const path9 = join8(dir, name);
      entries.push({ path: path9, gen: gen3, id: lstatFileId(path9) });
    }
    return entries;
  };
  let lockId = "";
  let sweepId = "";
  const rmMine = (path9, id) => {
    let st;
    try {
      st = lstatSync2(path9, { bigint: true, throwIfNoEntry: false });
    } catch {
      st = void 0;
    }
    if (st?.isFile() && sameDevIno(id, st)) rm(path9);
  };
  const rmObserved = (path9, id) => {
    if (!id) return;
    let st;
    try {
      st = lstatSync2(path9, { bigint: true, throwIfNoEntry: false });
    } catch {
      st = void 0;
    }
    if (st && id === fileId(st)) rm(path9);
  };
  const refuse = (pid) => {
    const n = Number(pid);
    const clause = Number.isSafeInteger(n) && n > 0 && n !== process.pid && startOf(n) === null ? `. If that process is not snote, remove ${lockPath}` : "";
    throw new Error(`another snote is already using ${dir}${pid ? ` (pid ${pid})` : ""} \u2014 it holds the instance lock${clause}`);
  };
  for (let attempt = 0; ; attempt++) {
    try {
      lockId = writeLock();
      break;
    } catch (err) {
      if (err.code !== "EEXIST") {
        throw err;
      }
      if (live() || attempt > 1) {
        refuse(live());
      }
      const observedLockId = lstatFileId(lockPath);
      const seenSweeps = scanSweeps();
      let maxGen = -1;
      for (const s of seenSweeps) {
        if (sweepLive(s.path)) {
          refuse("");
        }
        if (s.gen > maxGen) maxGen = s.gen;
      }
      const nextGen = maxGen + 1;
      if (nextGen > MAX_SWEEP_GEN) {
        refuse("");
      }
      const mySweepPath = sweepPathFor(nextGen);
      try {
        sweepId = secureExclusiveCreate(mySweepPath, String(process.pid));
      } catch {
        refuse("");
      }
      try {
        const afterSweeps = scanSweeps();
        for (const s of afterSweeps) {
          if (s.gen > nextGen || s.gen < nextGen && sweepLive(s.path)) {
            refuse("");
          }
        }
        const currentLive = live();
        if (currentLive) {
          refuse(currentLive);
        }
        if (!observedLockId || lstatFileId(lockPath) !== observedLockId) {
          refuse(live());
        }
        for (const s of afterSweeps) {
          if (s.gen < nextGen) {
            rmObserved(s.path, s.id);
          }
        }
        rmObserved(lockPath, observedLockId);
      } finally {
        rmMine(mySweepPath, sweepId);
      }
    }
  }
  try {
    for (const name of readdirSync(dir)) {
      if (name.startsWith(TEMP_PREFIX)) {
        const p = join8(dir, name);
        const id = lstatFileId(p);
        if (id && !young(p)) rmObserved(p, id);
      } else if (parseSweepGen(name) !== null) {
        const p = join8(dir, name);
        const id = lstatFileId(p);
        if (id && !young(p) && !sweepLive(p)) rmObserved(p, id);
      }
    }
  } catch {
  }
  heldByProcess.add(lockPath);
  const heartbeat = setInterval(() => {
    try {
      const nextId = secureTouchIfId(lockPath, lockId);
      if (nextId !== null) lockId = nextId;
    } catch {
    }
  }, heartbeatIntervalMs);
  heartbeat.unref();
  let released = false;
  return {
    unlocked: void 0,
    release: () => {
      if (released) {
        return;
      }
      released = true;
      clearInterval(heartbeat);
      heldByProcess.delete(lockPath);
      rmMine(lockPath, lockId);
    }
  };
}

// src/core/account-id.ts
var ACCOUNT_ID_FILE = "account.json";
var MAX_ID_BYTES = 2048;
var NO_DIR = "Could not choose a data folder for this account.";
var normaliseEmail = (email) => email.trim().normalize("NFC").toLowerCase();
var withoutUserinfo = (t) => {
  try {
    const u = new URL(t), c = u.username + (u.password && ":" + u.password), o = t.replace(c + "@", "");
    if (!c) return t;
    u.username = u.password = "";
    t = u.href;
    if (new URL(o).href === t) t = o;
  } catch {
  }
  return t;
};
function identityOf(email, server) {
  return { email: normaliseEmail(email), server: server ? withoutUserinfo(server) : "default" };
}
function readAccountId(folder) {
  const p = path7.join(folder, ACCOUNT_ID_FILE);
  let raw;
  try {
    const st = fs6.lstatSync(p);
    if (!st.isFile()) return null;
    if (st.size > MAX_ID_BYTES) return {};
    const fd = secureOpenForRead(p);
    try {
      raw = fs6.readFileSync(fd, "utf8");
    } finally {
      fs6.closeSync(fd);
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
  if (!o.email || !o.server || /[\0-\x1f\x7f-\x9f]/.test(o.email + o.server)) return null;
  return o.email === normaliseEmail(o.email) ? { email: o.email, server: o.server } : null;
}
var sameIdentity = (a, b) => a?.email === b.email && withoutUserinfo(a.server) === b.server;
function recordedFolders(root, email, want) {
  const name = path7.basename(accountDir(root, email));
  try {
    return fs6.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory() && e.name.split("~")[0] === name).map((e) => path7.join(root, e.name)).filter((dir) => sameIdentity(readAccountId(dir), want)).sort();
  } catch {
    return [];
  }
}
function resolveAccountDir(root, email, server) {
  const want = identityOf(email, server);
  const found = recordedFolders(root, email, want), own = found.find((d) => fs6.existsSync(path7.join(d, "instance.lock")) || hasKept(d)) ?? found[0];
  if (own) return own;
  for (const dir of madeNames(root, email, want)) {
    const id = readAccountId(dir);
    if (!id || sameIdentity(id, want)) return dir;
  }
  throw Error(NO_DIR);
}
var madeNames = (root, email, want) => {
  const s = "~" + createHash2("sha256").update(want.email + "\n" + want.server).digest("hex").slice(0, 12), n = [accountDir(root, email)];
  while (n.length < 4) n.push(n[n.length - 1] + s);
  return n;
};
function renameOldFolders(root, email, server) {
  const want = identityOf(email, server), names = madeNames(root, email, want);
  for (const dir of recordedFolders(root, email, want)) {
    const to = names.find((n) => !fs6.lstatSync(n, { throwIfNoEntry: false }));
    if (names.includes(dir) || !to) continue;
    let lock;
    try {
      lock = acquireInstanceLock(dir);
    } catch {
      continue;
    }
    try {
      secureRename(dir, to);
      secureUnlink(path7.join(to, "instance.lock"));
    } catch {
    } finally {
      lock.release();
    }
  }
}
function writeAccountId(folder, id) {
  const text = JSON.stringify({ v: 1, email: id.email, server: id.server });
  if (Buffer.byteLength(text) > MAX_ID_BYTES) throw Error(NO_DIR);
  secureWriteFileSync(path7.join(folder, ACCOUNT_ID_FILE), text);
}
function recordAccountId(folder, email, server) {
  const want = identityOf(email, server), id = readAccountId(folder);
  if (id && !sameIdentity(id, want)) throw Error("This data folder belongs to another account.");
  for (const dir of [folder, ...recordedFolders(path7.dirname(folder), email, want)]) {
    if (readAccountId(dir)?.server === want.server) continue;
    const lock = dir === folder ? null : acquireInstanceLock(dir);
    try {
      writeAccountId(dir, want);
    } finally {
      lock?.release();
    }
  }
}
async function recordSavedAccountId(root) {
  const saved = await loadToken(root);
  if (!saved) return;
  renameOldFolders(root, saved.email, saved.server);
  let lock;
  let folder;
  try {
    folder = resolveAccountDir(root, saved.email, saved.server);
    if (!fs6.lstatSync(folder).isDirectory() || readAccountId(folder) !== null) return;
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

// src/cli/login-calls.ts
var auth = () => import("./chunks/auth-HTDPJ2BE.js");
function loginCalls(server, appId) {
  let opts;
  if (server) {
    const base = server.replace(/^ws/, "http");
    if (!isAllowed(base)) {
      const refuse = async () => {
        const { LOGIN_BASE_REFUSED } = await import("./chunks/net-messages-XNLIQZAU.js");
        throw new Error(LOGIN_BASE_REFUSED);
      };
      return { requestCode: refuse, completeLogin: refuse, passwordLogin: refuse };
    }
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
var import_react7 = __toESM(require_react(), 1);
var editOpenNow = false;
var isInlineEditOpen = () => editOpenNow;
function useInlineEditorState() {
  const [open2, setOpen] = (0, import_react7.useState)(false);
  const [base, setBase] = (0, import_react7.useState)("");
  const session = (0, import_react7.useRef)({ entry: null, stored: "" });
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
  (0, import_react7.useLayoutEffect)(() => {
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
var import_react18 = __toESM(require_react(), 1);

// src/tui/lazy-chunk.ts
var import_react8 = __toESM(require_react(), 1);
var IDLE = { mod: null, failed: false };
var FAILED = { mod: null, failed: true };
var noopSubscribe = () => () => {
};
function lazySlot(importer) {
  let state = IDLE;
  let pending = null;
  const load = () => {
    if (state.mod !== null) return Promise.resolve(state.mod);
    if (pending === null) {
      state = IDLE;
      let p;
      try {
        p = importer();
      } catch {
        state = FAILED;
        return Promise.resolve(null);
      }
      pending = p.then(
        (loaded) => {
          pending = null;
          state = { mod: loaded, failed: false };
          return loaded;
        },
        () => {
          pending = null;
          state = FAILED;
          return null;
        }
      );
    }
    return pending;
  };
  const subscribe = (listener2) => {
    let live = true;
    if (state.mod === null) {
      void load().then(() => {
        if (live) listener2();
      });
    }
    return () => {
      live = false;
      if (state === FAILED && pending === null) state = IDLE;
    };
  };
  return { read: () => state, load, subscribe };
}
function useLazyChunk(slot, active, opts) {
  const state = import_react8.default.useSyncExternalStore(
    active ? slot.subscribe : noopSubscribe,
    () => active ? slot.read() : IDLE
  );
  const loading = active && state.mod === null && !state.failed;
  const errHandler = (0, import_react8.useRef)(opts?.onError);
  errHandler.current = opts?.onError;
  useHoldInput(loading, {
    confirm: opts?.confirm,
    drop: state.mod === null,
    onCancel: opts?.onCancel
  });
  (0, import_react8.useEffect)(() => {
    if (active && state.failed) errHandler.current?.();
  }, [active, state.failed]);
  return state;
}

// src/tui/App.tsx
var import_react17 = __toESM(require_react(), 1);

// src/tui/BottomArea.tsx
var import_react11 = __toESM(require_react(), 1);
import { join as join10 } from "node:path";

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
  const shown = connected ? "connected" : word && word !== "connected" ? word : "offline";
  const parts = [
    { text: "[", role: theme.muted },
    { text: shown, role: connected ? theme.success : theme.error },
    { text: "]", role: theme.muted },
    { text: " " },
    { text: `${count} ${count === 1 ? "note" : "notes"}`, role: theme.muted }
  ];
  if (pending && pending > 0) parts.push({ text: ` ${pending} pending${connected ? "" : " (no sync)"}`, role: theme.warning });
  if (label) parts.push({ text: ` ${label}`, role: theme.warning });
  const dim = parts[0].role;
  const segs = [reason && { text: reason, role: theme.error }, synced && { text: synced, role: dim }];
  const room = () => width - parts.reduce((n, p) => n + p.text.length, 0) - segs.reduce((n, p) => n + (p ? p.text.length + 3 : 0), 0);
  if (room() < 0) segs[1] = void 0;
  if (room() < 0) segs[0] = void 0;
  for (const p of segs.reverse()) if (p) parts.splice(4, 0, p, { text: " \xB7 ", role: dim });
  const tag = statusTag();
  const gap = width - parts.reduce((n, p) => n + p.text.length, 0) - tag.length;
  if (tag && width >= 80 && gap >= 1) parts.push({ text: " ".repeat(gap) }, { text: tag });
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Box_default, { children: fit(parts, width).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Text, { ...p.role, children: p.text }, i)) });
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
import { existsSync as existsSync5 } from "node:fs";
var bsm = null;
var FAIL = "send to blog failed";
var gen2 = 0;
var bsr = import("./chunks/blog-status-BIAXU566.js").then(
  (m) => bsm = m,
  () => null
);
var bst = (dir, id) => bsm ? bsm.blogStatusLine(bsm.loadBlogSend(dir, id)) : null;
var ao = { s: 0, a: 0 };
var cell2 = {
  current: { blogSendAsk: null, setBlogSendAsk: () => void 0, closeBlogSend: () => void 0, blogOpen: false }
};
function useBlogSendAsk() {
  const c = cell2.current;
  return { ...c, blogOpen: !!ao.a && (c.blogOpen || reportAskOpen()), setBlogSendAsk: (v) => ao.a && cell2.current.setBlogSendAsk(v), closeBlogSend: () => ao.a && cell2.current.closeBlogSend() };
}
function useBlogSendAskState(noteId, content, setNotice, setNoticeError, owns) {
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
    if (next === "close") gen2 += 1;
    pending.current = next;
    setTick((t) => t + 1);
  };
  useReadGate({ confirm: phase?.kind === "send" || phase?.kind === "resend" });
  use_input_default((input, key) => {
    if (key.escape) gen2 += 1;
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
        return import("./chunks/blog-send-ABTA2HI3.js").then((m2) => m2.sendNoteToBlog({
          dir,
          noteId: askedId,
          content: captured,
          force,
          now: (/* @__PURE__ */ new Date()).toISOString()
        }));
      }).then(
        () => setNotice("draft sent to your blog"),
        (error) => {
          void import("./chunks/blog-send-ABTA2HI3.js").then(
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
    const configured = existsSync5(`${dir}/blog.json`);
    boundNoteIdRef.current = noteIdRef.current;
    ++gen2;
    if (!configured) return request3({ kind: "token", origin: blogOriginFromEnv(process.env) });
    opens.current.push({ t: gen2, dir, id: boundNoteIdRef.current });
    const apply4 = (m) => {
      const cur = opens.current.find((o) => o.t === gen2);
      opens.current = [];
      if (!cur) return;
      if (m === null) return setNoticeError(FAIL);
      request3({ kind: cur.id && m.loadBlogSend(cur.dir, cur.id) ? "resend" : "send" });
    };
    void bsr.then(apply4, () => apply4(null));
  };
  const closeBlogSend = () => request3("close");
  if (owns)
    cell2.current = {
      blogSendAsk: phase ? { onYes: () => void 0, onNo: closeBlogSend } : null,
      setBlogSendAsk,
      closeBlogSend,
      blogOpen: phase !== null
    };
  return { phase, request: request3 };
}

// src/tui/KeyHints.tsx
var import_react10 = __toESM(require_react(), 1);
var import_jsx_runtime5 = __toESM(require_jsx_runtime(), 1);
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
  const extra = context === "list" ? [{ key: "j/k", label: "Move" }, { key: "\u2190\u2192", label: "Panes" }] : context === "tags" ? [{ key: "Tab/\u2192", label: "Notes" }, { key: "\u2190", label: "Hide" }] : [];
  const hints = visibleHints([...withPin, ...extra], width);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Box_default, { children: hints.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_react10.default.Fragment, { children: [
    i > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Text, { children: "  " }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Text, { ...theme.accent, children: h.key }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(Text, { children: [
      " ",
      h.label
    ] })
  ] }, h.key)) });
}

// src/tui/BottomArea.tsx
var import_jsx_runtime6 = __toESM(require_jsx_runtime(), 1);
setExtraInk({ useStdin: use_stdin_default, useReadGate });
var tagEditorSlot = lazySlot(() => import("./chunks/TagEditor-65LVG2DZ.js").then((m) => m.TagEditor));
var promptSlot = lazySlot(() => import("./chunks/Prompt-NHBLAR3N.js"));
var blogDialogSlot = lazySlot(() => import("./chunks/blog-send-dialog-UTHYJNFO.js").then((m) => m.BlogSendDialog));
var itemAskRef = { current: { itemAsk: false, setItemAsk: () => {
}, itemIndex: 0 } };
function useItemAsk() {
  const c = itemAskRef.current;
  return { ...c, itemAsk: !!ao.a && c.itemAsk, setItemAsk: (v) => ao.a && itemAskRef.current.setItemAsk(v) };
}
var exportAskRef = { current: { exportAsk: false, setExportAsk: () => {
} } };
function useExportAsk() {
  return { exportAsk: !!ao.a && exportAskRef.current.exportAsk, setExportAsk: (v) => ao.a && exportAskRef.current.setExportAsk(v) };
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
  const [id] = (0, import_react11.useState)(() => ao.a = ++ao.s);
  const owns = id === ao.a;
  const [, setBlogTick] = (0, import_react11.useState)(0);
  (0, import_react11.useEffect)(() => {
    let live = true;
    ao.a ||= id;
    void bsr.then(() => live && setBlogTick((n) => n + 1), () => void 0);
    return () => {
      live = false;
      if (ao.a === id) ao.a = 0;
    };
  }, [id]);
  const blogLine = selectedEntry ? bst(dataRoot(), String(selectedEntry.id)) : null;
  const [itemAsk, setItemAsk] = (0, import_react11.useState)(false);
  if (owns)
    itemAskRef.current = { itemAsk, setItemAsk, itemIndex };
  const [exportAsk, setExportAsk] = (0, import_react11.useState)(false);
  if (owns)
    exportAskRef.current = { exportAsk, setExportAsk };
  const exportPathRef = (0, import_react11.useRef)(null);
  const { phase, request: request3 } = useBlogSendAskState(
    selectedEntry ? String(selectedEntry.id) : null,
    selectedEntry?.note.content ?? "",
    (message) => setNotice?.(message),
    (message) => setNoticeError?.(message),
    owns
  );
  const closeExport = () => {
    exportPathRef.current = null;
    setExportAsk(false);
    clearPromptNote();
  };
  const closePrompt = () => {
    if (tagDialog) setTagDialog(null);
    if (itemAsk) {
      clearPromptNote();
      setItemAsk(false);
    }
    if (exportAsk) closeExport();
    if (logoutAsk) setLogoutAsk(false);
    if (emptyAsk) setEmptyAsk(0);
  };
  const closeTagEditor = () => {
    clearPromptNote();
    setTagEditorOpen(false);
  };
  const promptOpen = Boolean(tagDialog || itemAsk || exportAsk || logoutAsk || emptyAsk);
  const confirmOpen = tagDialog?.kind === "delete" || logoutAsk && unsentCount(store) === 0 && keptElsewhere() === 0;
  const { mod: TagEditorView } = useLazyChunk(tagEditorSlot, tagEditorOpen, { onCancel: closeTagEditor, onError: () => {
    closeTagEditor();
    setNoticeError?.("Could not load tag editor; try again");
  } });
  const { mod: promptMod } = useLazyChunk(promptSlot, promptOpen, { confirm: confirmOpen, onCancel: closePrompt, onError: () => {
    closePrompt();
    setNoticeError?.("Could not load dialog; try again");
  } });
  const { mod: BlogDialogView } = useLazyChunk(blogDialogSlot, Boolean(phase), { confirm: phase?.kind === "send" || phase?.kind === "resend", onCancel: () => request3("close"), onError: () => {
    request3("close");
    setNoticeError?.("Could not load blog dialog; try again");
  } });
  const PromptView = promptMod?.Prompt;
  const ConfirmView = promptMod?.Confirm;
  const otherModalOpen = Boolean(searchOpen || tagEditorOpen || tagDialog || emptyAsk || logoutAsk || itemAsk || exportAsk || phase || inlineEditOpen);
  const { ask: reportAsk, fallback: reportFallback, crashNotice } = useReportAskState(owns, otherModalOpen, width, (m) => setNotice?.(m), (m) => setNoticeError?.(m));
  const logout3 = logoutHandlers(setLogoutAsk, onLogout);
  const emptyTrash2 = emptyTrashHandlers(store, setEmptyAsk);
  const rename = tagDialog?.kind === "rename" ? renameHandlers(store, tagDialog, setTagDialog) : null;
  const deleteTag = tagDialog?.kind === "delete" ? deleteTagHandlers(store, tagDialog, setTagDialog) : null;
  useListPaste(!(otherModalOpen || reportAsk), (m) => setNotice?.(m));
  const initialFor = (kind) => {
    if (kind === "rename") return sanitizeForTerminal(tagDialog.tagName);
    if (exportPathRef.current === null) {
      const base = exportFileName(selectedEntry?.note.content ?? "");
      exportPathRef.current = join10(documentsDir(), `${base}.md`);
    }
    return exportPathRef.current;
  };
  const finishExport = (entry, value) => {
    if (entry === null) setNotice?.(STALE_NOTICES.export);
    exportSelectedNote({ selectedEntry: entry, value, setNotice: (v) => setNotice?.(v), setNoticeError: (v) => setNoticeError?.(v) });
    closeExport();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(import_jsx_runtime6.Fragment, { children: tagEditorOpen ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
    TagEditorView ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      TagEditorView,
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
    ) : null,
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(KeyHints, { context: "editing", width })
  ] }) : tagDialog?.kind === "rename" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
    PromptView ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      PromptView,
      {
        label: "rename tag",
        initial: initialFor("rename"),
        onSubmit: rename.submit,
        onCancel: rename.cancel
      }
    ) : null,
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(KeyHints, { context: "editing", width })
  ] }) : tagDialog?.kind === "delete" ? ConfirmView ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    ConfirmView,
    {
      question: "delete tag " + sanitizeForTerminal(tagDialog.tagName) + "?",
      onYes: deleteTag.yes,
      onNo: deleteTag.no,
      destructive: true
    }
  ) : null : itemAsk ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
    PromptView ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      PromptView,
      {
        label: "new check item",
        initial: "",
        onSubmit: (value) => submitBoundItem({ store, selectedEntry, itemIndex, value, setNotice, close: () => setItemAsk(false) }),
        onCancel: () => {
          clearPromptNote();
          setItemAsk(false);
        }
      }
    ) : null,
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(KeyHints, { context: "editing", width })
  ] }) : exportAsk ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
    PromptView ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      PromptView,
      {
        label: "export",
        initial: initialFor("export"),
        onSubmit: (value) => finishExport(entryIfBound(selectedEntry), value),
        onCancel: closeExport,
        onKeep: () => finishExport(entryIfBound(selectedEntry), initialFor("export"))
      }
    ) : null,
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(KeyHints, { context: "editing", width })
  ] }) : phase ? BlogDialogView ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(BlogDialogView, { phase, setNoticeError: (message) => setNoticeError?.(message), request: request3 }) : null : reportAsk ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(ReportAskBar, { ask: reportAsk }) : reportFallback ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(ReportFallbackNotice, { info: reportFallback }) : logoutAsk ? unsentCount(store) > 0 || keptElsewhere() > 0 ? (() => {
    const unsynced = unsentCount(store);
    return PromptView ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      PromptView,
      {
        label: "log out: " + logoutWarning(unsynced, keptElsewhere()) + " Please type 'logout' to confirm",
        initial: "",
        onSubmit: logout3.submit,
        onCancel: logout3.no
      }
    ) : null;
  })() : ConfirmView ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    ConfirmView,
    {
      question: "log out and delete local data?",
      onYes: logout3.yes,
      onNo: logout3.no,
      destructive: true
    }
  ) : null : emptyAsk ? PromptView ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    PromptView,
    {
      label: "empty trash (" + emptyAsk + " notes) - type 'empty' to confirm",
      initial: "",
      onSubmit: emptyTrash2.submit,
      onCancel: emptyTrash2.no
    }
  ) : null : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
    blogLine ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Text, { children: blogLine }) : null,
    selectedEntry && (() => {
      const sl = sharedLine(selectedEntry.note);
      return sl ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Text, { children: sl }) : null;
    })(),
    selectedEntry && selectedEntry.note.systemTags?.includes("published") ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(Text, { children: [
      "published: " + (publishLink(selectedEntry.note) ?? "waiting for link"),
      copyResult?.noteId === selectedEntry.id ? copyResult.ok ? " (copied)" : " (copy failed)" : ""
    ] }) : null,
    crashNotice ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Text, { color: theme.warning.color, wrap: "truncate-end", children: sanitizeForTerminal(CRASH_NOTICE) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(KeyHints, { context: tagsFocused ? "tags" : inTrash ? "trash" : "list", width, pin: selectedEntry ? selectedEntry.note.systemTags.includes("pinned") ? "Unpin" : "Pin" : void 0 }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StatusBar, { connected, word, reason, synced, count: noteEntries.length, width, label: inTrash ? sortLabelStr && sortLabelStr !== "sort: modified" ? "trash  " + sortLabelStr : "trash" : sortLabelStr && sortLabelStr !== "sort: modified" ? sortLabelStr : void 0, pending })
  ] }) });
}

// src/tui/MainPanes.tsx
var import_react14 = __toESM(require_react(), 1);

// src/tui/TagPane.tsx
var import_jsx_runtime7 = __toESM(require_jsx_runtime(), 1);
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
  const content = /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(Box_default, { flexDirection: "column", width, height, children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(PaneHeading, { label: "Tags", focused, width: divider ? width - 1 : width }),
    labels.map((label, idx) => {
      const actualIndex = visibleStart + idx;
      const isSelected = actualIndex === selectedIndex;
      const isMore = idx === moreAboveSlot || idx === moreBelowSlot && idx !== moreAboveSlot;
      const isSystem = actualIndex === 0 || actualIndex === rows.length - 1 || trashRow && actualIndex === rows.length - 2;
      const labelStyle = isSelected ? focused ? { ...theme.selection, ...theme.accent } : theme.accent : isSystem && !isMore ? theme.muted : {};
      return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(Box_default, { children: [
        isMore ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Text, { children: "\xA0" }) : isSelected ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Text, { ...focused ? { ...theme.selection, ...theme.accent } : { bold: true }, children: ">" }) : actualIndex === 0 || actualIndex === rows.length - 1 || trashRow && actualIndex === rows.length - 2 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Text, { children: "\xB7" }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Text, { children: " " }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Text, { ...labelStyle, children: label.length > width - 2 ? label.slice(0, width - 3) + "\u2026" : label })
      ] }, actualIndex);
    })
  ] });
  if (divider) {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(Box_default, { flexDirection: "row", width, height, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Box_default, { flexDirection: "column", width: width - 1, height, children: content }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Divider, { height })
    ] });
  }
  return content;
}

// src/tui/NoteList.tsx
var import_react12 = __toESM(require_react(), 1);

// src/core/wrap.ts
var segmenter;
var getSegmenter = () => segmenter ??= new Intl.Segmenter("en", { granularity: "grapheme" });
function cellCut(text, w) {
  let cells = 0;
  for (const { segment, index } of getSegmenter().segment(text)) {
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
var segmenter2;
var getSegmenter2 = () => segmenter2 ??= new Intl.Segmenter("en", { granularity: "grapheme" });
function displayCells(s) {
  if (/^[\x20-\x7e]*$/.test(s)) return s.length;
  let cells = 0;
  for (const { segment } of getSegmenter2().segment(s)) cells += cellWidth(segment);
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
var import_jsx_runtime8 = __toESM(require_jsx_runtime(), 1);
function listColWidth(width) {
  return Math.min(Math.floor(width * 0.4), 60);
}
function isPinned(note) {
  return note.systemTags.length > 0 && note.systemTags.includes("pinned");
}
function isBoundary(notes2, i) {
  return i > 0 && isPinned(notes2[i - 1]) && !isPinned(notes2[i]);
}
function hasBoundary(notes2) {
  const len = notes2.length;
  if (len < 2) return false;
  const first = isPinned(notes2[0]);
  if (first && !isPinned(notes2[len - 1])) return true;
  let prev = first;
  for (let i = 1; i < len; i++) {
    const cur = isPinned(notes2[i]);
    if (prev && !cur) return true;
    prev = cur;
  }
  return false;
}
var NoteList = import_react12.default.memo(function NoteList2({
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
  const boundaryExists = (0, import_react12.useMemo)(() => hasBoundary(notes2), [notes2]);
  const labelExists = notes2.length > 0 && isPinned(notes2[0]);
  const visibleCount = Math.max(
    1,
    Math.floor((listHeight - (boundaryExists ? 1 : 0) - (labelExists ? 1 : 0)) / perNote)
  );
  const maxStart = Math.max(0, notes2.length - visibleCount);
  const visibleStart = Math.min(
    Math.max(0, selectedIndex - Math.floor(visibleCount / 2)),
    maxStart
  );
  const visibleEnd = Math.min(notes2.length, visibleStart + visibleCount);
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(Box_default, { flexDirection: "column", height: listHeight, width: colWidth, children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(PaneHeading, { label: "Notes", focused, width: colWidth }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Box_default, { flexDirection: "column", height: bodyHeight, children: notes2.slice(visibleStart, visibleEnd).map((note, idx) => {
      const actualIndex = visibleStart + idx;
      const isSelected = actualIndex === selectedIndex;
      const { title, marker, previewLines } = noteRow(note, colWidth, query);
      const lines = [];
      if (labelExists && actualIndex === 0) {
        lines.push(
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Text, { wrap: "truncate", ...theme.muted, children: "Pinned" }, "pinned-label")
        );
      }
      if (isBoundary(notes2, actualIndex)) {
        lines.push(
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Text, { wrap: "truncate", ...theme.muted, children: "\u2500".repeat(colWidth - 2) }, `rule-${idx}`)
        );
      }
      lines.push(
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(Box_default, { children: [
          isSelected && focused ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Text, { ...theme.selection, ...theme.accent, children: ">" }) : isSelected ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Text, { bold: true, ...theme.accent, children: ">" }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Text, { children: " " }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(Text, { ...isSelected && focused ? theme.selection : theme.heading, ...isSelected ? theme.accent : {}, children: [
            title,
            marker
          ] })
        ] }, `title-${idx}`)
      );
      for (let p = 0; p < previewLines.length; p++) {
        lines.push(
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Box_default, { marginLeft: 4, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Text, { ...theme.muted, children: previewLines[p] }) }, `preview-${idx}-${p}`)
        );
      }
      lines.push(/* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Text, { children: " " }, `blank-${idx}`));
      return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Box_default, { flexDirection: "column", children: lines }, idx);
    }) })
  ] });
});

// src/tui/Preview.tsx
var import_react13 = __toESM(require_react(), 1);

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
var MAYBE_MARKDOWN = /[\uE000-\uE008#*_`~[<>\n\r\u2028\u2029]|^\s*(?:[-+=]|\d+\.\s)/;
var HEADING_PREFIX = /^(#{1,6})\s/;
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
  if (raw.length === 0) return 0;
  const c = raw.charCodeAt(0);
  if (c !== 35 && (c < 57344 || c > 57352)) return 0;
  return HEADING_PREFIX.exec(raw.replace(OWN_SENTINELS, ""))?.[1].length ?? 0;
}
function markdownBodyLine(raw) {
  if (!MAYBE_MARKDOWN.test(raw)) {
    return { text: raw, isHeading: false, spans: [] };
  }
  const clean2 = raw.replace(OWN_SENTINELS, "");
  const isHeading = HEADING_PREFIX.test(clean2);
  const withoutHeading = isHeading ? clean2.replace(/^#{1,6}\s+/, "") : clean2;
  const masked = withoutHeading.replace(
    /^([-*])\s+\[([ xX])\]\s+/,
    (_match, _marker, state) => state === " " ? CHECK_EMPTY : CHECK_DONE
  ).replace(/^([-*])\s+/, BULLET).replace(/!\[([^\]]*)\]\([^)]*\)/g, (_match, alt) => IMG_OPEN + alt + IMG_CLOSE).replace(/\[([^\]]*)\]\([^)]*\)/g, (_match, label) => LINK_OPEN + label + LINK_CLOSE).replace(/`([^`]*)`/g, (_match, content) => CODE_OPEN + content + CODE_CLOSE);
  const stripped = (0, import_remove_markdown2.default)(masked);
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
  let hasAnySpan = false;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].spans.length > 0) {
      hasAnySpan = true;
      break;
    }
  }
  if (!hasAnySpan) {
    return rows.map(() => []);
  }
  const byLine = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const src = lines[row.line];
    if (!src || src.spans.length === 0) continue;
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
    const lineSpans = perLine.get(line);
    if (!lineSpans) return [];
    const index = next.get(line) ?? 0;
    next.set(line, index + 1);
    return lineSpans[index] ?? [];
  });
}

// src/tui/md-row.tsx
var import_jsx_runtime9 = __toESM(require_jsx_runtime(), 1);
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
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Text, { ...span.kind === "link" ? theme.link : theme.code, children: text.slice(span.start, span.end) }, pieces.length)
    );
    cursor = span.end;
  }
  pieces.push(text.slice(cursor));
  return pieces;
}
function MdRowText({ text, spans }) {
  const glyph = glyphOf(text);
  if (!glyph) return /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Text, { children: bodyPieces(text, spans, 0) });
  const glyphStyle = glyph.char === "\u2611" ? theme.success : theme.muted;
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Text, { children: " " }, "sp"),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Text, { ...glyphStyle, children: glyph.char }, "g"),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Text, { children: bodyPieces(text, spans, glyph.end) }, "b")
  ] });
}

// src/tui/Preview.tsx
var import_jsx_runtime10 = __toESM(require_jsx_runtime(), 1);
function previewColWidth(width) {
  return Math.min(Math.floor(width * 0.6) - 1, 100);
}
function isMarkdownNote(note) {
  return note.systemTags.includes("markdown");
}
var Preview = import_react13.default.memo(function Preview2({
  note,
  width,
  height,
  rendered = false,
  cursorLine,
  focused,
  inTrash = false
}) {
  const previewHeight = height - 2;
  const colWidth = previewColWidth(width);
  const cursorMode = typeof cursorLine === "number";
  const prepared = (0, import_react13.useMemo)(() => {
    if (!note) return null;
    const title2 = sanitizeForTerminal(note_utils_default(note).title);
    const content = sanitizeForTerminal(note.content || "");
    let displayContent;
    let processedLines = [];
    let levels2 = [];
    if (cursorMode) {
      displayContent = content;
    } else if (rendered && isMarkdownNote(note)) {
      const raw = content.split("\n");
      processedLines = raw.map(markdownBodyLine);
      levels2 = raw.map(headingLevel);
      displayContent = processedLines.map((p) => p.text).join("\n");
    } else {
      displayContent = content;
    }
    let bodyContent;
    let bodyLines = [];
    if (!cursorMode) {
      const nl = displayContent.indexOf("\n");
      const firstLine = nl === -1 ? displayContent : displayContent.slice(0, nl);
      if (firstLine === title2) {
        bodyContent = nl === -1 ? "" : displayContent.slice(nl + 1);
        bodyLines = processedLines.length > 1 ? processedLines.slice(1) : [];
        levels2 = levels2.slice(1);
      } else {
        bodyContent = displayContent;
        bodyLines = processedLines;
      }
    } else {
      bodyContent = displayContent;
      bodyLines = processedLines;
    }
    const bodyHeadingFlags2 = bodyLines.map((p) => p.isHeading);
    const rows2 = wrapLines(bodyContent, colWidth);
    const isRenderedMarkdown = processedLines.length > 0;
    const rowSpansByRow2 = isRenderedMarkdown ? bodyRowSpans(bodyLines, rows2).map(
      (spans, i) => bodyHeadingFlags2[rows2[i].line] ? [] : spans
    ) : [];
    const shownTags2 = note.tags.filter((t) => !is_email_tag_default(t)).map((t) => sanitizeForTerminal(t));
    return { title: title2, levels: levels2, bodyHeadingFlags: bodyHeadingFlags2, rows: rows2, rowSpansByRow: rowSpansByRow2, shownTags: shownTags2 };
  }, [note, colWidth, rendered, cursorMode]);
  if (!prepared) {
    return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(Box_default, { flexDirection: "row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Divider, { height: previewHeight }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
        Box_default,
        {
          flexDirection: "column",
          height: previewHeight,
          width: colWidth,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(PaneHeading, { label: "Preview", focused, width: colWidth }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Box_default, { flexDirection: "column", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Text, { children: "Select a note to preview" }) })
          ]
        }
      )
    ] });
  }
  const { title, levels, bodyHeadingFlags, rows, rowSpansByRow, shownTags } = prepared;
  let cursorRowIndex = null;
  if (cursorMode) {
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].line === cursorLine) {
        cursorRowIndex = i;
        break;
      }
    }
  }
  const avail = shownTags.length > 0 ? previewHeight - 3 : previewHeight - 2;
  const start2 = cursorRowIndex !== null && cursorRowIndex >= avail ? cursorRowIndex - avail + 1 : 0;
  const visibleRows = rows.slice(start2, start2 + avail);
  const titleText = /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(PaneHeading, { label: "Preview: " + title, focused, width: colWidth });
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(Box_default, { flexDirection: "row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Divider, { height: previewHeight }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
      Box_default,
      {
        flexDirection: "column",
        height: previewHeight,
        width: colWidth,
        children: [
          titleText,
          shownTags.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Text, { children: shownTags.map((t) => "#" + t).join(" ") }) : null,
          inTrash ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Text, { children: " " }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(Text, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Text, { ...theme.accent, children: "g" }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Text, { ...theme.muted, children: " add tag" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Box_default, { flexDirection: "column", children: visibleRows.map((row, idx) => {
            const gutter = cursorRowIndex !== null ? row.line === cursorLine ? ">" : " " : "";
            const rowText = row.text || " ";
            const isHeading = bodyHeadingFlags[row.line] ?? false;
            const level = levels[row.line] ?? 0;
            const spans = rowSpansByRow[start2 + idx] ?? [];
            return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
              Text,
              {
                bold: isHeading,
                ...isHeading ? headingStyle(level) : {},
                wrap: "truncate",
                children: [
                  gutter,
                  /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(MdRowText, { text: rowText, spans })
                ]
              },
              idx
            );
          }) })
        ]
      }
    )
  ] });
});

// src/tui/MainPanes.tsx
var import_jsx_runtime11 = __toESM(require_jsx_runtime(), 1);
var historySlot = lazySlot(() => import("./chunks/History-XBYBEJRL.js").then((m) => m.History));
var inlineEditorSlot = lazySlot(() => import("./chunks/InlineEditor-PDEGELIM.js").then((m) => m.InlineEditor));
var PANE_KEYS = ["store", "width", "height", "tagsOpen", "tagsFocused", "tagIndex", "rendered", "searchOpen", "selectedNote", "reading", "noteFocused", "cursorLine"];
var VIEW_KEYS = ["noteEntries", "selectedIndex", "tagNames", "query", "collection"];
var sameMainPanesProps = (a, b) => !a.historyOpen && !b.historyOpen && !a.inlineEditOpen && !b.inlineEditOpen && PANE_KEYS.every((k) => a[k] === b[k]) && VIEW_KEYS.every((k) => a.view[k] === b.view[k]);
var MainPanes = import_react14.default.memo(function MainPanes2({
  store,
  view,
  width,
  height: rawHeight,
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
  const effectiveNoteFocused = noteFocused && !searchOpen;
  syncNoteFocus(store, effectiveNoteFocused);
  (0, import_react14.useEffect)(() => () => clearSyncedNoteFocus(store), [store]);
  (0, import_react14.useEffect)(() => {
    syncNoteFocus(store, effectiveNoteFocused);
    if (searchOpen && noteFocused) clearNoteFocusForStore(store);
  }, [store, searchOpen, noteFocused, effectiveNoteFocused]);
  const { noteEntries, selectedIndex, tagNames, query, collection: collection2 } = view;
  const notes2 = (0, import_react14.useMemo)(() => noteEntries.map((e) => e.note), [noteEntries]);
  const selectedId = noteEntries[selectedIndex]?.id ?? null;
  const revisions = historyOpen && selectedId ? revisionsOf(store.getState(), selectedId) : [];
  const previewNote = historyOpen ? revisions[historyIndex]?.note ?? selectedNote : selectedNote;
  const layout = paneLayout(width, tagsOpen, tagsFocused, reading || effectiveNoteFocused && !historyOpen);
  const { mod: HistoryView } = useLazyChunk(historySlot, historyOpen, {
    onCancel: closeHistory,
    onError: () => {
      closeHistory();
      publishProblem("Could not load history; try again");
    }
  });
  const { mod: InlineEditor } = useLazyChunk(inlineEditorSlot, inlineEditOpen, {
    onCancel: onCloseEdit,
    onError: () => {
      onCloseEdit();
      publishProblem("Could not load inline editor; try again");
    }
  });
  const reportExtra = useReportFooterExtra();
  const height = reportExtra > 0 ? Math.max(8, rawHeight - reportExtra) : rawHeight;
  const paneH = layout.tagsWidth > 0 ? height - 2 : height - 1;
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(import_jsx_runtime11.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(Box_default, { flexDirection: "row", children: [
      layout.tagsWidth > 0 ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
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
      layout.listWidthProp > 0 ? historyOpen ? HistoryView ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        HistoryView,
        {
          rows: revisions.map(revisionLabel),
          selectedIndex: historyIndex,
          loading: revisions.length === 0,
          width: layout.listWidthProp,
          height: paneH
        }
      ) : null : /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        NoteList,
        {
          notes: notes2,
          selectedIndex,
          width: layout.listWidthProp,
          height: paneH,
          query,
          focused: !tagsFocused && !effectiveNoteFocused
        }
      ) : null,
      layout.previewWidthProp > 0 ? inlineEditOpen ? InlineEditor ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(InlineEditor, { note: previewNote, width: layout.previewWidthProp, height: paneH, base: inlineEditBase, onClose: onCloseEdit, onSave: onSaveEdit }) : null : /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Preview, { note: previewNote, width: layout.previewWidthProp, height: paneH, rendered, cursorLine: tagsFocused ? null : cursorLine, focused: effectiveNoteFocused && !tagsFocused, inTrash: collection2.type === "trash" }) : null
    ] }),
    tagsFocused ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Text, { children: "focus: tags" }) : effectiveNoteFocused ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Text, { children: "focus: preview" }) : searchOpen || query !== "" ? (() => {
      const full = "search: " + sanitizeForTerminal(query);
      const shown = full.length > width - 2 ? full.slice(0, width - 4) + ".." : full;
      return /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Text, { bold: true, inverse: searchOpen, children: shown });
    })() : collection2.type === "tag" ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Text, { children: "tag: " + sanitizeForTerminal(collection2.tagName ?? "") }) : collection2.type === "untagged" ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Text, { children: "filter: untagged" }) : null
  ] });
}, sameMainPanesProps);

// src/tui/useAppState.ts
var import_react15 = __toESM(require_react(), 1);

// src/tui/app-model.ts
var collatorCompare;
function sortBucket(list, sortType2, sortReversed2) {
  if (list.length <= 1) return list;
  if (sortType2 === "alphabetical") {
    const compare = collatorCompare ??= new Intl.Collator().compare;
    const keyed = new Array(list.length);
    for (let i = 0; i < list.length; i++) {
      const entry = list[i];
      keyed[i] = { entry, title: noteTitleAndPreview(entry.note).title };
    }
    keyed.sort((a, b) => {
      const cmp = compare(a.title, b.title);
      if (cmp === 0) return compare(a.entry.id, b.entry.id);
      return sortReversed2 ? -cmp : cmp;
    });
    for (let i = 0; i < keyed.length; i++) {
      list[i] = keyed[i].entry;
    }
    return list;
  }
  const isCreation = sortType2 === "creationDate";
  list.sort((a, b) => {
    const comparison = isCreation ? b.note.creationDate - a.note.creationDate : b.note.modificationDate - a.note.modificationDate;
    if (comparison === 0) {
      return a.id.localeCompare(b.id);
    }
    return sortReversed2 ? -comparison : comparison;
  });
  return list;
}
function sortEntries(entries, sortType2, sortReversed2, inTrash) {
  const pinned = [];
  const plain = [];
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (Boolean(entry.note.deleted) !== inTrash) continue;
    if (entry.note.systemTags.includes("pinned")) {
      pinned.push(entry);
    } else {
      plain.push(entry);
    }
  }
  sortBucket(pinned, sortType2, sortReversed2);
  sortBucket(plain, sortType2, sortReversed2);
  if (pinned.length === 0) return plain;
  if (plain.length === 0) return pinned;
  return pinned.concat(plain);
}

// src/core/search.ts
var TAG_TOKEN_PATTERN = /(?:\btag:)([^\s,]+)/g;
var UNTAGGED_HASH = "untagged";
function parseQuery(query) {
  const tags2 = /* @__PURE__ */ new Set();
  const terms = getTerms(query).map((t) => t.toLocaleLowerCase());
  for (const match of query.matchAll(TAG_TOKEN_PATTERN)) {
    tags2.add(tagHashOf(match[1]));
  }
  return { terms, tags: tags2 };
}
function matchParsed(note, parsed) {
  if (parsed.tags.size > 0) {
    if (parsed.tags.has(UNTAGGED_HASH)) {
      if (note.tags.length !== 0) {
        return false;
      }
    } else {
      const noteTags2 = note.tags;
      if (noteTags2.length === 0) {
        return false;
      }
      for (const tagHash of parsed.tags) {
        let matches = false;
        for (let i = 0; i < noteTags2.length; i++) {
          if (tagHashOf(noteTags2[i]) === tagHash) {
            matches = true;
            break;
          }
        }
        if (!matches) {
          return false;
        }
      }
    }
  }
  if (parsed.terms.length > 0) {
    const contentLower = (note.content ?? "").toLocaleLowerCase();
    for (let i = 0; i < parsed.terms.length; i++) {
      if (!contentLower.includes(parsed.terms[i])) {
        return false;
      }
    }
  }
  return true;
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
function syncClock(current, show, now = Date.now) {
  let at = null;
  const update = () => {
    if (current()) at = now();
    show(syncedText(at, now()));
  };
  const tick = setInterval(update, TICK_MS);
  tick.unref();
  return { update, stop: () => clearInterval(tick) };
}

// src/tui/useAppState.ts
var keepStr = (a, b) => a === b || a.length === b.length && a.every((v, i) => v === b[i]) ? a : b;
var keepEnt = (a, b) => a === b || a.length === b.length && a.every((v, i) => v.id === b[i].id && v.note === b[i].note) ? a : b;
function readSnapshot(store, refs) {
  const state = store.getState();
  const inTrash = state.ui.collection.type === "trash";
  const { notes: notes2 } = state.data;
  const { sortType: sortType2, sortReversed: sortReversed2 } = state.settings;
  let sc = refs.sort;
  if (!sc || sc.key[0] !== notes2 || sc.key[1] !== sortType2 || sc.key[2] !== sortReversed2 || sc.key[3] !== inTrash) {
    const all = [];
    for (const [id, note] of notes2) all.push({ id, note });
    sc = { key: [notes2, sortType2, sortReversed2, inTrash], sorted: sortEntries(all, sortType2, sortReversed2, inTrash) };
    refs.sort = sc;
  }
  const q = state.ui.searchQuery;
  const col = state.ui.collection;
  let fc = refs.filter;
  if (!fc || fc.sorted !== sc.sorted || fc.q !== q || fc.col !== col) {
    let filtered = sc.sorted;
    if (q) {
      const parsed = parseQuery(q);
      filtered = sc.sorted.filter((e) => matchParsed(e.note, parsed));
    }
    if (col.type !== "all" && col.type !== "trash" && !(col.type === "tag" && q !== "")) {
      filtered = filtered.filter((e) => inCollection(e.note, col, q !== ""));
    }
    fc = { sorted: sc.sorted, q, col, filtered };
    refs.filter = fc;
  }
  const prev = refs.derived;
  const noteEntries = prev ? keepEnt(prev.noteEntries, fc.filtered) : fc.filtered;
  let allTagNames = prev?.allTagNames;
  let tagNames = prev?.tagNames;
  if (!prev || state.data.tags !== refs.tags) {
    refs.tags = state.data.tags;
    const nextAll = [...state.data.tags.values()].map((t) => t.name);
    const nextRows = tagRowsStored(state.data.tags);
    allTagNames = prev ? keepStr(prev.allTagNames, nextAll) : nextAll;
    tagNames = prev ? keepStr(prev.tagNames, nextRows) : nextRows;
  }
  const failure2 = connectFailure();
  const socketOpen = hasOpenSocket();
  const word = connectionWord(state.simperium, socketOpen, failure2 !== null);
  const reason = offlineReason(word, failure2);
  const pending = unsentCount(store);
  const sortLabelStr = sortLabel(state);
  const cand = {
    noteEntries,
    connected: state.simperium.connected,
    word,
    reason,
    pending,
    allTagNames,
    tagNames,
    collection: col,
    inTrash,
    sortLabelStr,
    revisions: state.data.noteRevisions
  };
  const next = prev && Object.keys(cand).every((k) => cand[k] === prev[k]) ? prev : cand;
  refs.derived = next;
  return { state, derived: next, failure: failure2, socketOpen };
}
function useAppState(store) {
  const cachesRef = (0, import_react15.useRef)({ sort: null, filter: null, tags: null, derived: null });
  const selectedIdRef = (0, import_react15.useRef)(null);
  const openedRef = (0, import_react15.useRef)(null);
  const listRef = (0, import_react15.useRef)([]);
  const [derived, setDerived] = (0, import_react15.useState)({
    noteEntries: [],
    connected: false,
    word: "connecting",
    reason: void 0,
    pending: 0,
    allTagNames: [],
    tagNames: [],
    collection: { type: "all" },
    inTrash: false,
    sortLabelStr: "",
    revisions: store.getState().data.noteRevisions
  });
  const [selectedIndex, setSelectedIndexRaw] = (0, import_react15.useState)(0);
  const followRef = (0, import_react15.useRef)(false);
  const indexRef = (0, import_react15.useRef)(selectedIndex);
  indexRef.current = selectedIndex;
  const setSelectedIndex = (0, import_react15.useCallback)((i) => {
    followRef.current = true;
    setSelectedIndexRaw(i);
  }, []);
  const [query, setQuery] = (0, import_react15.useState)("");
  const [synced, setSynced] = (0, import_react15.useState)(void 0);
  const externalSelectRef = (0, import_react15.useRef)(null);
  (0, import_react15.useEffect)(() => {
    if (externalSelectRef.current !== null) return;
    if (!followRef.current) return;
    selectedIdRef.current = derived.noteEntries[selectedIndex]?.id ?? null;
  }, [derived.noteEntries, selectedIndex]);
  (0, import_react15.useEffect)(() => {
    let live = true;
    const clock = syncClock(() => {
      return store.getState().simperium.connected && unsentCount(store) === 0;
    }, setSynced);
    const NOTES_COALESCE_MS = 32;
    let lastState = null;
    let lastSeenNotes = null;
    let lastPending = -1;
    let lastNotesRenderAt = 0;
    let burstTimer = null;
    const render = () => {
      if (burstTimer !== null) {
        clearTimeout(burstTimer);
        burstTimer = null;
      }
      const prevNotes = lastState?.data.notes;
      const { state, derived: next } = readSnapshot(store, cachesRef.current);
      if (state.data.notes !== prevNotes) lastNotesRenderAt = Date.now();
      lastState = state;
      lastSeenNotes = state.data.notes;
      lastPending = next.pending;
      const filtered = next.noteEntries;
      setQuery(state.ui.searchQuery);
      listRef.current = filtered;
      const opened = state.ui.openedNote;
      if (opened !== openedRef.current) {
        openedRef.current = opened;
        if (opened && filtered.some((e) => e.id === opened)) selectedIdRef.current = opened;
      }
      const ext = externalSelectRef.current;
      if (ext) {
        const at = filtered.findIndex((e) => e.id === ext);
        if (at >= 0) {
          selectedIdRef.current = ext;
          setSelectedIndexRaw(at);
          externalSelectRef.current = null;
        }
      } else {
        const at = selectedIdRef.current !== null ? filtered.findIndex((e) => e.id === selectedIdRef.current) : -1;
        if (at >= 0) setSelectedIndexRaw(at);
        else setSelectedIndexRaw((i) => Math.max(0, Math.min(i, filtered.length - 1)));
      }
      clock.update();
      setDerived(next);
    };
    const onStoreChange = () => {
      const state = store.getState();
      const prev = lastState;
      const notesChanged = state.data.notes !== lastSeenNotes;
      lastSeenNotes = state.data.notes;
      if (prev !== null && notesChanged && state.ui === prev.ui && state.settings === prev.settings && state.simperium === prev.simperium && state.data.tags === prev.data.tags && state.data.noteRevisions === prev.data.noteRevisions && unsentCount(store) === lastPending) {
        if (burstTimer !== null) return;
        if (Date.now() - lastNotesRenderAt < NOTES_COALESCE_MS) {
          burstTimer = setTimeout(render, NOTES_COALESCE_MS);
          return;
        }
      }
      render();
    };
    render();
    const unsubscribe = store.subscribe(onStoreChange);
    void whenFirstCatchUpApplied(store.client, "note").then(() => {
      if (!live) return;
      if (burstTimer !== null) render();
      if (followRef.current) return;
      followRef.current = true;
      if (externalSelectRef.current === null) selectedIdRef.current = listRef.current[Math.min(indexRef.current, listRef.current.length - 1)]?.id ?? null;
    });
    return () => {
      live = false;
      if (burstTimer !== null) clearTimeout(burstTimer);
      unsubscribe();
      clock.stop();
    };
  }, [store]);
  const setExternalSelect = (id) => {
    externalSelectRef.current = id;
    if (id !== null) followRef.current = true;
  };
  const followStarted = () => {
    if (followRef.current) return true;
    const buckets = (store.client ?? {}).buckets ?? [];
    return !buckets.find((b) => b?.name === "note")?.channel;
  };
  return { ...derived, selectedIndex, setSelectedIndex, setExternalSelect, followStarted, synced, query, setQuery };
}
function noteKeyOrNotice(input, id, state, setNotice) {
  if (input === "d" && !id) setNotice("Nothing selected");
  return noteKeyAction(input, id, state);
}

// src/tui/notice.ts
var import_react16 = __toESM(require_react(), 1);
function useNotice() {
  const [notice, setNoticeState] = (0, import_react16.useState)(() => {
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
  (0, import_react16.useEffect)(() => {
    const offUpdate = onUpdate(
      (u) => setNoticeState({ message: updateMessage(u), isError: false, isUpdate: true })
    );
    const offProblem = onProblem((message, info, cleared) => {
      if (cleared) {
        if (!message) {
          setNoticeState(null);
          return;
        }
        setNoticeState((n) => n && !n.isUpdate && n.message === message ? null : n);
        return;
      }
      setNoticeState({ message, isError: !info });
    });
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
    return theme.error.color;
  }
  return notice.isUpdate ? theme.warning.color : theme.success.color;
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
var import_jsx_runtime12 = __toESM(require_jsx_runtime(), 1);
var HelpView = null;
var loadHelp = () => import("./chunks/Help-VDYEF7IA.js").then((m) => HelpView = m.Help);
var onHelp = (f) => {
  let live = true;
  void loadHelp().then(() => {
    if (live) f();
  });
  return () => {
    live = false;
  };
};
setInk({ Box: Box_default, Text, useInput: use_input_default, useIsScreenReaderEnabled: use_is_screen_reader_enabled_default });
function App({ store, width, height, onQuit, onLogout, runEditor, onForceSync, copyText, startNew }) {
  const { exit, suspendTerminal } = use_app_default();
  const { setRawMode } = use_stdin_default();
  const view = useAppState(store);
  const { noteEntries, selectedIndex, setSelectedIndex, pending, word, allTagNames, query, setQuery, tagNames, collection: collection2, inTrash, sortLabelStr } = view;
  const [rendered, setRendered] = (0, import_react17.useState)(false);
  const [helpOpen, setHelpOpen] = (0, import_react17.useState)(false);
  const Help = import_react17.default.useSyncExternalStore(onHelp, () => HelpView);
  const [tagEditorOpen, setTagEditorOpen] = (0, import_react17.useState)(false);
  const [logoutAsk, setLogoutAsk] = (0, import_react17.useState)(false);
  const [searchOpen, setSearchOpen] = (0, import_react17.useState)(false);
  const [tagsOpen, setTagsOpen] = (0, import_react17.useState)(false);
  const [tagsFocused, setTagsFocused] = (0, import_react17.useState)(false);
  const [noteFocused, setNoteFocused] = (0, import_react17.useState)(false);
  const [itemIndex, setItemIndex] = (0, import_react17.useState)(0);
  const [tagIndex, setTagIndex] = (0, import_react17.useState)(0);
  const [tagDialog, setTagDialog] = (0, import_react17.useState)(null);
  const [emptyAsk, setEmptyAsk] = (0, import_react17.useState)(0);
  const [copyResult, setCopyResult] = (0, import_react17.useState)(null);
  const [historyOpen, setHistoryOpen] = (0, import_react17.useState)(false);
  const [historyIndex, setHistoryIndex] = (0, import_react17.useState)(0);
  const [reading, setReading] = (0, import_react17.useState)(false);
  const { itemAsk, setItemAsk } = useItemAsk();
  const { exportAsk, setExportAsk } = useExportAsk();
  const { setBlogSendAsk } = useBlogSendAsk();
  const { open: inlineEditOpen, base: inlineEditBase, session: inlineSession, openEdit: openInlineEdit, openNew: openInlineNew, closeEdit: closeInlineEdit } = useInlineEditorState();
  const { notice, setNotice, setNoticeError, clearNotice } = useNotice();
  const [syncedAt, setSyncedAt] = (0, import_react17.useState)(null);
  const syncedTimerRef = (0, import_react17.useRef)(null);
  const tagsAutoOpenedRef = (0, import_react17.useRef)(false);
  useAppEffects(width, tagNames.length, setTagsOpen, syncedTimerRef, () => handleKey("n", EXTERNAL_KEY), startNew);
  const handleKey = (input, key) => {
    if (!view.followStarted() && input.length === 1 && "duDpPm".includes(input)) return;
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
  const starPane = useStarHost(() => import("./chunks/StarPrompt-AGK4X7VI.js"), () => ({ message: notice?.message, pending, word, busy: entry() !== null || helpOpen || historyOpen, setNotice }));
  use_input_default((input, key) => {
    for (const ch of splitPastedInput(input) ?? [input]) handleKey(ch, key);
  }, { isActive: emptyAsk === 0 });
  const listCount = import_react17.default.useMemo(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Box_default, { flexDirection: "column", height, children: helpOpen ? Help ? /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Help, { width, height, editor: selectEditor(process.env) }) : null : /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(import_jsx_runtime12.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(UpdateAsk, { entry, quit: () => onQuit ? onQuit() : exit() }),
    starPane,
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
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
    notice ? /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Text, { color: noticeColor(notice), wrap: "truncate-end", children: sanitizeForTerminal(notice.message) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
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
var import_jsx_runtime13 = __toESM(require_jsx_runtime(), 1);
function HeaderBar() {
  if (use_is_screen_reader_enabled_default()) return /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Text, { children: "snote" });
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(Text, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Text, { ...theme.accent, children: ">_" }),
    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Text, { bold: true, children: " snote" })
  ] });
}

// src/tui/Root.tsx
var import_jsx_runtime14 = __toESM(require_jsx_runtime(), 1);
setExtraInk({ useStdin: use_stdin_default, useReadGate });
var loginSlot = lazySlot(() => import("./chunks/Login-SE4QS5W4.js").then((m) => m.Login));
var keptServer = (server) => server === void 0 || server === "" ? server : identityOf("", server).server;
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
function Root(props) {
  const [phase, setPhase] = (0, import_react18.useState)("loading");
  const [store, setStore] = (0, import_react18.useState)(null);
  const [error, setError] = (0, import_react18.useState)("");
  const [forced, setForced] = (0, import_react18.useState)(null);
  const userLogoutRef = (0, import_react18.useRef)(false);
  const [lockMessage, setLockMessage] = (0, import_react18.useState)(null);
  const [size, setSize] = (0, import_react18.useState)({
    width: props.width,
    height: props.height
  });
  const { mod: LoginView, failed: loginFailed } = useLazyChunk(loginSlot, phase === "login");
  const { stdout } = use_stdout_default();
  const { exit } = use_app_default();
  const tooSmall = size.width < MIN_W || size.height < MIN_H;
  const roomy = (0, import_react18.useRef)(size);
  if (!tooSmall) roomy.current = size;
  const quitRef = (0, import_react18.useRef)(() => {
  });
  quitRef.current = props.onQuit ?? exit;
  useReadGate({
    onCtrlC: () => quitRef.current(),
    // Ctrl+C quits only as a read of its own
    whileSmall: tooSmall ? (input) => {
      if (input === "q" && !isInlineEditOpen()) quitRef.current();
    } : void 0
  });
  use_input_default(
    (input, key) => {
      if (input === "q" || key.escape) quitRef.current();
    },
    { isActive: phase === "login" && loginFailed }
  );
  (0, import_react18.useEffect)(() => {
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
  (0, import_react18.useEffect)(() => {
    let cancelled = false;
    loadToken(props.dataDir).then((auth2) => {
      if (cancelled) return;
      if (auth2 !== null && auth2.server !== keptServer(auth2.server)) void saveToken(props.dataDir, { ...auth2, server: keptServer(auth2.server) }).catch(() => void 0);
      if (auth2 === null || keptServer(auth2.server) !== keptServer(props.server)) {
        setPhase("login");
      } else {
        let made = null;
        const onLogout = () => {
          endSyncClient(made);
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
  const handleLogout = (0, import_react18.useCallback)(() => {
    logoutShown(props.dataDir, setError);
    setStore(null);
    setPhase("login");
  }, [props.dataDir]);
  const onLoggedIn = (0, import_react18.useCallback)(
    async (auth2) => {
      try {
        await saveToken(props.dataDir, { ...auth2, server: keptServer(props.server) });
        userLogoutRef.current = false;
        setError("");
        setForced(null);
        clearProblem();
        let made = null;
        const onLogout = () => {
          endSyncClient(made);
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
    screen = /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(Box_default, { flexDirection: "column", children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Text, { children: "Loading..." }),
      lockMessage ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Text, { ...theme.error, children: sanitizeForTerminal(lockMessage) }) : null
    ] });
  } else if (phase === "login") {
    screen = /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(Box_default, { flexDirection: "column", children: [
      LoginView ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
        LoginView,
        {
          width: roomy.current.width,
          height: roomy.current.height,
          requestCode: props.requestCode,
          completeLogin: props.completeLogin,
          passwordLogin: props.passwordLogin,
          onLoggedIn
        }
      ) : loginFailed ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Text, { ...theme.error, children: "Could not load login screen. Press q or Esc to quit." }) : null,
      error ? /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(Text, { ...theme.error, children: [
        "Error: ",
        sanitizeForTerminal(error)
      ] }) : null,
      forced ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Text, { children: forced }) : null
    ] });
  } else {
    const header = roomy.current.height >= 8;
    screen = /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(Box_default, { flexDirection: "column", children: [
      header ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(HeaderBar, {}) : null,
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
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
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(Box_default, { flexDirection: "column", children: [
    tooSmall ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Box_default, { flexDirection: "column", children: smallLines(size.width, size.height).map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Text, { children: l }, i)) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Box_default, { display: tooSmall ? "none" : "flex", flexDirection: "column", children: screen })
  ] });
}

// src/core/quit-target.ts
function quitTarget() {
  let current;
  return {
    current: () => current,
    track(onLogout) {
      let mine;
      return {
        onLogout: () => {
          if (mine !== void 0 && current === mine) current = void 0;
          onLogout();
        },
        bind: (store) => {
          mine = store;
          current = store;
        }
      };
    }
  };
}

// src/cli/main.tsx
function buildStore(opts, auth2, onLogout, h = {}) {
  const startNotices = { aside: "", drafts: "", lock: "" };
  const startNotice = (kind, text) => {
    startNotices[kind] = text;
    publishInfo([startNotices.aside, startNotices.drafts, startNotices.lock].filter((t) => t !== "").join(". ").replaceAll(".. ", ". "));
  };
  const instanceLock = acquireInstanceLock(opts.dataDir);
  let saving = true;
  let ownEchoes, startSaving, stopUnsynced, stopStatus, stopNewRequests, stopUpdateAsks, stopDrafts;
  h.stopSaving = (failed) => {
    saving = false;
    const saved = startSaving?.(failed);
    stopUnsynced?.();
    ownEchoes?.stop();
    stopStatus?.(failed);
    if (opts.statusDir && !failed) clearUpdateStatusFile(opts.statusDir);
    stopDrafts?.();
    stopNewRequests?.();
    stopUpdateAsks?.();
    instanceLock.release();
    return saved;
  };
  if (instanceLock.unlocked) startNotice("lock", UNLOCKED_NOTICE[instanceLock.unlocked]);
  sweepStaleTemps(opts.dataDir);
  let noteGhosts;
  const unsynced = loadUnsynced(opts.dataDir);
  const loadedState = loadState(opts.dataDir);
  const savedNotes = loadUnsyncedNotes(opts.dataDir);
  const basisState = loadedState ?? (Object.keys(savedNotes).length > 0 ? { data: { notes: /* @__PURE__ */ new Map() } } : void 0);
  const preloadedState = dropTombstonedNotes(opts.dataDir, overlayUnsyncedNotes(basisState, unsynced, savedNotes));
  const store = h.store = makeStore({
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
        h.stopSaving();
        if (opts.statusDir) {
          removeStatusFile(opts.statusDir);
        }
        onLogout();
      }
    }
  });
  ownEchoes = trackOwnEchoes(store.client, opts.dataDir, preloadedState?.data?.notes);
  startSaving = persistOnChange(store, opts.dataDir);
  setDraftsDir(path8.join(opts.dataDir, "drafts"));
  stopDrafts = () => setDraftsDir(null);
  setTimeout(() => {
    if (!saving) return;
    const dir = draftsDir();
    if (!fs7.existsSync(dir)) return;
    void import("./chunks/editor-drafts-C5QFFEVC.js").then(({ recoverDrafts, recoveryNotice }) => {
      if (!saving) return;
      const tooLarge = [];
      const report = { changed: 0 };
      const notice = recoveryNotice(recoverDrafts(store, dir, tooLarge, report), tooLarge, report.changed);
      if (notice) startNotice("drafts", notice);
    });
  }, 0);
  const unsyncedTracker = trackUnsynced(
    store,
    opts.dataDir,
    loadedState === void 0 && fs7.existsSync(path8.join(opts.dataDir, "state.json")),
    () => noteGhosts?.flushPending()
  );
  if (loadedState === void 0) {
    try {
      secureRename(path8.join(opts.dataDir, "state.json"), path8.join(opts.dataDir, "state.json.corrupt"));
      startNotice("aside", SET_ASIDE_NOTICE);
    } catch {
    }
  }
  stopUnsynced = unsyncedTracker.stop;
  stopNewRequests = watchNewRequests(opts.dataDir, emitNewRequest, {
    pollMs: opts.newRequestPollMs
  });
  stopUpdateAsks = watchNewRequests(opts.dataDir, openUpdateAskFromBar, { pollMs: opts.newRequestPollMs, file: UPDATE_ASK_FILE });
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
  trackDeletions(store, opts.dataDir, () => saving);
  installTombstoneIndexFix(store.client, opts.dataDir);
  installStaleChangeFix(store.client);
  stopStatus = opts.statusDir ? watchStatus(store, opts.statusDir, { delayMs: opts.statusDelayMs }) : () => {
  };
  if (noteGhosts) {
    void resendDeletions(
      store,
      opts.dataDir,
      noteGhosts,
      () => saving
    ).catch((err) => {
      publishProblem(problemText("could not re-send deletions", err));
    });
  }
  return h;
}
function accountStore(opts, auth2, onLogout) {
  const dir = resolveAccountDir(opts.dataDir, auth2.email, opts.server);
  secureMkdir(dir);
  const built = {};
  try {
    buildStore({ ...opts, dataDir: dir }, auth2, onLogout, built);
    recordAccountId(dir, auth2.email, opts.server);
  } catch (e) {
    built.stopSaving?.(true);
    endSyncClient(built.store);
    throw e;
  }
  return built;
}
function stateDir() {
  const xdg = process.env.XDG_STATE_HOME;
  return xdg ? path8.join(xdg, "snote") : path8.join(os.homedir(), ".local", "state", "snote");
}
async function writeReport(log, dataDir, logPublic = false, description, ask) {
  const dir = stateDir();
  const pub = logPublic ? await import("./chunks/public-log-XRYLMTZO.js") : void 0;
  let bundle;
  try {
    const cleanDir = path8.resolve(dir);
    if (!isSymlinkFolder(cleanDir)) {
      const crashes = fs7.readdirSync(cleanDir).filter((f) => f.startsWith("crash-") && f.endsWith(".json")).sort();
      if (crashes.length > 0) {
        const crashFile = path8.join(cleanDir, crashes.at(-1));
        if (fs7.lstatSync(crashFile).isFile()) {
          const raw = fs7.readFileSync(crashFile, "utf8");
          const parsedCrash = JSON.parse(raw);
          const { storedCrashBundle } = await import("./chunks/crash-bundle-SQVESHEA.js");
          const cand = storedCrashBundle(parsedCrash, os.homedir());
          if (!pub || pub.shouldUseCrashBundle(crashFile, parsedCrash, cand, cleanDir, description)) bundle = cand;
        }
      }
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
      const { sessionSnapshot } = await import("./chunks/crash-ring-B5EOI2MA.js");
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
  if (pub) await pub.logPublicReport(bundle, { version: VERSION, stateDir: dir, dataDir, description, log, ask });
  return 0;
}
async function main(argv, io) {
  const rawLog = io?.log ?? console.log;
  const log = (text) => rawLog(sanitizeForTerminal(text));
  if (argv[0] === "--verify-release") return (await import("./chunks/release-check-cli-N6KSZN57.js")).releaseCheck(argv.slice(1), VERSION, process.argv[1], log);
  if (argv[0] === "--update") return (await import("./chunks/update-advice-KGBLL2B6.js")).updateCommand(VERSION, log);
  const logPublic = argv.includes("--log-report") || argv.includes("--report") && argv.includes("--log");
  if (argv.includes("--agent") && (argv.includes("--log") || argv.includes("--log-report"))) {
    log("Cannot combine --agent with --log / --log-report");
    return 2;
  }
  const reportOnly = argv.includes("--report") || logPublic;
  const reportAgent = argv.includes("--report") && argv.includes("--agent");
  const descIdx = logPublic ? argv.indexOf("--description") : -1;
  const reportDesc = descIdx >= 0 && descIdx + 1 < argv.length ? argv[descIdx + 1] : void 0;
  const { args: argsWithoutReport, notifyNew, askUpdate } = splitNotifyFlag(
    argv.filter(
      (a, i) => a !== "--report" && a !== "--log-report" && !(reportAgent && a === "--agent") && !(logPublic && a === "--log") && !(descIdx >= 0 && (i === descIdx || i === descIdx + 1))
    )
  );
  const { args: argsWithoutNew, startNew } = splitNewFlag(argsWithoutReport);
  const { args, on: screenReader } = screenReaderMode(argsWithoutNew, process.env);
  const { args: argsWithoutStar, noStarPrompt } = starPromptFlag(args);
  const { args: cliArgs, suggest } = splitSuggestFlag(argsWithoutStar);
  if (argv.includes("--version") || argv.includes("-v")) {
    log(`snote ${VERSION}`);
    return 0;
  }
  let o;
  try {
    o = parseCli(cliArgs);
  } catch (e) {
    log(`error: ${e.message}`);
    log((await import("./chunks/usage-BO5AVDPW.js")).USAGE);
    return 2;
  }
  if (reportOnly) {
    const dir = o.dataDir ?? defaultDataDir();
    if (reportAgent) {
      const loadLive = async () => {
        const saved2 = await loadToken(dir);
        return makeStore({ preloadedState: loadState(saved2 ? resolveAccountDir(dir, saved2.email, saved2.server) : dir), stubClient: {} }).getState();
      };
      return (await import("./chunks/report-agent-HXWWA6PG.js")).runReportAgentCli(log, loadLive, io?.confirm, getKeyLog());
    }
    return writeReport(log, dir, logPublic, reportDesc, io?.ask);
  }
  if (suggest) {
    const r = await (await import("./chunks/public-suggest-4LMPZENN.js")).runPublicSuggest({
      stateDir: stateDir(),
      dataDir: o.dataDir ?? defaultDataDir(),
      version: VERSION,
      log,
      ask: io?.ask
    });
    return r.ok ? 0 : 1;
  }
  const dataDir = o.dataDir ?? defaultDataDir();
  setDataRoot(dataDir);
  setShownVersion(VERSION);
  const appId = o.appId ?? APP_ID;
  if (o.help) {
    log((await import("./chunks/usage-BO5AVDPW.js")).USAGE);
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
    const { envReport, installLines } = await import("./chunks/env-check-QOH36G7J.js");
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
    await logout(dataDir);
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
  await prepareDataDir(dataDir, resolveAccountDir);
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
      { dataDir, appId, server: o.server, statusDir: fs7.existsSync(dir) ? dir : void 0 },
      auth2,
      tracked.onLogout
    );
    stopSaving = () => saved = built.stopSaving();
    lastStore = built.store;
    tracked.bind(built.store);
    if (process.env.SNOTE_UPDATE_CHECK !== "disabled") {
      void (async () => {
        const { updateCheckEnabled } = await import("./chunks/update-check-TFRNAGBU.js");
        if (!updateCheckEnabled(process.env)) return;
        const { canOfferUpdate, homepageGuard, runningInstallKind, updateChecksFor, updateStateDir } = await import("./chunks/install-kind-S4Y25WJ3.js");
        if (!updateChecksFor(runningInstallKind())) return;
        if (canOfferUpdate(runningInstallKind())) allowUpdateOffer(runningInstallKind());
        const { runUpdateChecks } = await import("./chunks/update-run-WK6HBZF3.js");
        const { startUpdateWatch } = await import("./chunks/update-watch-WYWBMXEB.js");
        const kind = runningInstallKind();
        const stateDir2 = updateStateDir(kind, statusDir(process.env), dataDir);
        void runUpdateChecks({ version: VERSION, home: os.homedir(), env: process.env, stateDir: stateDir2, offPlugin: kind !== "plugin", run: homepageGuard() }).catch(() => {
        });
        if (kind === "direct" || kind === "binary") return (await import("./chunks/direct-download-3EKN37O4.js")).startDirectWatch(dataDir, os.homedir(), startUpdateWatch);
        startUpdateWatch({ version: VERSION, home: os.homedir(), env: process.env, stateDir: stateDir2, run: homepageGuard() });
      })().catch(() => {
      });
    }
    if (!noStarPrompt && process.env.SNOTE_STAR_PROMPT !== "off" && process.env.SNOTE_STAR_PROMPT !== "0") void import("./chunks/star-prompt-KII4RE22.js").then((m) => m.armStar(dataDir)).catch(() => {
    });
    return built.store;
  };
  let locked = false;
  setPlainOutput(screenReader);
  guardOutputStream(process.stdout);
  guardOutputStream(process.stderr, { plain: true });
  const { waitUntilExit, unmount, clear } = render_default(
    import_react19.default.createElement(Root, {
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
    { isScreenReaderEnabled: screenReader, exitOnCtrlC: false, interactive: process.stdout.isTTY === true }
  );
  const stopSignalFlush = flushOnSignal(process, () => unmount(), () => stopSaving());
  let crashed;
  const crash = (err) => {
    if (crashed) return crashed;
    crashed = (async () => {
      if (locked) {
        try {
          const { isLockError } = await import("./chunks/crash-redact-U5DVBG73.js");
          if (isLockError(err)) return 1;
        } catch {
          try {
            const m = err instanceof Error ? err.message : String(err);
            if (typeof m === "string" && m.includes("holds the instance lock")) return 1;
          } catch {
          }
        }
      }
      let outMessage;
      let pathText = "could not be saved";
      try {
        const [{ crashReport }, { sessionSnapshot }] = await Promise.all([
          import("./chunks/crash-report-WCZSKT5N.js"),
          import("./chunks/crash-ring-B5EOI2MA.js")
        ]);
        const report2 = crashReport(err, {
          version: "0.0.1",
          columns: process.stdout.columns ?? 80,
          rows: process.stdout.rows ?? 24,
          when: /* @__PURE__ */ new Date(),
          home: os.homedir()
        });
        outMessage = report2.message;
        const dir = stateDir();
        const file = path8.join(
          dir,
          `crash-${report2.record.when.replaceAll(":", "-")}.json`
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
        try {
          secureMkdir(dir);
          secureWriteFileSync(file, JSON.stringify({ ...report2.record, session: { ...session, keysMasked: true } }, null, 2));
          pathText = file;
        } catch {
          pathText = "could not be saved";
        }
      } catch {
        outMessage = "snote hit a bug and stopped.\nNo crash report could be written.";
        pathText = "could not be saved";
      }
      const report = { message: outMessage };
      try {
        unmount();
      } catch {
      }
      try {
        clear();
      } catch {
      }
      try {
        process.stderr.write(report.message.replace("{path}", pathText) + "\n");
      } catch {
      }
      try {
        fs7.fsyncSync(1);
      } catch {
      }
      process.exit(1);
      return 1;
    })();
    return crashed;
  };
  const onUncaught = (err) => {
    process.exitCode = 1;
    void crash(err).catch(() => 1);
  };
  const onRejection = (reason) => {
    process.exitCode = 1;
    void crash(reason).catch(() => 1);
  };
  process.on("uncaughtException", onUncaught);
  process.on("unhandledRejection", onRejection);
  const win = globalThis;
  if (win.window && typeof win.window.addEventListener === "function") {
    const g = globalThis;
    const listeners = /* @__PURE__ */ new Map();
    g.addEventListener ??= (type, l) => {
      let set2 = listeners.get(type);
      if (!set2) {
        set2 = /* @__PURE__ */ new Set();
        listeners.set(type, set2);
      }
      set2.add(l);
    };
    g.dispatchEvent ??= (e) => {
      const type = e.type ?? "error";
      for (const l of listeners.get(type) ?? []) l(e);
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
      (await import("./chunks/editor-write-watch-JFLZZCRT.js")).settleDraftWrites();
    } catch {
    }
    try {
      const { sendBeforeQuit, unsentLine } = await import("./chunks/quit-send-LTJAX74R.js");
      await sendBeforeQuit(quitStore);
      const unsent2 = unsentCount(quitStore);
      if (unsent2 > 0) log(unsentLine(unsent2));
    } catch {
    }
    try {
      (await import("./chunks/editor-write-watch-JFLZZCRT.js")).settleDraftWrites();
    } catch {
    }
  }
  flushGhostStores(quitStore);
  endSyncClient(quitStore);
  endGhostWrites();
  stopSignalFlush();
  stopSaving();
  if (locked) return 1;
  const handOff2 = handOffRequested();
  if (handOff2 === null) return 0;
  const started = await (await import("./chunks/update-handoff-WNR7UEGR.js")).startHandOff({ kind: handOff2, saved, log });
  if (started.line !== "") log(started.line);
  return started.code;
}

// src/cli/index.ts
(process.argv[2] === "--focus-or-launch" ? import("./chunks/focus-or-launch-JNFWPA2F.js").then(({ focusOrLaunch, focusOrLaunchRequest }) => focusOrLaunch(focusOrLaunchRequest(process.argv.slice(2)) ?? "usage", void 0, () => main(["--notify-new"], { log: () => {
} }).then((c) => c === 0, () => false))) : main(process.argv.slice(2))).then((code) => process.exit(code));
