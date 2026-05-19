const VOICE_ALERT_COOLDOWN_MS = 3000;
const DEFAULT_VOICE_RATE = 0.95;
const DEFAULT_VOICE_PITCH = 1;
const DEFAULT_VOICE_VOLUME = 0.9;

const lastSpokenAt = new Map<string, number>();

export const speakVoiceAlert = (message: string) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  const now = Date.now();
  const lastSpoken = lastSpokenAt.get(message) ?? 0;
  if (now - lastSpoken < VOICE_ALERT_COOLDOWN_MS) {
    return;
  }

  lastSpokenAt.set(message, now);

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.rate = DEFAULT_VOICE_RATE;
  utterance.pitch = DEFAULT_VOICE_PITCH;
  utterance.volume = DEFAULT_VOICE_VOLUME;
  window.speechSynthesis.speak(utterance);
};
