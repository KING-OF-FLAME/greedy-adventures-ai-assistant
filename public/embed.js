/*
 * Greedy Adventures chat: embed script. Plain JS with no build step, so the
 * colours are written out here; they match the tokens in src/app/globals.css.
 *
 *   <script src="https://YOUR-DEPLOYMENT/embed.js" defer></script>
 *
 * Adds an "Ask us" button to the bottom right of the page. The button opens
 * the chat in an iframe served from the same deployment, so the chat, its API
 * and its keys never run on the host site. Optional attributes on the tag:
 *   data-label="Ask us"     button text
 *   data-position="left"    put the button bottom left
 */
(function () {
  if (window.__gaChat) return;
  window.__gaChat = true;

  var script = document.currentScript;
  var origin = new URL(script.src).origin;
  var label = script.getAttribute("data-label") || "Ask us";
  var side = script.getAttribute("data-position") === "left" ? "left" : "right";

  var css =
    ".ga-chat-btn{position:fixed;bottom:20px;" + side + ":20px;z-index:2147483000;display:inline-flex;align-items:center;gap:7px;" +
    "height:40px;padding:0 15px 0 12px;border:1px solid rgba(255,255,255,.15);border-radius:999px;background:#111;color:#fff;" +
    "font:600 13.5px/1 Inter,system-ui,sans-serif;cursor:pointer;transition:transform .15s}" +
    ".ga-chat-btn:hover{transform:translateY(-2px)}" +
    ".ga-chat-btn:focus-visible{outline:2px solid #111;outline-offset:3px}" +
    ".ga-chat-frame{position:fixed;bottom:76px;" + side + ":20px;z-index:2147483000;width:400px;height:min(680px,calc(100vh - 104px));" +
    "border:1px solid #e7e7e7;border-radius:20px;background:#fff;box-shadow:0 24px 60px -20px rgba(0,0,0,.35);display:none}" +
    ".ga-chat-open .ga-chat-frame{display:block}" +
    "@media (max-width:639px){.ga-chat-frame{inset:0;width:100%;height:100%;border:0;border-radius:0}.ga-chat-open .ga-chat-btn{display:none}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement("div");
  var frame = document.createElement("iframe");
  frame.className = "ga-chat-frame";
  frame.title = "Ask Greedy Adventures";
  frame.setAttribute("allow", "clipboard-write");
  var button = document.createElement("button");
  button.type = "button";
  button.className = "ga-chat-btn";
  button.setAttribute("aria-expanded", "false");
  button.innerHTML =
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
    '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span></span>';
  button.lastChild.textContent = label;

  function setOpen(open) {
    // Load the chat on first open, so the host page pays nothing until then.
    if (open && !frame.src) frame.src = origin + "/embed";
    root.classList.toggle("ga-chat-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.lastChild.textContent = open ? "Close" : label;
    if (!open) button.focus();
  }

  button.addEventListener("click", function () {
    setOpen(!root.classList.contains("ga-chat-open"));
  });
  window.addEventListener("message", function (e) {
    if (e.origin === origin && e.data && e.data.type === "ga-chat:close") setOpen(false);
  });

  root.appendChild(frame);
  root.appendChild(button);
  document.body.appendChild(root);

  window.GreedyChat = {
    open: function () { setOpen(true); },
    close: function () { setOpen(false); },
  };
})();
