export type SoundEventKey =
  | "notification"
  | "market_order"
  | "booking_accepted"
  | "game_win"
  | "game_spin";

export interface CustomSoundEntry {
  key: SoundEventKey;
  label: string;
  fileName: string;
  dataUrl: string;
}

export interface SoundSettings {
  enabled: boolean;
  volume: number; // 0 to 1
  customSounds: Partial<Record<SoundEventKey, CustomSoundEntry>>;
}

const SOUND_STORAGE_KEY = "ebyahetap_sound_settings_v1";

export const SOUND_EVENT_META: { key: SoundEventKey; label: string; desc: string }[] = [
  { key: "notification", label: "General Notification", desc: "Alerts, updates, at messages" },
  { key: "market_order", label: "Market Order / Checkout", desc: "Kapag may umorder o nag-confirm sa Mart" },
  { key: "booking_accepted", label: "Booking Accepted", desc: "Kapag na-accept ang biyahe o padala" },
  { key: "game_spin", label: "E-Tap Gaming Spin / Roll", desc: "Tunog ng 3D Color Game o Scatter" },
  { key: "game_win", label: "E-Tap Gaming Win", desc: "Tunog kapag nanalo sa laro" },
];

export function loadSoundSettings(): SoundSettings {
  if (typeof window === "undefined") {
    return { enabled: true, volume: 0.8, customSounds: {} };
  }
  try {
    const raw = localStorage.getItem(SOUND_STORAGE_KEY);
    if (!raw) return { enabled: true, volume: 0.8, customSounds: {} };
    const parsed = JSON.parse(raw) as Partial<SoundSettings>;
    return {
      enabled: parsed.enabled ?? true,
      volume: typeof parsed.volume === "number" ? Math.min(1, Math.max(0, parsed.volume)) : 0.8,
      customSounds: parsed.customSounds ?? {},
    };
  } catch {
    return { enabled: true, volume: 0.8, customSounds: {} };
  }
}

export function saveSoundSettings(settings: SoundSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

function playFallbackTone(eventKey: SoundEventKey, volume: number): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const freqMap: Record<SoundEventKey, number> = {
      notification: 660,
      market_order: 880,
      booking_accepted: 523.25,
      game_spin: 320,
      game_win: 1046.5,
    };

    osc.type = eventKey === "game_win" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freqMap[eventKey], ctx.currentTime);
    gain.gain.setValueAtTime(volume * 0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // ignore audio autoplay restrictions
  }
}

export function playAppSound(eventKey: SoundEventKey): void {
  const settings = loadSoundSettings();
  if (!settings.enabled) return;

  const custom = settings.customSounds[eventKey];
  if (custom?.dataUrl) {
    try {
      const audio = new Audio(custom.dataUrl);
      audio.volume = settings.volume;
      void audio.play().catch(() => {
        playFallbackTone(eventKey, settings.volume);
      });
      return;
    } catch {
      // fall back to built-in tone
    }
  }
  playFallbackTone(eventKey, settings.volume);
}
export type NotificationSoundKey =
  | "general"
  | "market_order"
  | "booking_new"
  | "booking_accepted"
  | "rider_arrived"
  | "trip_completed"
  | "wallet_cashin_pending"
  | "wallet_cashin_approved"
  | "wallet_withdraw"
  | "wallet_transfer"
  | "chat_message"
  | "gaming_spin"
  | "gaming_win"
  | "action_error";

export interface NotificationSoundItem {
  key: NotificationSoundKey;
  label: string;
  description: string;
  fallbackFreq: number;
}

export const NOTIFICATION_SOUND_ITEMS: NotificationSoundItem[] = [
  { key: "general", label: "General Notification", description: "Alerts, updates, at messages", fallbackFreq: 660 },
  { key: "market_order", label: "Market Order / Checkout", description: "Kapag may umorder o nag-confirm sa Mart", fallbackFreq: 784 },
  { key: "booking_new", label: "New Ride / Padala Request", description: "Bagong booking na papasok sa rider", fallbackFreq: 740 },
  { key: "booking_accepted", label: "Booking Accepted", description: "Kapag na-accept ang biyahe o padala", fallbackFreq: 880 },
  { key: "rider_arrived", label: "Rider Arrived", description: "Dumating na ang rider sa pickup", fallbackFreq: 932 },
  { key: "trip_completed", label: "Trip / Delivery Completed", description: "Tapos na ang biyahe o padala", fallbackFreq: 1046 },
  { key: "wallet_cashin_pending", label: "Cash-In Pending", description: "Bagong cash-in request para i-review", fallbackFreq: 587 },
  { key: "wallet_cashin_approved", label: "Cash-In Approved", description: "Na-approve at pumasok ang pondo", fallbackFreq: 988 },
  { key: "wallet_withdraw", label: "Withdraw Alert", description: "Request o approval ng withdrawal", fallbackFreq: 523 },
  { key: "wallet_transfer", label: "Pitaka Transfer", description: "Papasok o papalabas na transfer", fallbackFreq: 830 },
  { key: "chat_message", label: "Chat / Message", description: "Bagong mensahe sa inbox", fallbackFreq: 698 },
  { key: "gaming_spin", label: "E-Tap Gaming Spin / Roll", description: "Tunog ng 3D Color Game o Scatter", fallbackFreq: 440 },
  { key: "gaming_win", label: "E-Tap Gaming Win", description: "Tunog kapag nanalo sa laro", fallbackFreq: 1174 },
  { key: "action_error", label: "Error / Rejected", description: "Babala kapag may failed o rejected action", fallbackFreq: 260 },
];

export function playFallbackTone(freq: number, volume = 0.8): void {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.value = Math.max(0.01, Math.min(1, volume)) * 0.2;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.18);
  osc.onended = () => {
    void ctx.close();
  };
}
