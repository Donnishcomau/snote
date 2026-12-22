#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  Prompt
} from "./chunk-KU3WINNG.js";
import "./chunk-RQU6LRXR.js";
import {
  dataRoot
} from "./chunk-B2UTDOS7.js";
import "./chunk-WTNNMZA2.js";
import "./chunk-JWNN23RD.js";
import "./chunk-DY5DUY5Y.js";
import "./chunk-XS2CKYPY.js";
import {
  ink,
  require_jsx_runtime
} from "./chunk-JEIENNCC.js";
import "./chunk-MRU7ONUA.js";
import {
  DEFAULT_BLOG_ORIGIN
} from "./chunk-35YNABTO.js";
import "./chunk-C2S7DXWY.js";
import "./chunk-EKR3KJML.js";
import "./chunk-TW2E4AGF.js";
import {
  __toESM
} from "./chunk-JU3QH7IU.js";

// src/tui/blog-send-dialog.tsx
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var { Box, Text } = ink;
var SEND_QUESTION = "Send this note to your blog as a draft?";
var RESEND_QUESTION = "Already sent as a draft. Send again as a new draft?";
function BlogSendDialog({
  phase,
  setNoticeError,
  request
}) {
  if (phase.kind === "origin") {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      Prompt,
      {
        label: "Blog origin",
        initial: "",
        onSubmit: (origin) => request({ kind: "token", origin }),
        onCancel: () => request("close")
      },
      "origin"
    );
  }
  if (phase.kind === "token") {
    const origin = phase.origin;
    const label = origin === DEFAULT_BLOG_ORIGIN ? "Skryf token (new? skryf.art/register, key: https://skryf.art/settings/keys)" : "Blog token";
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      Prompt,
      {
        label,
        initial: "",
        onSubmit: (token) => {
          const dir = dataRoot();
          import("./blog-config-TVS5K5IM.js").then((m) => m.saveBlogConfig(dir, { origin, token })).then(
            () => request({ kind: "send" }),
            (error) => {
              const msg = error instanceof Error ? error.message : "blog setup failed";
              setNoticeError(msg);
              request("close");
            }
          );
        },
        onCancel: () => request("close")
      },
      "token"
    );
  }
  const resend = phase.kind === "resend";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: (resend ? RESEND_QUESTION : SEND_QUESTION) + " y/n" }) });
}
export {
  BlogSendDialog
};
