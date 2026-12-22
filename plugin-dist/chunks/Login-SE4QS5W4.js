#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  signupLink
} from "./chunk-F5Y5NT2X.js";
import {
  extraInk
} from "./chunk-XS2CKYPY.js";
import {
  ink,
  require_jsx_runtime,
  theme
} from "./chunk-JEIENNCC.js";
import {
  sanitizeForTerminal
} from "./chunk-MRU7ONUA.js";
import "./chunk-C2S7DXWY.js";
import {
  require_react
} from "./chunk-EKR3KJML.js";
import {
  __toESM
} from "./chunk-JU3QH7IU.js";

// src/tui/Login.tsx
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var { Box, Text, useInput } = ink;
var { useStdin } = extraInk;
var hidden = (s) => sanitizeForTerminal(s) !== s;
var REFUSED = "Email or code has control or hidden characters";
var CODE_HINT = "email me a code instead (Simplenote may refuse it)";
var CODE_HINT_ESC = "email me a code instead (Simplenote may refuse it)  Esc: change email";
function Login({
  width,
  height,
  requestCode,
  completeLogin,
  onLoggedIn,
  passwordLogin
}) {
  const [step, setStep] = (0, import_react.useState)("email");
  const [email, setEmail] = (0, import_react.useState)("");
  const [code, setCode] = (0, import_react.useState)("");
  const [password, setPassword] = (0, import_react.useState)("");
  const [error, setError] = (0, import_react.useState)("");
  const [pending, setPending] = (0, import_react.useState)(false);
  const busy = (0, import_react.useRef)(false);
  const go = (next) => {
    setStep(next);
    setCode("");
    setPassword("");
    setError("");
  };
  const run = (bad, call, done, failed) => {
    if (bad) {
      setError(REFUSED);
      return;
    }
    setError("");
    setPending(busy.current = true);
    call().then(done).catch((err) => {
      failed();
      setError(err.message);
    }).finally(() => setPending(busy.current = false));
  };
  const askCode = () => run(hidden(email), () => requestCode(email.trim()), () => go("code"), () => go("email"));
  const loggedIn = (token) => onLoggedIn({ email: email.trim(), token });
  const em = useStdin().internal_eventEmitter;
  const esc = (0, import_react.useRef)(0);
  (0, import_react.useLayoutEffect)(() => {
    if (!em) return;
    let p = "";
    const on = (d) => {
      const s = String(d);
      const q = p;
      p = /^\x1b[\x1b[\]]$/.test(s) ? (queueMicrotask(() => {
        p = "";
      }), s) : "";
      esc.current = s[0] === "\x1B" ? 1 : q && (q !== "\x1B[" || /^[\x20-\x3f]+$/.test(s)) ? 2 : 0;
    };
    em.on("input", on);
    return () => {
      em.off("input", on);
    };
  }, [em]);
  useInput((input, key) => {
    if (busy.current || esc.current > 1) return;
    const field = step === "email" ? setEmail : step === "code" ? setCode : setPassword;
    if (key.return) {
      if (step === "email") {
        if (email.trim() === "") return;
        if (passwordLogin !== void 0) go("password");
        else askCode();
      } else if (step === "code") {
        if (code.trim() === "") return;
        run(hidden(code), () => completeLogin(email.trim(), code.trim()), loggedIn, () => setCode(""));
      } else {
        if (password === "") return;
        run(hidden(email), () => passwordLogin(email.trim(), password), loggedIn, () => setPassword(""));
      }
      return;
    }
    if (passwordLogin !== void 0 && email.trim() !== "") {
      if (key.tab) {
        if (step !== "password") go("password");
        return;
      }
      if (key.ctrl && input === "e") {
        if (step !== "code") askCode();
        return;
      }
    }
    if (key.escape) {
      if (step !== "email") go("email");
      return;
    }
    if (key.backspace || key.delete) {
      field((prev) => prev.slice(0, -1));
      return;
    }
    if (input !== "" && !key.ctrl && !key.meta && !key.tab && !esc.current) {
      field((prev) => prev + input);
    }
  });
  const signup = signupLink(process.stdout.isTTY === true);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Box, { flexDirection: "column", height, width, paddingX: 2, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { bold: true, children: "Simplenote login" }),
    step === "email" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
        "Email: ",
        sanitizeForTerminal(email)
      ] }),
      passwordLogin !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
          "Enter: log in with a password  Ctrl+E: ",
          width >= 100 ? CODE_HINT : "email code"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { ...theme.muted, children: "Simplenote may refuse email codes from this app." })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { ...theme.muted, children: [
        "No account? Sign up at ",
        signup
      ] })
    ] }) : step === "password" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
        "Password login for ",
        sanitizeForTerminal(email)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
        "Password: ",
        "*".repeat(password.length)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
        "Enter: log in  Ctrl+E: ",
        width >= 100 ? CODE_HINT_ESC : "email code  Esc: back"
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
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
    error !== "" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { ...theme.error, children: [
      "Error: ",
      sanitizeForTerminal(error)
    ] }) : null
  ] });
}
var Login_default = Login;
export {
  Login,
  Login_default as default
};
