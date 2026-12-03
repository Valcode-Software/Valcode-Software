import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion as Motion, AnimatePresence, useInView } from "framer-motion";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  ArrowRight,
  Sparkles,
  Brain,
  Route,
  ShieldCheck,
  Cpu,
  Rocket,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  Star,
  Globe,
  MousePointer2,
  X,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

// Ajusta estas rutas si tu carpeta de assets es diferente
import valdrenVideo from "../../assets/Video/Valdren_AI_Valcode_Software.mp4";
import valdrenPoster from "../../assets/img/valdren-poster.jpg";
import ispoweringImg from "../../assets/img/ispoweirn1.png";
import amcoImg from "../../assets/img/proyecto amco.jpeg";

const ISP_DEMO_URL = "https://ispowering.onrender.com/";
const AMCO_URL = "https://www.amcoltda.com/";
const CALENDLY_LINK = "https://calendly.com/softwarevalcode/nueva-reunion";

// Capítulos del video (segundos exactos de la edición)
const CHAPTERS = [
  { start: 7.0, key: "porque_ch1", label: "Describe tu caso" },
  { start: 18.9, key: "porque_ch2", label: "La IA redacta contigo" },
  { start: 34.9, key: "porque_ch3", label: "Radica en un clic" },
  { start: 51.1, key: "porque_ch4", label: "Clasificación automática" },
  { start: 61.8, key: "porque_ch5", label: "Directo al área correcta" },
  { start: 67.3, key: "porque_ch6", label: "Trazabilidad y control humano" },
];

// Recorrido guiado: un cursor que visita cada proyecto solo
const TOUR = [
  { id: "amco-img", card: "amco", ms: 3600 },
  { id: "amco-btn", card: "amco", click: true, ms: 3000 },
  { id: "valdren", card: "valdren", click: true, action: "play", ms: 5200 },
  { id: "isp-img", card: "isp", ms: 3600 },
  { id: "isp-btn", card: "isp", click: true, ms: 3000 },
  { id: "cta", card: "cta", click: true, ms: 3600 },
];

const TOUR_COPY = {
  es: {
    start: "Ver recorrido guiado",
    replay: "Repetir recorrido",
    label: "Recorrido guiado",
    skip: "Saltar",
    steps: [
      "Proyecto destacado: el sitio web corporativo de AMCO Ltda.",
      "Puedes visitarlo en vivo: amcoltda.com",
      "Valdren AI: mira cómo el agente clasifica PQRS solo",
      "ISPowering: plataforma que conecta emprendedores e inversionistas",
      "Pruébala tú mismo en la demo en vivo",
      "¿Quieres algo así para tu empresa? Agendemos una reunión",
    ],
  },
  en: {
    start: "Watch guided tour",
    replay: "Replay tour",
    label: "Guided tour",
    skip: "Skip",
    steps: [
      "Featured project: AMCO Ltda.'s corporate website",
      "Visit it live: amcoltda.com",
      "Valdren AI: watch the agent classify requests on its own",
      "ISPowering: a platform connecting entrepreneurs and investors",
      "Try it yourself in the live demo",
      "Want something like this? Let's book a meeting",
    ],
  },
};

const formatTime = (s) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
};

const PorqueValcode = () => {
  const { t, language } = useLanguage();
  const videoRef = useRef(null);
  const sectionRef = useRef(null);
  const amcoCardRef = useRef(null);
  const startBtnRef = useRef(null);
  const targets = useRef({});
  const setTarget = (id) => (el) => {
    targets.current[id] = el;
  };

  const tourCopy = TOUR_COPY[language] || TOUR_COPY.es;
  const [tourStep, setTourStep] = useState(-1);
  const [cursor, setCursor] = useState({ x: 0, y: 0, w: 0 });
  const [clickKey, setClickKey] = useState(0);
  const autoRan = useRef(false);
  const amcoInView = useInView(amcoCardRef, { once: true, amount: 0.3 });
  const sectionInView = useInView(sectionRef, { amount: 0.15 });
  const touring = tourStep >= 0;
  const activeTarget = touring ? TOUR[tourStep].id : null;
  const activeCard = touring ? TOUR[tourStep].card : null;

  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const features = [
    {
      icon: <Brain className="w-5 h-5" />,
      title: t("porque_feat1_title") || "Entiende el lenguaje natural",
      desc: t("porque_feat1_desc") || "El ciudadano escribe con sus palabras; la IA estructura la solicitud.",
    },
    {
      icon: <Route className="w-5 h-5" />,
      title: t("porque_feat2_title") || "Clasifica y enruta",
      desc: t("porque_feat2_desc") || "Identifica tipo, prioridad y área responsable de forma automática.",
    },
    {
      icon: <ShieldCheck className="w-5 h-5" />,
      title: t("porque_feat3_title") || "Trazabilidad con control humano",
      desc: t("porque_feat3_desc") || "Historial completo y el asesor puede corregir la clasificación.",
    },
  ];

  const activeChapter = CHAPTERS.reduce((acc, ch, i) => (time >= ch.start ? i : acc), -1);

  // Pausa el video cuando sale de la pantalla
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const play = () => {
    const v = videoRef.current;
    if (!v) return;
    setStarted(true);
    v.play().catch(() => {});
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) play();
    else v.pause();
  };

  const seekTo = (seconds) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = seconds;
    play();
  };

  const onScrub = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    seekTo(ratio * (duration || 0));
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const fullscreen = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen();
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iOS
  };

  const progress = duration ? (time / duration) * 100 : 0;

  // ---------- Recorrido guiado ----------
  const pointOf = useCallback((el) => {
    const section = sectionRef.current;
    if (!section || !el) return null;
    const s = section.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, w: s.width };
  }, []);

  // guided = el usuario pidió el recorrido: ahí sí lo llevamos con scroll suave.
  // Si toca o hace scroll, dejamos de mover la página y el cursor solo lo acompaña.
  const guided = useRef(false);

  const startTour = useCallback(
    (byUser = false) => {
      guided.current = byUser === true;
      const from = pointOf(startBtnRef.current);
      if (from) setCursor(from);
      setTourStep(0);
    },
    [pointOf]
  );

  const stopTour = useCallback(() => setTourStep(-1), []);

  // Arranca solo la primera vez que la sección entra en pantalla
  useEffect(() => {
    if (!amcoInView || autoRan.current) return;
    autoRan.current = true;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => startTour(false), 700);
    return () => window.clearTimeout(id);
  }, [amcoInView, startTour]);

  // Cada paso: NO mueve la página. Si el proyecto no está en pantalla,
  // el cursor espera a que el usuario llegue ahí y entonces sigue.
  useEffect(() => {
    if (tourStep < 0) return;
    const step = TOUR[tourStep];
    const el = targets.current[step.id];
    const timers = [];
    let started = false;

    const isVisible = () => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      return r.top >= 70 && r.bottom <= vh - 20 ? true : r.top < vh * 0.75 && r.bottom > vh * 0.25;
    };

    const place = () => {
      const p = pointOf(el);
      if (p) setCursor(p);
    };

    const run = () => {
      if (started || !isVisible()) return;
      started = true;
      place();
      // las tarjetas tienen animación de entrada: reajustamos al terminar
      timers.push(window.setTimeout(place, 700));

      if (step.click) {
        timers.push(
          window.setTimeout(() => {
            setClickKey((k) => k + 1);
            if (step.action === "play" && videoRef.current && videoRef.current.paused) {
              videoRef.current.muted = true;
              setMuted(true);
              play();
            }
          }, 1300)
        );
      }
      timers.push(
        window.setTimeout(() => {
          setTourStep((i) => (i + 1 < TOUR.length ? i + 1 : -1));
        }, step.ms)
      );
    };

    const onScroll = () => run();
    const onResize = () => {
      if (started) place();
    };
    const release = () => {
      guided.current = false;
    };

    if (guided.current && el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    timers.push(window.setTimeout(run, 250));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("touchstart", release, { passive: true });
    window.addEventListener("wheel", release, { passive: true });

    return () => {
      timers.forEach(window.clearTimeout);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("touchstart", release);
      window.removeEventListener("wheel", release);
    };
  }, [tourStep, pointOf]);

  // Escape lo cierra en cualquier momento
  useEffect(() => {
    if (!touring) return;
    const onKey = (e) => e.key === "Escape" && stopTour();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [touring, stopTour]);

  const ring = (card) =>
    activeCard === card ? "ring-2 ring-blue-500/70 ring-offset-4 ring-offset-[#F5F7FA]" : "";
  // Burbuja siempre dentro de la pantalla (también en celular)
  const bubbleW = Math.min(280, Math.max(180, cursor.w - 32));
  const bubbleOffset =
    Math.min(Math.max(cursor.x - bubbleW / 2, 16), Math.max(16, cursor.w - 16 - bubbleW)) - cursor.x;

  return (
    <section
      ref={sectionRef}
      id="valdren-ai"
      className="relative w-full overflow-hidden bg-[#F5F7FA] py-16 lg:py-20 font-sans border-t border-slate-200/70"
    >
      {/* Fondo corporativo */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full bg-blue-600/[0.07] blur-3xl" />
        <div className="absolute -bottom-48 -left-40 h-[460px] w-[460px] rounded-full bg-cyan-400/[0.08] blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:56px_56px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]" />
      </div>

      {/* Cursor del recorrido guiado */}
      <AnimatePresence>
        {touring && (
          <Motion.div
            key="tour-cursor"
            aria-hidden="true"
            initial={{ opacity: 0, x: cursor.x, y: cursor.y }}
            animate={{ opacity: 1, x: cursor.x, y: cursor.y }}
            exit={{ opacity: 0 }}
            transition={{ x: { duration: 1.1, ease: [0.65, 0, 0.35, 1] }, y: { duration: 1.1, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.3 } }}
            className="pointer-events-none absolute left-0 top-0 z-30"
          >
            {clickKey > 0 && (
              <Motion.span
                key={clickKey}
                initial={{ scale: 0.2, opacity: 0.7 }}
                animate={{ scale: 2.6, opacity: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="absolute -left-5 -top-5 h-10 w-10 rounded-full bg-blue-500/50"
              />
            )}
            <Motion.svg
              key={`press-${clickKey}`}
              initial={{ scale: clickKey ? 0.8 : 1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.25 }}
              width="30"
              height="30"
              viewBox="0 0 24 24"
              className="relative drop-shadow-[0_6px_10px_rgba(15,23,42,0.35)]"
            >
              <path
                d="M4 2.5 20 11l-7.2 1.6L9.6 20 4 2.5Z"
                fill="#0F172A"
                stroke="#fff"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </Motion.svg>
            <AnimatePresence mode="wait">
              <Motion.div
                key={tourStep}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ delay: 0.9, duration: 0.3 }}
                style={{ left: bubbleOffset, width: bubbleW }}
                className="absolute top-8 rounded-xl bg-slate-950 px-3.5 py-2.5 text-xs font-medium leading-snug text-white shadow-2xl sm:text-sm"
              >
                <span className="mb-0.5 block text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  {tourStep + 1} / {TOUR.length}
                </span>
                {tourCopy.steps[tourStep]}
              </Motion.div>
            </AnimatePresence>
          </Motion.div>
        )}
      </AnimatePresence>

      {/* Barra de control del recorrido */}
      <AnimatePresence>
        {touring && sectionInView && (
          <Motion.div
            key="tour-bar"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-max max-w-[calc(100vw-24px)] items-center gap-3 rounded-full border border-slate-200 bg-white/95 py-1.5 pl-4 pr-1.5 sm:bottom-6 sm:gap-4 sm:py-2 sm:pl-5 sm:pr-2 shadow-[0_20px_50px_-15px_rgba(15,40,80,0.45)] backdrop-blur-md"
          >
            <span className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <MousePointer2 className="h-3.5 w-3.5 text-blue-600" />
              {tourCopy.label}
            </span>
            <span className="flex items-center gap-1.5">
              {TOUR.map((s, i) => (
                <span
                  key={s.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === tourStep ? "w-5 bg-blue-600" : i < tourStep ? "w-1.5 bg-blue-300" : "w-1.5 bg-slate-200"
                  }`}
                />
              ))}
            </span>
            <button
              type="button"
              onClick={stopTour}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
            >
              {tourCopy.skip}
              <X className="h-3.5 w-3.5" />
            </button>
          </Motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8">
        {/* Encabezado */}
        <div className="mx-auto mb-10 max-w-2xl text-center lg:mb-12">
          <Motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700 shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t("showcase_badge")}</span>
          </Motion.div>

          <Motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: 0.08 }}
            className="mb-4 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl md:text-4xl"
          >
            {t("showcase_title")}
            <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              {t("showcase_title_highlight")}
            </span>
          </Motion.h2>

          <Motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: 0.16 }}
            className="text-sm font-light leading-relaxed text-slate-600 sm:text-base"
          >
            {t("showcase_desc")}
          </Motion.p>

          <button
            ref={startBtnRef}
            type="button"
            onClick={touring ? stopTour : () => startTour(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-xs font-semibold sm:mt-7 sm:px-5 sm:py-2.5 sm:text-sm text-blue-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 active:scale-95"
          >
            {touring ? <X className="h-4 w-4" /> : <MousePointer2 className="h-4 w-4" />}
            {touring ? tourCopy.skip : amcoInView ? tourCopy.replay : tourCopy.start}
          </button>
        </div>

        {/* ================= PROYECTO DESTACADO: AMCO ================= */}
        <Motion.article
          ref={amcoCardRef}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className={`group relative grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_80px_-30px_rgba(15,40,80,0.35)] transition-shadow duration-300 lg:grid-cols-[1.15fr_1fr] ${ring("amco")}`}
        >
          <a
            ref={setTarget("amco-img")}
            href={AMCO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("showcase_amco_btn")}
            className="relative block aspect-[16/10] overflow-hidden bg-slate-100 lg:aspect-auto lg:min-h-[320px]"
          >
            <img
              src={amcoImg}
              alt={t("showcase_amco_title")}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] ${activeTarget === "amco-img" ? "scale-[1.03]" : ""}`}
            />
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-lg">
              <Star className="h-3.5 w-3.5 fill-white" />
              {t("showcase_featured")}
            </span>
          </a>

          <div className="flex flex-col justify-center gap-4 p-5 sm:p-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                {t("showcase_amco_tag")}
              </p>
              <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-slate-950">
                {t("showcase_amco_title")}
              </h3>
              <p className="mt-2 text-[13px] font-light leading-relaxed text-slate-600">
                {t("showcase_amco_desc")}
              </p>
            </div>

            <ul className="space-y-2">
              {["showcase_amco_feat1", "showcase_amco_feat2", "showcase_amco_feat3"].map((k) => (
                <li key={k} className="flex items-start gap-2 text-[13px] text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                  {t(k)}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-2">
              {["React", "Tailwind CSS", "UI/UX"].map((tech) => (
                <span key={tech} className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
              <a
                ref={setTarget("amco-btn")}
                href={AMCO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-slate-800 active:scale-95"
              >
                {t("showcase_amco_btn")}
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                <Globe className="h-3.5 w-3.5" /> amcoltda.com
              </span>
            </div>
          </div>
        </Motion.article>

        {/* ================= OTROS PROYECTOS ================= */}
        <div className="mb-5 mt-10 flex items-center gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{t("showcase_more")}</p>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* ---------- VALDREN AI (VIDEO) ---------- */}
          <Motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_60px_-30px_rgba(15,40,80,0.35)] transition-shadow duration-300 hover:shadow-[0_30px_70px_-25px_rgba(15,40,80,0.4)] ${ring("valdren")}`}
          >
            {/* Video */}
            <div ref={setTarget("valdren")} className="group relative aspect-video w-full bg-slate-950">
              <video
                ref={videoRef}
                src={valdrenVideo}
                poster={valdrenPoster}
                preload="metadata"
                playsInline
                className="h-full w-full object-cover"
                onClick={togglePlay}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              />

              <span className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-md bg-slate-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                <Cpu className="h-3 w-3" /> IA local
              </span>

              {/* Overlay inicial */}
              <AnimatePresence>
                {!started && (
                  <Motion.button
                    key="overlay"
                    type="button"
                    onClick={play}
                    aria-label={t("porque_play") || "Reproducir video"}
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-2xl transition-transform duration-300 group-hover:scale-105">
                      <Play className="ml-1 h-7 w-7 fill-blue-600 text-blue-600" />
                    </span>
                    <span className="absolute bottom-4 rounded-md bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/20 backdrop-blur-md">
                      {t("porque_watch") || "Ver demo"} · 1:35
                    </span>
                  </Motion.button>
                )}
              </AnimatePresence>

              {/* Controles */}
              {started && (
                <div
                  className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent px-4 pb-3 pt-10 transition-opacity duration-300 ${
                    playing ? "opacity-0 group-hover:opacity-100 focus-within:opacity-100" : "opacity-100"
                  }`}
                >
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label="Progreso del video"
                    aria-valuemin={0}
                    aria-valuemax={Math.round(duration)}
                    aria-valuenow={Math.round(time)}
                    onClick={onScrub}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight") seekTo(Math.min(time + 5, duration));
                      if (e.key === "ArrowLeft") seekTo(Math.max(time - 5, 0));
                    }}
                    className="relative mb-3 h-1.5 cursor-pointer rounded-full bg-white/25"
                  >
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                      style={{ width: `${progress}%` }}
                    />
                    {duration > 0 &&
                      CHAPTERS.map((ch) => (
                        <span
                          key={ch.key}
                          className="absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 bg-white/70"
                          style={{ left: `${(ch.start / duration) * 100}%` }}
                        />
                      ))}
                  </div>
                  <div className="flex items-center gap-3 text-white">
                    <button type="button" onClick={togglePlay} aria-label={playing ? "Pausar" : "Reproducir"} className="rounded-md p-1.5 hover:bg-white/15">
                      {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                    </button>
                    <button type="button" onClick={toggleMute} aria-label={muted ? "Activar sonido" : "Silenciar"} className="rounded-md p-1.5 hover:bg-white/15">
                      {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                    </button>
                    <span className="font-mono text-xs text-white/80">
                      {formatTime(time)} / {formatTime(duration)}
                    </span>
                    {activeChapter >= 0 && (
                      <span className="hidden truncate text-xs text-white/80 md:inline">
                        · {t(CHAPTERS[activeChapter].key) || CHAPTERS[activeChapter].label}
                      </span>
                    )}
                    <button type="button" onClick={fullscreen} aria-label="Pantalla completa" className="ml-auto rounded-md p-1.5 hover:bg-white/15">
                      <Maximize2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Contenido */}
            <div className="flex flex-1 flex-col gap-4 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                  {t("showcase_valdren_tag")}
                </p>
                <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-slate-950">
                  {t("showcase_valdren_title")}
                </h3>
                <p className="mt-1.5 text-[13px] font-light leading-relaxed text-slate-600">
                  {t("showcase_valdren_desc")}
                </p>
              </div>

              <ul className="space-y-2">
                {features.map((f) => (
                  <li key={f.title} className="flex items-start gap-2 text-[13px] text-slate-700">
                    <span className="mt-0.5 inline-flex shrink-0 rounded-md bg-blue-50 p-1 text-blue-600 [&>svg]:h-3.5 [&>svg]:w-3.5">
                      {f.icon}
                    </span>
                    <span>
                      <span className="font-semibold text-slate-900">{f.title}.</span>{" "}
                      <span className="font-light text-slate-600">{f.desc}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-blue-700 active:scale-95"
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {t("porque_watch") || "Ver demo"}
                </button>
                <a
                  href={CALENDLY_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-[13px] font-bold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 active:scale-95"
                >
                  {t("btn_agendar_demo")}
                </a>
              </div>
            </div>
          </Motion.article>

          {/* ---------- ISPOWERING BUSINESS (DEMO EN VIVO) ---------- */}
          <Motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_60px_-30px_rgba(15,40,80,0.35)] transition-shadow duration-300 hover:shadow-[0_30px_70px_-25px_rgba(15,40,80,0.4)] ${ring("isp")}`}
          >
            <a
              ref={setTarget("isp-img")}
              href={ISP_DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("proj_demo_btn")}
              className="group relative block aspect-video w-full overflow-hidden bg-slate-950"
            >
              <img
                src={ispoweringImg}
                alt={t("proj_card2_image_alt")}
                loading="lazy"
                className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md bg-slate-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blue-400" />
                </span>
                Live
              </span>
              <span
                className={`absolute inset-0 flex items-center justify-center transition duration-300 ${
                  activeTarget === "isp-img"
                    ? "bg-slate-950/50 opacity-100"
                    : "bg-slate-950/0 opacity-0 group-hover:bg-slate-950/50 group-hover:opacity-100"
                }`}
              >
                <span className="flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-slate-950 shadow-xl">
                  <Rocket className="h-4 w-4 text-blue-600" /> {t("proj_demo_btn")}
                </span>
              </span>
            </a>

            <div className="flex flex-1 flex-col gap-4 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                  {t("showcase_isp_tag")}
                </p>
                <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-slate-950">
                  {t("showcase_isp_title")}
                </h3>
                <p className="mt-1.5 text-[13px] font-light leading-relaxed text-slate-600">
                  {t("showcase_isp_desc")}
                </p>
              </div>

              <ul className="space-y-2">
                {["showcase_isp_feat1", "showcase_isp_feat2", "showcase_isp_feat3"].map((k) => (
                  <li key={k} className="flex items-start gap-2 text-[13px] text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    {t(k)}
                  </li>
                ))}
              </ul>

              <div className="mt-auto border-t border-slate-100 pt-4">
                <a
                  ref={setTarget("isp-btn")}
                  href={ISP_DEMO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-blue-700 active:scale-95"
                >
                  <Rocket className="h-4 w-4" />
                  {t("proj_demo_btn")}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {t("proj_demo_note")}
                </p>
              </div>
            </div>
          </Motion.article>
        </div>

        <Motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          className={`mx-auto mt-10 flex max-w-5xl flex-col items-start justify-between gap-5 rounded-2xl bg-slate-950 px-5 py-5 text-white transition-shadow duration-300 sm:flex-row sm:items-center sm:px-8 ${ring("cta")}`}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-400">
              {t("porque_roadmap_tag") || "Esto es solo el comienzo"}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-200 sm:text-base">
              {t("porque_roadmap_desc") || "Valdren AI crece con cada versión. Llévalo a tu empresa."}
            </p>
          </div>
          <a
            ref={setTarget("cta")}
            href={CALENDLY_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-[13px] font-bold text-slate-950 shadow-md transition-all hover:bg-slate-100 active:scale-95 sm:w-auto"
          >
            {t("porque_cta_button") || "Agendar una demo"}
            <ArrowRight className="h-4 w-4" />
          </a>
        </Motion.div>
      </div>
    </section>
  );
};

export default PorqueValcode;