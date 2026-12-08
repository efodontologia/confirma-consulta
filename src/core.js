/* Lógica pura, usada pela página e pelos testes. */
(function (root) {
  const IDIOMAS = {
    "pt-BR": [
      ["Ao agendar", "Olá, {nome}! Sua avaliação na {clinica} está marcada para {data}, às {hora}. Qualquer dúvida, é só responder aqui."],
      ["2 dias antes", "Oi, {nome}! Passando para lembrar da sua avaliação em {data}, às {hora}. Podemos confirmar sua presença?"],
      ["No dia", "Bom dia, {nome}! Esperamos você hoje às {hora} na {clinica}."],
      ["Faltou", "Oi, {nome}, sentimos sua falta na avaliação. Quer escolher um novo horário?"]
    ],
    en: [
      ["On booking", "Hi {nome}! Your evaluation at {clinica} is booked for {data} at {hora}. Reply here with any questions."],
      ["2 days before", "Hi {nome}, a reminder of your evaluation on {data} at {hora}. Can you confirm?"],
      ["Same day", "Good morning, {nome}! See you today at {hora} at {clinica}."],
      ["Missed", "Hi {nome}, we missed you. Would you like to pick a new time?"]
    ],
    es: [
      ["Al agendar", "¡Hola, {nome}! Tu evaluación en {clinica} quedó para el {data} a las {hora}. Cualquier duda, responde aquí."],
      ["2 días antes", "Hola, {nome}. Te recordamos tu evaluación el {data} a las {hora}. ¿Confirmas?"],
      ["El mismo día", "¡Buenos días, {nome}! Te esperamos hoy a las {hora} en {clinica}."],
      ["No asistió", "Hola, {nome}, te echamos de menos. ¿Quieres elegir otro horario?"]
    ]
  };
  const preencher = (modelo, v) =>
    modelo.replace(/\{(nome|data|hora|clinica)\}/g, (_, k) => v[k] || `[${k}]`);
  const formatarData = iso => (iso ? iso.split("-").reverse().join("/") : "");
  // Sem "+", números de 10 ou 11 dígitos são tratados como brasileiros.
  function normalizarTelefone(t) {
    const s = String(t || "").trim(), d = s.replace(/\D/g, "");
    if (s.startsWith("+")) return d.length >= 8 ? d : "";
    if (d.length === 10 || d.length === 11) return "55" + d;
    return d.length >= 12 ? d : "";
  }
  function linkWhatsApp(telefone, texto) {
    const n = normalizarTelefone(telefone);
    return n ? `https://wa.me/${n}?text=${encodeURIComponent(texto)}` : "";
  }
  // Lista no formato: nome;telefone;dd/mm/aaaa;hh:mm
  function lerLista(texto) {
    return String(texto || "").split(/\r?\n/).filter(l => l.trim()).map((l, i) => {
      const [nome = "", telefone = "", data = "", hora = ""] = l.split(";").map(c => c.trim());
      const valido = !!nome && /^\d{2}\/\d{2}\/\d{4}$/.test(data) && /^([01]\d|2[0-3]):[0-5]\d$/.test(hora);
      return { linha: i + 1, nome, telefone, data, hora, valido };
    });
  }
  // Evento de 1 hora, em horário local.
  function gerarICS({ data, hora, titulo }) {
    if (!data || !hora) return "";
    const inicio = new Date(`${data}T${hora}:00Z`);
    const f = d => d.toISOString().replace(/[-:]/g, "").slice(0, 15);
    const t = String(titulo).replace(/([\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//confirma-consulta//PT", "BEGIN:VEVENT",
      `UID:${f(inicio)}-${Date.now()}@confirma-consulta`,
      `DTSTAMP:${f(new Date())}Z`, `DTSTART:${f(inicio)}`,
      `DTEND:${f(new Date(inicio.getTime() + 3600000))}`, `SUMMARY:${t}`,
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  }
  const api = { IDIOMAS, preencher, formatarData, normalizarTelefone, linkWhatsApp, lerLista, gerarICS };
  if (typeof module !== "undefined") module.exports = api; else root.Core = api;
})(this);
