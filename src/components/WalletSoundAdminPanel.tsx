import React, { useEffect, useState } from "react";
import { Volume2, VolumeX, Upload, Trash2, Play } from "lucide-react";
import {
  SOUND_EVENT_META,
  loadSoundSettings,
  playAppSound,
  saveSoundSettings,
  type SoundEventKey,
  type SoundSettings,
} from "../lib/sound-manager";

export const WalletSoundAdminPanel: React.FC = () => {
  const [settings, setSettings] = useState<SoundSettings>({
    enabled: true,
    volume: 0.8,
    customSounds: {},
  });
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    setSettings(loadSoundSettings());
  }, []);

  const updateSettings = (next: SoundSettings, msg?: string) => {
    setSettings(next);
    saveSoundSettings(next);
    if (msg) setStatusMsg(msg);
  };

  const handleToggle = () => {
    const next = { ...settings, enabled: !settings.enabled };
    updateSettings(next, next.enabled ? "Sound notifications: ON" : "Sound notifications: OFF");
  };

  const handleVolumeChange = (value: number) => {
    updateSettings({ ...settings, volume: value });
  };

  const handleUploadSound = (key: SoundEventKey, label: string, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const next: SoundSettings = {
        ...settings,
        customSounds: {
          ...settings.customSounds,
          [key]: {
            key,
            label,
            fileName: file.name,
            dataUrl: reader.result,
          },
        },
      };
      updateSettings(next, `Na-save ang custom sound para sa "${label}": ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveSound = (key: SoundEventKey, label: string) => {
    const nextCustom = { ...settings.customSounds };
    delete nextCustom[key];
    updateSettings(
      { ...settings, customSounds: nextCustom },
      `Tinanggal ang custom sound para sa "${label}". Babalik ito sa default tone.`,
    );
  };

  return (
    <section className="space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/25 pb-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#D4AF37]">
            {settings.enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            Wallet Admin — Sound Notifications Control
          </h2>
          <p className="text-xs text-slate-300">
            I-ON o OFF ang tunog sa buong app at mag-upload ng sarili mong sound effects.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggle}
          className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
            settings.enabled
              ? "bg-[#D4AF37] text-[#0B132B]"
              : "border border-rose-400/50 bg-rose-950/50 text-rose-200"
          }`}
        >
          {settings.enabled ? "SOUND: ON" : "SOUND: OFF"}
        </button>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-[#D4AF37]/25 bg-[#0B132B] px-3 py-2 text-xs">
        <span className="font-bold text-[#D4AF37]">Volume:</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.volume}
          onChange={(e) => handleVolumeChange(Number(e.target.value))}
          className="flex-1 accent-[#D4AF37]"
        />
        <span className="w-10 text-right font-bold">{Math.round(settings.volume * 100)}%</span>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-emerald-400/40 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-200">
          {statusMsg}
        </div>
      )}

      <div className="space-y-2.5">
        {SOUND_EVENT_META.map((item) => {
          const custom = settings.customSounds[item.key];
          return (
            <div
              key={item.key}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/25 bg-[#0B132B] p-3 text-xs"
            >
              <div className="min-w-[180px] flex-1">
                <p className="font-bold text-white">{item.label}</p>
                <p className="text-[11px] text-slate-400">{item.desc}</p>
                <p className="mt-1 text-[10px] text-[#D4AF37]">
                  {custom ? `Custom File: ${custom.fileName}` : "Active: Default System Tone"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => playAppSound(item.key)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-2.5 py-1.5 font-bold text-[#D4AF37]"
                >
                  <Play size={12} /> Test
                </button>

                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#D4AF37] px-2.5 py-1.5 font-bold text-[#0B132B]">
                  <Upload size={12} /> Add Sound
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => handleUploadSound(item.key, item.label, e.target.files?.[0])}
                  />
                </label>

                {custom && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSound(item.key, item.label)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-400/50 bg-rose-950/40 px-2.5 py-1.5 font-bold text-rose-200"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
