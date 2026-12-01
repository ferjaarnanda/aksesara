"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowCircleIcon } from "@/components/ArrowCircleIcon";
import {
  isSpeechSupported,
  pickIndonesianVoice,
  splitTextForSpeech,
} from "@/lib/speech";

interface KategoriFrasa {
  id: string;
  label: string;
  frasa: string[];
}

const KATEGORI_LIST: KategoriFrasa[] = [
  {
    id: "sapaan",
    label: "Sapaan",
    frasa: [
      "Halo, selamat pagi.",
      "Selamat siang, apa kabar?",
      "Terima kasih banyak.",
      "Maaf, permisi sebentar.",
      "Tolong tunggu sebentar.",
      "Sampai jumpa lagi.",
    ],
  },
  {
    id: "kebutuhan",
    label: "Kebutuhan",
    frasa: [
      "Saya mau minum air.",
      "Saya lapar, saya mau makan.",
      "Saya perlu ke kamar mandi.",
      "Saya butuh bantuan sekarang.",
      "Saya ingin istirahat sebentar.",
      "Suaranya terlalu keras, tolong pelankan.",
    ],
  },
  {
    id: "perasaan",
    label: "Perasaan",
    frasa: [
      "Saya merasa senang hari ini.",
      "Saya sedang merasa lelah.",
      "Bagian tubuh saya terasa sakit.",
      "Saya merasa cemas dan butuh ditemani.",
      "Saya bingung, mohon dijelaskan ulang.",
      "Saya sudah merasa lebih tenang.",
    ],
  },
  {
    id: "bertanya",
    label: "Bertanya",
    frasa: [
      "Di mana letak kamar mandi?",
      "Sekarang jam berapa?",
      "Bisakah Anda berbicara lebih pelan?",
      "Boleh saya ikut bersama Anda?",
      "Ini ruangan untuk kegiatan apa?",
      "Siapa nama Anda?",
    ],
  },
  {
    id: "belajar",
    label: "Belajar & Sekolah",
    frasa: [
      "Saya sudah mengerti materinya.",
      "Saya belum paham bagian ini.",
      "Saya membutuhkan waktu lebih lama.",
      "Boleh saya duduk di barisan depan?",
      "Tolong tuliskan dengan huruf lebih besar.",
      "Saya ingin bertanya kepada guru.",
    ],
  },
];

const RATE_OPTIONS = [
  { value: 0.75, label: "Pelan (0,75x)" },
  { value: 1, label: "Normal (1x)" },
  { value: 1.25, label: "Cepat (1,25x)" },
] as const;

export function PapanBicaraClient() {
  const [activeCategoryId, setActiveCategoryId] = useState(
    KATEGORI_LIST[0].id
  );
  const [customText, setCustomText] = useState("");
  const [rate, setRate] = useState<number>(1);
  const [speakingText, setSpeakingText] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<
    "checking" | "unsupported" | "ready-id" | "no-id-voice"
  >("checking");
  const [voiceName, setVoiceName] = useState<string | null>(null);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (!isSpeechSupported()) {
      queueMicrotask(() => setVoiceStatus("unsupported"));
      return;
    }

    const synth = window.speechSynthesis;

    const inspectVoices = () => {
      const voices = synth.getVoices();
      const idVoice = pickIndonesianVoice(voices);
      voiceRef.current = idVoice;

      if (idVoice) {
        setVoiceName(idVoice.name);
        setVoiceStatus("ready-id");
      } else if (voices.length > 0) {
        setVoiceName(null);
        setVoiceStatus("no-id-voice");
      }
    };

    const timer = window.setTimeout(() => {
      const voices = synth.getVoices();
      if (voices.length === 0) {
        setVoiceStatus("no-id-voice");
      } else {
        inspectVoices();
      }
    }, 600);

    queueMicrotask(inspectVoices);
    synth.addEventListener("voiceschanged", inspectVoices);

    return () => {
      window.clearTimeout(timer);
      synth.removeEventListener("voiceschanged", inspectVoices);
      synth.cancel();
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    if (isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }
    setSpeakingText(null);
  }, []);

  const speakText = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || !isSpeechSupported()) return;

      const synth = window.speechSynthesis;
      synth.cancel();

      const chunks = splitTextForSpeech(trimmed);
      if (chunks.length === 0) return;

      setSpeakingText(trimmed);

      chunks.forEach((chunk, index) => {
        const utterance = new SpeechSynthesisUtterance(chunk);
        utterance.lang = "id-ID";
        utterance.rate = rate;
        if (voiceRef.current) {
          utterance.voice = voiceRef.current;
        }
        if (index === chunks.length - 1) {
          utterance.onend = () => setSpeakingText(null);
          utterance.onerror = () => setSpeakingText(null);
        }
        synth.speak(utterance);
      });
    },
    [rate]
  );

  const activeCategory =
    KATEGORI_LIST.find((k) => k.id === activeCategoryId) ?? KATEGORI_LIST[0];

  return (
    <div className="space-y-10 lg:space-y-14">
      {/* Status ketersediaan suara bahasa Indonesia */}
      {voiceStatus === "unsupported" && (
        <div
          role="alert"
          className="glass border-l-4 border-sand p-5 text-sm text-cream"
        >
          <p className="font-semibold">
            Peramban ini belum mendukung Web Speech API (pembaca suara).
          </p>
          <p className="mt-1.5 text-cream-muted">
            Coba buka halaman ini melalui peramban modern seperti Chrome, Edge,
            atau Safari agar papan bicara dapat mengeluarkan suara. Anda tetap
            dapat mengetuk kartu kalimat untuk menampilkannya dengan teks besar.
          </p>
        </div>
      )}

      {voiceStatus === "no-id-voice" && (
        <div
          role="status"
          className="glass border-l-4 border-sand p-5 text-sm text-cream"
        >
          <p className="font-semibold">
            Suara bahasa Indonesia (id-ID) belum terdeteksi di perangkat ini.
          </p>
          <p className="mt-1.5 text-cream-muted">
            Kualitas dan ketersediaan suara berbeda di tiap perangkat. Papan
            bicara tetap mencoba membacakan teks dengan pelafalan bawaan
            perangkat. Untuk hasil terbaik, periksa pengaturan Text-to-Speech
            (Bahasa Indonesia) pada sistem operasi perangkat Anda.
          </p>
        </div>
      )}

      {voiceStatus === "ready-id" && (
        <div className="glass-lite flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs text-cream-muted">
          <p>
            Suara bahasa Indonesia siap digunakan
            {voiceName ? ` (${voiceName})` : ""}. Kualitas pelafalan dapat
            berbeda di tiap perangkat.
          </p>
        </div>
      )}

      {/* Kontrol kecepatan & status sedang diucapkan */}
      <section
        aria-label="Pengaturan suara papan bicara"
        className="glass p-5 sm:p-7"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <fieldset>
            <legend className="text-sm font-semibold text-cream">
              Kecepatan bicara
            </legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {RATE_OPTIONS.map((opt) => {
                const active = rate === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRate(opt.value)}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-btn-bg bg-btn-bg text-btn-ink"
                        : "border-glass-border-strong bg-bg-base/55 text-cream hover:border-sand"
                    }`}
                  >
                    {active && <span aria-hidden="true">✓</span>}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-cream-muted" aria-live="polite">
              {speakingText ? (
                <span>
                  Sedang mengucapkan:{" "}
                  <strong className="text-cream">
                    &ldquo;{speakingText}&rdquo;
                  </strong>
                </span>
              ) : (
                <span>Ketuk kalimat di bawah atau ketik teks bebas.</span>
              )}
            </p>
            <button
              type="button"
              onClick={stopSpeaking}
              disabled={!speakingText}
              className="btn-glass-pill text-sm disabled:cursor-not-allowed disabled:opacity-45"
            >
              Berhenti
            </button>
          </div>
        </div>
      </section>

      {/* Kategori pill kaca + daftar kartu kalimat besar */}
      <section aria-labelledby="judul-kategori-papan" className="glass p-5 sm:p-8">
        <div className="flex flex-col gap-4">
          <h2 id="judul-kategori-papan" className="text-2xl text-cream">
            Pilih kategori kalimat
          </h2>

          <div
            role="tablist"
            aria-label="Kategori papan bicara"
            className="flex flex-wrap gap-2"
          >
            {KATEGORI_LIST.map((kat) => {
              const active = kat.id === activeCategory.id;
              return (
                <button
                  key={kat.id}
                  id={`tab-${kat.id}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls={`panel-${kat.id}`}
                  onClick={() => setActiveCategoryId(kat.id)}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "border-btn-bg bg-btn-bg text-btn-ink"
                      : "border-glass-border-strong bg-bg-base/55 text-cream hover:border-sand"
                  }`}
                >
                  {active && <span aria-hidden="true">✓</span>}
                  <span>{kat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          id={`panel-${activeCategory.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeCategory.id}`}
          className="mt-6 grid gap-3.5 sm:grid-cols-2"
        >
          {activeCategory.frasa.map((kalimat) => {
            const isSpeaking = speakingText === kalimat;
            return (
              <button
                key={kalimat}
                type="button"
                onClick={() => speakText(kalimat)}
                className={`min-h-20 rounded-[22px] border p-5 text-left transition-colors ${
                  isSpeaking
                    ? "border-btn-bg bg-btn-bg text-btn-ink"
                    : "glass-lite text-cream hover:border-sand hover:bg-bg-base/80"
                }`}
              >
                <span className="block text-lg leading-snug font-semibold sm:text-xl">
                  {kalimat}
                </span>
                <span
                  className={`mt-2 inline-block text-xs font-medium ${
                    isSpeaking ? "text-btn-ink" : "text-cream-muted"
                  }`}
                >
                  {isSpeaking
                    ? "✓ Sedang diucapkan..."
                    : "Ketuk untuk mengucapkan"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Kotak teks bebas */}
      <section aria-labelledby="judul-teks-bebas" className="glass p-5 sm:p-8">
        <h2 id="judul-teks-bebas" className="text-2xl text-cream">
          Tulis kalimat sendiri
        </h2>
        <p className="mt-2 text-sm text-cream-muted">
          Ketik kalimat bebas dalam bahasa Indonesia, lalu tekan tombol Ucapkan.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            speakText(customText);
          }}
          className="mt-4 space-y-4"
        >
          <label htmlFor="papan-teks-bebas" className="sr-only">
            Kalimat yang ingin diucapkan
          </label>
          <textarea
            id="papan-teks-bebas"
            rows={3}
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Contoh: Selamat pagi, saya ingin menanyakan jadwal pendaftaran siswa baru."
            className="w-full rounded-[20px] border border-glass-border-strong bg-bg-base/65 p-4 text-lg text-cream placeholder:text-cream/65"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={
                !customText.trim() || voiceStatus === "unsupported"
              }
              className="btn-primary-pill text-sm disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Ucapkan teks</span>
              <ArrowCircleIcon />
            </button>

            <button
              type="button"
              onClick={stopSpeaking}
              disabled={!speakingText}
              className="btn-glass-pill text-sm disabled:cursor-not-allowed disabled:opacity-45"
            >
              Berhenti
            </button>

            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setCustomText("");
              }}
              disabled={!customText}
              className="btn-glass-pill text-sm disabled:cursor-not-allowed disabled:opacity-45"
            >
              Bersihkan
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
