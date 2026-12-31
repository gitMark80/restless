import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Send,
  Mic,
  Square,
  ChevronDown,
  BookOpen,
  Youtube,
  Facebook,
  Cross,
  Sun,
  Moon,
  Share2,
  Check,
  X,
  GraduationCap,
  ImageDown,
  RefreshCcw,
  Lightbulb,
  Users,
  Minus,
  Plus,
} from "lucide-react";
import { createDictationSession } from "./dictation.js";
import { NEXT_STEP_TEXT, classifyNextStep, nextStepContent } from "./nextSteps.js";
import { BOOKS, JOURNALS, PLANNERS, COOKBOOKS, PUZZLES, RECOMMENDED, BOOKS_TEXT, BOOKS_LANGUAGE_NOTE, bookUrl, matchBook } from "./books.js";
import { drawShareCard } from "./shareCard.js";
import { matchTopics, readDeepLink, topicUrl } from "./topicLinks.js";
import { HOME_QUESTIONS, QUESTION_COUNT } from "./homeQuestions.js";

// Conversion analytics (public/rf.js → Vercel Web Analytics custom events).
// Never pass question text here.
function track(name, data) {
  try {
    window.rfTrack?.(name, data);
  } catch {
    // analytics must never break the app
  }
}

const CHAT_STORAGE_KEY = "restless-chat";
const YOUTUBE_URL = "https://www.youtube.com/@restlessfaithmedia";
const SOCIAL_LINKS = [
  { label: "YouTube", href: YOUTUBE_URL, Icon: Youtube },
  { label: "Facebook", href: "https://www.facebook.com/share/1SVyLegdHN/?mibextid=wwXIfr", Icon: Facebook },
];
const NEWSLETTER_DISMISSED_KEY = "rf-newsletter-dismissed";

// The conversation lives in sessionStorage: it survives a reload or a trip to
// a question page and back, and disappears when the tab is closed.
function readStoredChat() {
  try {
    const raw = window.sessionStorage.getItem(CHAT_STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : null;
    if (!data || !Array.isArray(data.messages)) return null;
    const messages = data.messages
      .filter((m) => m && (m.role === "user" || m.role === "companion") && typeof m.text === "string")
      .slice(-30);
    return { messages, language: data.language === "es" ? "es" : "en" };
  } catch {
    return null;
  }
}

const AUDIENCES = ["Middle School", "High School", "College", "Adult"];

const THEMES = {
  dark: {
    bg: "#0B1020",
    surface: "#121A2B",
    cardBg: "#172136",
    elevated: "#1D2940",
    citationBg: "#111A2B",
    border: "rgba(233, 204, 150, 0.16)",
    citationBorder: "rgba(233, 204, 150, 0.24)",
    text: "#F6F0E5",
    subtext: "#C4BBAA",
    muted: "#8D95A5",
    accent: "#E0B96A",
    accentSecondary: "#A94E48",
    accentText: "#101522",
    success: "#9FC5A9",
    toggleInactiveBg: "#202B41",
    disabledBg: "#1C2639",
    disabledText: "#697286",
    dotColor: "rgba(224,185,106,0.65)",
    heroGlow: "rgba(224,185,106,0.08)",
  },
  light: {
    bg: "#F8F3E9",
    surface: "#FFFDF8",
    cardBg: "#FFFFFF",
    elevated: "#F3E9D9",
    citationBg: "#F7EFE2",
    border: "rgba(93, 48, 43, 0.14)",
    citationBorder: "rgba(93, 48, 43, 0.22)",
    text: "#2B241D",
    subtext: "#675D51",
    muted: "#8F8578",
    accent: "#7E3B36",
    accentSecondary: "#C79A4C",
    accentText: "#FFF9EF",
    success: "#3F7651",
    toggleInactiveBg: "#EFE6D8",
    disabledBg: "#EDE5D9",
    disabledText: "#AAA094",
    dotColor: "rgba(126,59,54,0.55)",
    heroGlow: "rgba(126,59,54,0.06)",
  },
};

const FONT_SCALES = [0.9, 1, 1.15];
const THEME_STORAGE_KEY = "restless-theme";
const FONT_SCALE_STORAGE_KEY = "restless-font-scale";

function readStoredMode() {
  if (typeof window === "undefined") return "dark";
  try {
    const storedMode = window.localStorage.getItem(THEME_STORAGE_KEY);
    return storedMode === "light" || storedMode === "dark" ? storedMode : "dark";
  } catch {
    return "dark";
  }
}

function readStoredFontScale() {
  if (typeof window === "undefined") return 1;
  try {
    const storedScale = Number(window.localStorage.getItem(FONT_SCALE_STORAGE_KEY));
    return FONT_SCALES.includes(storedScale) ? storedScale : 1;
  } catch {
    return 1;
  }
}

const STRINGS = {
  en: {
    tagline: "Ask boldly. Learn deeply. Stay human.",
    humanBadge: "Questions • Evidence • Next steps",
    heroTitle: "For the questions that won’t leave you alone.",
    heroBody: "Bring any question about life, feelings, relationships, or faith. Find answers rooted in Catholic teaching.",
    homeLede:
      "Clear Catholic answers to the questions people ask most. Every one shows its sources in Scripture and the Catechism, so you can check it yourself.",
    homeListLabel: "Start with a question",
    homeSourcesLabel: "Where this comes from",
    homeFullAnswer: "Read the full answer",
    homeAllQuestions: (count) => `See all ${count} questions`,
    homeLanguageNote: "",
    askLeadTitle: "Have a different question?",
    askLeadBody: "Ask it here. You'll get a clear answer with the Scripture and Catechism sources to check it.",
    principles: [
      { title: "Answers", body: "Honest, well-researched and easy to understand." },
      { title: "Sources", body: "Know where the answers come from." },
      { title: "Next steps", body: "Real-world guidance for your journey." },
    ],
    ageLabels: {
      "Middle School": "Middle school",
      "High School": "High school",
      College: "College",
      Adult: "Adult",
    },
    audienceLabel: "Answer level",
    studentTitle: "Studying theology? Ask anything.",
    studentBody:
      "Get a clear answer grounded in Catholic teaching, then open the sources to verify it and make it your own.",
    starterQuestions: [
      "Is Jesus really in the Eucharist?",
      "Why does this make me sad?",
      "Why do I get so angry with my brother?",
      "Why does the Church care about abortion?",
    ],
    startersLabel: "Try a question",
    ideasLabel: "Need an idea?",
    placeholder: "Ask anything…",
    micLabel: "Dictate question",
    stopListening: "Stop dictation",
    stopAnswer: "Stop response",
    sendLabel: "Send question",
    listening: "Listening… Tap stop, then review your question before sending.",
    voiceUnsupported: "Voice input is unavailable in this browser. Use your keyboard’s microphone or type your question.",
    voiceDenied: "Microphone access was denied. Allow it in your browser settings, or use your keyboard’s microphone.",
    voiceError: "Dictation couldn’t continue. Check your microphone and connection, or type your question.",
    voiceEmpty: "No speech was detected. Tap the microphone to try again.",
    responseStopped: "Response stopped.",
    retryError: "That didn't come through. Tap send again to retry.",
    timeoutError: "That's taking longer than usual. Tap Try again.",
    rateLimitError: "Please wait a moment before asking again.",
    busyError: "Restless is busy right now. Please try again in a moment.",
    retryLabel: "Try again",
    exploreTitle: "Keep exploring",
    exploreNote: "",
    startOver: "New conversation",
    questionsLabel: "Questions",
    newsletterTitle: "Grow deeper in your Catholic faith",
    newsletterBody: "Receive thoughtful answers, reflections, and new resources from Restless.faith.",
    newsletterConsent: "Yes, email me from Restless.faith. I can unsubscribe at any time.",
    newsletterButton: "Sign up",
    newsletterFine: "We'll email you a confirmation link first. Every email has an unsubscribe link.",
    newsletterDismiss: "No thanks",
    langToggleLabel: "Switch language",
    shareLabel: "Share Q&A",
    shareFooter: "Shared from Restless — restless.faith",
    copiedLabel: "Copied",
    shareFailedLabel: "Copy failed",
    cardLabel: "Share Q&A card",
    cardSavedLabel: "Card saved",
    cardFailedLabel: "Card couldn't be shared",
    siteShareLabel: "Share site",
    siteShareCopied: "Link copied",
    siteShareFailed: "Copy failed",
    siteShareText: "Check out Restless.faith — clear Catholic answers for modern questions.",
    accessibilityLabel: "Text size",
    accessibilityTitle: "Text size",
    textSizeLabel: "Text size",
    smallerText: "Smaller text",
    defaultText: "Default text",
    largerText: "Larger text",
    lightMode: "Use light mode",
    darkMode: "Use dark mode",
    readFullText: "Read source ↗",
    aboutLabel: "About",
    youtubeCta: "Watch short answers on YouTube ↗",
    contactLabel: "Contact",
    closeLabel: "Close",
    backToQuestions: "← Back to questions",
    aboutTitle: "About Restless",
    aboutBody:
      "Restless takes its name from St. Augustine: “Our hearts are restless until they rest in You.”\n\nRestless is designed to help people — especially students and younger users — ask difficult questions while staying rooted in Catholic teaching. It points you toward Sacred Scripture, the Catechism, the Fathers and Doctors of the Church, councils, and papal teaching.\n\nThe goal is not to make you dependent on AI. Restless should help you think, verify, pray, and have better conversations with parents, teachers, priests, sponsors, youth ministers, and other people who can walk with you.\n\nNo account is required. Restless is a companion for questions, not a replacement for a priest, spiritual director, teacher, counselor, or human relationship.",
    contactTitle: "Contact",
    contactBody:
      "Have a question, notice something that doesn't sound right, or want to bring Restless to your parish, school, or ministry? Reach out below.",
    contactEmail: "hello@restless.faith",
    supportLabel: "Support",
    supportTitle: "Support Restless",
    supportBody:
      "Restless.faith exists to help people bring questions about faith, doubt, and meaning into conversation with the Catholic tradition — free for anyone who needs it.\n\nIf Restless has helped you, you can support the cost of keeping it available.\n\nRestless.faith is an independent project, not a registered nonprofit. Contributions are not tax-deductible.",
    supportButtonLabel: "Support Restless →",
    supportUrl: "https://donate.stripe.com/00wbJ191k25t9cO5RK0Jq00",
  },
  es: {
    tagline: "Pregunta con valentía. Aprende a fondo. Sigue siendo humano.",
    humanBadge: "Preguntas • Evidencia • Próximos pasos",
    heroTitle: "Para las preguntas que no te dejan en paz.",
    heroBody: "Trae cualquier pregunta sobre la vida, las emociones, las relaciones o la fe. Encuentra respuestas basadas en la enseñanza católica.",
    homeLede:
      "Respuestas católicas claras a las preguntas más frecuentes. Cada una muestra sus fuentes en la Escritura y el Catecismo, para que puedas comprobarla.",
    homeListLabel: "Empieza con una pregunta",
    homeSourcesLabel: "De dónde viene",
    homeFullAnswer: "Leer la respuesta completa",
    homeAllQuestions: (count) => `Ver las ${count} preguntas`,
    homeLanguageNote: "Por ahora estas respuestas están en inglés.",
    askLeadTitle: "¿Tienes otra pregunta?",
    askLeadBody: "Hazla aquí. Recibirás una respuesta clara con las fuentes de la Escritura y el Catecismo para comprobarla.",
    principles: [
      { title: "Respuestas", body: "Claras, bien investigadas y fáciles de entender." },
      { title: "Fuentes", body: "Mira de dónde vienen las respuestas." },
      { title: "Próximos pasos", body: "Orientación para llevarlo a la vida real." },
    ],
    ageLabels: {
      "Middle School": "Secundaria",
      "High School": "Preparatoria",
      College: "Universidad",
      Adult: "Adulto",
    },
    audienceLabel: "Nivel de respuesta",
    studentTitle: "¿Estudias teología? Pregunta lo que quieras.",
    studentBody:
      "Recibe una respuesta clara basada en la enseñanza católica, abre las fuentes para verificarla y hazla tuya.",
    starterQuestions: [
      "¿Está Jesús realmente en la Eucaristía?",
      "¿Por qué esto me pone triste?",
      "¿Por qué me enojo tanto con mi hermano?",
      "¿Por qué a la Iglesia le importa el aborto?",
    ],
    startersLabel: "Prueba una pregunta",
    ideasLabel: "¿Necesitas una idea?",
    placeholder: "Pregunta lo que quieras…",
    micLabel: "Dictar pregunta",
    stopListening: "Detener dictado",
    stopAnswer: "Detener respuesta",
    sendLabel: "Enviar pregunta",
    listening: "Escuchando… Toca detener y revisa tu pregunta antes de enviarla.",
    voiceUnsupported: "El dictado no está disponible en este navegador. Usa el micrófono del teclado o escribe tu pregunta.",
    voiceDenied: "Se denegó el acceso al micrófono. Permítelo en los ajustes del navegador o usa el micrófono del teclado.",
    voiceError: "El dictado se interrumpió. Revisa el micrófono y la conexión, o escribe tu pregunta.",
    voiceEmpty: "No se detectó voz. Toca el micrófono para intentarlo de nuevo.",
    responseStopped: "Respuesta detenida.",
    retryError: "Eso no llegó. Toca enviar para intentarlo de nuevo.",
    timeoutError: "Está tardando más de lo normal. Toca Intentar de nuevo.",
    rateLimitError: "Espera un momento antes de volver a preguntar.",
    busyError: "Restless está ocupado ahora mismo. Inténtalo de nuevo en un momento.",
    retryLabel: "Intentar de nuevo",
    exploreTitle: "Sigue explorando",
    exploreNote: "Artículos en inglés.",
    startOver: "Nueva conversación",
    questionsLabel: "Preguntas",
    newsletterTitle: "Crece en tu fe católica",
    newsletterBody: "Recibe respuestas, reflexiones y nuevos recursos de Restless.faith (en inglés).",
    newsletterConsent: "Sí, envíenme correos de Restless.faith. Puedo darme de baja en cualquier momento.",
    newsletterButton: "Suscribirme",
    newsletterFine: "Primero te enviaremos un enlace de confirmación. Cada correo incluye un enlace para darte de baja.",
    newsletterDismiss: "No, gracias",
    langToggleLabel: "Cambiar idioma",
    shareLabel: "Compartir Q&A",
    shareFooter: "Compartido desde Restless — restless.faith",
    copiedLabel: "Copiado",
    shareFailedLabel: "No se pudo copiar",
    cardLabel: "Compartir tarjeta Q&A",
    cardSavedLabel: "Tarjeta guardada",
    cardFailedLabel: "No se pudo compartir",
    siteShareLabel: "Compartir sitio",
    siteShareCopied: "Enlace copiado",
    siteShareFailed: "No se pudo copiar",
    siteShareText: "Conoce Restless.faith — respuestas católicas claras para preguntas actuales.",
    accessibilityLabel: "Tamaño del texto",
    accessibilityTitle: "Tamaño del texto",
    textSizeLabel: "Tamaño del texto",
    smallerText: "Texto más pequeño",
    defaultText: "Texto predeterminado",
    largerText: "Texto más grande",
    lightMode: "Usar modo claro",
    darkMode: "Usar modo oscuro",
    readFullText: "Leer fuente ↗",
    aboutLabel: "Acerca de",
    youtubeCta: "Ver respuestas breves en YouTube ↗",
    contactLabel: "Contacto",
    closeLabel: "Cerrar",
    backToQuestions: "← Volver a las preguntas",
    aboutTitle: "Acerca de Restless",
    aboutBody:
      "Restless toma su nombre de San Agustín: “Nuestro corazón está inquieto hasta que descanse en Ti”.\n\nRestless está diseñado para ayudar a las personas — especialmente estudiantes y jóvenes — a hacer preguntas difíciles manteniéndose arraigadas en la enseñanza católica. Te dirige a la Sagrada Escritura, el Catecismo, los Padres y Doctores de la Iglesia, los concilios y la enseñanza papal.\n\nLa meta no es hacerte dependiente de la IA. Restless debe ayudarte a pensar, verificar, orar y tener mejores conversaciones con padres, maestros, sacerdotes, padrinos, ministros juveniles y otras personas que puedan acompañarte.\n\nNo se requiere cuenta. Restless acompaña tus preguntas; no reemplaza a un sacerdote, director espiritual, maestro, consejero o relación humana.",
    contactTitle: "Contacto",
    contactBody:
      "¿Tienes una pregunta, notaste algo que no suena bien o quieres llevar Restless a tu parroquia, escuela o ministerio? Escríbenos.",
    contactEmail: "hello@restless.faith",
    supportLabel: "Apoyar",
    supportTitle: "Apoyar Restless",
    supportBody:
      "Restless.faith existe para ayudar a las personas a llevar preguntas sobre la fe, la duda y el sentido de la vida a un diálogo con la tradición católica — gratis para quien lo necesite.\n\nSi Restless te ha ayudado, puedes apoyar el costo de mantenerlo disponible.\n\nRestless.faith es un proyecto independiente, no una organización sin fines de lucro registrada. Las contribuciones no son deducibles de impuestos.",
    supportButtonLabel: "Apoyar Restless →",
    supportUrl: "https://donate.stripe.com/00wbJ191k25t9cO5RK0Jq00",
  },
};

const SEED_MESSAGES = { en: [], es: [] };

function askError(kind) {
  const error = new Error(kind);
  error.kind = kind;
  return error;
}

// Maps a failure to a message in the reader's language (never raw browser text
// like "Failed to fetch").
function errorMessage(err, strings) {
  switch (err?.kind) {
    case "timeout":
      return strings.timeoutError;
    case "rateLimit":
      return strings.rateLimitError;
    case "busy":
      return strings.busyError;
    default:
      return strings.retryError;
  }
}

async function askCompanion(question, ageBand, language, history, requestSignal) {
  const now = new Date();
  const todayDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;

  // The server gives up after ~50s (including one retry), so wait a little
  // longer than that here; otherwise slow-but-successful answers get dropped.
  const controller = new AbortController();
  const cancel = () => controller.abort();
  requestSignal?.addEventListener("abort", cancel, { once: true });
  if (requestSignal?.aborted) controller.abort();
  const timeout = setTimeout(() => controller.abort(), 60000);
  let response;
  let data;
  try {
    response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, ageBand, language, todayDate, history }),
      signal: controller.signal,
    });
    data = await response.json();
  } catch (err) {
    throw askError(requestSignal?.aborted ? "cancelled" : err?.name === "AbortError" ? "timeout" : "network");
  } finally {
    clearTimeout(timeout);
    requestSignal?.removeEventListener("abort", cancel);
  }
  if (!response.ok) {
    if (response.status === 429) throw askError("rateLimit");
    if (response.status === 504) throw askError("timeout");
    throw askError(response.status === 503 ? "busy" : "retry");
  }
  if (!data.text || typeof data.text !== "string") throw askError("retry");
  return data;
}

async function createShareCard(questionText, answerText, { tagline, language }) {
  const canvas = document.createElement("canvas");
  drawShareCard(canvas, { question: questionText, answer: answerText, tagline, language });
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not create card"))),
      "image/png"
    )
  );
}

function parseMessageBlocks(text) {
  const lines = (text || "").split("\n");
  const blocks = [];
  let items = null;
  let type = null;

  const flush = () => {
    if (items?.length) blocks.push({ type, items });
    items = null;
    type = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flush();
      continue;
    }

    const bullet = /^[-•]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    if (bullet) {
      if (type !== "ul") {
        flush();
        type = "ul";
        items = [];
      }
      items.push(bullet[1]);
    } else if (numbered) {
      if (type !== "ol") {
        flush();
        type = "ol";
        items = [];
      }
      items.push(numbered[1]);
    } else {
      flush();
      blocks.push({ type: "p", text: line });
    }
  }
  flush();
  return blocks;
}

function MessageBlocks({ text, theme }) {
  const blocks = parseMessageBlocks(text);
  const style = {
    color: theme.text,
    fontSize: "19px",
    overflowWrap: "break-word",
    wordBreak: "break-word",
  };

  return (
    <div className="space-y-2.5">
      {blocks.map((block, i) => {
        if (block.type === "p") {
          return (
            <p key={i} className="leading-relaxed" style={style}>
              {block.text}
            </p>
          );
        }
        const Tag = block.type === "ul" ? "ul" : "ol";
        return (
          <Tag
            key={i}
            style={{ ...style, paddingLeft: "1.4rem" }}
            className={block.type === "ul" ? "list-disc space-y-1" : "list-decimal space-y-1"}
          >
            {block.items.map((item, j) => (
              <li key={j} className="leading-relaxed">
                {item}
              </li>
            ))}
          </Tag>
        );
      })}
    </div>
  );
}

function CitationCard({ source, isOpen, onToggle, theme, strings }) {
  return (
    <div
      className="min-w-0"
      style={{
        border: `1px solid ${theme.citationBorder}`,
        borderRadius: "0.85rem",
        overflow: "hidden",
        backgroundColor: theme.citationBg,
      }}
    >
      <button
        onClick={onToggle}
        className="flex items-center justify-between gap-3 text-left"
        style={{ width: "100%", padding: "0.8rem 0.95rem" }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <BookOpen className="w-4 h-4 shrink-0" style={{ color: theme.accent }} />
          <span className="font-medium truncate" style={{ color: theme.text, fontSize: "16px" }}>
            {source.label}
          </span>
        </div>
        <ChevronDown
          className="w-4 h-4 shrink-0 transition-transform duration-300"
          style={{ color: theme.accent, transform: isOpen ? "rotate(180deg)" : "none" }}
        />
      </button>
      <div
        className="grid transition-all duration-300 ease-out"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div style={{ padding: "0 0.95rem 0.95rem 0.95rem" }}>
            <div style={{ paddingLeft: "1rem", borderLeft: `2px solid ${theme.citationBorder}` }}>
              <p className="leading-relaxed" style={{ color: theme.subtext, fontSize: "16px" }}>
                {source.detail}
              </p>
              {source.url && (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-2"
                  style={{ color: theme.accent, fontSize: "14px", fontWeight: 600 }}
                >
                  {strings.readFullText}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShareButtons({ questionText, answerText, theme, strings, language }) {
  const [copied, setCopied] = useState(false);
  const [cardSaved, setCardSaved] = useState(false);
  const [shareError, setShareError] = useState(false);
  const [cardError, setCardError] = useState(false);

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      textarea.remove();
      if (!ok) throw new Error("Clipboard unavailable");
    }
  };

  const handleShare = async () => {
    const text = `Q: ${questionText}\n\nA: ${answerText}\n\n${strings.shareFooter}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Restless.faith", text, url: "https://restless.faith" });
        setShareError(false);
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }

    try {
      await copyText(text);
      setShareError(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareError(true);
    }
  };

  const handleCardShare = async () => {
    try {
      const blob = await createShareCard(questionText, answerText, { tagline: strings.tagline, language });
      const file = new File([blob], "restless-faith-answer.png", { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: "Restless.faith", text: strings.shareFooter });
          setCardError(false);
          return;
        } catch (err) {
          if (err?.name === "AbortError") return;
        }
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setCardError(false);
      setCardSaved(true);
      setTimeout(() => setCardSaved(false), 1800);
    } catch {
      setCardError(true);
    }
  };

  return (
    <div className="flex items-center gap-4 flex-wrap" aria-live="polite">
      <button
        data-rf-share="text"
        onClick={handleShare}
        className="flex items-center gap-1.5"
        style={{ color: copied ? theme.accent : theme.text, fontSize: "13px", fontWeight: 700 }}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
        {shareError ? strings.shareFailedLabel : copied ? strings.copiedLabel : strings.shareLabel}
      </button>
      <button
        data-rf-share="card"
        onClick={handleCardShare}
        className="flex items-center gap-1.5"
        style={{ color: cardSaved ? theme.accent : "#f5d76e", fontSize: "13px", fontWeight: 700 }}
      >
        {cardSaved ? <Check className="w-3.5 h-3.5" /> : <ImageDown className="w-3.5 h-3.5" />}
        {cardError ? strings.cardFailedLabel : cardSaved ? strings.cardSavedLabel : strings.cardLabel}
      </button>
    </div>
  );
}

function NextStepPanel({ questionText, theme, language, onPrompt }) {
  const text = NEXT_STEP_TEXT[language];
  const content = nextStepContent(classifyNextStep(questionText), language);
  const actionStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "40px",
    padding: "0.55rem 0.8rem",
    borderRadius: "999px",
    border: `1px solid ${theme.citationBorder}`,
    color: theme.accent,
    background: "transparent",
    fontSize: "13px",
    fontWeight: 800,
    lineHeight: 1.2,
    textDecoration: "none",
    cursor: "pointer",
  };

  return (
    <section
      data-restless-next-step="true"
      style={{
        marginTop: "0.9rem",
        padding: "1rem",
        border: `1px solid ${theme.citationBorder}`,
        borderRadius: "1rem",
        background: theme.citationBg,
      }}
    >
      <p
        style={{
          margin: "0 0 0.3rem",
          color: theme.accent,
          fontSize: "11px",
          fontWeight: 900,
          letterSpacing: "0.08em",
        }}
      >
        {text.nextStepEyebrow}
      </p>
      <h3 style={{ margin: 0, color: theme.text, fontSize: "17px", fontWeight: 800 }}>{content.title}</h3>
      <p style={{ margin: "0.45rem 0 0", color: theme.subtext, fontSize: "14px", lineHeight: 1.55 }}>
        {content.body}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", marginTop: "0.8rem" }}>
        {content.actions.map((action) => {
          if (action.href) {
            const external = action.href.startsWith("http");
            return (
              <a
                key={action.label}
                href={action.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                style={actionStyle}
              >
                {action.label}
              </a>
            );
          }
          return (
            <button key={action.label} type="button" onClick={() => onPrompt(action.prompt)} style={actionStyle}>
              {action.label}
            </button>
          );
        })}
      </div>
      {content.note && (
        <p style={{ margin: "0.7rem 0 0", color: theme.subtext, fontSize: "12px", lineHeight: 1.45 }}>
          {content.note}
        </p>
      )}
    </section>
  );
}

function BookCover({ book, theme, size = 72 }) {
  const w = size;
  const h = Math.round(size * 1.5);
  if (!book.cover) {
    return (
      <div
        aria-hidden="true"
        className="shrink-0 flex items-center justify-center"
        style={{ width: w, height: h, backgroundColor: theme.elevated, border: `1px solid ${theme.border}` }}
      >
        <BookOpen className="w-5 h-5" style={{ color: theme.muted }} />
      </div>
    );
  }
  return (
    <img
      src={book.cover}
      alt={`${book.title} cover`}
      loading="lazy"
      className="shrink-0 object-cover"
      style={{ width: w, height: h, boxShadow: "0 4px 14px rgba(0,0,0,0.25)" }}
    />
  );
}

function BookCard({ book, theme, language, onOpenBooks }) {
  const text = BOOKS_TEXT[language];
  const rec = !!book.recommended;
  const eyebrow = rec ? text.recommendedEyebrow : text.cardEyebrow;
  const isJournal = JOURNALS.some((j) => j.id === book.id);
  const isPlanner = PLANNERS.some((p) => p.id === book.id);
  const isCookbook = COOKBOOKS.some((c) => c.id === book.id);
  const isPuzzle = PUZZLES.some((p) => p.id === book.id);
  const intro = rec ? text.recommendedIntro : isPuzzle ? text.puzzleCardIntro : isCookbook ? text.cookbookCardIntro : isPlanner ? text.plannerCardIntro : isJournal ? text.journalCardIntro : text.cardIntro;
  const note = rec ? text.recommendedNote : text.cardNote;
  return (
    <section
      data-restless-book="true"
      style={{
        marginTop: "0.9rem",
        padding: "1rem",
        border: `1px solid ${theme.citationBorder}`,
        borderRadius: "1rem",
        background: theme.citationBg,
      }}
    >
      <p style={{ margin: "0 0 0.3rem", color: theme.accent, fontSize: "11px", fontWeight: 900, letterSpacing: "0.08em" }}>
        {eyebrow}
      </p>
      <p style={{ margin: 0, color: theme.subtext, fontSize: "14px", lineHeight: 1.55 }}>{intro}</p>
      <div className="flex gap-3 items-start" style={{ marginTop: "0.6rem" }}>
        <BookCover book={book} theme={theme} size={76} />
        <div className="min-w-0 flex-1">
          <h3 style={{ margin: 0, color: theme.text, fontSize: "17px", fontWeight: 800 }}>{book.title}</h3>
          {book.subtitle && (
            <p style={{ margin: "0.1rem 0 0", color: theme.subtext, fontSize: "13px", fontWeight: 700 }}>{book.subtitle}</p>
          )}
          {book.author && (
            <p style={{ margin: "0.1rem 0 0", color: theme.muted, fontSize: "12px" }}>{book.author}</p>
          )}
          <p style={{ margin: "0.35rem 0 0", color: theme.subtext, fontSize: "14px", lineHeight: 1.55 }}>
            {book.tagline[language]}
          </p>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", marginTop: "0.8rem" }}>
        <a
          href={bookUrl(book)}
          target="_blank"
          rel="noopener noreferrer sponsored"
          data-rf-book={book.id}
          className="inline-flex items-center justify-center rounded-xl px-4 py-2.5"
          style={{ backgroundColor: theme.accent, color: theme.accentText, fontSize: "14px", fontWeight: 800 }}
        >
          {text.buy}
        </a>
        <a
          href="/books"
          className="inline-flex items-center justify-center rounded-xl px-4 py-2.5"
          style={{ border: `1px solid ${theme.citationBorder}`, color: theme.accent, fontSize: "14px", fontWeight: 800 }}
        >
          {text.cardMore}
        </a>
      </div>
      <p style={{ margin: "0.7rem 0 0", color: theme.subtext, fontSize: "12px", lineHeight: 1.45 }}>
        {[note, rec ? "" : BOOKS_LANGUAGE_NOTE[language]].filter(Boolean).join(" ")}
      </p>
    </section>
  );
}

function useEscapeToClose(onClose) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
}

function ModalHeader({ title, theme, strings, onClose }) {
  useEscapeToClose(onClose);
  return (
    <div
      className="flex items-center justify-between gap-4"
      style={{
        position: "sticky",
        top: "-1.5rem",
        margin: "-1.5rem -1.5rem 1rem",
        padding: "1.25rem 1.5rem 0.75rem",
        backgroundColor: theme.cardBg,
        borderBottom: `1px solid ${theme.border}`,
        zIndex: 1,
      }}
    >
      <h2 style={{ color: theme.text, fontSize: "22px", fontWeight: 700 }}>{title}</h2>
      <button
        type="button"
        onClick={onClose}
        aria-label={strings.closeLabel}
        className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center"
        style={{ border: `1px solid ${theme.border}`, color: theme.subtext }}
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

function ModalBackButton({ theme, strings, onClose }) {
  return (
    <button
      type="button"
      onClick={onClose}
      className="w-full mt-6 rounded-xl px-4 py-3"
      style={{
        backgroundColor: theme.accent,
        color: theme.accentText,
        fontSize: "15px",
        fontWeight: 800,
      }}
    >
      {strings.backToQuestions}
    </button>
  );
}

function BookShelf({ title, body, books, theme, strings, language, showSeries }) {
  const text = BOOKS_TEXT[language];
  // A swipe across the shelf must never count as a tap on a cover. Record
  // where the finger went down; if it moved more than a few pixels before
  // the click fires, swallow the click.
  const pointerStart = useRef(null);
  const onPointerDown = (e) => {
    pointerStart.current = { x: e.clientX, y: e.clientY };
  };
  const onTileClick = (e) => {
    const start = pointerStart.current;
    if (!start) return;
    const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
    if (moved > 8) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  if (!books.length) return null;
  return (
    <section style={{ marginTop: "1.4rem" }}>
      <h3 style={{ margin: 0, color: theme.text, fontSize: "18px", fontWeight: 800 }}>{title}</h3>
      {body && (
        <p style={{ margin: "0.2rem 0 0", color: theme.subtext, fontSize: "13px", lineHeight: 1.5 }}>{body}</p>
      )}
      <div
        className="flex overflow-x-auto"
        style={{
          gap: "14px",
          marginTop: "0.75rem",
          marginLeft: "-1.5rem",
          marginRight: "-1.5rem",
          padding: "4px 1.5rem 10px",
          scrollSnapType: "x proximity",
          WebkitOverflowScrolling: "touch",
          touchAction: "pan-x pan-y",
        }}
        onPointerDown={onPointerDown}
      >
        {books.map((book) => (
          <a
            key={book.id}
            data-rf-shelf="true"
            onClick={onTileClick}
            draggable={false}
            href={bookUrl(book)}
            target="_blank"
            rel="noopener noreferrer sponsored"
            data-rf-book={book.id}
            className="shrink-0 flex flex-col"
            style={{ width: "140px", scrollSnapAlign: "start", textDecoration: "none", color: theme.text }}
          >
            <div
              className="flex items-end justify-center"
              style={{ height: "214px", width: "140px" }}
            >
              {book.cover ? (
                <img
                  src={book.cover}
                  alt={`${book.title} cover`}
                  loading="lazy"
                  draggable={false}
                  style={{
                    maxWidth: "140px",
                    maxHeight: "214px",
                    width: "auto",
                    height: "auto",
                    borderRadius: 0,
                    boxShadow: "0 6px 18px rgba(0,0,0,0.28)",
                    display: "block",
                  }}
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex items-center justify-center"
                  style={{ width: "140px", height: "214px", backgroundColor: theme.elevated, border: `1px solid ${theme.border}` }}
                >
                  <BookOpen className="w-6 h-6" style={{ color: theme.muted }} />
                </div>
              )}
            </div>
            {showSeries && (
              <p style={{ margin: "0.55rem 0 0", color: theme.accent, fontSize: "10px", fontWeight: 900, letterSpacing: "0.08em" }}>
                {text.bookLabel.toUpperCase()} {book.series}
              </p>
            )}
            <p
              style={{
                margin: showSeries ? "0.15rem 0 0" : "0.55rem 0 0",
                color: theme.text,
                fontSize: "13px",
                fontWeight: 800,
                lineHeight: 1.25,
              }}
            >
              {book.title}
            </p>
            {book.author && (
              <p style={{ margin: "0.15rem 0 0", color: theme.muted, fontSize: "11px", lineHeight: 1.3 }}>{book.author}</p>
            )}
            <p style={{ margin: "0.35rem 0 0", color: theme.accent, fontSize: "12px", fontWeight: 800 }}>{text.buy}</p>
          </a>
        ))}
      </div>
    </section>
  );
}

function BooksModal({ theme, strings, language, onClose }) {
  const text = BOOKS_TEXT[language];
  const guides = [...BOOKS].sort((a, b) => a.series - b.series);
  const today = new Date();
  const show2027Spotlight = today.getFullYear() === 2026 && (today.getMonth() === 10 || today.getMonth() === 11);
  return (
    <div
      className="fixed inset-0 flex items-end sm:items-center justify-center px-0 sm:px-4"
      style={{ backgroundColor: "rgba(3, 7, 18, 0.68)", zIndex: 50 }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg overflow-y-auto overflow-x-hidden"
        style={{
          backgroundColor: theme.cardBg,
          maxHeight: "88vh",
          padding: "1.5rem",
          borderRadius: "1.4rem 1.4rem 0 0",
          border: `1px solid ${theme.border}`,
        }}
      >
        <ModalHeader title={text.title} theme={theme} strings={strings} onClose={onClose} />
        <p className="leading-relaxed" style={{ color: theme.subtext, fontSize: "15px" }}>
          {text.intro}
        </p>
        <p style={{ margin: "0.4rem 0 0", color: theme.muted, fontSize: "12px" }}>{text.byline}</p>

        {show2027Spotlight && PLANNERS.length > 0 && COOKBOOKS.length > 0 && (
          <section
            style={{
              marginTop: "1.2rem",
              padding: "1rem",
              border: `1px solid ${theme.citationBorder}`,
              borderRadius: "1rem",
              backgroundColor: theme.citationBg,
            }}
          >
            <p style={{ margin: "0 0 0.25rem", color: theme.accent, fontSize: "11px", fontWeight: 900, letterSpacing: "0.08em" }}>
              {text.plannerSpotlightEyebrow}
            </p>
            <h3 style={{ margin: 0, color: theme.text, fontSize: "18px", fontWeight: 800 }}>
              {text.year2027Title}
            </h3>
            <p style={{ margin: "0.3rem 0 0.8rem", color: theme.subtext, fontSize: "13px", lineHeight: 1.5 }}>
              {text.year2027Body}
            </p>
            {[
              { book: PLANNERS[0], title: text.plannerSpotlightTitle, body: text.plannerSpotlightBody },
              { book: COOKBOOKS[0], title: text.cookbookSpotlightTitle, body: text.cookbookSpotlightBody },
            ].map(({ book, title, body }, index) => (
              <div
                key={book.id}
                className="flex gap-3 items-start"
                style={{
                  borderTop: index ? `1px solid ${theme.border}` : "none",
                  paddingTop: index ? "0.85rem" : 0,
                  marginTop: index ? "0.85rem" : 0,
                }}
              >
                <a
                  href={bookUrl(book)}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  data-rf-book={book.id}
                  className="shrink-0"
                  aria-label={book.title}
                >
                  <img
                    src={book.cover}
                    alt={`${book.title} cover`}
                    loading="lazy"
                    style={{ width: "96px", height: "auto", borderRadius: 0, boxShadow: "0 5px 16px rgba(0,0,0,0.25)", display: "block" }}
                  />
                </a>
                <div className="min-w-0 flex-1">
                  <h4 style={{ margin: 0, color: theme.text, fontSize: "15px", fontWeight: 800, lineHeight: 1.3 }}>
                    {title}
                  </h4>
                  <p style={{ margin: "0.35rem 0 0", color: theme.subtext, fontSize: "13px", lineHeight: 1.5 }}>
                    {body}
                  </p>
                  <a
                    href={bookUrl(book)}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    data-rf-book={book.id}
                    style={{ display: "inline-block", marginTop: "0.6rem", color: theme.accent, fontSize: "13px", fontWeight: 800 }}
                  >
                    {text.buy}
                  </a>
                </div>
              </div>
            ))}
          </section>
        )}

        <BookShelf
          title={text.journalsTitle}
          body={text.journalsBody}
          books={JOURNALS}
          theme={theme}
          strings={strings}
          language={language}
        />
        <BookShelf
          title={text.plannersTitle}
          body={text.plannersBody}
          books={PLANNERS}
          theme={theme}
          strings={strings}
          language={language}
        />
        <BookShelf
          title={text.cookbooksTitle}
          body={text.cookbooksBody}
          books={COOKBOOKS}
          theme={theme}
          strings={strings}
          language={language}
        />
        <BookShelf
          title={text.puzzlesTitle}
          body={text.puzzlesBody}
          books={PUZZLES}
          theme={theme}
          strings={strings}
          language={language}
        />
        <BookShelf
          title={text.guidesTitle}
          body={text.guidesBody}
          books={guides}
          theme={theme}
          strings={strings}
          language={language}
          showSeries
        />
        <BookShelf
          title={text.recommendedTitle}
          body={text.recommendedBody}
          books={RECOMMENDED}
          theme={theme}
          strings={strings}
          language={language}
        />

        <p style={{ margin: "1rem 0 0", color: theme.subtext, fontSize: "12px", lineHeight: 1.45 }}>
          {[text.disclosure, BOOKS_LANGUAGE_NOTE[language]].filter(Boolean).join(" ")}
        </p>
        <ModalBackButton theme={theme} strings={strings} onClose={onClose} />
      </div>
    </div>
  );
}

// Links from an in-app answer to the full question pages (/questions/...).
// Not shown under crisis or grief answers.
function RelatedTopics({ topics, theme, strings }) {
  if (!topics.length) return null;
  return (
    <section
      data-restless-related="true"
      style={{
        padding: "0.9rem 1rem",
        border: `1px solid ${theme.citationBorder}`,
        borderRadius: "1rem",
        background: theme.citationBg,
      }}
    >
      <p style={{ margin: 0, color: theme.accent, fontSize: "11px", fontWeight: 900, letterSpacing: "0.08em" }}>
        {strings.exploreTitle.toUpperCase()}
      </p>
      <ul style={{ listStyle: "none", margin: "0.35rem 0 0", padding: 0 }}>
        {topics.map((topic, idx) => (
          <li key={topic.slug} style={{ borderTop: idx ? `1px solid ${theme.border}` : "none" }}>
            <a
              href={topicUrl(topic)}
              data-rf-related={topic.short}
              className="flex items-center justify-between gap-3"
              style={{ minHeight: "44px", padding: "0.5rem 0", color: theme.text, fontSize: "15px", fontWeight: 700, textDecoration: "none" }}
            >
              <span>{topic.question}</span>
              <span aria-hidden="true" style={{ color: theme.accent }}>→</span>
            </a>
          </li>
        ))}
      </ul>
      {strings.exploreNote && (
        <p style={{ margin: "0.35rem 0 0", color: theme.subtext, fontSize: "12px" }}>{strings.exploreNote}</p>
      )}
    </section>
  );
}

// Newsletter invitation, shown once the visitor has had a couple of answers,
// only when an email service is connected (/api/subscribe), and never again
// after "No thanks". The form itself is wired by public/rf.js.
function NewsletterCard({ theme, strings, onDismiss }) {
  const boxRef = useRef(null);
  useEffect(() => {
    if (boxRef.current) window.rfWireNewsletter?.(boxRef.current);
  }, []);
  return (
    <section
      ref={boxRef}
      data-restless-newsletter="true"
      style={{ padding: "1rem", border: `1px solid ${theme.citationBorder}`, borderRadius: "1rem", background: theme.citationBg }}
    >
      <div data-rf-newsletter-box>
        <h3 style={{ margin: 0, color: theme.text, fontSize: "17px", fontWeight: 800 }}>{strings.newsletterTitle}</h3>
        <p style={{ margin: "0.35rem 0 0", color: theme.subtext, fontSize: "14px", lineHeight: 1.55 }}>{strings.newsletterBody}</p>
        <form data-rf-newsletter="app" noValidate style={{ marginTop: "0.7rem" }}>
          <div className="flex gap-2 flex-wrap">
            <input
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              aria-label="Email"
              placeholder="you@example.com"
              className="flex-1 rounded-xl px-3"
              style={{ minWidth: "200px", minHeight: "44px", fontSize: "16px", backgroundColor: theme.cardBg, color: theme.text, border: `1px solid ${theme.border}` }}
            />
            <button
              type="submit"
              className="rounded-xl px-4"
              style={{ minHeight: "44px", backgroundColor: theme.accent, color: theme.accentText, fontSize: "15px", fontWeight: 800 }}
            >
              {strings.newsletterButton}
            </button>
          </div>
          <label className="flex gap-2 items-start" style={{ marginTop: "0.6rem", color: theme.subtext, fontSize: "13px", lineHeight: 1.45 }}>
            <input type="checkbox" name="consent" style={{ width: "18px", height: "18px", marginTop: "1px", flex: "none" }} />
            <span>{strings.newsletterConsent}</span>
          </label>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px" }} />
          <p style={{ margin: "0.4rem 0 0", color: theme.subtext, fontSize: "12px", lineHeight: 1.45 }}>
            {strings.newsletterFine} <a href="/privacy" style={{ color: theme.accent }}>Privacy</a>
          </p>
          <p data-rf-status role="status" aria-live="polite" style={{ margin: "0.4rem 0 0", color: theme.text, fontSize: "13px", fontWeight: 700 }} />
        </form>
        <button type="button" onClick={onDismiss} style={{ marginTop: "0.3rem", minHeight: "36px", color: theme.subtext, fontSize: "13px" }}>
          {strings.newsletterDismiss}
        </button>
      </div>
    </section>
  );
}

function CompanionMessage({ message, questionText, theme, strings, language, onPrompt, onOpenBooks }) {
  const [openSources, setOpenSources] = useState({});
  const kind = questionText ? classifyNextStep(questionText) : "general";
  const matchedBook = questionText ? matchBook(questionText, kind) : null;
  const relatedTopics =
    questionText && kind !== "crisis" && kind !== "hurting" ? matchTopics(questionText, message.text, 3) : [];

  return (
    <div className="flex justify-start min-w-0">
      <div className="space-y-4 min-w-0 flex-1" style={{ maxWidth: "100%" }}>
        <div
          className="rounded-2xl px-5 py-4"
          style={{
            backgroundColor: theme.cardBg,
            border: `1px solid ${theme.border}`,
            boxShadow: "0 8px 30px rgba(0,0,0,0.07)",
          }}
        >
          <MessageBlocks text={message.text} theme={theme} />
        </div>

        {!!message.sources?.length && (
          <div className="space-y-2">
            {message.sources.map((source, idx) => (
              <CitationCard
                key={`${source.label}-${idx}`}
                source={source}
                isOpen={!!openSources[idx]}
                onToggle={() => setOpenSources((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                theme={theme}
                strings={strings}
              />
            ))}
          </div>
        )}

        {questionText && !message.revealing && (
          <>
            <ShareButtons
              questionText={questionText}
              answerText={message.text}
              theme={theme}
              strings={strings}
              language={language}
            />
            <RelatedTopics topics={relatedTopics} theme={theme} strings={strings} />
            <NextStepPanel questionText={questionText} theme={theme} language={language} onPrompt={onPrompt} />
            {matchedBook && (
              <BookCard book={matchedBook} theme={theme} language={language} onOpenBooks={onOpenBooks} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function UserMessage({ message, theme }) {
  return (
    <div className="flex justify-end min-w-0">
      <div
        className="rounded-2xl px-5 py-3.5"
        style={{
          maxWidth: "92%",
          backgroundColor: theme.accent,
          color: theme.accentText,
          boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
        }}
      >
        <p className="leading-relaxed" style={{ fontSize: "18px", overflowWrap: "break-word" }}>
          {message.text}
        </p>
      </div>
    </div>
  );
}

function InfoModal({ title, body, cta, theme, strings, onClose }) {
  return (
    <div
      className="fixed inset-0 flex items-end sm:items-center justify-center px-0 sm:px-4"
      style={{ backgroundColor: "rgba(3, 7, 18, 0.68)", zIndex: 50 }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg overflow-y-auto"
        style={{
          backgroundColor: theme.cardBg,
          maxHeight: "82vh",
          padding: "1.5rem",
          borderRadius: "1.4rem 1.4rem 0 0",
          border: `1px solid ${theme.border}`,
        }}
      >
        <ModalHeader title={title} theme={theme} strings={strings} onClose={onClose} />
        <p className="whitespace-pre-line leading-relaxed" style={{ color: theme.subtext, fontSize: "16px" }}>
          {body}
        </p>
        {cta && (
          <a
            href={cta.href}
            target={cta.href.startsWith("http") ? "_blank" : undefined}
            rel={cta.href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="inline-flex items-center gap-1 mt-5 rounded-xl px-4 py-2.5"
            style={{ backgroundColor: theme.accent, color: theme.accentText, fontSize: "15px", fontWeight: 700 }}
          >
            {cta.label}
          </a>
        )}
        <ModalBackButton theme={theme} strings={strings} onClose={onClose} />
      </div>
    </div>
  );
}

function TextSizeControls({ fontScale, setFontScale, theme, strings }) {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const fontSizeLabels = [strings.smallerText, strings.defaultText, strings.largerText];

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!panelRef.current?.contains(event.target) && !triggerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative ml-auto">
      {isOpen ? (
        <div
          id="text-size-panel"
          ref={panelRef}
          role="dialog"
          aria-label={strings.accessibilityTitle}
          className="absolute right-0 bottom-full mb-2 w-64 rounded-2xl p-4"
          style={{
            backgroundColor: theme.cardBg,
            border: `1px solid ${theme.border}`,
            boxShadow: "0 18px 48px rgba(0,0,0,0.28)",
            zIndex: 40,
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 style={{ color: theme.text, fontSize: "15px", fontWeight: 700 }}>
              {strings.accessibilityTitle}
            </h2>
            <button
              onClick={() => setIsOpen(false)}
              aria-label={strings.closeLabel}
              autoFocus
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: theme.toggleInactiveBg }}
            >
              <X className="w-4 h-4" style={{ color: theme.subtext }} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3" role="group" aria-label={strings.textSizeLabel}>
            {FONT_SCALES.map((scale, index) => {
              const isSelected = scale === fontScale;
              return (
                <button
                  key={scale}
                  onClick={() => setFontScale(scale)}
                  aria-label={fontSizeLabels[index]}
                  aria-pressed={isSelected}
                  className="h-10 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: isSelected ? theme.accent : theme.toggleInactiveBg,
                    color: isSelected ? theme.accentText : theme.subtext,
                    border: `1px solid ${isSelected ? theme.accent : theme.border}`,
                    fontSize: `${12 + index * 3}px`,
                    fontWeight: 800,
                  }}
                >
                  {index === 0 ? <Minus className="w-3 h-3 mr-0.5" /> : null}
                  A
                  {index === 2 ? <Plus className="w-3 h-3 ml-0.5" /> : null}
                </button>
              );
            })}
          </div>

        </div>
      ) : null}

      <button
        ref={triggerRef}
        onClick={() => setIsOpen((value) => !value)}
        aria-label={strings.accessibilityLabel}
        aria-expanded={isOpen}
        aria-controls="text-size-panel"
        className="h-8 rounded-full px-3 inline-flex items-center gap-1.5"
        style={{
          backgroundColor: isOpen ? theme.elevated : theme.toggleInactiveBg,
          color: isOpen ? theme.accent : theme.subtext,
          fontSize: "12px",
          fontWeight: 700,
        }}
      >
        <span className="inline-flex items-end gap-0.5" aria-hidden="true">
          <span style={{ fontSize: "10px", lineHeight: 1 }}>A</span>
          <span style={{ fontSize: "15px", lineHeight: 1 }}>A</span>
        </span>
        <span className="rf-text-size-label">{strings.textSizeLabel}</span>
      </button>
    </div>
  );
}

function WelcomePanel({ theme, strings }) {
  const [openPrinciple, setOpenPrinciple] = useState(null);
  return (
    <section
      className="rounded-3xl overflow-hidden"
      style={{
        background: `radial-gradient(circle at top right, ${theme.heroGlow}, transparent 45%), ${theme.surface}`,
        border: `1px solid ${theme.border}`,
      }}
    >
      <div className="p-5 sm:p-6">
        <div
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
          style={{ backgroundColor: theme.elevated, color: theme.accent, fontSize: "12px", fontWeight: 700 }}
        >
          <Cross className="w-3.5 h-3.5" />
          {strings.humanBadge}
        </div>

        <h2
          className="mt-4"
          style={{
            color: theme.text,
            fontSize: "clamp(28px, 6vw, 40px)",
            lineHeight: 1.08,
            fontWeight: 800,
            letterSpacing: "-0.03em",
          }}
        >
          {strings.heroTitle}
        </h2>
        <p className="mt-3 leading-relaxed" style={{ color: theme.subtext, fontSize: "16px", maxWidth: "36rem" }}>
          {strings.heroBody}
        </p>

        <div className="grid grid-cols-3 gap-1.5 mt-4">
          {strings.principles.map((item, idx) => {
            const Icon = idx === 0 ? Lightbulb : idx === 1 ? BookOpen : Users;
            const isOpen = openPrinciple === idx;
            return (
              <button
                key={item.title}
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenPrinciple(isOpen ? null : idx)}
                className="rounded-xl px-2.5 py-2 flex items-center gap-1.5 min-w-0"
                style={{
                  backgroundColor: theme.cardBg,
                  border: `1px solid ${isOpen ? theme.accent : theme.border}`,
                  boxShadow: isOpen ? `0 0 0 2px ${theme.accent}33` : "none",
                }}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: theme.accent }} />
                <span
                  className="truncate whitespace-nowrap"
                  style={{ color: theme.text, fontSize: "12px", fontWeight: 700 }}
                >
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>
        {openPrinciple !== null && (
          <p
            className="mt-2 rounded-xl px-3 py-2.5 leading-relaxed"
            style={{
              backgroundColor: theme.cardBg,
              border: `1px solid ${theme.border}`,
              color: theme.subtext,
              fontSize: "14px",
            }}
          >
            <strong style={{ color: theme.text }}>{strings.principles[openPrinciple].title}.</strong>{" "}
            {strings.principles[openPrinciple].body}
          </p>
        )}
      </div>

      <div
        className="px-5 sm:px-6 py-4"
        style={{ backgroundColor: theme.citationBg, borderTop: `1px solid ${theme.border}` }}
      >
        <div className="flex items-start gap-3">
          <GraduationCap className="w-5 h-5 shrink-0 mt-0.5" style={{ color: theme.accent }} />
          <div>
            <h3 style={{ color: theme.text, fontSize: "17px", fontWeight: 700 }}>{strings.studentTitle}</h3>
            <p className="mt-1 leading-relaxed" style={{ color: theme.subtext, fontSize: "14px" }}>
              {strings.studentBody}
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}

// The home page before any question is asked: the questions people ask most,
// each opening to its short answer, the sources it cites and one book that
// goes deeper (src/homeQuestions.js). Styled by .rf-home in index.css.
function HomeQuestion({ item, isOpen, onToggle, strings, language }) {
  const { book } = item;
  const bodyId = `rf-q-${item.short}`;
  return (
    <div className="rf-q" data-open={isOpen ? "true" : "false"}>
      <h3>
        <button type="button" aria-expanded={isOpen} aria-controls={bodyId} onClick={onToggle}>
          <span>{item.question}</span>
          <ChevronDown aria-hidden="true" />
        </button>
      </h3>
      {isOpen && (
        <div id={bodyId} className="rf-q-body">
          <p className="rf-q-answer">{item.answer}</p>

          <p className="rf-q-label">{strings.homeSourcesLabel}</p>
          <ul className="rf-q-sources">
            {item.sources.map((source) => (
              <li key={source.label}>
                <a href={source.href} target="_blank" rel={source.kind === "ccc" ? "noopener nofollow" : "noopener"}>
                  {source.label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>

          <a className="rf-q-full" href={item.url} data-rf-related={item.short}>
            {strings.homeFullAnswer} <span aria-hidden="true">→</span>
          </a>

          {book && (
            <div className="rf-q-book">
              <a href={`/books/${book.id}`} tabIndex={-1} aria-hidden="true">
                <img src={book.cover} alt="" width="60" height="90" loading="lazy" decoding="async" />
              </a>
              <div className="rf-q-book-text">
                <p className="rf-q-label">{BOOKS_TEXT[language].cardEyebrow}</p>
                <p className="rf-q-book-title">
                  <a href={`/books/${book.id}`}>{book.title}</a>
                </p>
                {book.subtitle && <p className="rf-q-book-subtitle">{book.subtitle}</p>}
                <a
                  className="rf-q-buy"
                  href={bookUrl(book)}
                  target="_blank"
                  rel="sponsored nofollow noopener"
                  data-rf-book={book.id}
                  data-rf-from="home"
                >
                  {BOOKS_TEXT[language].buy}
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function HomeAnswers({ strings, language }) {
  const [openShort, setOpenShort] = useState(null);
  const counted = useRef(new Set());
  const toggle = (short) => {
    const opening = openShort !== short;
    setOpenShort(opening ? short : null);
    if (opening && !counted.current.has(short)) {
      counted.current.add(short);
      track("Home Answer Opened", { topic: short });
    }
  };
  const note = [BOOKS_TEXT[language].disclosure, BOOKS_LANGUAGE_NOTE[language]].filter(Boolean).join(" ");
  return (
    <section className="rf-home" aria-labelledby="rf-home-title">
      <div className="rf-home-hero">
        <h2 id="rf-home-title">{strings.heroTitle}</h2>
        <p>{strings.homeLede}</p>
      </div>

      <div className="rf-home-list">
        <p className="rf-home-eyebrow">{strings.homeListLabel}</p>
        {HOME_QUESTIONS.map((item) => (
          <HomeQuestion
            key={item.short}
            item={item}
            isOpen={openShort === item.short}
            onToggle={() => toggle(item.short)}
            strings={strings}
            language={language}
          />
        ))}
      </div>

      <div className="rf-home-more">
        <a href="/questions">
          {strings.homeAllQuestions(QUESTION_COUNT)} <span aria-hidden="true">→</span>
        </a>
        <a href="/books">
          {BOOKS_TEXT[language].cardMore} <span aria-hidden="true">→</span>
        </a>
      </div>
      {strings.homeLanguageNote && <p className="rf-home-fine">{strings.homeLanguageNote}</p>}
      <p className="rf-home-fine">{note}</p>
    </section>
  );
}

function StarterQuestions({ theme, strings, chooseStarter }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5"
        style={{
          color: theme.accent,
          fontSize: "12px",
          fontWeight: 700,
          border: `1px solid ${theme.citationBorder}`,
          backgroundColor: open ? theme.citationBg : "transparent",
        }}
      >
        <Lightbulb className="w-3.5 h-3.5" />
        {strings.ideasLabel}
        <ChevronDown
          className="w-3.5 h-3.5"
          style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 150ms" }}
        />
      </button>
      {open && (
        <div className="grid grid-cols-2 gap-2 mt-2">
          {strings.starterQuestions.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => {
                setOpen(false);
                chooseStarter(question);
              }}
              className="rounded-xl px-3 py-2.5 text-left"
              style={{
                backgroundColor: theme.cardBg,
                color: theme.text,
                fontSize: "13px",
                lineHeight: 1.35,
                fontWeight: 600,
                border: `1px solid ${theme.border}`,
                minHeight: "44px",
              }}
            >
              {question}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Restless() {
  // Read once on first render: a deep link (?q=, ?from=, ?lang=) and any
  // conversation saved in this tab.
  const [initial] = useState(() => {
    const link = typeof window === "undefined" ? { question: "", from: "", lang: "" } : readDeepLink(window.location.search);
    const stored = typeof window === "undefined" ? null : readStoredChat();
    // Reel Studio (/reel) records this page in a phone-sized frame and types
    // into the question box, so there the box stays at the top as before.
    const inReel =
      typeof window !== "undefined" && (window.name === "rf-reel" || /[?&]reel=1(&|$)/.test(window.location.search));
    // "Ask" links elsewhere on the site point at /#ask.
    const toAsk = typeof window !== "undefined" && window.location.hash === "#ask";
    return { link, stored, inReel, toAsk };
  });
  const [language, setLanguage] = useState(initial.link.lang || initial.stored?.language || "en");
  const [messages, setMessages] = useState(initial.stored?.messages || SEED_MESSAGES.en);
  const [input, setInput] = useState(initial.link.question);
  const inputVia = useRef(initial.link.question || initial.link.from ? "link" : "typed");
  const answersThisVisit = useRef(0);
  const [newsletterOn, setNewsletterOn] = useState(false);
  const [newsletterDismissed, setNewsletterDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(NEWSLETTER_DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [ageBand, setAgeBand] = useState("High School");
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState("");
  const dictationRef = useRef(null);
  const requestRef = useRef(null);
  const isResponding = isTyping || messages.some((message) => message.revealing);
  const [mode, setMode] = useState(readStoredMode);
  const [fontScale, setFontScale] = useState(readStoredFontScale);
  const [error, setError] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [siteShareCopied, setSiteShareCopied] = useState(false);
  const [siteShareError, setSiteShareError] = useState(false);

  const theme = THEMES[mode];
  const strings = STRINGS[language];
  const scrollRef = useRef(null);
  const lastMessageRef = useRef(null);

  useEffect(() => {
    const last = messages[messages.length - 1];
    if (last?.revealing) {
      // A reel answer is streaming in: keep the newest line in view.
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "auto" });
      return;
    }
    if (lastMessageRef.current) {
      lastMessageRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [messages]);

  useEffect(() => {
    if (isTyping) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [isTyping]);

  // The mockup stylesheets key off body[data-restless-theme].
  useLayoutEffect(() => {
    document.body.dataset.restlessTheme = mode;
  }, [mode]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Arriving from a link: note where from, then tidy the address bar so a
  // refresh doesn't re-fill the box.
  useEffect(() => {
    const { question, from } = initial.link;
    if (question || from) {
      track("Arrived From Link", { from: from || "link" });
    }
    // Someone who came here to ask (an "Ask" link, or a question page handing
    // over a follow-up) goes straight to the question box, which now sits
    // below the answers on the home page.
    if (question || from || initial.toAsk) {
      requestAnimationFrame(() => {
        const box = document.querySelector("textarea[data-question-input]");
        box?.scrollIntoView({ block: "center" });
        if (question) box?.focus();
      });
    }
    if (window.location.search || initial.toAsk) {
      try {
        window.history.replaceState(null, "", window.location.pathname + (initial.toAsk ? "" : window.location.hash));
      } catch {
        // harmless if the browser refuses
      }
    }
  }, [initial]);

  useEffect(() => {
    try {
      if (messages.length) {
        window.sessionStorage.setItem(
          CHAT_STORAGE_KEY,
          JSON.stringify({ language, messages: messages.slice(-30).map(({ id, role, text, sources }) => ({ id, role, text, sources })) })
        );
      } else {
        window.sessionStorage.removeItem(CHAT_STORAGE_KEY);
      }
    } catch {
      // storage can be unavailable (private mode); the chat still works
    }
  }, [messages, language]);

  useEffect(() => {
    window.rfNewsletterEnabled?.((enabled) => setNewsletterOn(!!enabled));
  }, []);

  useEffect(() => {
    if (activeModal === "books") track("Books Opened", { where: "app" });
  }, [activeModal]);

  useEffect(() => {
    document.documentElement.style.overflowX = "hidden";
    document.body.style.overflowX = "hidden";
    document.body.style.margin = "0";
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // The preference still works for this visit if storage is unavailable.
    }
  }, [mode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FONT_SCALE_STORAGE_KEY, String(fontScale));
    } catch {
      // The preference still works for this visit if storage is unavailable.
    }
  }, [fontScale]);

  const stopDictation = () => dictationRef.current?.stop();
  const discardDictation = () => {
    dictationRef.current?.abort();
    dictationRef.current = null;
  };
  const handleStop = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    setIsTyping(false);
    setMessages((prev) => prev.map((message) => message.revealing ? { ...message, revealing: false } : message));
    setVoiceNotice(strings.responseStopped);
  };
  const startDictation = () => {
    if (dictationRef.current || requestRef.current) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceNotice(strings.voiceUnsupported);
      return;
    }
    setVoiceNotice("");
    setIsListening(true);
    inputVia.current = "typed";
    let session;
    try {
      session = createDictationSession({
      Recognition, language, initialText: input,
      onText: setInput,
      onEnd: () => { dictationRef.current = null; setIsListening(false); },
      onError: (code) => setVoiceNotice(
        ["not-allowed", "service-not-allowed"].includes(code) ? strings.voiceDenied :
        code === "no-speech" ? strings.voiceEmpty : strings.voiceError
      ),
      });
    } catch {
      setIsListening(false);
      setVoiceNotice(strings.voiceError);
      return;
    }
    dictationRef.current = session;
    session.start();
  };

  useEffect(() => {
    const stopWhenHidden = () => {
      if (document.hidden) dictationRef.current?.abort();
    };
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () => {
      document.removeEventListener("visibilitychange", stopWhenHidden);
      dictationRef.current?.abort();
      requestRef.current?.abort();
    };
  }, []);

  const handleLanguageToggle = () => {
    discardDictation();
    setVoiceNotice("");
    const next = language === "en" ? "es" : "en";
    setLanguage(next);
    setError(null);
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || requestRef.current || dictationRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setVoiceNotice("");

    const history = messages
      .map((m) => ({ role: m.role, text: m.text, sources: m.sources }))
      .slice(-6);

    setMessages((prev) => [...prev, { id: Date.now(), role: "user", text: trimmed }]);
    setInput("");
    setIsTyping(true);
    setError(null);

    const via = inputVia.current;
    inputVia.current = "typed";

    // Reel Studio (/reel) frames this page and may hand it an answer it already fetched for this
    // exact question, so a screen recording has no dead air. The answer is still the real one from
    // /api/ask; it just flows in at a readable pace instead of arriving all at once after a wait.
    const canned = window.__rfReel?.answerFor?.(trimmed);
    if (canned) {
      await revealAnswer(canned, controller.signal);
      if (requestRef.current === controller) requestRef.current = null;
      return;
    }

    track("Question Asked", { via });

    try {
      const responseAgeBand = ageBand === "Adult" ? "OCIA" : ageBand;
      const result = await askCompanion(trimmed, responseAgeBand, language, history, controller.signal);
      if (controller.signal.aborted || requestRef.current !== controller) return;
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "companion", text: result.text, sources: result.sources || [] },
      ]);
      answersThisVisit.current += 1;
      track("Answer Delivered", { kind: classifyNextStep(trimmed) });
      if (answersThisVisit.current === 2 || answersThisVisit.current === 5) {
        track("Multiple Questions", { answers: String(answersThisVisit.current) });
      }
    } catch (err) {
      if (controller.signal.aborted || requestRef.current !== controller) return;
      setIsTyping(false);
      track("Answer Failed", { reason: err?.kind || "unknown" });
      setError(errorMessage(err, strings));
      setInput(trimmed);
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
    }
  };

  const revealAnswer = async (canned, signal) => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    await wait(canned.thinkMs ?? 1100);
    if (signal.aborted) return;
    setIsTyping(false);
    const id = Date.now() + 1;
    setMessages((prev) => [...prev, { id, role: "companion", text: "", sources: [], revealing: true }]);
    const pieces = canned.text.split(/(\s+)/);
    let shown = "";
    for (const piece of pieces) {
      if (signal.aborted) return;
      shown += piece;
      if (!/\S/.test(piece)) continue;
      const done = shown;
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text: done } : m)));
      const pause = /[.!?]["')]?$/.test(piece) ? 260 : /[,;:]$/.test(piece) ? 110 : /\n/.test(piece) ? 160 : 0;
      await wait((canned.wordMs ?? 48) + pause);
    }
    await wait(350);
    if (signal.aborted) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, text: canned.text, sources: canned.sources || [], revealing: false } : m))
    );
  };

  // Enter sends only on devices with a real keyboard. On phones and tablets
  // the return key inserts a newline — people tap it mid-thought, and
  // autocorrect/dictation can fire it too — so there the send button is the
  // only way to submit. Keystrokes that are part of IME composition are
  // ignored (keyCode 229 is the legacy signal for that).
  const handleKeyDown = (e) => {
    if (e.key !== "Enter" || e.shiftKey) return;
    if (e.isComposing || e.keyCode === 229) return;
    const touchDevice =
      typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
    if (touchDevice) return;
    e.preventDefault();
    handleSend();
  };

  const chooseStarter = (question, via = "suggestion") => {
    discardDictation();
    setVoiceNotice("");
    inputVia.current = via;
    setInput(question);
    requestAnimationFrame(() => document.querySelector("textarea[data-question-input]")?.focus());
  };

  const startOver = () => {
    handleStop();
    discardDictation();
    setVoiceNotice("");
    setMessages([]);
    setError(null);
    setInput("");
    answersThisVisit.current = 0;
    scrollRef.current?.scrollTo({ top: 0 });
  };

  const dismissNewsletter = () => {
    setNewsletterDismissed(true);
    try {
      window.localStorage.setItem(NEWSLETTER_DISMISSED_KEY, "1");
    } catch {
      // fine for this visit
    }
  };

  const companionCount = messages.filter((m) => m.role === "companion").length;
  const lastQuestion = [...messages].reverse().find((m) => m.role === "user")?.text || "";
  const lastKind = lastQuestion ? classifyNextStep(lastQuestion) : "general";
  const showNewsletter =
    newsletterOn && !newsletterDismissed && !isTyping && companionCount >= 2 && lastKind !== "crisis" && lastKind !== "hurting";

  const handleSiteShare = async () => {
    const url = "https://restless.faith";
    if (navigator.share) {
      try {
        await navigator.share({ title: "Restless.faith", text: strings.siteShareText, url });
        setSiteShareError(false);
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }

    try {
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        textarea.remove();
        if (!ok) throw new Error("Clipboard unavailable");
      }
      setSiteShareError(false);
      setSiteShareCopied(true);
      setTimeout(() => setSiteShareCopied(false), 1800);
    } catch {
      setSiteShareError(true);
    }
  };

  return (
    <div
      className={`flex flex-col overflow-x-hidden ${messages.length === 0 ? "overflow-y-auto" : ""}`}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: `${100 / fontScale}%`,
        height: `${100 / fontScale}%`,
        transform: `scale(${fontScale})`,
        transformOrigin: "top left",
        backgroundColor: theme.bg,
        fontFamily: 'Arial, Helvetica, "Helvetica Neue", sans-serif',
        overscrollBehaviorX: "none",
        touchAction: "pan-y",
      }}
    >
      <header
        className="shrink-0 px-4 sm:px-5 py-3.5"
        style={{ borderBottom: `1px solid ${theme.border}`, backgroundColor: theme.bg }}
      >
        <div className="max-w-3xl mx-auto w-full">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})` }}
              >
                <Cross className="w-4 h-4" style={{ color: theme.bg }} strokeWidth={2.6} />
              </div>
              <div className="min-w-0">
                <h1 className="font-semibold leading-tight" style={{ color: theme.text, fontSize: "20px" }}>
                  Restless<span style={{ color: theme.subtext, fontWeight: 400 }}>.faith</span>
                </h1>
                <p className="truncate" style={{ color: theme.subtext, fontSize: "12px" }}>
                  {strings.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                data-rf-books="true"
                href="/books"
                aria-label={BOOKS_TEXT[language].label}
                title={BOOKS_TEXT[language].label}
                className="h-9 px-3 rounded-full inline-flex items-center gap-1.5"
                style={{ backgroundColor: theme.accent, color: "#f5d76e", fontSize: "13px", fontWeight: 700 }}
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">{BOOKS_TEXT[language].label}</span>
              </a>

              <button
                onClick={handleLanguageToggle}
                aria-label={strings.langToggleLabel}
                className="h-9 px-3 rounded-full"
                style={{ backgroundColor: theme.toggleInactiveBg, color: theme.subtext, fontSize: "13px", fontWeight: 700 }}
              >
                {language === "en" ? "ES" : "EN"}
              </button>

              <button
                onClick={() => setMode(mode === "dark" ? "light" : "dark")}
                aria-label={mode === "dark" ? strings.lightMode : strings.darkMode}
                title={mode === "dark" ? strings.lightMode : strings.darkMode}
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: theme.toggleInactiveBg, color: theme.accent }}
              >
                {mode === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label={strings.audienceLabel}
            className="mt-3 flex gap-1.5 overflow-x-auto pb-1"
          >
            {AUDIENCES.map((band) => (
              <button
                key={band}
                onClick={() => setAgeBand(band)}
                aria-pressed={ageBand === band}
                className="px-3 py-1 rounded-full shrink-0"
                style={
                  ageBand === band
                    ? { backgroundColor: theme.accent, color: theme.accentText, fontSize: "12px", fontWeight: 700 }
                    : { backgroundColor: theme.toggleInactiveBg, color: theme.subtext, fontSize: "12px" }
                }
              >
                {strings.ageLabels[band]}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main
        ref={scrollRef}
        className={`${messages.length === 0 ? "shrink-0" : "flex-1 min-h-0"} overflow-y-auto overflow-x-hidden px-3 sm:px-5 py-5`}
      >
        <div className="max-w-3xl mx-auto w-full space-y-4 min-w-0">
          {messages.length === 0 &&
            (initial.inReel ? (
              <WelcomePanel theme={theme} strings={strings} />
            ) : (
              <HomeAnswers strings={strings} language={language} />
            ))}

          {messages.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={startOver}
                data-rf-start-over="true"
                className="inline-flex items-center gap-1.5 rounded-full px-3"
                style={{ minHeight: "36px", border: `1px solid ${theme.border}`, color: theme.subtext, fontSize: "13px", fontWeight: 700 }}
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                {strings.startOver}
              </button>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={msg.id} ref={idx === messages.length - 1 ? lastMessageRef : null}>
              {msg.role === "user" ? (
                <UserMessage message={msg} theme={theme} />
              ) : (
                <CompanionMessage
                  message={msg}
                  questionText={idx > 0 ? messages[idx - 1].text : null}
                  theme={theme}
                  strings={strings}
                  language={language}
                  onPrompt={(q) => chooseStarter(q, "nextstep")}
                  onOpenBooks={() => setActiveModal("books")}
                />
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div
                className="rounded-2xl px-5 py-4 flex items-center gap-1.5"
                style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}`, padding: "0.75rem 1rem" }}
              >
                <div className="restless-orbit-spinner" role="status" aria-label="Loading answer">
                  {[0, 1, 2].map((i) => (
                    <span key={i} style={{ backgroundColor: theme.dotColor }} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {showNewsletter && <NewsletterCard theme={theme} strings={strings} onDismiss={dismissNewsletter} />}
        </div>
      </main>

      <footer
        className="shrink-0 px-4 sm:px-5 py-3.5"
        style={{ borderTop: `1px solid ${theme.border}`, backgroundColor: theme.bg }}
      >
        <div className="max-w-3xl mx-auto w-full">
          {error && (
            <div className="mb-2 flex items-center justify-between gap-3">
              <p style={{ color: theme.accentSecondary, fontSize: "13px" }}>{error}</p>
              <button
                onClick={handleSend}
                className="flex items-center gap-1.5 shrink-0"
                style={{ color: theme.accent, fontSize: "13px", fontWeight: 700 }}
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                {strings.retryLabel}
              </button>
            </div>
          )}

          {messages.length === 0 && !initial.inReel && (
            <div className="rf-ask-lead">
              <h2>{strings.askLeadTitle}</h2>
              <p>{strings.askLeadBody}</p>
            </div>
          )}

          <StarterQuestions theme={theme} strings={strings} chooseStarter={chooseStarter} />

          <div className="rf-question-composer">
            <textarea
              data-question-input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              readOnly={isListening}
              maxLength={1000}
              aria-label={strings.placeholder}
              aria-describedby={isListening || voiceNotice ? "rf-voice-status" : undefined}
              placeholder={strings.placeholder}
              rows={2}
              className="w-full min-w-0 resize-none rounded-2xl px-4 py-3 focus:outline-none overflow-y-auto max-h-40"
              style={{ color: theme.text, fontSize: "17px", boxSizing: "border-box" }}
            />
            <div className="rf-composer-actions">
              <button
                type="button"
                onClick={isListening ? stopDictation : startDictation}
                disabled={isResponding}
                aria-label={isListening ? strings.stopListening : strings.micLabel}
                title={isListening ? strings.stopListening : strings.micLabel}
                aria-pressed={isListening}
                className="rf-mic-button"
              >
                <Mic className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={isListening ? stopDictation : isResponding ? handleStop : handleSend}
                disabled={!isListening && !isResponding && !input.trim()}
                aria-label={isListening ? strings.stopListening : isResponding ? strings.stopAnswer : strings.sendLabel}
                title={isListening ? strings.stopListening : isResponding ? strings.stopAnswer : strings.sendLabel}
                className="rf-send-button"
              >
                {isListening || isResponding ? <Square className="w-4 h-4" fill="currentColor" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {(isListening || voiceNotice) && (
            <p id="rf-voice-status" role="status" className="mt-2" style={{ color: theme.subtext, fontSize: "12px" }}>
              {isListening ? strings.listening : voiceNotice}
            </p>
          )}

          <div className="rf-footer-links" aria-live="polite" data-rf-footer-links="true">
            <div className="rf-footer-row">
              <a href="/questions" style={{ color: theme.subtext, fontSize: "12px", textDecoration: "none" }}>
                {strings.questionsLabel}
              </a>
              <button onClick={() => setActiveModal("about")} style={{ color: theme.subtext, fontSize: "12px" }}>
                {strings.aboutLabel}
              </button>
              <button onClick={() => setActiveModal("contact")} style={{ color: theme.subtext, fontSize: "12px" }}>
                {strings.contactLabel}
              </button>
              <TextSizeControls
                fontScale={fontScale}
                setFontScale={setFontScale}
                theme={theme}
                strings={strings}
              />
              <button
                onClick={handleSiteShare}
                className="inline-flex items-center gap-1"
                style={{ color: siteShareCopied ? theme.accent : theme.subtext, fontSize: "12px", fontWeight: 600 }}
              >
                {siteShareCopied ? <Check className="w-3 h-3" /> : <Share2 className="w-3 h-3" />}
                {siteShareError
                  ? strings.siteShareFailed
                  : siteShareCopied
                    ? strings.siteShareCopied
                    : strings.siteShareLabel}
              </button>
            </div>
          </div>
        </div>
      </footer>
      <div className="rf-home-actions">
        <div className="rf-home-action-row">
          <a href="/contribute/" className="rf-home-action rf-home-action-primary">
            {language === "es" ? "Contribuye aquí" : "Contribute Here"}
          </a>
          <a href="/books" className="rf-home-action rf-home-action-primary">
            {BOOKS_TEXT[language].label}
          </a>
        </div>
        <nav className="rf-home-action-row" aria-label={language === "es" ? "Redes sociales" : "Social media"}>
          {SOCIAL_LINKS.map(({ label, href, Icon }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="rf-home-action rf-home-action-social">
              <Icon size={16} aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>
      </div>

      {activeModal === "about" && (
        <InfoModal
          title={strings.aboutTitle}
          body={strings.aboutBody}
          cta={{ label: strings.youtubeCta, href: YOUTUBE_URL }}
          theme={theme}
          strings={strings}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === "contact" && (
        <InfoModal
          title={strings.contactTitle}
          body={strings.contactBody}
          cta={{ label: strings.contactEmail, href: `mailto:${strings.contactEmail}` }}
          theme={theme}
          strings={strings}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === "books" && (
        <BooksModal theme={theme} strings={strings} language={language} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === "support" && (
        <InfoModal
          title={strings.supportTitle}
          body={strings.supportBody}
          cta={
            strings.supportUrl.includes("REPLACE_WITH")
              ? undefined
              : { label: strings.supportButtonLabel, href: strings.supportUrl }
          }
          theme={theme}
          strings={strings}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
}

