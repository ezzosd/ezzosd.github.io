/* Tegy chat — مساعد تيجي (teachgrant.tech)
   Floating chat widget backed by the tegy-chat Cloudflare Worker.
   Self-contained: injects its own styles and markup. */
(function () {
  "use strict";
  if (window.__tegyChatLoaded) return;
  window.__tegyChatLoaded = true;

  var API_URL = "https://tegy-chat.ezzoabdo17.workers.dev/api/chat";

  var css = `
  .tg-chat-fab{position:fixed;bottom:22px;inset-inline-start:22px;z-index:9998;width:64px;height:64px;border:0;border-radius:50%;background:#fff;box-shadow:0 6px 20px rgba(15,23,42,.25);cursor:pointer;padding:6px;transition:transform .2s}
  .tg-chat-fab:hover{transform:scale(1.08)}
  .tg-chat-fab img{width:100%;height:100%;object-fit:contain}
  .tg-chat-panel{position:fixed;bottom:96px;inset-inline-start:22px;z-index:9999;width:min(380px,calc(100vw - 32px));height:min(520px,calc(100vh - 130px));background:#fff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 12px 40px rgba(15,23,42,.22);display:none;flex-direction:column;overflow:hidden;font-family:inherit}
  .tg-chat-panel.open{display:flex}
  .tg-chat-head{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#0f766e;color:#fff}
  .tg-chat-head img{width:38px;height:38px;border-radius:50%;background:#ecfeff}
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
    '<button class="tg-chat-fab" aria-label="تحدث مع تيجي"><img src="/owl/t4.webp" alt=""></button>' +
    '<div class="tg-chat-panel" role="dialog" aria-label="محادثة تيجي">' +
      '<div class="tg-chat-head">' +
        '<img src="/owl/t4.webp" alt="">' +
        '<div><div class="n">تيجي</div><div class="s">اسألني عن الوظائف والمنح على الموقع</div></div>' +
        '<button class="tg-chat-close" aria-label="إغلاق">×</button>' +
      '</div>' +
      '<div class="tg-chat-msgs"></div>' +
      '<div class="tg-chat-typing">تيجي يكتب…</div>' +
      '<div class="tg-chat-composer">' +
        '<input maxlength="500" placeholder="اكتب سؤالك هنا…" autocomplete="off">' +
        '<button type="button">أرسل</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(wrap);

  var fab = wrap.querySelector(".tg-chat-fab");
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
    panel.classList.add("open");
    if (!greeted) {
      greeted = true;
      add("tegy", "أهلًا! أنا تيجي. أخبرني عمّا تبحث: تخصص، دولة، أو مرحلة دراسية، وسأرشّح لك من الوظائف والمنح المتاحة على الموقع.");
    }
    input.focus();
  }
  function ask(q) {
    add("user", q);
    input.value = "";
    sendBtn.disabled = true;
    typing.style.display = "block";
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: q }),
    })
      .then(function (r) { return r.json(); })
      .then(function (data) { add("tegy", data.reply || "حدث خطأ غير متوقع."); })
      .catch(function () { add("tegy", "تعذّر الاتصال. حاول مجددًا بعد قليل."); })
      .finally(function () {
        typing.style.display = "none";
        sendBtn.disabled = false;
        input.focus();
      });
  }

  fab.addEventListener("click", function () {
    panel.classList.contains("open") ? panel.classList.remove("open") : open();
  });
  closeBtn.addEventListener("click", function () { panel.classList.remove("open"); });
  sendBtn.addEventListener("click", function () {
    if (input.value.trim()) ask(input.value.trim());
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && input.value.trim()) ask(input.value.trim());
  });
})();
