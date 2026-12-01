export interface SpeechSupportInfo {
  supported: boolean;
  voicesLoaded: boolean;
  indonesianVoice: SpeechSynthesisVoice | null;
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

export function pickIndonesianVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const exact = voices.find((v) => v.lang.toLowerCase() === "id-id");
  if (exact) return exact;
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith("id"));
  if (prefix) return prefix;
  const byName = voices.find((v) =>
    v.name.toLowerCase().includes("indonesia")
  );
  return byName ?? null;
}

/**
 * Memecah teks panjang menjadi potongan kalimat agar speechSynthesis
 * pada Chrome/Android tidak berhenti mendadak di tengah bacaan.
 */
export function splitTextForSpeech(text: string, maxLength = 220): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];

  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if (!sentence) continue;
    if ((current + " " + sentence).trim().length <= maxLength) {
      current = (current + " " + sentence).trim();
    } else {
      if (current) chunks.push(current);
      if (sentence.length <= maxLength) {
        current = sentence;
      } else {
        // Pecah kalimat sangat panjang berdasarkan kata
        const words = sentence.split(" ");
        let part = "";
        for (const word of words) {
          if ((part + " " + word).trim().length <= maxLength) {
            part = (part + " " + word).trim();
          } else {
            if (part) chunks.push(part);
            part = word;
          }
        }
        current = part;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function extractMainContentText(): string {
  if (typeof document === "undefined") return "";
  const main = document.getElementById("konten-utama");
  if (!main) return "";

  const clone = main.cloneNode(true) as HTMLElement;
  // Buang elemen tersembunyi, skrip, atau aria-hidden agar pembacaan bersih
  clone
    .querySelectorAll("script, style, noscript, [aria-hidden='true'], nav")
    .forEach((node) => node.remove());

  return (clone.innerText || clone.textContent || "")
    .replace(/\n+/g, ". ")
    .replace(/\s+/g, " ")
    .trim();
}
