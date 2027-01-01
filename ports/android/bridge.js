// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Runs in the page before the app does (see ports/shared/src/bridge.rs, which does the same on other systems).
// The window fills in the key. It is new at every start, only the app itself keeps it, and messages without it are ignored.
(() => {
  document.currentScript.remove();
  if (window.top !== window) return;
  const key = "%KEY%",
    port = window.LyricsPort,
    post = port.post.bind(port),
    text = JSON.stringify,
    waiting = new Map();
  let n = 0;
  const send = (op, d) =>
    new Promise((ok, no) => {
      const id = ++n;
      waiting.set(id, [ok, no]);
      post(text({ k: key, id, op, d: d || {} }));
    });
  Object.defineProperty(window, "__lyricsReply", {
    value(id, good, v) {
      const w = waiting.get(id);
      if (!w) return;
      waiting.delete(id);
      good ? w[0](v) : w[1](Error(String(v)));
    },
  });
  window.LyricsHost = { name: "android", ops: %OPS%, can: { window: 1 }, graphics: %GRAPHICS%, ask: send };
  let pictures = 0;
  const count = () => (++pictures < 24 ? requestAnimationFrame(count) : send("alive"));
  requestAnimationFrame(count);
})();
