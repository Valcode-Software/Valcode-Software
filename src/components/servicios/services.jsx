import { useLanguage } from "../../context/LanguageContext";
import { motion as Motion } from "framer-motion";
import { Sparkles, TrendingUp, Award, Clock, Plug } from "lucide-react";
import {
  SiGooglesheets,
  SiGmail,
  SiHubspot,
  SiZoho,
  SiClaude,
  SiOllama,
  SiElevenlabs,
} from "react-icons/si";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";

/* Logo suelto (sin cuadro): grande, con brillo de su color y nombre al pie */
const LogoItem = ({ item, delay = 0, size = "lg" }) => {
  const iconSize = size === "xl" ? "h-16 w-16 sm:h-20 sm:w-20" : "h-14 w-14 sm:h-16 sm:w-16";
  return (
    <Motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay }}
      className="group relative flex w-24 sm:w-28 flex-col items-center gap-3 cursor-default"
      title={item.name}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 h-20 w-20 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-60"
        style={{ backgroundColor: item.color }}
      />
      <item.icon
        className={`relative ${iconSize} drop-shadow-sm transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-110`}
        style={{ color: item.color }}
      />
      <span className="relative text-sm font-semibold text-slate-500 transition-colors duration-300 group-hover:text-slate-900 whitespace-nowrap">
        {item.name}
      </span>
    </Motion.div>
  );
};

export default function Services() {
  const { t } = useLanguage();
  
  // Herramientas con las que se conecta el agente
  const integrations = [
    { name: "Google Sheets", icon: SiGooglesheets, color: "#0F9D58" },
    { name: "Excel", icon: PiMicrosoftExcelLogoFill, color: "#217346" },
    { name: "Gmail", icon: SiGmail, color: "#EA4335" },
    { name: "HubSpot", icon: SiHubspot, color: "#FF7A59" },
    { name: "Zoho CRM", icon: SiZoho, color: "#E42527" },
  ];

  // Tecnología de IA que usamos
  const tools = [
    { name: "Claude", icon: SiClaude, color: "#D97757" },
    { name: "Ollama", icon: SiOllama, color: "#0F172A" },
    { name: "ElevenLabs", icon: SiElevenlabs, color: "#0F172A" },
  ];

  // Métricas corporativas orientadas a resultados
  const corporateStats = [
    {
      icon: <TrendingUp className="w-5 h-5 text-blue-600" />,
      value: "+2",
      label: "Proyectos ejecutados con éxito"
    },
    {
      icon: <Clock className="w-5 h-5 text-blue-600" />,
      value: "1 Año",
      label: "De experiencia en el mercado"
    },
    {
      icon: <Award className="w-5 h-5 text-blue-600" />,
      value: "100%",
      label: "Enfoque en escalabilidad y tecnología"
    },
    {
      icon: <Sparkles className="w-5 h-5 text-blue-600" />,
      value: "24/7",
      label: "Sistemas automatizados y activos"
    }
  ];

  return (
    <section className="relative w-full py-16 lg:py-28 bg-white overflow-hidden font-sans border-t border-slate-100">
      
      {/* Patrón de puntos minimalista de fondo */}
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:28px_28px] opacity-40 pointer-events-none"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        
        {/* TÍTULO Y HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-20">
          <Motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-700 text-xs tracking-widest uppercase font-semibold mb-6 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>{t("servicios_subtitle") || "Soluciones Tecnológicas de Vanguardia"}</span>
          </Motion.div>

          <Motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 mb-4 sm:mb-6 tracking-tight"
          >
            {t("servicios_title") || "Nuestros Servicios"}
          </Motion.h2>
          
          <Motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-slate-600 font-light leading-relaxed"
          >
            {t("servicios_desc") || "Impulsamos la transformación digital de tu empresa mediante software a la medida, automatización inteligente y agentes de IA avanzados."}
          </Motion.p>
        </div>

        {/* BLOQUE DE ESTADÍSTICAS CORPORATIVAS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-16 lg:mb-20">
          {corporateStats.map((stat, idx) => (
            <Motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: idx * 0.1 }}
              className="p-5 sm:p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 shadow-sm flex items-center gap-4 hover:border-slate-300 transition-colors"
            >
              <div className="p-3 rounded-xl bg-white shadow-sm border border-slate-100 shrink-0">
                {stat.icon}
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-950">{stat.value}</div>
                <div className="text-[11px] sm:text-xs text-slate-500 font-medium leading-tight">{stat.label}</div>
              </div>
            </Motion.div>
          ))}
        </div>

        {/* INTEGRACIONES DEL AGENTE */}
        <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-14">
          <Motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-[11px] tracking-widest uppercase font-semibold mb-4"
          >
            <Plug className="w-3.5 h-3.5" />
            {t("servicios_int_badge")}
          </Motion.span>
          <Motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.1 }}
            className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight mb-3"
          >
            {t("servicios_int_title")}
          </Motion.h3>
          <Motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: 0.2 }}
            className="text-sm sm:text-base text-slate-600 leading-relaxed"
          >
            {t("servicios_int_desc")}
          </Motion.p>
        </div>

        <div className="flex flex-wrap justify-center gap-x-10 gap-y-10 sm:gap-x-14 lg:gap-x-20">
          {integrations.map((item, i) => (
            <LogoItem key={item.name} item={item} delay={i * 0.08} size="lg" />
          ))}
        </div>

        {/* HERRAMIENTAS / TECNOLOGÍA QUE USAMOS */}
        <Motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          className="mt-14 lg:mt-20"
        >
          <div className="flex items-center gap-4 mb-8">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-200" />
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-slate-500 text-center">
              {t("servicios_tools_title")}
            </p>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-200" />
          </div>

          <div className="flex flex-wrap justify-center gap-x-14 gap-y-10 sm:gap-x-20 lg:gap-x-28">
            {tools.map((tool, i) => (
              <LogoItem key={tool.name} item={tool} delay={i * 0.1} size="xl" />
            ))}
          </div>
        </Motion.div>

      </div>
    </section>
  );
}