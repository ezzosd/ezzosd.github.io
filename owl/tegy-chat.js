/* Tegy chat — مساعد تيجي (teachgrant.tech)
   Chat panel opened by clicking the animated Tegy owl (#tg-owl .o-btn in owl.js).
   No separate button: exposes window.tegyChat {open, close, toggle, isOpen}. */
(function () {
  "use strict";
  if (window.__tegyChatLoaded) return;
  window.__tegyChatLoaded = true;

  var API_URL = "https://tegy-chat.ezzoabdo17.workers.dev/api/chat";

  // the page language decides the widget's own text
  var EN = /^en/i.test(document.documentElement.lang || "");
  var T = EN ? {
    ariaPanel: "Tegy chat",
    name: "Tegy",
    sub: "Ask me about jobs and scholarships on the site",
    close: "Close",
    typing: "Tegy is typing\u2026",
    placeholder: "Type your question here\u2026",
    send: "Send",
    greet: "Hi! I'm Tegy. Tell me what you're looking for: a subject, a country, or a stage of study, and I'll suggest jobs and scholarships from the site.",
    error: "Something went wrong. Please try again.",
    offline: "Could not connect. Please try again in a moment."
  } : {
    ariaPanel: "\u0645\u062d\u0627\u062f\u062b\u0629 \u062a\u064a\u062c\u064a",
    name: "\u062a\u064a\u062c\u064a",
    sub: "\u0627\u0633\u0623\u0644\u0646\u064a \u0639\u0646 \u0627\u0644\u0648\u0638\u0627\u0626\u0641 \u0648\u0627\u0644\u0645\u0646\u062d \u0639\u0644\u0649 \u0627\u0644\u0645\u0648\u0642\u0639",
    close: "\u0625\u063a\u0644\u0627\u0642",
    typing: "\u062a\u064a\u062c\u064a \u064a\u0643\u062a\u0628\u2026",
    placeholder: "\u0627\u0643\u062a\u0628 \u0633\u0624\u0627\u0644\u0643 \u0647\u0646\u0627\u2026",
    send: "\u0623\u0631\u0633\u0644",
    greet: "\u0623\u0647\u0644\u064b\u0627! \u0623\u0646\u0627 \u062a\u064a\u062c\u064a. \u0623\u062e\u0628\u0631\u0646\u064a \u0639\u0645\u0651\u0627 \u062a\u0628\u062d\u062b: \u062a\u062e\u0635\u0635\u060c \u062f\u0648\u0644\u0629\u060c \u0623\u0648 \u0645\u0631\u062d\u0644\u0629 \u062f\u0631\u0627\u0633\u064a\u0629\u060c \u0648\u0633\u0623\u0631\u0634\u0651\u062d \u0644\u0643 \u0645\u0646 \u0627\u0644\u0648\u0638\u0627\u0626\u0641 \u0648\u0627\u0644\u0645\u0646\u062d \u0627\u0644\u0645\u062a\u0627\u062d\u0629 \u0639\u0644\u0649 \u0627\u0644\u0645\u0648\u0642\u0639.",
    error: "\u062d\u062f\u062b \u062e\u0637\u0623 \u063a\u064a\u0631 \u0645\u062a\u0648\u0642\u0639.",
    offline: "\u062a\u0639\u0630\u0651\u0631 \u0627\u0644\u0627\u062a\u0635\u0627\u0644. \u062d\u0627\u0648\u0644 \u0645\u062c\u062f\u062f\u064b\u0627 \u0628\u0639\u062f \u0642\u0644\u064a\u0644."
  };

  var css = `
  .tg-chat-panel{position:fixed;left:10px;bottom:150px;z-index:9999;width:min(380px,calc(100vw - 24px));height:min(520px,calc(100vh - 170px));background:#fff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 12px 40px rgba(15,23,42,.22);display:none;flex-direction:column;overflow:hidden;font-family:inherit}
  @media(min-width:769px){.tg-chat-panel{left:18px}}
  .tg-chat-panel.open{display:flex}
  .tg-chat-head{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#0f766e;color:#fff}
  .tg-chat-head img{width:44px;height:44px;border-radius:50%;background:#ecfeff;object-fit:cover;border:2px solid #fff}
  .tg-chat-head .n{font-weight:700;font-size:15px}
  .tg-chat-head .s{font-size:12px;opacity:.9}
  .tg-chat-close{margin-inline-start:auto;background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1;padding:2px 6px}
  .tg-chat-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#f8fafc}
  .tg-chat-m{max-width:85%;padding:9px 13px;border-radius:13px;line-height:1.8;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}
  .tg-chat-m.tegy{background:#fff;border:1px solid #99f6e4;align-self:flex-start;border-start-end-radius:4px}
  .tg-chat-m.user{background:#0f766e;color:#fff;align-self:flex-end;border-start-start-radius:4px}
  .tg-chat-m a{color:#0d9488}
  .tg-chat-m.user a{color:#ccfbf1}
  .tg-chat-typing{display:none;font-size:12px;color:#64748b;padding:0 4px}
  .tg-chat-composer{display:flex;gap:8px;padding:10px;border-top:1px solid #e2e8f0;background:#fff}
  .tg-chat-composer input{flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:9px 11px;font-size:14px;font-family:inherit}
  .tg-chat-composer button{background:#0f766e;color:#fff;border:0;border-radius:10px;padding:0 16px;font-size:14px;cursor:pointer;font-family:inherit}
  .tg-chat-composer button:disabled{opacity:.5;cursor:default}
  `;

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var wrap = document.createElement("div");
  wrap.innerHTML =
    '<div class="tg-chat-panel" role="dialog" aria-label="' + T.ariaPanel + '">' +
      '<div class="tg-chat-head">' +
        '<img src="/owl/tegy-face.webp" alt="">' +
        '<div><div class="n">' + T.name + '</div><div class="s">' + T.sub + '</div></div>' +
        '<button class="tg-chat-close" aria-label="' + T.close + '">×</button>' +
      '</div>' +
      '<div class="tg-chat-msgs"></div>' +
      '<div class="tg-chat-typing">' + T.typing + '</div>' +
      '<div class="tg-chat-composer">' +
        '<input maxlength="500" placeholder="' + T.placeholder + '" autocomplete="off">' +
        '<button type="button">' + T.send + '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(wrap);

  var panel = wrap.querySelector(".tg-chat-panel");
  var closeBtn = wrap.querySelector(".tg-chat-close");
  var msgs = wrap.querySelector(".tg-chat-msgs");
  var typing = wrap.querySelector(".tg-chat-typing");
  var input = wrap.querySelector(".tg-chat-composer input");
  var sendBtn = wrap.querySelector(".tg-chat-composer button");
  var greeted = false;

  function linkify(t) {
    return t
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/\*\*|__|##?/g, "")
      .replace(/https:\s*\/+\s*/g, "https://")
      .replace(/https:\/\/[^\s<]+/g, function (u) {
        return '<a href="' + u + '" target="_blank" rel="noopener">' + u + "</a>";
      });
  }
  function add(role, text) {
    var d = document.createElement("div");
    d.className = "tg-chat-m " + role;
    d.innerHTML = linkify(text);
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }
  function open() {
    if (window.tgOwlPark) window.tgOwlPark();
    panel.classList.add("open");
    if (!greeted) {
      greeted = true;
      add("tegy", T.greet);
    }
    input.focus();
  }
  function close() {
    panel.classList.remove("open");
    if (window.tgOwlUnpark) window.tgOwlUnpark();
  }
  function ask(q) {
    add("user", q);
    input.value = "";
    sendBtn.disabled = true;
    typing.style.display = "block";
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: q, lang: EN ? "en" : "ar" }),
    })
      .then(function (r) { return r.json(); })
      .then(function (data) { add("tegy", data.reply || T.error); })
      .catch(function () { add("tegy", T.offline); })
      .finally(function () {
        typing.style.display = "none";
        sendBtn.disabled = false;
        input.focus();
      });
  }

  window.tegyChat = {
    open: open,
    close: close,
    toggle: function () { panel.classList.contains("open") ? close() : open(); },
    isOpen: function () { return panel.classList.contains("open"); },
  };

  closeBtn.addEventListener("click", close);
  sendBtn.addEventListener("click", function () {
    if (input.value.trim()) ask(input.value.trim());
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && input.value.trim()) ask(input.value.trim());
  });
})();
