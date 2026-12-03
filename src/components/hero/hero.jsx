import { useEffect, useRef, useState } from "react";
import { motion as Motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Volume2, VolumeX, CalendarCheck } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
//import heroImg from "../../assets/img/bussines.png";
import heroVideo from "../../assets/Video/neuronas-valcode.mp4";
import agenteVideo from "../../assets/Video/agente-whatsapp-iphone-web.mp4";
import NeuralBrain from "./NeuralBrain";

const CALENDLY_LINK = "https://calendly.com/softwarevalcode/nueva-reunion";

export default function HeroSection() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    if (!video.muted) video.play().catch(() => {});
  };

  const title = t("hero_main_title") || "Agentes de IA que impulsan tu empresa";
  const description = t("hero_main_desc") || "Creamos software a medida y agentes inteligentes que automatizan procesos, mejoran la atención y convierten oportunidades en crecimiento para tu negocio.";

  // En lugar de guardar el string completo, guardamos el índice de la letra actual
  const [titleIndex, setTitleIndex] = useState(0);
  const [descIndex, setDescIndex] = useState(0);

  useEffect(() => {
    setTitleIndex(0);
    setDescIndex(0);

    let tIndex = 0;
    let dIndex = 0;
    let descriptionTimer;

    const titleTimer = window.setInterval(() => {
      tIndex += 1;
      setTitleIndex(tIndex);

      if (tIndex >= title.length) {
        window.clearInterval(titleTimer);
      }
    }, 42);

    const descriptionStartTimer = window.setTimeout(() => {
      descriptionTimer = window.setInterval(() => {
        dIndex += 1;
        setDescIndex(dIndex);

        if (dIndex >= description.length) {
          window.clearInterval(descriptionTimer);
        }
      }, 12);
    }, title.length * 42 + 200);

    return () => {
      window.clearInterval(titleTimer);
      window.clearTimeout(descriptionStartTimer);
      window.clearInterval(descriptionTimer);
    };
  }, [title, description]);

  // Dividimos el texto en "visible" (lo que ya se tipeó) e "invisible" (lo que falta)
  // para que el bloque no salte de tamaño mientras se escribe.
  const visibleTitle = title.slice(0, titleIndex);
  const invisibleTitle = title.slice(titleIndex);

  const visibleDesc = description.slice(0, descIndex);
  const invisibleDesc = description.slice(descIndex);

  return (
    <section className="relative w-full min-h-[100dvh] overflow-hidden bg-black flex flex-col justify-center">
      {/* Fondo: robot con animación sutil */}
      <Motion.div
        initial={{ scale: 1.05 }}
        animate={{ scale: 1 }}
        transition={{ duration: 15, ease: "linear", repeat: Infinity, repeatType: "reverse" }}
        className="absolute inset-0"
      >
        <video
          src={heroVideo}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover object-top opacity-75"
        />
      </Motion.div>

      {/* Overlays para que el cerebro y el texto resalten sobre el robot */}
      <div className="absolute inset-0 bg-black/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/65 to-black/40" />

      <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] items-center gap-12 lg:gap-16 px-6 sm:px-12 md:px-20 pt-32 pb-14 sm:pb-16">
        {/* IZQUIERDA: cerebro arriba, texto abajo */}
        <div className="flex flex-col items-start text-left min-w-0">
          <Motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative w-full max-w-[min(500px,46vh)] -ml-2 mb-4"
          >
            {/* Resplandor azul detrás del cerebro */}
            <div className="pointer-events-none absolute inset-[-12%] rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.35),rgba(2,6,23,0.55)_60%,transparent)] blur-xl" />
            <NeuralBrain className="relative drop-shadow-[0_0_18px_rgba(96,165,250,0.45)]" />
          </Motion.div>

          <Motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
            aria-label={title}
            className="text-white text-[clamp(2rem,min(4.8vw,6.8vh),4.5rem)] font-extrabold tracking-tight leading-[1.08] drop-shadow-2xl mb-4 max-w-4xl bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent break-words w-full"
          >
            <span>{visibleTitle}</span>
            <span aria-hidden="true" className="opacity-0">{invisibleTitle}</span>
          </Motion.h1>

          <Motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
            aria-label={description}
            className="text-gray-200 text-[clamp(1rem,min(1.5vw,2.4vh),1.35rem)] font-light leading-relaxed max-w-2xl drop-shadow-md mb-8 break-words w-full"
          >
            <span>{visibleDesc}</span>
            <span aria-hidden="true" className="opacity-0">{invisibleDesc}</span>
          </Motion.p>

          <Motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <button
              onClick={() => navigate("/servicios")}
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-blue-600 text-white font-semibold text-[15px] transition-all duration-300 hover:bg-blue-700 hover:scale-105 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] active:scale-95 flex items-center justify-center"
            >
              {t("btn_servicios") || "Explorar soluciones"}
            </button>

            <button
              onClick={() => navigate("/contacto")}
              className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-transparent border border-white/80 text-white font-semibold text-[15px] transition-all duration-300 hover:bg-white hover:text-black hover:scale-105 active:scale-95 backdrop-blur-sm flex items-center justify-center"
            >
              {t("btn_contacto") || "Hablemos de tu proyecto"}
            </button>
          </Motion.div>
        </div>

        {/* DERECHA: video del agente de IA vía WhatsApp + Agendar demo */}
        <Motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.9, ease: "easeOut" }}
          className="flex flex-col items-center gap-5 w-full lg:w-auto"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-blue-200 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400/70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-400" />
            </span>
            {t("hero_video_badge")}
          </div>

          <div className="relative aspect-[9/16] h-[min(84vh,780px)] min-h-[480px] max-w-[92vw]">
            {/* Brillo suave detrás del teléfono (sin marco) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[12%] rounded-full bg-blue-500/25 blur-[70px]"
            />
            <video
              ref={videoRef}
              src={agenteVideo}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label={t("hero_video_badge")}
              className="relative h-full w-full object-contain [filter:brightness(1.12)_contrast(1.08)_saturate(1.05)] [transform:translateZ(0)] [backface-visibility:hidden] [mask-image:radial-gradient(ellipse_85%_80%_at_50%_50%,#000_75%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_85%_80%_at_50%_50%,#000_75%,transparent_100%)]"
            />
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Activar sonido" : "Silenciar"}
              className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-all duration-300 hover:bg-black/80 hover:scale-105"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>

          <p className="max-w-[360px] text-center text-sm leading-relaxed text-gray-300">
            {t("hero_video_caption")}
          </p>

          <a
            href={CALENDLY_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-8 py-3.5 text-[15px] font-semibold text-white transition-all duration-300 hover:bg-blue-700 hover:scale-105 hover:shadow-[0_0_24px_rgba(37,99,235,0.5)] active:scale-95"
          >
            <CalendarCheck className="h-[18px] w-[18px]" />
            {t("btn_agendar_demo")}
          </a>
        </Motion.div>
      </div>
    </section>
  );
}
