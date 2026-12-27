import React, { useEffect } from 'react';
import {
  Music,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AudioSettings, soundEngine } from '../game/audio';

interface AudioSettingsModalProps {
  open: boolean;
  settings: AudioSettings;
  onChangeSettings: (partial: Partial<AudioSettings>) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}

interface ChannelSliderRowProps {
  id: string;
  label: string;
  description: string;
  value: number;
  disabled: boolean;
  icon: React.ReactNode;
  channelMuted?: boolean;
  onToggleChannelMute?: () => void;
  onChange: (value: number) => void;
  onCommitTest?: () => void;
}

const ChannelSliderRow: React.FC<ChannelSliderRowProps> = ({
  id,
  label,
  description,
  value,
  disabled,
  icon,
  channelMuted,
  onToggleChannelMute,
  onChange,
  onCommitTest,
}) => {
  const effectiveDisabled = disabled || Boolean(channelMuted);
  const pct = Math.round(value * 100);
  return (
    <div
      className={`rounded-xl border border-slate-800 bg-[#151b29] px-3.5 py-3 flex flex-col gap-2 transition-opacity ${
        effectiveDisabled ? 'opacity-60' : 'opacity-100'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="flex items-center gap-2 min-w-0 cursor-pointer">
          <span className="text-amber-300 shrink-0">{icon}</span>
          <span className="min-w-0">
            <span className="block text-xs sm:text-sm font-semibold text-slate-100 truncate">
              {label}
            </span>
            <span className="block text-[11px] text-slate-400 truncate">{description}</span>
          </span>
        </label>
        <div className="flex items-center gap-2 shrink-0">
          {onToggleChannelMute ? (
            <button
              type="button"
              disabled={disabled}
              aria-pressed={Boolean(channelMuted)}
              aria-label={channelMuted ? `Unmute ${label}` : `Mute ${label}`}
              onClick={onToggleChannelMute}
              className={`touch-manipulation min-h-[34px] px-2.5 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer disabled:cursor-not-allowed ${
                channelMuted
                  ? 'bg-rose-950/45 border-rose-500/50 text-rose-200'
                  : 'bg-slate-800/90 hover:bg-slate-700 border-slate-600/80 text-slate-200'
              }`}
            >
              {channelMuted ? 'Muted' : 'On'}
            </button>
          ) : null}
          <span className="font-mono-num text-xs sm:text-sm font-bold text-amber-300 w-10 text-right shrink-0">
            {channelMuted ? '0%' : `${pct}%`}
          </span>
        </div>
      </div>

      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={pct}
        disabled={effectiveDisabled}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        onPointerUp={onCommitTest}
        onKeyUp={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') onCommitTest?.();
        }}
        className="w-full h-2.5 rounded-lg appearance-none bg-slate-900 accent-amber-400 cursor-pointer disabled:cursor-not-allowed"
      />
    </div>
  );
};

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({
  open,
  settings,
  onChangeSettings,
  onResetDefaults,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-settings-title"
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90dvh] rounded-2xl bg-[#111622] border border-amber-500/35 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <header className="px-4 sm:px-5 py-3.5 border-b border-slate-800 bg-[#151b29] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="audio-settings-title"
                className="font-display text-base sm:text-lg font-extrabold text-[#f4efe6] truncate"
              >
                Audio Settings
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                Adjust channel volumes and mute controls
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Audio Settings"
            className="touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Controls */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-4 space-y-3">
          {/* Mute All Row */}
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onChangeSettings({ muted: !settings.muted });
            }}
            aria-pressed={settings.muted}
            className={`touch-manipulation w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
              settings.muted
                ? 'bg-rose-950/35 border-rose-500/45 text-rose-200'
                : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
            }`}
          >
            <span className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
              {settings.muted ? (
                <VolumeX className="w-4 h-4 text-rose-300 shrink-0" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-300 shrink-0" />
              )}
              <span>{settings.muted ? 'All Audio Muted' : 'Audio Enabled'}</span>
            </span>
            <span className="font-mono-num text-[11px] font-bold">
              {settings.muted ? 'Tap to Unmute' : 'Tap to Mute'}
            </span>
          </button>

          <ChannelSliderRow
            id="audio-master-slider"
            label="Master Volume"
            description="Overall output ceiling with soft safety limiting"
            value={settings.master}
            disabled={settings.muted}
            icon={<Volume2 className="w-4 h-4" />}
            onChange={(master) => onChangeSettings({ master })}
            onCommitTest={() => {
              soundEngine.unlock();
              soundEngine.play('ui_click');
            }}
          />

          <ChannelSliderRow
            id="audio-music-slider"
            label="Background Music"
            description="20 level themes, 10 boss scores & dynamic battle layers"
            value={settings.music}
            disabled={settings.muted}
            channelMuted={settings.musicMuted}
            onToggleChannelMute={() => {
              soundEngine.unlock();
              onChangeSettings({ musicMuted: !settings.musicMuted });
            }}
            icon={<Music className="w-4 h-4" />}
            onChange={(music) => onChangeSettings({ music, musicMuted: false })}
          />

          <ChannelSliderRow
            id="audio-sfx-slider"
            label="Sound Effects"
            description="Troop strikes, arrows, siege artillery, magic, and synergies"
            value={settings.sfx}
            disabled={settings.muted}
            channelMuted={settings.sfxMuted}
            onToggleChannelMute={() => {
              soundEngine.unlock();
              onChangeSettings({ sfxMuted: !settings.sfxMuted });
            }}
            icon={<Swords className="w-4 h-4" />}
            onChange={(sfx) => onChangeSettings({ sfx, sfxMuted: false })}
            onCommitTest={() => {
              soundEngine.unlock();
              soundEngine.play('sword_hit');
            }}
          />

          <ChannelSliderRow
            id="audio-ui-slider"
            label="Interface"
            description="Menu clicks, troop selection, upgrades, and alerts"
            value={settings.ui}
            disabled={settings.muted}
            icon={<Sparkles className="w-4 h-4" />}
            onChange={(ui) => onChangeSettings({ ui })}
            onCommitTest={() => {
              soundEngine.unlock();
              soundEngine.play('ui_click');
            }}
          />
        </div>

        {/* Footer */}
        <footer className="px-4 sm:px-5 py-3 border-t border-slate-800 bg-[#151b29] flex items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onResetDefaults();
              soundEngine.play('ui_click');
            }}
            className="touch-manipulation min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="touch-manipulation min-h-[42px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer"
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  );
};
