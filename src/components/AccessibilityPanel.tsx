"use client";

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  extractMainContentText,
  isSpeechSupported,
  pickIndonesianVoice,
  splitTextForSpeech,
} from "@/lib/speech";

type TextSize = "normal" | "large" | "xlarge";
type ContrastMode = "default" | "high";
type FontMode = "default" | "dyslexia";
type SpacingMode = "default" | "relaxed";
type MotionMode = "default" | "reduce";
type ReaderState = "idle" | "reading" | "paused";

interface A11yPrefs {
  text: TextSize;
  contrast: ContrastMode;
  font: FontMode;
  spacing: SpacingMode;
  motion: MotionMode;
}

const STORAGE_KEY = "aksesara_a11y";
const CHANGE_EVENT = "aksesara-a11y-change";

const DEFAULT_PREFS: A11yPrefs = {
  text: "normal",
  contrast: "default",
  font: "default",
  spacing: "default",
  motion: "default",
};

let cachedRaw: string | null = null;
let cachedPrefs: A11yPrefs = DEFAULT_PREFS;

function applyPrefsToDocument(prefs: A11yPrefs) {
  const root = document.documentElement;
  root.setAttribute("data-a11y-text", prefs.text);
  root.setAttribute("data-a11y-contrast", prefs.contrast);
  root.setAttribute("data-a11y-font", prefs.font);
  root.setAttribute("data-a11y-spacing", prefs.spacing);
  root.setAttribute("data-a11y-motion", prefs.motion);
}

function getClientSnapshot(): A11yPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedPrefs;
    cachedRaw = raw;
    if (!raw) {
      cachedPrefs = DEFAULT_PREFS;
      return cachedPrefs;
    }
    const parsed = JSON.parse(raw) as Partial<A11yPrefs>;
    cachedPrefs = {
      text:
        parsed.text === "large" || parsed.text === "xlarge"
          ? parsed.text
          : "normal",
      contrast: parsed.contrast === "high" ? "high" : "default",
      font: parsed.font === "dyslexia" ? "dyslexia" : "default",
      spacing: parsed.spacing === "relaxed" ? "relaxed" : "default",
      motion: parsed.motion === "reduce" ? "reduce" : "default",
    };
    return cachedPrefs;
  } catch {
    return DEFAULT_PREFS;
  }
}

function subscribeSystemReducedMotion(callback: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getSystemReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerSnapshot(): A11yPrefs {
  return DEFAULT_PREFS;
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function saveStoredPrefs(prefs: A11yPrefs) {
  try {
    const serialized = JSON.stringify(prefs);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedPrefs = prefs;
  } catch {
    cachedPrefs = prefs;
  }
  applyPrefsToDocument(prefs);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function AccessibilityPanel() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [readerState, setReaderState] = useState<ReaderState>("idle");
  const [readerNote, setReaderNote] = useState<string | null>(null);
  const prefs = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const systemReducedMotion = useSyncExternalStore(
    subscribeSystemReducedMotion,
    getSystemReducedMotion,
    () => false
  );
  const motionReduced = prefs.motion === "reduce" || systemReducedMotion;
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    applyPrefsToDocument(prefs);
  }, [prefs]);

  const stopReading = useCallback(() => {
    if (isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }
    setReaderState("idle");
  }, []);

  // Hentikan pembaca halaman saat pengguna berpindah rute
  useEffect(() => {
    if (isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }
    queueMicrotask(() => setReaderState("idle"));
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (isSpeechSupported()) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const readCurrentPage = useCallback(() => {
    if (!isSpeechSupported()) {
      setReaderNote(
        "Peramban ini tidak mendukung pembaca suara (speechSynthesis)."
      );
      return;
    }

    const text = extractMainContentText();
    if (!text) {
      setReaderNote("Tidak ada teks konten utama untuk dibaca.");
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();

    const chunks = splitTextForSpeech(text);
    const idVoice = pickIndonesianVoice(synth.getVoices());

    setReaderNote(
      idVoice
        ? null
        : "Suara bahasa Indonesia belum terdeteksi; memakai suara bawaan perangkat."
    );
    setReaderState("reading");

    chunks.forEach((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = "id-ID";
      if (idVoice) {
        utterance.voice = idVoice;
      }
      if (index === chunks.length - 1) {
        utterance.onend = () => setReaderState("idle");
        utterance.onerror = () => setReaderState("idle");
      }
      synth.speak(utterance);
    });
  }, []);

  const togglePauseResume = useCallback(() => {
    if (!isSpeechSupported()) return;
    const synth = window.speechSynthesis;
    if (readerState === "reading") {
      synth.pause();
      setReaderState("paused");
    } else if (readerState === "paused") {
      synth.resume();
      setReaderState("reading");
    }
  }, [readerState]);

  const updatePref = useCallback(
    <K extends keyof A11yPrefs>(key: K, value: A11yPrefs[K]) => {
      const current = getClientSnapshot();
      saveStoredPrefs({ ...current, [key]: value });
    },
    []
  );

  const resetPrefs = useCallback(() => {
    saveStoredPrefs(DEFAULT_PREFS);
    stopReading();
    setReaderNote(null);
  }, [stopReading]);

  const closePanel = useCallback(() => {
    setOpen(false);
    // Kembalikan fokus ke tombol pembuka panel saat ditutup
    requestAnimationFrame(() => {
      toggleBtnRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, closePanel]);

  const isModified =
    prefs.text !== "normal" ||
    prefs.contrast !== "default" ||
    prefs.font !== "default" ||
    prefs.spacing !== "default" ||
    prefs.motion !== "default";

  return (
    <div className="fixed right-7 bottom-6 z-30 flex flex-col items-end">
      {open && (
        <div
          ref={panelRef}
          id="panel-mode-aksesibel"
          role="region"
          aria-label="Pengaturan mode aksesibel"
          className="glass mb-3 max-h-[calc(100svh-84px-96px)] w-[min(22.5rem,calc(100vw-3rem))] overflow-y-auto p-5 text-cream"
        >
          <div className="flex items-center justify-between gap-2 border-b border-glass-border pb-3">
            <h2 className="font-sans text-base font-bold text-cream">
              Mode Aksesibel
            </h2>
            <button
              type="button"
              onClick={closePanel}
              className="btn-glass-pill min-h-11 px-3.5 text-xs"
              aria-label="Tutup panel mode aksesibel"
            >
              Tutup ✕
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {/* Ukuran huruf (3 tingkat) */}
            <fieldset>
              <legend className="text-sm font-semibold text-cream">
                Ukuran huruf
              </legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { value: "normal", label: "Normal" },
                    { value: "large", label: "Besar" },
                    { value: "xlarge", label: "Sangat Besar" },
                  ] as const
                ).map((option) => {
                  const active = prefs.text === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updatePref("text", option.value)}
                      className={`min-h-11 rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? "border-btn-bg bg-btn-bg text-btn-ink"
                          : "border-glass-border-subtle bg-bg-base/55 text-cream hover:border-glass-border-strong hover:bg-bg-base/75"
                      }`}
                    >
                      {active ? `✓ ${option.label}` : option.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Kontras tinggi */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p
                  id="label-a11y-contrast"
                  className="text-sm font-semibold text-cream"
                >
                  Kontras tinggi
                </p>
                <p className="text-xs text-cream-muted">
                  Panel hampir pekat dan teks putih murni
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-labelledby="label-a11y-contrast"
                aria-checked={prefs.contrast === "high"}
                onClick={() =>
                  updatePref(
                    "contrast",
                    prefs.contrast === "high" ? "default" : "high"
                  )
                }
                className={`min-h-11 min-w-22 shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  prefs.contrast === "high"
                    ? "border-btn-bg bg-btn-bg text-btn-ink"
                    : "border-glass-border-subtle bg-bg-base/55 text-cream hover:border-glass-border-strong"
                }`}
              >
                {prefs.contrast === "high" ? "✓ Aktif" : "Mati"}
              </button>
            </div>

            {/* Font ramah disleksia */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p
                  id="label-a11y-font"
                  className="text-sm font-semibold text-cream"
                >
                  Font ramah disleksia
                </p>
                <p className="text-xs text-cream-muted">
                  Huruf Lexend dengan spasi lebih lega
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-labelledby="label-a11y-font"
                aria-checked={prefs.font === "dyslexia"}
                onClick={() =>
                  updatePref(
                    "font",
                    prefs.font === "dyslexia" ? "default" : "dyslexia"
                  )
                }
                className={`min-h-11 min-w-22 shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  prefs.font === "dyslexia"
                    ? "border-btn-bg bg-btn-bg text-btn-ink"
                    : "border-glass-border-subtle bg-bg-base/55 text-cream hover:border-glass-border-strong"
                }`}
              >
                {prefs.font === "dyslexia" ? "✓ Aktif" : "Mati"}
              </button>
            </div>

            {/* Jarak baris lebih longgar */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p
                  id="label-a11y-spacing"
                  className="text-sm font-semibold text-cream"
                >
                  Jarak baris longgar
                </p>
                <p className="text-xs text-cream-muted">
                  Memudahkan pelacakan baris saat membaca
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-labelledby="label-a11y-spacing"
                aria-checked={prefs.spacing === "relaxed"}
                onClick={() =>
                  updatePref(
                    "spacing",
                    prefs.spacing === "relaxed" ? "default" : "relaxed"
                  )
                }
                className={`min-h-11 min-w-22 shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  prefs.spacing === "relaxed"
                    ? "border-btn-bg bg-btn-bg text-btn-ink"
                    : "border-glass-border-subtle bg-bg-base/55 text-cream hover:border-glass-border-strong"
                }`}
              >
                {prefs.spacing === "relaxed" ? "✓ Aktif" : "Mati"}
              </button>
            </div>

            {/* Kurangi gerakan */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p
                  id="label-a11y-motion"
                  className="text-sm font-semibold text-cream"
                >
                  Kurangi gerakan
                </p>
                <p className="text-xs text-cream-muted">
                  {systemReducedMotion && prefs.motion !== "reduce"
                    ? "Aktif mengikuti pengaturan perangkat"
                    : "Matikan animasi masuk, transisi navbar, dan efek geser"}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-labelledby="label-a11y-motion"
                aria-checked={motionReduced}
                onClick={() =>
                  updatePref(
                    "motion",
                    prefs.motion === "reduce" ? "default" : "reduce"
                  )
                }
                className={`min-h-11 min-w-22 shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  motionReduced
                    ? "border-btn-bg bg-btn-bg text-btn-ink"
                    : "border-glass-border-subtle bg-bg-base/55 text-cream hover:border-glass-border-strong"
                }`}
              >
                {motionReduced ? "✓ Aktif" : "Mati"}
              </button>
            </div>

            {/* Pembaca halaman (Web Speech API) */}
            <div className="border-t border-glass-border pt-4">
              <p className="text-sm font-semibold text-cream">
                Pembaca suara halaman
              </p>
              <p className="mt-0.5 text-xs text-cream-muted">
                Membacakan isi utama halaman ini tanpa mengulang menu navigasi.
              </p>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {readerState === "idle" ? (
                  <button
                    type="button"
                    onClick={readCurrentPage}
                    className="btn-action flex-1 text-xs"
                  >
                    Baca halaman ini
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={togglePauseResume}
                      className="btn-action flex-1 text-xs"
                    >
                      {readerState === "reading" ? "Jeda" : "Lanjutkan"}
                    </button>
                    <button
                      type="button"
                      onClick={stopReading}
                      className="btn-glass-pill flex-1 text-xs"
                    >
                      Berhenti
                    </button>
                  </>
                )}
              </div>

              {readerNote && (
                <p className="mt-2 text-xs text-cream-muted" role="status">
                  {readerNote}
                </p>
              )}
            </div>

            {/* Reset */}
            <div className="border-t border-glass-border pt-3">
              <button
                type="button"
                onClick={resetPrefs}
                disabled={!isModified && readerState === "idle"}
                className="btn-glass-pill w-full text-sm disabled:cursor-not-allowed disabled:opacity-45"
              >
                Atur ulang ke bawaan
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        ref={toggleBtnRef}
        type="button"
        aria-expanded={open}
        aria-controls="panel-mode-aksesibel"
        onClick={() => setOpen((prev) => !prev)}
        className="glass-pill inline-flex h-12 min-h-12 items-center gap-2.5 px-[18px] py-2 text-sm font-semibold text-cream transition-colors hover:border-glass-border-strong"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-btn-bg text-xs font-bold text-btn-ink"
        >
          Aa
        </span>
        <span>Mode Aksesibel</span>
        {(isModified || readerState !== "idle") && (
          <span className="rounded-full bg-btn-bg px-2.5 py-0.5 text-xs font-bold text-btn-ink">
            Aktif
          </span>
        )}
      </button>
    </div>
  );
}
