import { useState } from "react";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";
import "./StoreAssistant.css";

type Message = { role: "user" | "assistant"; content: string };

const welcome: Message = {
  role: "assistant",
  content: "Olá! 👋 Sou o assistente da DigitalQuintino. Posso ajudar você a encontrar um e-book, conhecer os temas ou localizar o link de compra. O que procura hoje?",
};

export default function StoreAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || loading) return;

    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setDraft("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(1).slice(-10) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível enviar sua mensagem.");
      setMessages((current) => [...current, { role: "assistant", content: data.answer }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha na conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dq-assistant">
      {open && (
        <section className="dq-assistant-panel" aria-label="Assistente virtual DigitalQuintino">
          <header className="dq-assistant-header">
            <div className="dq-assistant-avatar"><Sparkles size={18} /></div>
            <div><strong>Assistente DigitalQuintino</strong><span>Ajuda para escolher seu e-book</span></div>
            <button type="button" className="dq-assistant-close" onClick={() => setOpen(false)} aria-label="Fechar assistente"><X size={19} /></button>
          </header>
          <div className="dq-assistant-messages" aria-live="polite">
            {messages.map((message, index) => (
              <div className={`dq-assistant-message ${message.role}`} key={index}>
                {message.content.split(/(https?:\/\/[^\s]+)/g).map((part, partIndex) =>
                  /^https?:\/\//.test(part)
                    ? <a key={partIndex} href={part} target="_blank" rel="noopener noreferrer">{part}</a>
                    : <span key={partIndex}>{part}</span>
                )}
              </div>
            ))}
            {loading && <div className="dq-assistant-message assistant">Estou preparando uma resposta…</div>}
          </div>
          {error && <p className="dq-assistant-error">{error}</p>}
          <form className="dq-assistant-form" onSubmit={sendMessage}>
            <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Digite sua dúvida..." maxLength={2000} aria-label="Sua mensagem" />
            <button type="submit" disabled={!draft.trim() || loading} aria-label="Enviar mensagem"><Send size={18} /></button>
          </form>
          <p className="dq-assistant-note">Respostas geradas por IA. Confira as condições no site oficial de compra.</p>
        </section>
      )}
      <button type="button" className="dq-assistant-launcher" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? "Fechar assistente" : "Abrir assistente"}>
        {open ? <X size={22} /> : <><MessageCircle size={21} /><span>Precisa de ajuda?</span></>}
      </button>
    </div>
  );
}
