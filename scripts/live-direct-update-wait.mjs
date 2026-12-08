// #836: wait for the update helper that startDirectHandOff starts detached and then unrefs. An unref'd child does not
// keep node's event loop alive, so a plain await on its exit lets node drain and quit with exit 13 before the helper
// ends (the 14 Nov C3 stop). The limit timer holds the loop until the helper exits or the limit passes. At the limit it
// kills the helper's process group (detached: the group id is its pid) and holds the loop a 5 s grace for the exit, so
// no helper still writes in the throwaway folder when the entry reads app/ and app.prev and the wrapper deletes it.
/**
 * @param {Promise<number | null>} exited resolves with the helper's exit code (null when a signal ended it)
 * @param {number | undefined} pid the helper's pid, which is also its process group id
 * @param {number} limitMs how long the helper may run
 * @returns {Promise<number | null | 'timeout'>}
 */
export function helperExit(exited, pid, limitMs) {
  return new Promise((resolve) => {
    let late = false;
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let grace;
    const finish = (/** @type {number | null | 'timeout'} */ r) => {
      clearTimeout(limit);
      clearTimeout(grace);
      resolve(r);
    };
    const limit = setTimeout(() => {
      late = true;
      try {
        if (pid !== undefined) process.kill(-pid, 'SIGKILL');
      } catch {
        // already gone
      }
      grace = setTimeout(() => finish('timeout'), 5000);
    }, limitMs);
    void exited.then((code) => finish(late ? 'timeout' : code));
  });
}
