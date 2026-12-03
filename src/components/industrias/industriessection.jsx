import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  Stethoscope, Smile, UtensilsCrossed, ShoppingBag,
  House, Car, Scissors, Dumbbell,
  Bot, ArrowRight, Sparkles, Mic, Clock,
  ChevronLeft, BadgeCheck, Video, Phone, CheckCheck, Paperclip,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

/* ------------------------------------------------------------------ */
/* Sectores y conversación de ejemplo (ES / EN)                         */
/* ------------------------------------------------------------------ */
const SECTORS = [
  { id: "salud", icon: Stethoscope, color: "#0EA5E9" },
  { id: "odonto", icon: Smile, color: "#14B8A6" },
  { id: "rest", icon: UtensilsCrossed, color: "#F97316" },
  { id: "ecom", icon: ShoppingBag, color: "#8B5CF6" },
  { id: "inmo", icon: House, color: "#2563EB" },
  { id: "auto", icon: Car, color: "#EF4444" },
  { id: "belleza", icon: Scissors, color: "#EC4899" },
  { id: "gym", icon: Dumbbell, color: "#16A34A" },
];

const COPY = {
  es: {
    agent: "Agente IA",
    online: "En línea · responde en segundos",
    typing: "escribiendo…",
    today: "Hoy",
    placeholder: "Mensaje",
    automates: "Automatiza",
    footer: ["Texto y notas de voz", "24/7"],
    sectors: {
      salud: ["Clínicas", "¿Tienen cita con medicina general para mañana?", "¡Claro! Tengo 9:30 am o 4:00 pm. ¿Cuál te sirve? Te enviaré un recordatorio un día antes 📅", ["Agenda citas", "Recordatorios", "Dudas de pacientes"]],
      odonto: ["Odontología", "¿Cuánto cuesta un blanqueamiento?", "Te comparto la lista de precios 😁 ¿Te agendo una valoración esta semana?", ["Cotizaciones", "Valoraciones", "Seguimiento"]],
      rest: ["Restaurantes", "Quiero 2 hamburguesas a domicilio", "¡Listo! 🍔 2 hamburguesas clásicas. ¿Pagas con Nequi o en efectivo?", ["Toma pedidos", "Menú digital", "Pagos"]],
      ecom: ["Tiendas online", "¿Tienen estos tenis en talla 40?", "¡Sí! Quedan pocos pares en talla 40 👟 ¿Te separo uno y te envío el link de pago?", ["Catálogo", "Recomendaciones", "Cierre de ventas"]],
      inmo: ["Inmobiliarias", "Busco apartamento en arriendo en Chapinero", "Tengo varias opciones de 2 habitaciones en Chapinero 🏠 ¿Agendamos una visita el sábado?", ["Filtra inmuebles", "Califica clientes", "Agenda visitas"]],
      auto: ["Concesionarios", "¿Cuánto me queda la cuota de una moto?", "Te la simulo en segundos 🏍️ ¿Cuánto darías de cuota inicial y a cuántos meses?", ["Cotizaciones", "Financiación", "Pruebas de manejo"]],
      belleza: ["Salones y barberías", "¿Hay turno para corte hoy?", "Sí ✂️ tengo a las 5:30 pm con Andrés. ¿Te lo reservo?", ["Reservas", "Confirmaciones", "Menos inasistencias"]],
      gym: ["Gimnasios", "¿Cuánto vale el plan mensual?", "Te envío todos los planes 💪 ¿Quieres agendar una clase de prueba?", ["Planes", "Membresías", "Horarios"]],
    },
  },
  en: {
    agent: "AI Agent",
    online: "Online · replies in seconds",
    typing: "typing…",
    today: "Today",
    placeholder: "Message",
    automates: "Automates",
    footer: ["Text and voice notes", "24/7"],
    sectors: {
      salud: ["Clinics", "Do you have a general practice appointment tomorrow?", "Sure! I have 9:30 am or 4:00 pm. Which works for you? I'll send you a reminder the day before 📅", ["Appointments", "Reminders", "Patient questions"]],
      odonto: ["Dental", "How much is teeth whitening?", "Here's our price list 😁 Shall I book you a consultation this week?", ["Quotes", "Consultations", "Follow-ups"]],
      rest: ["Restaurants", "I'd like 2 burgers delivered", "Done! 🍔 2 classic burgers. Paying by card or cash?", ["Orders", "Digital menu", "Payments"]],
      ecom: ["Online stores", "Do you have these sneakers in size 9?", "Yes! Only a few pairs left in size 9 👟 Shall I reserve one and send the payment link?", ["Catalog", "Recommendations", "Closing sales"]],
      inmo: ["Real estate", "I'm looking for a 2-bedroom apartment to rent", "I have several 2-bedroom options 🏠 Shall we schedule a visit on Saturday?", ["Filters listings", "Qualifies leads", "Books visits"]],
      auto: ["Dealerships", "What would the monthly payment be for a motorcycle?", "I'll calculate it in seconds 🏍️ How much down payment and over how many months?", ["Quotes", "Financing", "Test drives"]],
      belleza: ["Salons & barbers", "Any slot for a haircut today?", "Yes ✂️ 5:30 pm with Andrés. Shall I book it?", ["Bookings", "Confirmations", "Fewer no-shows"]],
      gym: ["Gyms", "How much is the monthly plan?", "Here are all our plans 💪 Want to book a trial class?", ["Plans", "Memberships", "Schedules"]],
    },
  },
};

const ROTATE_MS = 6000;

/* Orbe animado que representa al agente de IA */
const AgentOrb = ({ color }) => (
  <div className="relative h-10 w-10 shrink-0">
    <Motion.span
      className="absolute inset-0 rounded-full blur-md"
      style={{ background: `radial-gradient(circle, ${color}, transparent 70%)` }}
      animate={{ scale: [1, 1.25, 1], opacity: [0.6, 1, 0.6] }}
      transition={{ duration: 2.4, repeat: Infinity }}
    />
    <Motion.span
      className="absolute inset-1 rounded-full"
      style={{ background: `conic-gradient(from 0deg, ${color}, #3B82F6, #8B5CF6, ${color})` }}
      animate={{ rotate: 360 }}
      transition={{ duration: 6, ease: "linear", repeat: Infinity }}
    />
    <span className="absolute inset-[5px] flex items-center justify-center rounded-full bg-white">
      <Sparkles className="h-4 w-4" style={{ color }} />
    </span>
  </div>
);

const IndustriesSection = () => {
  const { t, language } = useLanguage();
  const c = COPY[language] || COPY.es;

  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState(0); // 0: mensaje del cliente, 1: IA pensando, 2: respuesta
  const [paused, setPaused] = useState(false);

  const select = (i) => {
    setActive(i);
    setPhase(0);
  };

  // Secuencia de la conversación al cambiar de sector
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 700);
    const t2 = setTimeout(() => setPhase(2), 2000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [active]);

  // Rotación automática entre sectores
  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => {
      setActive((a) => (a + 1) % SECTORS.length);
      setPhase(0);
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, [paused]);

  const sector = SECTORS[active];
  const [name, question, answer, skills] = c.sectors[sector.id];
  const SectorIcon = sector.icon;

  return (
    <section className="relative w-full py-16 lg:py-28 bg-slate-50 overflow-hidden font-sans border-t border-slate-100">
      {/* Fondo: patrón de puntos + brillo suave del color del sector */}
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-50 pointer-events-none" />
      <Motion.div
        className="absolute top-1/3 right-0 h-[420px] w-[420px] rounded-full blur-[140px] pointer-events-none"
        animate={{ backgroundColor: `${sector.color}1f` }}
        transition={{ duration: 1 }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Encabezado */}
        <div className="text-center max-w-2xl mx-auto mb-12 lg:mb-16">
          <Motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 text-xs tracking-widest uppercase font-semibold mb-6 shadow-sm"
          >
            <Bot className="w-3.5 h-3.5 text-blue-600" />
            <span>{t("industries_tag")}</span>
          </Motion.div>
          <Motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 mb-4 sm:mb-6 tracking-tight"
          >
            {t("industries_title")}
          </Motion.h2>
          <Motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-slate-600 font-light leading-relaxed"
          >
            {t("industries_subtitle")}
          </Motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-12 items-center mb-12 lg:mb-16">
          {/* Sectores */}
          <div className="grid grid-cols-2 gap-3">
            {SECTORS.map((s, i) => {
              const on = i === active;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    select(i);
                    setPaused(true);
                  }}
                  className={`group relative flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all duration-300 focus-visible:outline-none ${
                    on
                      ? "border-slate-300 bg-white shadow-[0_12px_30px_-12px_rgba(15,23,42,0.25)]"
                      : "border-slate-200/80 bg-white/70 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
                    style={{ backgroundColor: `${s.color}14`, color: s.color }}
                  >
                    <s.icon strokeWidth={1.8} className="h-5 w-5" />
                  </span>
                  <span className={`text-sm font-semibold leading-tight ${on ? "text-slate-900" : "text-slate-500 group-hover:text-slate-800"}`}>
                    {c.sectors[s.id][0]}
                  </span>
                  {on && (
                    <Motion.span
                      layoutId="sector-indicator"
                      className="absolute inset-y-3 left-0 w-[3px] rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                  )}
                  {on && !paused && (
                    <Motion.span
                      key={`bar-${active}`}
                      className="absolute bottom-0 left-4 right-4 h-[2px] origin-left rounded-full"
                      style={{ backgroundColor: s.color }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Agente de IA en vivo: chat estilo mensajería */}
          <div className="mx-auto w-full max-w-[460px]">
            <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_40px_80px_-40px_rgba(15,23,42,0.45)]">
              {/* Cabecera */}
              <div className="flex items-center gap-3 bg-[#0F6B5C] px-4 py-3 text-white">
                <ChevronLeft className="h-5 w-5 shrink-0 opacity-80" />
                <AgentOrb color={sector.color} />
                <div className="min-w-0 flex-1">
                  <AnimatePresence mode="wait">
                    <Motion.p
                      key={`n-${active}-${language}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-center gap-1.5 truncate text-[15px] font-semibold"
                    >
                      {c.agent} · {name}
                      <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-200" />
                    </Motion.p>
                  </AnimatePresence>
                  <p className="text-[11px] text-emerald-100/90">
                    {phase === 1 ? (
                      <span className="italic">{c.typing}</span>
                    ) : (
                      c.online
                    )}
                  </p>
                </div>
                <Video className="h-5 w-5 shrink-0 opacity-80" />
                <Phone className="h-[18px] w-[18px] shrink-0 opacity-80" />
              </div>

              {/* Conversación */}
              <div
                className="relative flex min-h-[260px] flex-col justify-end gap-2 px-3 py-4 sm:px-4"
                style={{
                  backgroundColor: "#EEE8DF",
                  backgroundImage:
                    "radial-gradient(rgba(15,107,92,0.09) 1.2px, transparent 1.2px), radial-gradient(rgba(15,107,92,0.06) 1px, transparent 1px)",
                  backgroundSize: "22px 22px, 22px 22px",
                  backgroundPosition: "0 0, 11px 11px",
                }}
              >
                <span className="mx-auto mb-1 rounded-md bg-white/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500 shadow-sm">
                  {c.today}
                </span>

                {/* Mensaje del cliente */}
                <AnimatePresence mode="wait">
                  <Motion.div
                    key={`q-${active}-${language}`}
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative self-end max-w-[82%] rounded-lg rounded-tr-none bg-[#D7F8CF] px-3 pb-1.5 pt-2 text-[13.5px] leading-snug text-slate-800 shadow-[0_1px_1px_rgba(0,0,0,0.08)]"
                  >
                    <span className="absolute -right-2 top-0 h-0 w-0 border-l-[10px] border-t-[10px] [border-top-color:#D7F8CF] [border-left-color:transparent]" />
                    {question}
                    <span className="ml-2 inline-flex translate-y-0.5 items-center gap-0.5 text-[10px] text-slate-500">
                      9:41
                      <CheckCheck className={`h-3.5 w-3.5 transition-colors duration-500 ${phase >= 1 ? "text-sky-500" : "text-slate-400"}`} />
                    </span>
                  </Motion.div>
                </AnimatePresence>

                <AnimatePresence mode="wait">
                  {phase === 1 && (
                    <Motion.div
                      key="typing"
                      initial={{ opacity: 0, y: 8, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="relative self-start flex items-center gap-1 rounded-lg rounded-tl-none bg-white px-3.5 py-3 shadow-[0_1px_1px_rgba(0,0,0,0.08)]"
                    >
                      <span className="absolute -left-2 top-0 h-0 w-0 border-r-[10px] border-t-[10px] [border-right-color:transparent] [border-top-color:#fff]" />
                      {[0, 1, 2].map((d) => (
                        <Motion.span
                          key={d}
                          className="h-2 w-2 rounded-full bg-slate-400"
                          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                          transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }}
                        />
                      ))}
                    </Motion.div>
                  )}
                  {phase === 2 && (
                    <Motion.div
                      key={`a-${active}-${language}`}
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="relative self-start max-w-[85%] rounded-lg rounded-tl-none bg-white px-3 pb-1.5 pt-2 text-[13.5px] leading-snug text-slate-800 shadow-[0_1px_1px_rgba(0,0,0,0.08)]"
                    >
                      <span className="absolute -left-2 top-0 h-0 w-0 border-r-[10px] border-t-[10px] [border-right-color:transparent] [border-top-color:#fff]" />
                      <span className="mb-0.5 flex items-center gap-1 text-[11px] font-semibold" style={{ color: sector.color }}>
                        <Sparkles className="h-3 w-3" /> {c.agent}
                      </span>
                      {answer}
                      <span className="ml-2 inline-flex translate-y-0.5 text-[10px] text-slate-400">9:41</span>
                    </Motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Barra para escribir */}
              <div className="flex items-center gap-2 bg-[#EEE8DF] px-3 pb-3">
                <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] text-slate-400 shadow-sm">
                  <Smile className="h-4 w-4" />
                  <span className="flex-1 truncate">{c.placeholder}</span>
                  <Paperclip className="h-4 w-4" />
                </div>
                <Motion.span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0F6B5C] text-white shadow-md"
                  animate={phase === 1 ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                  transition={{ duration: 0.9, repeat: phase === 1 ? Infinity : 0 }}
                >
                  <Mic className="h-[18px] w-[18px]" />
                </Motion.span>
              </div>
            </div>

            {/* Qué automatiza */}
            <div className="mt-5 px-1">
              <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">{c.automates}</p>
              <div className="flex flex-wrap gap-2">
                {skills.map((sk) => (
                  <span
                    key={sk}
                    className="rounded-full border px-3 py-1 text-xs font-semibold"
                    style={{ borderColor: `${sector.color}40`, backgroundColor: `${sector.color}10`, color: sector.color }}
                  >
                    {sk}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-4 text-[11px] text-slate-500">
                <span className="flex items-center gap-1.5"><Mic className="h-3.5 w-3.5" />{c.footer[0]}</span>
                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{c.footer[1]}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Botón Call to Action */}
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ delay: 0.4 }}
          className="flex justify-center"
        >
          <Link
            to="/contacto"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 rounded-full bg-blue-600 text-white font-semibold text-[15px] sm:text-base transition-all duration-300 hover:bg-blue-700 hover:scale-105 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] active:scale-95"
          >
            {t("industries_contactanos")}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Motion.div>
      </div>
    </section>
  );
};

export default IndustriesSection;
