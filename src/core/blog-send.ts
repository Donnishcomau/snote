import { loadBlogConfig } from './blog-config.js';
import { isAllowed } from './endpoint-check.js';
import { BoundedError } from './bounded-request.js';
import { hostNotFound, hostRefused, hostSilent } from './net-messages';
import { postBlogDraft, BlogDraftResult, BlogUserError } from './blog-client';
import { noteToBlogDraft } from './blog-draft.js';
import { recordBlogSend } from './blog-sent.js';
import { loadBlogSend } from './blog-status.js';

interface SendNoteToBlogOptions {
  dir: string;
  noteId: string;
  content: string;
  force: boolean;
  now: string;
}

interface SendNoteToBlogResult {
  url: string;
  sentAt: string;
  postId: string;
  already?: false;
}

interface AlreadySentResult {
  already: true;
}

// #244: at most one send in flight across the app (one slot, no collection).
// A further call for the same note settles with that send's outcome; a call
// for another note is refused. Cleared when the send settles, either way.
let inFlight: { noteId: string; done: Promise<SendNoteToBlogResult | AlreadySentResult> } | null = null;

/**
 * Send a note as a blog draft.
 *
 * - Loads `blog.json` config; throws if missing.
 * - Checks whether a send record already exists; returns `{ already: true }` if
 *   one exists and `force` is false.
 * - Builds the draft with `noteToBlogDraft` and POSTs it with `postBlogDraft`.
 * - On success records the send with `sentAt` equal to `now`.
 */
export function sendNoteToBlog(
  options: SendNoteToBlogOptions,
): Promise<SendNoteToBlogResult | AlreadySentResult> {
  if (inFlight) {
    return inFlight.noteId === options.noteId
      ? inFlight.done
      : Promise.reject(new BlogUserError('still sending to your blog'));
  }
  const slot = {
    noteId: options.noteId,
    done: sendOnce(options).finally(() => {
      if (inFlight === slot) inFlight = null;
    }),
  };
  inFlight = slot;
  return slot.done;
}

async function sendOnce({
  dir,
  noteId,
  content,
  force,
  now,
}: SendNoteToBlogOptions): Promise<SendNoteToBlogResult | AlreadySentResult> {
  const config = await loadBlogConfig(dir);
  if (!config) {
    throw new BlogUserError('blog is not configured');
  }
  if (!isAllowed(config.origin)) {
    throw new BlogUserError(
      'blog origin is not allowed: use https (http only for localhost)'
    );
  }

  const existing = loadBlogSend(dir, noteId);
  if (existing && !force) {
    return { already: true };
  }

  const { title, markdown } = noteToBlogDraft(content);
  let result: BlogDraftResult;
  try {
    result = await postBlogDraft({
      origin: config.origin,
      token: config.token,
      title,
      markdown,
    });
  } catch (error) {
    if (error instanceof Error) (error as Error & { blogOrigin?: string }).blogOrigin = config.origin;
    throw error;
  }

  recordBlogSend(dir, noteId, {
    postId: result.id,
    url: result.url,
    sentAt: now,
  });

  return {
    url: result.url,
    sentAt: now,
    postId: result.id,
    already: false,
  };
}

const FAIL_NOTICE = 'send to blog failed';

function hostNamed(text: string): string {
  const found = [
    /^no answer from (\S+) within \d+ s$/,
    /^could not reach (\S+)$/,
    /^reply from (\S+) is larger than \d+ bytes$/,
    /^unexpected reply from (\S+)$/,
  ].map((re) => re.exec(text)?.[1]).find((host) => host !== undefined);
  return found ?? '';
}

function configuredHost(origin: string | undefined): string {
  if (!origin) return '';
  try {
    return new URL(origin).host;
  } catch {
    return '';
  }
}

// the notice follows where the error came from. A 422 body stays hidden.
export function blogSendFailureNotice(error: unknown, origin?: string): string {
  if (!(error instanceof Error)) return FAIL_NOTICE;
  const text = error.message.trim().toLowerCase();
  if (error instanceof BlogUserError) return text || FAIL_NOTICE;
  if (error instanceof BoundedError) {
    const named = hostNamed(text);
    const allowed = configuredHost(origin ?? (error as Error & { blogOrigin?: string }).blogOrigin);
    if (named !== '' && named === allowed) return text;
    // #1050: a failed connect is worded by its cause (src/core/net-messages.ts); shown when it names the blog's host
    if (allowed !== '' && [hostSilent, hostNotFound, hostRefused].some((say) => say(allowed) === error.message)) return error.message;
  }
  return FAIL_NOTICE;
}
