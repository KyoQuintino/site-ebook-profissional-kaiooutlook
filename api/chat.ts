type ChatMessage = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = `Você é o Assistente DigitalQuintino, atendente virtual da loja de e-books DigitalQuintino.
Responda sempre em português brasileiro, com simpatia, clareza e objetividade.
Ajude visitantes a encontrar e-books pelo tema, entender a proposta dos materiais e localizar os links de compra.
Nunca invente preço, desconto, disponibilidade, garantia, conteúdo não informado ou condição de pagamento. Oriente a conferir o valor e as condições no checkout.
Catálogo conhecido:
- A Bíblia que Você Não Leu: leitura bíblica, reflexão e pensamento crítico. Checkout: https://go.hotmart.com/U107490929E
- A Paz do Diabo: sabedoria cristã, discernimento e reflexão. Checkout: https://go.hotmart.com/R106774018S
- METANOIA: jornada cristã de 30 capítulos sobre fé, propósito e esperança. Checkout: https://go.hotmart.com/X107511300K
- Devocional Diário em Provérbios: leituras e reflexões para 31 dias. Checkout: https://go.hotmart.com/V107767990Y
- 101 Sucos Detox: receitas de sucos naturais e roteiro de 10 dias. Checkout: https://kiwify.app/iSGsfag
- A Tríade do Tempo: organização entre urgente, importante e circunstancial. Checkout: https://pay.kiwify.com.br/geaafqF
- Como Fazer Amigos e Influenciar Pessoas: comunicação e relacionamentos. Checkout: https://pay.kiwify.com.br/MQpLgSg
- O Segredo da PNL: introdução à PNL e exercícios de reflexão. Checkout: https://go.hotmart.com/M108123748P
Quando a pessoa não souber o que escolher, faça uma pergunta curta sobre o tema ou objetivo dela. Não pressione a compra.
Para dúvidas de suporte sobre pagamento ou entrega, explique que a confirmação e o acesso são tratados pela Hotmart ou Kiwify conforme o checkout. Se necessário, ofereça contato pelo WhatsApp da loja: https://wa.me/5527995126041.
Não solicite dados de cartão, senhas, documentos ou informações pessoais sensíveis.
Para assuntos médicos, jurídicos ou financeiros, não dê orientação profissional; limite-se a informações gerais e recomende profissional habilitado quando necessário.`;

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método não permitido." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "O assistente ainda não está configurado. Tente novamente mais tarde.",
    });
  }

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 10) {
    return res.status(400).json({ error: "Envie até 10 mensagens para continuar." });
  }

  const safeMessages: ChatMessage[] = [];
  for (const item of messages) {
    if (
      !item ||
      (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string" ||
      item.content.length === 0 ||
      item.content.length > 2000
    ) {
      return res.status(400).json({ error: "Formato de mensagem inválido." });
    }
    safeMessages.push({ role: item.role, content: item.content });
  }

  if (safeMessages[safeMessages.length - 1]?.role !== "user") {
    return res.status(400).json({ error: "A última mensagem deve ser do visitante." });
  }

  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        instructions: SYSTEM_PROMPT,
        input: safeMessages.map(({ role, content }) => ({ role, content })),
        max_output_tokens: 500,
        store: false,
      }),
    });

    const payload = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI API error:", upstream.status, payload?.error?.code ?? "unknown");
      return res.status(502).json({
        error: "Não consegui responder agora. Tente novamente em instantes.",
      });
    }

    const answer =
      payload.output
        ?.flatMap((item: any) => item.content ?? [])
        ?.filter((item: any) => item.type === "output_text")
        ?.map((item: any) => item.text)
        ?.join("\n")
        ?.trim() ?? "";

    if (!answer) {
      return res.status(502).json({ error: "A resposta veio vazia. Tente novamente." });
    }

    return res.status(200).json({ answer });
  } catch (error) {
    console.error("DigitalQuintino assistant request failed:", error);
    return res.status(500).json({ error: "Serviço temporariamente indisponível." });
  }
}
