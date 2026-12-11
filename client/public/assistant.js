(() => {
  const root = document.createElement("section");
  root.className = "dq-assistant";
  root.innerHTML = `
    <button class="dq-chat-toggle" type="button" aria-label="Abrir assistente virtual" aria-expanded="false">✦ <span>Ajuda</span></button>
    <div class="dq-chat-panel" hidden role="dialog" aria-label="Assistente DigitalQuintino">
      <header class="dq-chat-head"><div><strong>Assistente DigitalQuintino</strong><small>Ajuda para encontrar sua leitura</small></div><button class="dq-chat-close" type="button" aria-label="Fechar">×</button></header>
      <div class="dq-chat-messages" aria-live="polite"><div class="dq-message bot">Olá! Posso ajudar você a encontrar um e-book e tirar dúvidas sobre compra e acesso digital. O que procura?</div></div>
      <form class="dq-chat-form"><input name="message" maxlength="500" placeholder="Digite sua mensagem..." aria-label="Sua mensagem" required><button type="submit" aria-label="Enviar mensagem">Enviar</button></form>
      <p class="dq-chat-note">Assistente automático • Não processa pagamentos.</p>
    </div>`;
  document.body.appendChild(root);
  const toggle = root.querySelector(".dq-chat-toggle");
  const panel = root.querySelector(".dq-chat-panel");
  const close = root.querySelector(".dq-chat-close");
  const form = root.querySelector(".dq-chat-form");
  const input = form.querySelector("input");
  const messages = root.querySelector(".dq-chat-messages");
  function open() { panel.hidden = false; toggle.setAttribute("aria-expanded", "true"); input.focus(); }
  function shut() { panel.hidden = true; toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
  toggle.addEventListener("click", () => panel.hidden ? open() : shut());
  close.addEventListener("click", shut);
  function addMessage(text, kind) {
    const node = document.createElement("div");
    node.className = "dq-message " + kind;
    node.textContent = text;
    messages.appendChild(node);
    messages.scrollTop = messages.scrollHeight;
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message) return;
    addMessage(message, "user");
    input.value = "";
    const pending = document.createElement("div");
    pending.className = "dq-message bot";
    pending.textContent = "Só um instante...";
    messages.appendChild(pending);
    messages.scrollTop = messages.scrollHeight;
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({message})
      });
      const data = await response.json();
      pending.remove();
      addMessage(data.reply || "Não consegui responder agora. Tente novamente.", "bot");
      (data.products || []).forEach(product => {
        const link = document.createElement("a");
        link.className = "dq-chat-result";
        link.href = product.url;
        link.textContent = "Ver " + product.title;
        messages.appendChild(link);
      });
      messages.scrollTop = messages.scrollHeight;
    } catch (_) {
      pending.textContent = "Não consegui conectar agora. Tente novamente em instantes.";
    }
  });
})();