import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { RiLinkedinFill } from "react-icons/ri";
import { HiMenu, HiX } from "react-icons/hi";

import { US, ES } from "country-flag-icons/react/3x2";
import logo from "../../assets/img/valcode_logo_all_white.png";

const CALENDLY_LINK = "https://calendly.com/softwarevalcode/nueva-reunion";

/* Interruptor de idioma Español / Inglés (mismo estilo que el antiguo switch de tema) */
const LanguageToggle = ({ isEnglish, onToggle, label, transparent = false }) => (
  <button
    type="button"
    role="switch"
    aria-checked={isEnglish}
    aria-label={label}
    title={label}
    onClick={onToggle}
    className={`relative flex h-10 w-[84px] shrink-0 items-center rounded-lg border p-1 shadow-inner transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 ${
      transparent ? "border-white/25 bg-white/10 hover:border-white/40" : "border-slate-200 bg-slate-100/80 hover:border-slate-300"
    }`}
  >
    <span
      aria-hidden="true"
      className={`absolute left-1 top-1 h-[30px] w-[37px] rounded-md bg-white shadow-[0_2px_8px_-1px_rgba(15,23,42,0.25)] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
        isEnglish ? "translate-x-[39px]" : "translate-x-0"
      }`}
    />
    <span className={`relative z-10 flex h-[30px] w-[37px] items-center justify-center transition-colors duration-300 ${isEnglish ? (transparent ? "text-white/60" : "text-slate-400") : "text-blue-600"}`}>
      <span className={`h-3.5 w-5 overflow-hidden rounded-[2px] transition-opacity duration-300 ${isEnglish ? "opacity-50" : "opacity-100"}`}><ES /></span>
    </span>
    <span className={`relative z-10 ml-auto flex h-[30px] w-[37px] items-center justify-center transition-colors duration-300 ${isEnglish ? "text-blue-600" : (transparent ? "text-white/60" : "text-slate-400")}`}>
      <span className={`h-3.5 w-5 overflow-hidden rounded-[2px] transition-opacity duration-300 ${isEnglish ? "opacity-100" : "opacity-50"}`}><US /></span>
    </span>
  </button>
);

const Navbar = () => {
  const { language, changeLanguage, t } = useLanguage();
  const isEnglish = language === "en";
  const toggleLanguage = () => changeLanguage(isEnglish ? "es" : "en");
  const langLabel = isEnglish ? "Cambiar a español" : "Switch to English";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);
  const [topBarClosed, setTopBarClosed] = useState(false);
  const showTopBar = isAtTop && !topBarClosed;
  const { pathname } = useLocation();
  // Solo el inicio tiene un hero oscuro detrás del navbar
  const hasDarkHero = pathname === "/" || pathname === "/inicios";
  // Transparente arriba del todo en el inicio; blanco al hacer scroll, con el menú móvil abierto o en otras páginas
  const isTransparent = hasDarkHero && isAtTop && !isMobileMenuOpen;
  const navigate = useNavigate();


  const mainNavItems = [
    { id: "inicio", label: t("nav_inicio"), path: "/" },
    { id: "servicios", label: t("nav_servicios"), path: "/servicios" },
    { id: "nosotros", label: t("nav_nosotros"), path: "/nosotros" },
    { id: "proyectos", label: t("nav_proyectos"), path: "/proyectos" },
  ];
  const contactItem = { id: "contacto", label: t("nav_contacto"), path: "/contacto" };
  const allNavItems = [...mainNavItems, contactItem];

  // El navbar queda siempre visible; solo la barra de LinkedIn se oculta al hacer scroll
  useEffect(() => {
    // El scroll puede ocurrir en window o en <body> (html/body tienen height:100% + overflow-x:hidden),
    // así que leemos todas las posiciones y escuchamos en fase de captura.
    const getScrollY = () =>
      Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0
      );

    const handleScroll = () => {
      const atTop = getScrollY() <= 10;
      setIsAtTop(atTop);
    };

    handleScroll();
    document.addEventListener("scroll", handleScroll, { passive: true, capture: true });
    return () => document.removeEventListener("scroll", handleScroll, { capture: true });
  }, []);

  return (
    <header className="fixed top-0 left-0 w-full z-50 flex flex-col">
      {/* 1. TOP BAR (LinkedIn) - colapsa su altura al hacer scroll (sin huecos con el navbar) */}
      <div
        className={`hidden md:flex w-full shrink-0 overflow-hidden bg-[#020617] bg-[radial-gradient(ellipse_60%_220%_at_50%_0%,rgba(37,99,235,0.22),transparent_70%)] items-center transition-[height,opacity] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          showTopBar ? "h-10 opacity-100" : "h-0 opacity-0 pointer-events-none"
        }`}
      >
        <div className="w-full max-w-7xl mx-auto px-6 flex justify-end items-center gap-4 text-slate-300 text-xs font-medium tracking-wider">
          <a
            href="https://www.linkedin.com/in/valcode-software/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-white hover:text-slate-200 transition-colors duration-300 group"
          >
            <RiLinkedinFill className="text-[15px] group-hover:scale-110 transition-transform duration-300" />
            <span>LinkedIn</span>
          </a>

          <button
            type="button"
            onClick={() => setTopBarClosed(true)}
            className="flex items-center justify-center text-white/80 transition-all duration-300 hover:text-white hover:rotate-90 ml-1"
            aria-label="Cerrar barra superior"
          >
            <HiX className="text-lg leading-none" />
          </button>
        </div>
      </div>

      {/* 2. BARRA PRINCIPAL (de lado a lado, siempre visible) */}
      <nav
        data-keep-light
        className={`relative w-full flex flex-col font-sans transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          isTransparent
            ? "bg-transparent shadow-none"
            : "bg-white/95 backdrop-blur-md shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)]"
        }`}
      >
        {/* Contenedor centralizado para monitores grandes */}
        <div className="w-full h-[90px] max-w-6xl mx-auto flex items-center justify-between lg:justify-center lg:gap-10 xl:gap-14 px-6">
          
          {/* LOGO */}
          <div className="flex shrink-0 justify-start">
            <div 
              className="cursor-pointer flex items-center transition-transform duration-500 hover:scale-105" 
              onClick={() => navigate("/")}
            >
              <img 
                src={logo} 
                alt="Logo Valcode" 
                className={`h-16 md:h-28 w-auto object-contain transition-all duration-500 hover:opacity-100 ${
                  isTransparent ? "opacity-100" : "invert opacity-90"
                }`} 
              />
            </div>
          </div>

          {/* ENLACES DESKTOP */}
          <ul className="hidden lg:flex justify-center items-center gap-1 list-none m-0 p-0">
            {mainNavItems.map((item) => (
              <li
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`relative px-5 py-2 cursor-pointer text-[0.95rem] font-semibold transition-all duration-300 group ${
                  isTransparent ? "text-white hover:text-blue-300" : "text-slate-800 hover:text-blue-600"
                }`}
              >
                <span className="relative z-10">{item.label}</span>
                {/* Línea azul al pasar el mouse */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-5 right-5 -bottom-0.5 h-[2px] origin-left scale-x-0 rounded-full ${isTransparent ? "bg-blue-300" : "bg-blue-600"} transition-transform duration-300 ease-out group-hover:scale-x-100`}
                />
              </li>
            ))}
          </ul>

          {/* ACCIONES DESKTOP */}
          <div className="hidden md:flex shrink-0 justify-end items-center gap-3">
            {/* Idioma ES / EN */}
            <LanguageToggle isEnglish={isEnglish} onToggle={toggleLanguage} label={langLabel} transparent={isTransparent} />

            {/* Botón de Contacto */}
            <button
              onClick={() => navigate(contactItem.path)}
              className={`ml-2 px-6 py-2.5 rounded-lg border text-sm font-semibold tracking-wide transition-all duration-300 hover:scale-[1.02] active:scale-95 ${
                isTransparent
                  ? "border-white/80 text-white hover:bg-white hover:text-slate-900"
                  : "border-slate-800 text-slate-800 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {contactItem.label}
            </button>

            {/* Botón Agendar demo -> Calendly */}
            <a
              href={CALENDLY_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden xl:inline-flex items-center whitespace-nowrap px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold tracking-wide shadow-[0_6px_20px_-6px_rgba(37,99,235,0.6)] transition-all duration-300 hover:bg-blue-700 hover:scale-[1.02] active:scale-95"
            >
              {t("btn_agendar_demo")}
            </a>
          </div>

          {/* BOTÓN MENÚ MÓVIL (Reubicado dentro del flex en lugar de absolute) */}
          <div className="md:hidden mr-2">
            <LanguageToggle isEnglish={isEnglish} onToggle={toggleLanguage} label={langLabel} transparent={isTransparent} />
          </div>
          <div
            className={`md:hidden flex items-center justify-center w-10 h-10 rounded-full border text-2xl cursor-pointer transition-all duration-300 active:scale-90 shadow-sm ${
              isTransparent ? "bg-white/10 border-white/25 text-white" : "bg-slate-50 border-slate-100 text-slate-800"
            }`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <HiX /> : <HiMenu />}
          </div>
        </div>

        {/* MENÚ DESPLEGABLE MÓVIL */}
        <div
          className={`absolute top-[90px] left-4 right-4 bg-white ring-1 ring-black/5 rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] md:hidden ${
            isMobileMenuOpen ? "max-h-[600px] opacity-100 scale-100 translate-y-0" : "max-h-0 opacity-0 scale-95 -translate-y-4 pointer-events-none"
          }`}
        >
          <ul className="flex flex-col list-none m-0 p-4 gap-1">
            {allNavItems.map((item) => (
              <li
                key={item.id}
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate(item.path);
                }}
                className="px-6 py-4 text-base font-semibold text-slate-700 cursor-pointer transition-all duration-300 hover:bg-blue-50 hover:text-blue-600 rounded-2xl flex justify-between items-center group border-l-4 border-transparent hover:border-blue-600"
              >
                {item.label}
                <span className="opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 text-blue-600">
                  →
                </span>
              </li>
            ))}
          </ul>

          <div className="px-4 pb-4">
            <a
              href={CALENDLY_LINK}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex w-full items-center justify-center rounded-2xl bg-blue-600 px-6 py-4 text-base font-semibold text-white transition-colors duration-300 hover:bg-blue-700"
            >
              {t("btn_agendar_demo")}
            </a>
          </div>

          <div className="h-[1px] bg-slate-100 mx-6"></div>

          {/* Footer Móvil */}
          <div className="flex justify-end items-center p-6 bg-slate-50/50">
            <a
              href="https://www.linkedin.com/in/valcode-software/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 text-white hover:bg-blue-600 hover:scale-110 transition-all duration-300 shadow-md"
            >
              <RiLinkedinFill className="text-lg" />
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
