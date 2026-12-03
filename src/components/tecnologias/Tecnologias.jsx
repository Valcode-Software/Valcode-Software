import { useEffect, useRef, useState } from "react";
import { motion as Motion, AnimatePresence, useInView } from "framer-motion";
import {
  Sparkles,
  CheckCircle2,
  Mic,
  Play,
  ChevronRight,
  Wrench,
  AudioLines,
  Volume2,
  FileText,
  Zap,
} from "lucide-react";
import { SiWhatsapp, SiMeta, SiPython, SiClaude, SiGooglesheets, SiGmail } from "react-icons/si";
import { useLanguage } from "../../context/LanguageContext";

/* ------------------------------------------------------------------ */
/* Textos (ES / EN)                                                    */
/* ------------------------------------------------------------------ */
const COPY = {
  es: {
    badge: "Así funciona nuestro bot",
    title: "Un asistente que escucha, piensa y actúa por tu negocio",
    desc: "Creamos nuestro bot en Python con la inteligencia artificial de Claude, conectado al WhatsApp oficial de Meta. Entiende textos y audios, responde como una persona y deja todo listo en tus herramientas.",
    pipeline: ["WhatsApp", "Meta", "Python", "Claude IA", "Tus herramientas"],
    chatName: "Tu negocio",
    online: "en línea",
    typing: "escribiendo…",
    brainTitle: "El cerebro del bot",
    brainSub: "Inteligencia artificial trabajando en cada mensaje",
    actionsTitle: "Lo que hace por ti",
    pending: "En espera",
    doneLabel: "Hecho",
    transcript: "“Hola, quiero reservar mañana a las 3pm para 2 personas”",
    chat: [
      "",
      "¡Hola Laura! 👋 Tengo disponible mañana a las 3:00 pm para 2 personas. ¿Te la confirmo?",
      "Sí, confírmala porfa 🙌",
      "✅ ¡Listo! Tu reserva quedó confirmada y te envié el comprobante al correo.",
    ],
    pdfName: "Reserva_128.pdf",
    caps: {
      listen: ["Escucha notas de voz", "Convierte los audios del cliente en texto con IA.", "Reconocimiento de voz"],
      think: ["Entiende y conversa", "Comprende lo que pide el cliente y responde como una persona.", "Claude IA"],
      pdf: ["Crea documentos", "Genera cotizaciones y comprobantes en PDF al instante.", "PDF automático"],
      voice: ["Habla con voz natural", "Puede responder con notas de voz realistas.", "Voz con IA"],
      fast: ["Responde en segundos", "Trabaja 24/7 y registra todo sin que intervengas.", "Python"],
    },
    actions: {
      sheets: ["Guarda la reserva", "Nueva fila en Google Sheets"],
      pdf: ["Genera el comprobante", "Documento PDF automático"],
      gmail: ["Envía la confirmación", "Correo automático con Gmail"],
      voice: ["Responde con voz", "Nota de voz natural"],
    },
  },
  en: {
    badge: "How our bot works",
    title: "An assistant that listens, thinks and acts for your business",
    desc: "We built our bot in Python with Claude's artificial intelligence, connected to Meta's official WhatsApp. It understands texts and voice notes, replies like a person and gets everything done in your tools.",
    pipeline: ["WhatsApp", "Meta", "Python", "Claude AI", "Your tools"],
    chatName: "Your business",
    online: "online",
    typing: "typing…",
    brainTitle: "The bot's brain",
    brainSub: "Artificial intelligence working on every message",
    actionsTitle: "What it does for you",
    pending: "Waiting",
    doneLabel: "Done",
    transcript: "“Hi, I'd like to book tomorrow at 3pm for 2 people”",
    chat: [
      "",
      "Hi Laura! 👋 I have tomorrow at 3:00 pm available for 2. Shall I confirm it?",
      "Yes, please confirm 🙌",
      "✅ All set! Your booking is confirmed and I emailed you the receipt.",
    ],
    pdfName: "Booking_128.pdf",
    caps: {
      listen: ["Listens to voice notes", "Turns customers' audio into text with AI.", "Speech recognition"],
      think: ["Understands and chats", "Gets what the customer needs and replies like a person.", "Claude AI"],
      pdf: ["Creates documents", "Generates quotes and receipts as PDFs instantly.", "Automatic PDF"],
      voice: ["Speaks with a natural voice", "Can reply with lifelike voice notes.", "AI voice"],
      fast: ["Replies in seconds", "Works 24/7 and logs everything without you stepping in.", "Python"],
    },
    actions: {
      sheets: ["Saves the booking", "New row in Google Sheets"],
      pdf: ["Creates the receipt", "Automatic PDF document"],
      gmail: ["Sends the confirmation", "Automatic Gmail email"],
      voice: ["Replies with voice", "Natural voice note"],
    },
  },
};

/* Recorrido del mensaje */
const PIPELINE = [
  { icon: SiWhatsapp, color: "#25D366" },
  { icon: SiMeta, color: "#0866FF" },
  { icon: SiPython, color: "#3776AB" },
  { icon: SiClaude, color: "#D97757" },
  { icon: Wrench, color: "#0F172A" },
];

/* Capacidades de IA del bot (sin tecnicismos) */
const CAPS = [
  { id: "listen", icon: AudioLines, color: "#8B5CF6" },
  { id: "think", icon: SiClaude, color: "#D97757" },
  { id: "pdf", icon: FileText, color: "#EF4444" },
  { id: "voice", icon: Volume2, color: "#0EA5E9" },
  { id: "fast", icon: Zap, color: "#F59E0B" },
];
// Partes del recorrido que se iluminan según la capacidad activa
const PIPELINE_ACTIVE = {
  listen: [0, 1, 2],
  think: [2, 3],
  pdf: [2, 4],
  voice: [2, 1, 0],
  fast: [2, 4],
};

const ACTIONS = [
  { id: "sheets", icon: SiGooglesheets, color: "#0F9D58" },
  { id: "pdf", icon: FileText, color: "#EF4444" },
  { id: "gmail", icon: SiGmail, color: "#EA4335" },
  { id: "voice", icon: Volume2, color: "#0EA5E9" },
];

/* Guion de la demo */
const SCRIPT = [
  { chat: { from: "client", voice: true }, cap: "listen", flow: "in" },
  { chat: { from: "agent", i: 1 }, cap: "think", flow: "in" },
  { chat: { from: "client", i: 2 }, cap: "think", flow: "in" },
  { action: "sheets", cap: "fast", flow: "out" },
  { action: "pdf", chat: { from: "agent", pdf: true }, cap: "pdf", flow: "out" },
  { action: "gmail", cap: "fast", flow: "out" },
  { chat: { from: "agent", i: 3 }, cap: "think", flow: "in" },
  { chat: { from: "agent", voice: true }, action: "voice", cap: "voice", flow: "out" },
];
const HOLD_STEPS = 3;
const STEP_MS = 1800;

/* Conector horizontal con un punto viajando */
const Connector = ({ active }) => (
  <div className="relative hidden xl:flex items-center w-12 2xl:w-16 shrink-0 self-center">
    <div className={`h-[2px] w-full rounded-full transition-colors duration-500 ${active ? "bg-blue-500/60" : "bg-slate-200"}`} />
    {active && (
      <Motion.span
        className="absolute top-1/2 -mt-[5px] h-2.5 w-2.5 rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.9)]"
        initial={{ left: "0%" }}
        animate={{ left: "100%" }}
        transition={{ duration: 0.9, ease: "easeInOut", repeat: Infinity }}
      />
    )}
  </div>
);

/* Burbuja de nota de voz */
const VoiceNote = ({ mine }) => (
  <span className="flex items-center gap-2 py-0.5">
    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-white ${mine ? "bg-[#00A884]" : "bg-slate-400"}`}>
      <Play className="h-3.5 w-3.5 fill-current" />
    </span>
    <span className="flex h-5 items-end gap-[2px]">
      {[6, 12, 8, 16, 10, 18, 7, 14, 9, 15, 6, 11, 8, 13].map((h, k) => (
        <span key={k} className={`w-[3px] rounded-full ${mine ? "bg-[#00A884]/70" : "bg-slate-400/70"}`} style={{ height: h }} />
      ))}
    </span>
    <span className="text-[11px] text-slate-500">0:04</span>
    <Mic className={`h-3.5 w-3.5 ${mine ? "text-[#00A884]" : "text-slate-400"}`} />
  </span>
);

const Tecnologias = () => {
  const { language } = useLanguage();
  const c = COPY[language] || COPY.es;

  const [step, setStep] = useState(0);
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { margin: "-150px" });

  useEffect(() => {
    if (!inView) return undefined;
    const id = setInterval(() => {
      setStep((s) => (s >= SCRIPT.length - 1 + HOLD_STEPS ? 0 : s + 1));
    }, STEP_MS);
    return () => clearInterval(id);
  }, [inView]);

  const current = SCRIPT[Math.min(step, SCRIPT.length - 1)];
  const finished = step >= SCRIPT.length;
  const visible = SCRIPT.slice(0, step + 1);
  const messages = visible.filter((s) => s.chat).map((s, k) => ({ ...s.chat, key: k }));
  const doneActions = new Set(visible.filter((s) => s.action).map((s) => s.action));
  const next = SCRIPT[step + 1];
  const isTyping = !!(next && next.chat && next.chat.from === "agent");

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-16 lg:py-28 bg-white overflow-hidden font-sans border-t border-slate-100"
    >
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:28px_28px] opacity-40 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Encabezado */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-700 text-xs tracking-widest uppercase font-semibold mb-6 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>{c.badge}</span>
          </Motion.div>
          <Motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 mb-4 sm:mb-6 tracking-tight"
          >
            {c.title}
          </Motion.h2>
          <Motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-slate-600 font-light leading-relaxed"
          >
            {c.desc}
          </Motion.p>
        </div>

        {/* Recorrido: WhatsApp → Meta → Python → Claude → herramientas */}
        <div className="mb-10 lg:mb-12 flex flex-wrap items-center justify-center gap-y-3">
          {c.pipeline.map((label, i) => {
            const P = PIPELINE[i];
            const on = !finished && PIPELINE_ACTIVE[current.cap].includes(i);
            return (
              <div key={label} className="flex items-center">
                <span
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all duration-500 ${
                    on
                      ? "border-blue-300 bg-white text-slate-900 shadow-[0_8px_24px_-10px_rgba(37,99,235,0.6)] scale-105"
                      : "border-slate-200 bg-white/70 text-slate-500"
                  }`}
                >
                  <P.icon className="h-4 w-4" style={{ color: P.color }} />
                  {label}
                </span>
                {i < c.pipeline.length - 1 && <ChevronRight className="mx-1 sm:mx-2 h-4 w-4 text-slate-300" />}
              </div>
            );
          })}
        </div>

        <Motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col xl:flex-row items-stretch justify-center gap-8 xl:gap-0"
        >
          {/* 1. CHAT DE WHATSAPP */}
          <div className="w-full max-w-sm xl:w-[310px] shrink-0 mx-auto xl:mx-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_30px_60px_-30px_rgba(15,23,42,0.35)]">
            <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <SiWhatsapp className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold">{c.chatName}</p>
                <p className="text-[11px] text-emerald-100">{isTyping ? c.typing : c.online}</p>
              </div>
            </div>
            <div className="flex h-[400px] flex-col justify-end gap-2 overflow-hidden bg-[#EFEAE2] p-3 bg-[radial-gradient(rgba(0,0,0,0.04)_1px,transparent_1px)] [background-size:14px_14px]">
              <AnimatePresence initial={false}>
                {messages.map((m) => {
                  const mine = m.from === "agent";
                  return (
                    <Motion.div
                      key={m.key}
                      layout
                      initial={{ opacity: 0, y: 12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className={`max-w-[85%] rounded-xl px-3 py-2 text-[13px] leading-snug shadow-sm ${
                        mine ? "self-end rounded-tr-sm bg-[#D9FDD3] text-slate-800" : "self-start rounded-tl-sm bg-white text-slate-800"
                      }`}
                    >
                      {m.voice ? (
                        <>
                          <VoiceNote mine={mine} />
                          {!mine && (
                            <span className="mt-1.5 block border-t border-slate-100 pt-1.5 text-[11px] italic text-slate-500">
                              {c.transcript}
                            </span>
                          )}
                        </>
                      ) : m.pdf ? (
                        <span className="flex items-center gap-2.5 py-0.5">
                          <span className="flex h-9 w-8 items-center justify-center rounded-md bg-red-500 text-[9px] font-bold text-white">
                            PDF
                          </span>
                          <span className="leading-tight">
                            <span className="block text-[12px] font-semibold">{c.pdfName}</span>
                            <span className="block text-[10px] text-slate-500">1 pág · 48 KB</span>
                          </span>
                        </span>
                      ) : (
                        c.chat[m.i]
                      )}
                    </Motion.div>
                  );
                })}
                {isTyping && (
                  <Motion.div
                    key="typing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="self-end flex gap-1 rounded-xl rounded-tr-sm bg-[#D9FDD3] px-3 py-2.5 shadow-sm"
                  >
                    {[0, 1, 2].map((d) => (
                      <Motion.span
                        key={d}
                        className="h-1.5 w-1.5 rounded-full bg-slate-500"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: d * 0.2 }}
                      />
                    ))}
                  </Motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <Connector active={!finished && current.flow === "in"} />

          {/* 2. EL CEREBRO DEL BOT (capacidades de IA, en lenguaje simple) */}
          <div className="w-full max-w-xl mx-auto xl:mx-0 xl:flex-1 xl:min-w-0 flex flex-col justify-center">
            <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 p-5 sm:p-6 shadow-[0_30px_70px_-30px_rgba(15,23,42,0.7)]">
              <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-blue-600/20 blur-[80px]" />
              <div className="relative mb-4 flex items-center gap-3">
                <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Sparkles className="h-5 w-5" />
                  <span className="absolute inset-0 rounded-xl bg-blue-500 animate-ping opacity-20" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-white leading-tight">{c.brainTitle}</h3>
                  <p className="text-xs text-slate-400">{c.brainSub}</p>
                </div>
              </div>

              <div className="relative flex flex-col gap-2">
                {CAPS.map((cap) => {
                  const on = !finished && current.cap === cap.id;
                  const [title, desc, tag] = c.caps[cap.id];
                  return (
                    <div
                      key={cap.id}
                      className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 transition-all duration-500 ${
                        on
                          ? "border-blue-500/60 bg-blue-500/10 shadow-[0_0_30px_-8px_rgba(59,130,246,0.6)]"
                          : "border-slate-800 bg-slate-900/60"
                      }`}
                    >
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{ backgroundColor: `${cap.color}22` }}
                      >
                        <cap.icon className="h-5 w-5" style={{ color: cap.color }} />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className={`block text-sm font-bold ${on ? "text-white" : "text-slate-200"}`}>{title}</span>
                        <span className="block text-xs text-slate-400 leading-snug">{desc}</span>
                      </span>
                      <span
                        className={`hidden sm:inline-block shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                          on ? "bg-blue-500 text-white" : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {tag}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <Connector active={!finished && current.flow === "out"} />

          {/* 3. ACCIONES EN TUS HERRAMIENTAS */}
          <div className="w-full max-w-sm xl:w-[290px] shrink-0 mx-auto xl:mx-0 flex flex-col justify-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">{c.actionsTitle}</p>
            <div className="flex flex-col gap-3">
              {ACTIONS.map((a) => {
                const done = doneActions.has(a.id);
                const active = !finished && current.action === a.id;
                const [title, sub] = c.actions[a.id];
                return (
                  <div
                    key={a.id}
                    className={`flex items-center gap-4 rounded-2xl border bg-white px-4 py-3.5 transition-all duration-500 ${
                      active
                        ? "border-blue-400 shadow-[0_12px_30px_-12px_rgba(37,99,235,0.55)] xl:-translate-x-1"
                        : done
                        ? "border-slate-200 shadow-sm"
                        : "border-slate-200/70 opacity-55"
                    }`}
                  >
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${a.color}14` }}
                    >
                      <a.icon className="h-6 w-6" style={{ color: a.color }} />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-bold text-slate-900">{title}</span>
                      <span className="block truncate text-xs text-slate-500">{sub}</span>
                    </span>
                    {done ? (
                      <Motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {c.doneLabel}
                      </Motion.span>
                    ) : (
                      <span className="text-[11px] font-medium text-slate-400">{c.pending}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Motion.div>
      </div>
    </section>
  );
};

export default Tecnologias;
