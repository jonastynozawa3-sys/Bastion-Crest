import {
  MusicIntensityStage,
  resolveBossTrackId,
  resolveLevelTrackId,
  SoundtrackEngine,
  SoundtrackStateSnapshot,
  SoundtrackTrackId,
} from './soundtrack';

export type { MusicIntensityStage, SoundtrackStateSnapshot, SoundtrackTrackId };

export type SoundEvent =
  // UI & Menu
  | 'ui_click'
  | 'ui_hover'
  | 'menu_open'
  | 'menu_close'
  | 'troop_select'
  | 'deploy'
  | 'deploy_fail'
  | 'upgrade_confirm'
  | 'resource_gain'
  | 'guide_open'
  | 'guide_close'
  // Battle Flow
  | 'countdown_tick'
  | 'battle_start'
  | 'victory'
  | 'defeat'
  // Player Troops & Combat
  | 'sword_hit'
  | 'spear_thrust'
  | 'arrow_shot'
  | 'arrow_hit'
  | 'mage_cast'
  | 'mage_boom'
  | 'tank_slam'
  | 'cavalry_charge'
  | 'heal_cast'
  | 'divine_protection'
  | 'assassin_strike'
  | 'evade_step'
  | 'siege_launch'
  | 'siege_boom'
  | 'golem_slam'
  | 'bloodrage_roar'
  | 'whirlwind_slash'
  | 'halberd_cleave'
  | 'deathblow_hit'
  | 'majestic_smash'
  | 'frost_cast'
  | 'frost_hit'
  | 'fire_boom'
  | 'druid_root'
  | 'crit_hit'
  | 'armor_hit'
  | 'knockback'
  | 'unit_death'
  | 'structure_hit'
  | 'fortress_destroy'
  // Enemy / Boss / Fortress
  | 'boss_telegraph'
  | 'boss_phase'
  | 'lightning_strike'
  | 'rift_blink'
  | 'revive_rise'
  | 'fortress_shot'
  // Synergy System
  | 'synergy_basic_activate'
  | 'synergy_tier_up'
  | 'synergy_special_activate'
  | 'synergy_lost';

export type MusicState =
  | 'silent'
  | 'menu'
  | 'vanguard'
  | 'countdown'
  | 'battle'
  | 'boss'
  | 'paused'
  | 'victory'
  | 'defeat';

export interface MusicContext {
  state: MusicState;
  stageId?: string;
  stageBossId?: string | null;
  activeBossId?: string | null;
  intensity?: MusicIntensityStage;
}

export interface AudioSettings {
  muted: boolean;
  musicMuted: boolean;
  sfxMuted: boolean;
  master: number;
  music: number;
  sfx: number;
  ui: number;
}

export const DEFAULT_AUDIO_SETTINGS: Readonly<AudioSettings> = {
  muted: false,
  musicMuted: false,
  sfxMuted: false,
  master: 0.8,
  music: 0.42,
  sfx: 0.55,
  ui: 0.35,
};

const AUDIO_STORAGE_KEY = 'bastioncrest_audio_settings_v1';
const MAX_CONCURRENT_COMBAT_VOICES = 14;
const COMBAT_DENSITY_WINDOW_MS = 650;

type SoundCategory = 'ui' | 'combat_light' | 'combat_heavy' | 'combat_meta' | 'synergy' | 'flow';

interface EventMeta {
  category: SoundCategory;
  minGapMs: number;
  priority: number;
}

const EVENT_META: Record<SoundEvent, EventMeta> = {
  // UI
  ui_click: { category: 'ui', minGapMs: 45, priority: 3 },
  ui_hover: { category: 'ui', minGapMs: 95, priority: 1 },
  menu_open: { category: 'ui', minGapMs: 80, priority: 3 },
  menu_close: { category: 'ui', minGapMs: 80, priority: 3 },
  troop_select: { category: 'ui', minGapMs: 65, priority: 3 },
  deploy: { category: 'ui', minGapMs: 55, priority: 3 },
  deploy_fail: { category: 'ui', minGapMs: 110, priority: 3 },
  upgrade_confirm: { category: 'ui', minGapMs: 80, priority: 4 },
  resource_gain: { category: 'ui', minGapMs: 90, priority: 3 },
  guide_open: { category: 'ui', minGapMs: 90, priority: 3 },
  guide_close: { category: 'ui', minGapMs: 90, priority: 3 },

  // Flow
  countdown_tick: { category: 'flow', minGapMs: 180, priority: 5 },
  battle_start: { category: 'flow', minGapMs: 300, priority: 5 },
  victory: { category: 'flow', minGapMs: 500, priority: 5 },
  defeat: { category: 'flow', minGapMs: 500, priority: 5 },

  // Combat Light
  sword_hit: { category: 'combat_light', minGapMs: 110, priority: 2 },
  spear_thrust: { category: 'combat_light', minGapMs: 115, priority: 2 },
  arrow_shot: { category: 'combat_light', minGapMs: 115, priority: 2 },
  arrow_hit: { category: 'combat_light', minGapMs: 120, priority: 1 },
  assassin_strike: { category: 'combat_light', minGapMs: 115, priority: 2 },
  evade_step: { category: 'combat_light', minGapMs: 150, priority: 2 },
  armor_hit: { category: 'combat_light', minGapMs: 165, priority: 1 },
  knockback: { category: 'combat_light', minGapMs: 160, priority: 2 },
  fortress_shot: { category: 'combat_light', minGapMs: 180, priority: 2 },

  // Combat Heavy / Magic / Support
  mage_cast: { category: 'combat_heavy', minGapMs: 135, priority: 2 },
  mage_boom: { category: 'combat_heavy', minGapMs: 155, priority: 3 },
  tank_slam: { category: 'combat_heavy', minGapMs: 165, priority: 3 },
  cavalry_charge: { category: 'combat_heavy', minGapMs: 170, priority: 3 },
  heal_cast: { category: 'combat_heavy', minGapMs: 180, priority: 2 },
  divine_protection: { category: 'combat_heavy', minGapMs: 180, priority: 3 },
  siege_launch: { category: 'combat_heavy', minGapMs: 175, priority: 3 },
  siege_boom: { category: 'combat_heavy', minGapMs: 175, priority: 3 },
  golem_slam: { category: 'combat_heavy', minGapMs: 180, priority: 3 },
  bloodrage_roar: { category: 'combat_heavy', minGapMs: 190, priority: 3 },
  whirlwind_slash: { category: 'combat_heavy', minGapMs: 165, priority: 3 },
  halberd_cleave: { category: 'combat_heavy', minGapMs: 165, priority: 3 },
  deathblow_hit: { category: 'combat_heavy', minGapMs: 180, priority: 3 },
  majestic_smash: { category: 'combat_heavy', minGapMs: 185, priority: 4 },
  frost_cast: { category: 'combat_light', minGapMs: 140, priority: 2 },
  frost_hit: { category: 'combat_light', minGapMs: 150, priority: 2 },
  fire_boom: { category: 'combat_heavy', minGapMs: 155, priority: 3 },
  druid_root: { category: 'combat_heavy', minGapMs: 185, priority: 2 },
  crit_hit: { category: 'combat_heavy', minGapMs: 135, priority: 3 },

  // Combat Meta / Boss / Deaths / Structures
  unit_death: { category: 'combat_meta', minGapMs: 250, priority: 1 },
  structure_hit: { category: 'combat_meta', minGapMs: 230, priority: 2 },
  fortress_destroy: { category: 'combat_meta', minGapMs: 450, priority: 5 },
  boss_telegraph: { category: 'combat_meta', minGapMs: 320, priority: 4 },
  boss_phase: { category: 'combat_meta', minGapMs: 450, priority: 5 },
  lightning_strike: { category: 'combat_meta', minGapMs: 190, priority: 3 },
  rift_blink: { category: 'combat_meta', minGapMs: 180, priority: 2 },
  revive_rise: { category: 'combat_meta', minGapMs: 220, priority: 3 },

  // Synergies
  synergy_basic_activate: { category: 'synergy', minGapMs: 180, priority: 4 },
  synergy_tier_up: { category: 'synergy', minGapMs: 180, priority: 4 },
  synergy_special_activate: { category: 'synergy', minGapMs: 200, priority: 5 },
  synergy_lost: { category: 'synergy', minGapMs: 260, priority: 3 },
};

interface MusicDuckSpec {
  depth: number;
  holdSec: number;
  releaseSec: number;
}

// Subtle, overlap-safe music ducking strictly for major boss events,
// key troop abilities, and significant battle announcements.
const MUSIC_DUCK_SPECS: Partial<Record<SoundEvent, MusicDuckSpec>> = {
  boss_phase: { depth: 0.78, holdSec: 0.45, releaseSec: 0.45 },
  boss_telegraph: { depth: 0.86, holdSec: 0.28, releaseSec: 0.35 },
  fortress_destroy: { depth: 0.76, holdSec: 0.55, releaseSec: 0.55 },
  battle_start: { depth: 0.82, holdSec: 0.4, releaseSec: 0.42 },
  synergy_special_activate: { depth: 0.86, holdSec: 0.32, releaseSec: 0.38 },
  majestic_smash: { depth: 0.84, holdSec: 0.28, releaseSec: 0.35 },
  golem_slam: { depth: 0.88, holdSec: 0.22, releaseSec: 0.3 },
  deathblow_hit: { depth: 0.88, holdSec: 0.2, releaseSec: 0.28 },
  bloodrage_roar: { depth: 0.88, holdSec: 0.22, releaseSec: 0.32 },
};

function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

function loadSavedAudioSettings(): AudioSettings {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : DEFAULT_AUDIO_SETTINGS.muted,
      musicMuted:
        typeof parsed.musicMuted === 'boolean'
          ? parsed.musicMuted
          : DEFAULT_AUDIO_SETTINGS.musicMuted,
      sfxMuted:
        typeof parsed.sfxMuted === 'boolean'
          ? parsed.sfxMuted
          : DEFAULT_AUDIO_SETTINGS.sfxMuted,
      master: typeof parsed.master === 'number' ? clamp01(parsed.master) : DEFAULT_AUDIO_SETTINGS.master,
      music: typeof parsed.music === 'number' ? clamp01(parsed.music) : DEFAULT_AUDIO_SETTINGS.music,
      sfx: typeof parsed.sfx === 'number' ? clamp01(parsed.sfx) : DEFAULT_AUDIO_SETTINGS.sfx,
      ui: typeof parsed.ui === 'number' ? clamp01(parsed.ui) : DEFAULT_AUDIO_SETTINGS.ui,
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

function saveAudioSettings(settings: AudioSettings) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / privacy mode issues
  }
}

/**
 * Generates warm Paul Kellet pink noise buffer once per AudioContext.
 */
function createPinkNoiseBuffer(ctx: AudioContext, durationSec = 2.0): AudioBuffer {
  const sampleCount = Math.max(1024, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < sampleCount; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
    data[i] = Math.max(-1, Math.min(1, sample));
  }
  return buffer;
}

function createSoftWhiteBuffer(ctx: AudioContext, durationSec = 1.2): AudioBuffer {
  const sampleCount = Math.max(1024, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let prev = 0;
  for (let i = 0; i < sampleCount; i++) {
    const raw = (Math.random() * 2 - 1) * 0.72;
    // Slight 1-pole smoothing removes harsh ultrasonic grit
    prev = prev * 0.35 + raw * 0.65;
    data[i] = prev;
  }
  return buffer;
}

type AudioStoppable = {
  stop: (when?: number) => void;
  disconnect: () => void;
};

interface ToneOptions {
  bus: GainNode;
  startTime: number;
  type: OscillatorType;
  freqStart: number;
  freqEnd?: number;
  duration: number;
  peakGain: number;
  attack?: number;
  lowpassFreq?: number;
  highpassFreq?: number;
  filterQ?: number;
  trackCombat?: boolean;
}

interface NoiseOptions {
  bus: GainNode;
  startTime: number;
  duration: number;
  filterType: BiquadFilterType;
  freqStart: number;
  freqEnd?: number;
  q?: number;
  peakGain: number;
  attack?: number;
  useWhite?: boolean;
  trackCombat?: boolean;
}

// Modern Japanese fantasy RPG orchestral soundtrack is driven by SoundtrackEngine
// in src/game/soundtrack/.

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings = loadSavedAudioSettings();
  private listeners = new Set<(settings: AudioSettings) => void>();

  // Master & category mixer buses
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private ceilingGain: GainNode | null = null;

  private musicBus: GainNode | null = null;
  private musicHighpass: BiquadFilterNode | null = null;
  private musicMudCut: BiquadFilterNode | null = null;
  private musicPresence: BiquadFilterNode | null = null;
  private musicCompressor: DynamicsCompressorNode | null = null;
  private musicDuckGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;

  private musicDuckDepth = 1;
  private musicDuckHoldUntil = 0;
  private musicDuckReleaseUntil = 0;

  private sfxBus: GainNode | null = null;
  private combatVoicesBus: GainNode | null = null;
  private uiBus: GainNode | null = null;

  // Shared cached noise buffers (allocated once per AudioContext)
  private pinkBuffer: AudioBuffer | null = null;
  private whiteBuffer: AudioBuffer | null = null;

  // Voice management & anti-stacking
  private lastPlayed: Partial<Record<SoundEvent, number>> = {};
  private recentCombatTimestamps: number[] = [];
  private activeCombatVoices = 0;
  private activeCombatNodes = new Set<AudioStoppable>();

  // Dedicated dual-deck modern JRPG orchestral soundtrack engine
  private soundtrack = new SoundtrackEngine();
  private desiredMusicState: MusicState = 'silent';
  private activeStageId = 'level_1';
  private activeStageBossId: string | null = null;
  private activeBossId: string | null = null;
  private activeIntensity: MusicIntensityStage = 'A';
  private lastBattleTrackId: SoundtrackTrackId | null = null;
  private appHidden = false;

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public subscribe(listener: (settings: AudioSettings) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    const snap = this.getSettings();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  public isMuted(): boolean {
    return this.settings.muted;
  }

  public setMuted(muted: boolean) {
    this.updateSettings({ muted });
  }

  public updateSettings(partial: Partial<AudioSettings>) {
    this.settings = {
      muted: partial.muted !== undefined ? Boolean(partial.muted) : this.settings.muted,
      musicMuted:
        partial.musicMuted !== undefined ? Boolean(partial.musicMuted) : this.settings.musicMuted,
      sfxMuted:
        partial.sfxMuted !== undefined ? Boolean(partial.sfxMuted) : this.settings.sfxMuted,
      master: partial.master !== undefined ? clamp01(partial.master) : this.settings.master,
      music: partial.music !== undefined ? clamp01(partial.music) : this.settings.music,
      sfx: partial.sfx !== undefined ? clamp01(partial.sfx) : this.settings.sfx,
      ui: partial.ui !== undefined ? clamp01(partial.ui) : this.settings.ui,
    };
    saveAudioSettings(this.settings);
    this.applyMixerGains();
    this.syncMusicSchedulerState();
    this.notifyListeners();
  }

  public resetSettings() {
    this.updateSettings({ ...DEFAULT_AUDIO_SETTINGS });
  }

  private buildAudioGraph(ctx: AudioContext) {
    this.masterGain = ctx.createGain();
    // Gentle shared master glue compression to preserve dynamics and transients
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-14, ctx.currentTime);
    this.compressor.knee.setValueAtTime(18, ctx.currentTime);
    this.compressor.ratio.setValueAtTime(2.4, ctx.currentTime);
    this.compressor.attack.setValueAtTime(0.01, ctx.currentTime);
    this.compressor.release.setValueAtTime(0.2, ctx.currentTime);

    // Output gain attenuation safety stage (not a true-peak limiter)
    this.ceilingGain = ctx.createGain();
    this.ceilingGain.gain.setValueAtTime(0.88, ctx.currentTime);

    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.ceilingGain);
    this.ceilingGain.connect(ctx.destination);

    // Music Bus EQ + gentle music-only glue compressor + ducking + 6.8kHz ceiling
    // (Deck LPFs already shape warmth between 3.2-5.3kHz, so 6.8kHz avoids double-choking shimmer)
    this.musicBus = ctx.createGain();

    this.musicHighpass = ctx.createBiquadFilter();
    this.musicHighpass.type = 'highpass';
    this.musicHighpass.frequency.setValueAtTime(38, ctx.currentTime);
    this.musicHighpass.Q.setValueAtTime(0.7, ctx.currentTime);

    this.musicMudCut = ctx.createBiquadFilter();
    this.musicMudCut.type = 'peaking';
    this.musicMudCut.frequency.setValueAtTime(270, ctx.currentTime);
    this.musicMudCut.Q.setValueAtTime(1.0, ctx.currentTime);
    this.musicMudCut.gain.setValueAtTime(-2.0, ctx.currentTime);

    this.musicPresence = ctx.createBiquadFilter();
    this.musicPresence.type = 'peaking';
    this.musicPresence.frequency.setValueAtTime(2800, ctx.currentTime);
    this.musicPresence.Q.setValueAtTime(0.9, ctx.currentTime);
    this.musicPresence.gain.setValueAtTime(1.2, ctx.currentTime);

    this.musicCompressor = ctx.createDynamicsCompressor();
    this.musicCompressor.threshold.setValueAtTime(-18, ctx.currentTime);
    this.musicCompressor.knee.setValueAtTime(16, ctx.currentTime);
    this.musicCompressor.ratio.setValueAtTime(2.2, ctx.currentTime);
    this.musicCompressor.attack.setValueAtTime(0.018, ctx.currentTime);
    this.musicCompressor.release.setValueAtTime(0.24, ctx.currentTime);

    this.musicDuckGain = ctx.createGain();
    this.musicDuckGain.gain.setValueAtTime(1, ctx.currentTime);

    this.musicFilter = ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.setValueAtTime(6800, ctx.currentTime);
    this.musicFilter.Q.setValueAtTime(0.5, ctx.currentTime);

    this.musicBus.connect(this.musicHighpass);
    this.musicHighpass.connect(this.musicMudCut);
    this.musicMudCut.connect(this.musicPresence);
    this.musicPresence.connect(this.musicCompressor);
    this.musicCompressor.connect(this.musicDuckGain);
    this.musicDuckGain.connect(this.musicFilter);
    this.musicFilter.connect(this.masterGain);

    // SFX Bus (6.2kHz ceiling + 38Hz subsonic highpass + combatVoicesBus)
    this.sfxBus = ctx.createGain();
    const sfxHighpass = ctx.createBiquadFilter();
    sfxHighpass.type = 'highpass';
    sfxHighpass.frequency.setValueAtTime(38, ctx.currentTime);
    const sfxLowpass = ctx.createBiquadFilter();
    sfxLowpass.type = 'lowpass';
    sfxLowpass.frequency.setValueAtTime(6200, ctx.currentTime);
    sfxLowpass.Q.setValueAtTime(0.5, ctx.currentTime);
    this.sfxBus.connect(sfxHighpass);
    sfxHighpass.connect(sfxLowpass);
    sfxLowpass.connect(this.masterGain);

    this.combatVoicesBus = ctx.createGain();
    this.combatVoicesBus.gain.setValueAtTime(1, ctx.currentTime);
    this.combatVoicesBus.connect(this.sfxBus);

    // UI Bus (warm 5.4kHz ceiling)
    this.uiBus = ctx.createGain();
    const uiLowpass = ctx.createBiquadFilter();
    uiLowpass.type = 'lowpass';
    uiLowpass.frequency.setValueAtTime(5400, ctx.currentTime);
    uiLowpass.Q.setValueAtTime(0.5, ctx.currentTime);
    this.uiBus.connect(uiLowpass);
    uiLowpass.connect(this.masterGain);

    this.pinkBuffer = createPinkNoiseBuffer(ctx, 2.0);
    this.whiteBuffer = createSoftWhiteBuffer(ctx, 1.2);
    this.soundtrack.attach(ctx, this.musicBus, this.pinkBuffer);
    this.applyMixerGains();
  }

  private applyMixerGains() {
    if (!this.ctx || !this.masterGain || !this.musicBus || !this.sfxBus || !this.uiBus) return;
    const t = this.ctx.currentTime;
    const muted = this.settings.muted;
    const targetMaster = muted ? 0 : this.settings.master;
    const targetMusic = muted || this.settings.musicMuted ? 0 : this.settings.music;
    const targetSfx = muted || this.settings.sfxMuted ? 0 : this.settings.sfx;
    const targetUi = muted ? 0 : this.settings.ui;

    this.masterGain.gain.setTargetAtTime(targetMaster, t, 0.035);
    this.musicBus.gain.setTargetAtTime(targetMusic, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(targetSfx, t, 0.035);
    this.uiBus.gain.setTargetAtTime(targetUi, t, 0.03);

    if (muted || this.settings.musicMuted) {
      this.resetMusicDucking();
    }
  }

  private duckMusic(spec: MusicDuckSpec) {
    if (
      !this.ctx ||
      !this.musicDuckGain ||
      this.ctx.state !== 'running' ||
      this.appHidden ||
      this.settings.muted ||
      this.settings.musicMuted ||
      this.desiredMusicState === 'paused' ||
      this.desiredMusicState === 'silent'
    ) {
      return;
    }

    const t = this.ctx.currentTime;
    const isActive = t < this.musicDuckReleaseUntil;
    const currentDepth = isActive ? this.musicDuckDepth : 1;
    const targetDepth = Math.max(0.7, Math.min(currentDepth, spec.depth));
    const holdUntil = Math.max(isActive ? this.musicDuckHoldUntil : t, t + spec.holdSec);
    const releaseUntil = Math.max(
      isActive ? this.musicDuckReleaseUntil : t,
      holdUntil + spec.releaseSec
    );

    this.musicDuckDepth = targetDepth;
    this.musicDuckHoldUntil = holdUntil;
    this.musicDuckReleaseUntil = releaseUntil;

    const param = this.musicDuckGain.gain;
    const currentVal = Number.isFinite(param.value) ? Math.max(0.5, Math.min(1, param.value)) : 1;
    const attackEnd = Math.min(holdUntil, t + 0.04);

    try {
      param.cancelScheduledValues(t);
      param.setValueAtTime(currentVal, t);
      param.linearRampToValueAtTime(targetDepth, attackEnd);
      param.setValueAtTime(targetDepth, holdUntil);
      param.linearRampToValueAtTime(1, releaseUntil);
    } catch {
      // ignore mock/teardown errors
    }
  }

  private resetMusicDucking() {
    this.musicDuckDepth = 1;
    this.musicDuckHoldUntil = 0;
    this.musicDuckReleaseUntil = 0;
    if (!this.ctx || !this.musicDuckGain) return;
    const t = this.ctx.currentTime;
    const param = this.musicDuckGain.gain;
    const currentVal = Number.isFinite(param.value) ? Math.max(0.5, Math.min(1, param.value)) : 1;
    try {
      param.cancelScheduledValues(t);
      param.setValueAtTime(currentVal, t);
      param.linearRampToValueAtTime(1, t + 0.08);
    } catch {
      // ignore mock/teardown errors
    }
  }

  private ensureContext(allowWhenMuted = false): AudioContext | null {
    if (!allowWhenMuted && this.settings.muted) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.buildAudioGraph(this.ctx);
    }

    if (!this.appHidden && this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public unlock() {
    const ctx = this.ensureContext(true);
    if (ctx) {
      if (this.musicBus) {
        this.soundtrack.attach(ctx, this.musicBus, this.pinkBuffer);
      }
      if (this.desiredMusicState !== 'silent') {
        this.syncMusicSchedulerState();
      }
    }
  }

  /**
   * Handles Android / mobile browser backgrounding cleanly without duplicate
   * timers or jarring catch-up bursts upon return.
   */
  public handleAppVisibilityChange(hidden: boolean) {
    this.appHidden = hidden;
    if (hidden) {
      this.resetMusicDucking();
      this.soundtrack.suspendForBackground();
      if (this.ctx && this.ctx.state === 'running' && typeof this.ctx.suspend === 'function') {
        this.ctx.suspend().catch(() => {});
      }
      return;
    }

    if (this.ctx && this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
      this.ctx
        .resume()
        .then(() => {
          this.soundtrack.resumeFromBackground();
          this.syncMusicSchedulerState();
        })
        .catch(() => {});
    } else {
      this.soundtrack.resumeFromBackground();
      this.syncMusicSchedulerState();
    }
  }

  /**
   * Cleanly clears active battle sound effects on restart or returning to menu
   * without disrupting UI clicks or music transitions.
   */
  public stopBattleSfx() {
    this.recentCombatTimestamps = [];
    this.activeCombatVoices = 0;

    if (!this.ctx || !this.combatVoicesBus || !this.sfxBus) {
      this.activeCombatNodes.clear();
      return;
    }

    const t = this.ctx.currentTime;
    const oldBus = this.combatVoicesBus;
    try {
      oldBus.gain.setTargetAtTime(0.0001, t, 0.02);
    } catch {
      // ignore mock/teardown errors
    }
    for (const node of this.activeCombatNodes) {
      try {
        node.stop(t + 0.06);
      } catch {
        // ignore already stopped
      }
    }
    this.activeCombatNodes.clear();

    const freshBus = this.ctx.createGain();
    freshBus.gain.setValueAtTime(1, t);
    freshBus.connect(this.sfxBus);
    this.combatVoicesBus = freshBus;

    setTimeout(() => {
      try {
        oldBus.disconnect();
      } catch {
        // ignore already disconnected
      }
    }, 180);
  }

  public setMusicState(state: MusicState) {
    if (this.desiredMusicState === state) return;
    this.desiredMusicState = state;
    this.syncMusicSchedulerState();
  }

  public setMusicContext(context: MusicContext) {
    let changed = false;
    if (this.desiredMusicState !== context.state) {
      this.desiredMusicState = context.state;
      changed = true;
    }
    if (context.stageId && this.activeStageId !== context.stageId) {
      this.activeStageId = context.stageId;
      changed = true;
    }
    if (context.stageBossId !== undefined && this.activeStageBossId !== context.stageBossId) {
      this.activeStageBossId = context.stageBossId;
    }
    if (context.activeBossId !== undefined && this.activeBossId !== context.activeBossId) {
      this.activeBossId = context.activeBossId;
      changed = true;
    }
    if (context.intensity && this.activeIntensity !== context.intensity) {
      this.activeIntensity = context.intensity;
      this.soundtrack.setIntensity(context.intensity);
    }
    if (changed) {
      this.syncMusicSchedulerState();
    }
  }

  public setMusicIntensity(stage: MusicIntensityStage) {
    this.activeIntensity = stage;
    this.soundtrack.setIntensity(stage);
  }

  public getMusicState(): MusicState {
    return this.desiredMusicState;
  }

  public getNowPlayingTrack(): SoundtrackStateSnapshot {
    return this.soundtrack.getNowPlaying();
  }

  private resolveTargetTrackId(): SoundtrackTrackId | null {
    switch (this.desiredMusicState) {
      case 'silent':
        return null;
      case 'menu':
        return 'screen_menu';
      case 'vanguard':
        return 'screen_vanguard';
      case 'countdown':
      case 'battle': {
        const levelTrack = resolveLevelTrackId(this.activeStageId);
        this.lastBattleTrackId = levelTrack;
        return levelTrack;
      }
      case 'boss': {
        const bossTrack =
          resolveBossTrackId(this.activeBossId) ?? resolveBossTrackId(this.activeStageBossId);
        const resolved = bossTrack ?? resolveLevelTrackId(this.activeStageId);
        this.lastBattleTrackId = resolved;
        return resolved;
      }
      case 'paused':
        return this.lastBattleTrackId ?? resolveLevelTrackId(this.activeStageId);
      case 'victory':
        return 'screen_victory';
      case 'defeat':
        return 'screen_defeat';
    }
  }

  private syncMusicSchedulerState() {
    const enabled =
      !this.settings.muted &&
      !this.settings.musicMuted &&
      this.settings.master > 0.002 &&
      this.settings.music > 0.002 &&
      this.desiredMusicState !== 'silent';

    const targetTrackId = this.resolveTargetTrackId();
    const isPaused = this.desiredMusicState === 'paused';

    // Countdown gently starts the level's Stage A intro so combat blooms seamlessly on wave 1
    if (this.desiredMusicState === 'countdown') {
      this.soundtrack.setIntensity('A');
    } else if (this.desiredMusicState === 'battle') {
      this.soundtrack.setIntensity(this.activeIntensity);
    }

    if (isPaused || this.desiredMusicState === 'silent') {
      this.resetMusicDucking();
    }

    this.soundtrack.setPaused(isPaused);
    this.soundtrack.setEnabled(enabled);
    if (enabled && targetTrackId) {
      this.soundtrack.setTargetTrack(targetTrackId, {
        stageId: this.activeStageId,
        stageBossId: this.activeStageBossId,
      });
    }
  }

  private computeCombatDensityGain(nowMs: number, category: SoundCategory): number {
    if (category === 'ui' || category === 'flow' || category === 'synergy') {
      return 1;
    }
    this.recentCombatTimestamps = this.recentCombatTimestamps.filter(
      (ts) => nowMs - ts <= COMBAT_DENSITY_WINDOW_MS
    );
    const count = this.recentCombatTimestamps.length;
    this.recentCombatTimestamps.push(nowMs);

    // Gently attenuate dense multi-unit combat so 30v30 stays crisp and comfortable
    return Math.max(0.54, 1 / (1 + Math.max(0, count - 2) * 0.09));
  }

  private jitter(base: number, pct = 0.055): number {
    return base * (1 + (Math.random() * 2 - 1) * pct);
  }

  public play(event: SoundEvent) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || !this.uiBus || !this.combatVoicesBus) return;

    const meta = EVENT_META[event];
    if (this.settings.sfxMuted && meta.category !== 'ui') return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = this.lastPlayed[event] ?? -10000;
    if (nowMs - prev < meta.minGapMs) return;

    const isCombat =
      meta.category === 'combat_light' ||
      meta.category === 'combat_heavy' ||
      meta.category === 'combat_meta';

    // Strict concurrency gate so large battles never stack dozens of voices
    if (isCombat && this.activeCombatVoices + 2 > MAX_CONCURRENT_COMBAT_VOICES && meta.priority < 4) {
      return;
    }
    if (
      meta.category === 'combat_light' &&
      this.activeCombatVoices >= Math.floor(MAX_CONCURRENT_COMBAT_VOICES * 0.72) &&
      meta.priority <= 1
    ) {
      return;
    }

    this.lastPlayed[event] = nowMs;

    const duckSpec = MUSIC_DUCK_SPECS[event];
    if (duckSpec) {
      this.duckMusic(duckSpec);
    }

    const densityScale = this.computeCombatDensityGain(nowMs, meta.category);
    const t = ctx.currentTime;
    const combatBus = this.combatVoicesBus;
    const uiBus = this.uiBus;
    const sfxBus = this.sfxBus;

    switch (event) {
      /* ---------------- UI & MENU ---------------- */
      case 'ui_click': {
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'triangle',
          freqStart: this.jitter(360, 0.04),
          freqEnd: 195,
          duration: 0.055,
          peakGain: 0.075,
          attack: 0.004,
          lowpassFreq: 1800,
        });
        this.playNoise({
          bus: uiBus,
          startTime: t,
          duration: 0.032,
          filterType: 'bandpass',
          freqStart: 1200,
          q: 1.5,
          peakGain: 0.035,
          attack: 0.002,
        });
        break;
      }
      case 'ui_hover': {
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'sine',
          freqStart: 420,
          freqEnd: 320,
          duration: 0.03,
          peakGain: 0.025,
          attack: 0.003,
          lowpassFreq: 1400,
        });
        break;
      }
      case 'menu_open': {
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'triangle',
          freqStart: 293.66,
          freqEnd: 440,
          duration: 0.14,
          peakGain: 0.07,
          attack: 0.01,
          lowpassFreq: 1800,
        });
        break;
      }
      case 'menu_close': {
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'triangle',
          freqStart: 392,
          freqEnd: 261.63,
          duration: 0.11,
          peakGain: 0.06,
          attack: 0.008,
          lowpassFreq: 1500,
        });
        break;
      }
      case 'troop_select': {
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'triangle',
          freqStart: 440,
          freqEnd: 330,
          duration: 0.075,
          peakGain: 0.075,
          attack: 0.005,
          lowpassFreq: 2100,
        });
        this.playTone({
          bus: uiBus,
          startTime: t + 0.015,
          type: 'sine',
          freqStart: 659.25,
          freqEnd: 659.25,
          duration: 0.07,
          peakGain: 0.035,
          attack: 0.006,
        });
        break;
      }
      case 'deploy': {
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'triangle',
          freqStart: this.jitter(329.63, 0.03),
          freqEnd: 493.88,
          duration: 0.14,
          peakGain: 0.095,
          attack: 0.008,
          lowpassFreq: 1900,
        });
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'sine',
          freqStart: 130,
          freqEnd: 65,
          duration: 0.09,
          peakGain: 0.075,
          attack: 0.004,
        });
        break;
      }
      case 'deploy_fail': {
        // Warm muted low wooden knock — zero harsh sawtooth buzz
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'triangle',
          freqStart: 175,
          freqEnd: 118,
          duration: 0.11,
          peakGain: 0.08,
          attack: 0.005,
          lowpassFreq: 520,
        });
        break;
      }
      case 'upgrade_confirm': {
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'triangle',
          freqStart: 440,
          freqEnd: 440,
          duration: 0.11,
          peakGain: 0.085,
          attack: 0.005,
          lowpassFreq: 2400,
        });
        this.playTone({
          bus: uiBus,
          startTime: t + 0.06,
          type: 'sine',
          freqStart: 659.25,
          freqEnd: 880,
          duration: 0.2,
          peakGain: 0.09,
          attack: 0.008,
        });
        break;
      }
      case 'resource_gain': {
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'sine',
          freqStart: 783.99,
          freqEnd: 1046.5,
          duration: 0.14,
          peakGain: 0.07,
          attack: 0.005,
        });
        break;
      }
      case 'guide_open': {
        this.playNoise({
          bus: uiBus,
          startTime: t,
          duration: 0.09,
          filterType: 'bandpass',
          freqStart: 750,
          freqEnd: 1350,
          q: 1.2,
          peakGain: 0.055,
          attack: 0.01,
        });
        this.playTone({
          bus: uiBus,
          startTime: t + 0.02,
          type: 'sine',
          freqStart: 392,
          freqEnd: 523.25,
          duration: 0.15,
          peakGain: 0.06,
          attack: 0.012,
        });
        break;
      }
      case 'guide_close': {
        this.playNoise({
          bus: uiBus,
          startTime: t,
          duration: 0.08,
          filterType: 'bandpass',
          freqStart: 1200,
          freqEnd: 700,
          q: 1.2,
          peakGain: 0.045,
          attack: 0.008,
        });
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'sine',
          freqStart: 440,
          freqEnd: 329.63,
          duration: 0.12,
          peakGain: 0.05,
          attack: 0.008,
        });
        break;
      }

      /* ---------------- BATTLE FLOW ---------------- */
      case 'countdown_tick': {
        this.playTone({
          bus: uiBus,
          startTime: t,
          type: 'sine',
          freqStart: 440,
          freqEnd: 436,
          duration: 0.13,
          peakGain: 0.09,
          attack: 0.006,
        });
        break;
      }
      case 'battle_start': {
        this.playTone({
          bus: sfxBus,
          startTime: t,
          type: 'triangle',
          freqStart: 293.66,
          freqEnd: 293.66,
          duration: 0.16,
          peakGain: 0.11,
          attack: 0.015,
          lowpassFreq: 1200,
        });
        this.playTone({
          bus: sfxBus,
          startTime: t + 0.11,
          type: 'triangle',
          freqStart: 369.99,
          freqEnd: 369.99,
          duration: 0.18,
          peakGain: 0.11,
          attack: 0.015,
          lowpassFreq: 1350,
        });
        this.playTone({
          bus: sfxBus,
          startTime: t + 0.22,
          type: 'triangle',
          freqStart: 440,
          freqEnd: 587.33,
          duration: 0.34,
          peakGain: 0.12,
          attack: 0.02,
          lowpassFreq: 1650,
        });
        this.playTone({
          bus: sfxBus,
          startTime: t,
          type: 'sine',
          freqStart: 98,
          freqEnd: 45,
          duration: 0.24,
          peakGain: 0.12,
          attack: 0.005,
        });
        break;
      }
      case 'victory': {
        this.playTone({
          bus: sfxBus,
          startTime: t,
          type: 'triangle',
          freqStart: 293.66,
          duration: 0.22,
          peakGain: 0.11,
          attack: 0.015,
          lowpassFreq: 1400,
        });
        this.playTone({
          bus: sfxBus,
          startTime: t + 0.16,
          type: 'triangle',
          freqStart: 440,
          duration: 0.22,
          peakGain: 0.11,
          attack: 0.015,
          lowpassFreq: 1600,
        });
        this.playTone({
          bus: sfxBus,
          startTime: t + 0.32,
          type: 'triangle',
          freqStart: 587.33,
          duration: 0.52,
          peakGain: 0.12,
          attack: 0.02,
          lowpassFreq: 2100,
        });
        break;
      }
      case 'defeat': {
        this.playTone({
          bus: sfxBus,
          startTime: t,
          type: 'triangle',
          freqStart: 220,
          freqEnd: 207.65,
          duration: 0.32,
          peakGain: 0.095,
          attack: 0.025,
          lowpassFreq: 860,
        });
        this.playTone({
          bus: sfxBus,
          startTime: t + 0.28,
          type: 'triangle',
          freqStart: 196,
          freqEnd: 174.61,
          duration: 0.38,
          peakGain: 0.095,
          attack: 0.025,
          lowpassFreq: 780,
        });
        this.playTone({
          bus: sfxBus,
          startTime: t + 0.62,
          type: 'sine',
          freqStart: 146.83,
          freqEnd: 130.81,
          duration: 0.55,
          peakGain: 0.1,
          attack: 0.03,
        });
        break;
      }

      /* ---------------- TROOP & COMBAT SFX ---------------- */
      case 'sword_hit': {
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.065,
          filterType: 'bandpass',
          freqStart: this.jitter(1650, 0.1),
          freqEnd: 950,
          q: 1.8,
          peakGain: 0.065 * densityScale,
          attack: 0.003,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: this.jitter(230, 0.08),
          freqEnd: 98,
          duration: 0.075,
          peakGain: 0.06 * densityScale,
          attack: 0.003,
          lowpassFreq: 1350,
          trackCombat: true,
        });
        break;
      }
      case 'spear_thrust': {
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.06,
          filterType: 'bandpass',
          freqStart: this.jitter(1400, 0.09),
          freqEnd: 820,
          q: 2.1,
          peakGain: 0.06 * densityScale,
          attack: 0.003,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: this.jitter(310, 0.07),
          freqEnd: 140,
          duration: 0.07,
          peakGain: 0.055 * densityScale,
          attack: 0.003,
          lowpassFreq: 1500,
          trackCombat: true,
        });
        break;
      }
      case 'arrow_shot': {
        // Wooden yew bowstring twang + feather air release
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: this.jitter(295, 0.07),
          freqEnd: 128,
          duration: 0.085,
          peakGain: 0.06 * densityScale,
          attack: 0.003,
          lowpassFreq: 1200,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.055,
          filterType: 'bandpass',
          freqStart: 1300,
          freqEnd: 850,
          q: 1.5,
          peakGain: 0.045 * densityScale,
          attack: 0.002,
          trackCombat: true,
        });
        break;
      }
      case 'arrow_hit': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: this.jitter(195, 0.08),
          freqEnd: 88,
          duration: 0.055,
          peakGain: 0.045 * densityScale,
          attack: 0.002,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.035,
          filterType: 'lowpass',
          freqStart: 950,
          peakGain: 0.035 * densityScale,
          attack: 0.002,
          trackCombat: true,
        });
        break;
      }
      case 'assassin_strike': {
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.055,
          filterType: 'bandpass',
          freqStart: this.jitter(2050, 0.08),
          freqEnd: 1350,
          q: 2.2,
          peakGain: 0.06 * densityScale,
          attack: 0.002,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: this.jitter(440, 0.06),
          freqEnd: 195,
          duration: 0.065,
          peakGain: 0.05 * densityScale,
          attack: 0.002,
          trackCombat: true,
        });
        break;
      }
      case 'evade_step': {
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.085,
          filterType: 'bandpass',
          freqStart: 1350,
          freqEnd: 680,
          q: 1.4,
          peakGain: 0.05 * densityScale,
          attack: 0.005,
          trackCombat: true,
        });
        break;
      }
      case 'cavalry_charge': {
        // Double hoofbeat cadence + warm restrained lance charge swell (no raw sawtooth)
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: 98,
          freqEnd: 46,
          duration: 0.09,
          peakGain: 0.085 * densityScale,
          attack: 0.004,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t + 0.065,
          type: 'sine',
          freqStart: 108,
          freqEnd: 48,
          duration: 0.1,
          peakGain: 0.08 * densityScale,
          attack: 0.004,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: 220,
          freqEnd: 330,
          duration: 0.17,
          peakGain: 0.06 * densityScale,
          attack: 0.015,
          lowpassFreq: 960,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.14,
          filterType: 'lowpass',
          freqStart: 620,
          peakGain: 0.055 * densityScale,
          attack: 0.008,
          trackCombat: true,
        });
        break;
      }
      case 'mage_cast': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: this.jitter(349.23, 0.05),
          freqEnd: 523.25,
          duration: 0.18,
          peakGain: 0.055 * densityScale,
          attack: 0.018,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t + 0.02,
          type: 'triangle',
          freqStart: 523.25,
          freqEnd: 783.99,
          duration: 0.17,
          peakGain: 0.035 * densityScale,
          attack: 0.02,
          lowpassFreq: 2100,
          trackCombat: true,
        });
        break;
      }
      case 'mage_boom': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: this.jitter(148, 0.06),
          freqEnd: 46,
          duration: 0.24,
          peakGain: 0.095 * densityScale,
          attack: 0.006,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.19,
          filterType: 'lowpass',
          freqStart: 520,
          freqEnd: 240,
          peakGain: 0.07 * densityScale,
          attack: 0.006,
          trackCombat: true,
        });
        break;
      }
      case 'heal_cast': {
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((f, idx) => {
          this.playTone({
            bus: combatBus,
            startTime: t + idx * 0.045,
            type: 'sine',
            freqStart: f,
            freqEnd: f,
            duration: 0.18,
            peakGain: 0.04 * densityScale,
            attack: 0.012,
            trackCombat: true,
          });
        });
        break;
      }
      case 'divine_protection': {
        // Subtle warm golden shield resonance + soft holy fifth chime
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: 293.66,
          freqEnd: 440,
          duration: 0.24,
          peakGain: 0.052 * densityScale,
          attack: 0.014,
          lowpassFreq: 1650,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t + 0.045,
          type: 'sine',
          freqStart: 587.33,
          freqEnd: 659.25,
          duration: 0.26,
          peakGain: 0.044 * densityScale,
          attack: 0.012,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t + 0.09,
          type: 'sine',
          freqStart: 880,
          freqEnd: 880,
          duration: 0.22,
          peakGain: 0.028 * densityScale,
          attack: 0.01,
          trackCombat: true,
        });
        break;
      }
      case 'tank_slam': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: this.jitter(115, 0.06),
          freqEnd: 38,
          duration: 0.21,
          peakGain: 0.105 * densityScale,
          attack: 0.005,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: 175,
          freqEnd: 68,
          duration: 0.14,
          peakGain: 0.06 * densityScale,
          attack: 0.004,
          lowpassFreq: 680,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.13,
          filterType: 'lowpass',
          freqStart: 360,
          peakGain: 0.065 * densityScale,
          attack: 0.005,
          trackCombat: true,
        });
        break;
      }
      case 'siege_launch': {
        // Timber creak + counterweight drop
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.14,
          filterType: 'bandpass',
          freqStart: 420,
          freqEnd: 260,
          q: 2.0,
          peakGain: 0.065 * densityScale,
          attack: 0.012,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t + 0.03,
          type: 'triangle',
          freqStart: 145,
          freqEnd: 74,
          duration: 0.2,
          peakGain: 0.08 * densityScale,
          attack: 0.008,
          lowpassFreq: 640,
          trackCombat: true,
        });
        break;
      }
      case 'siege_boom': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: this.jitter(92, 0.05),
          freqEnd: 30,
          duration: 0.3,
          peakGain: 0.125 * densityScale,
          attack: 0.006,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.25,
          filterType: 'lowpass',
          freqStart: 380,
          freqEnd: 160,
          peakGain: 0.085 * densityScale,
          attack: 0.008,
          trackCombat: true,
        });
        break;
      }
      case 'golem_slam': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: this.jitter(82, 0.05),
          freqEnd: 28,
          duration: 0.28,
          peakGain: 0.12 * densityScale,
          attack: 0.006,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.2,
          filterType: 'lowpass',
          freqStart: 280,
          peakGain: 0.075 * densityScale,
          attack: 0.006,
          trackCombat: true,
        });
        break;
      }
      case 'bloodrage_roar': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sawtooth',
          freqStart: 130,
          freqEnd: 196,
          duration: 0.24,
          peakGain: 0.085 * densityScale,
          attack: 0.02,
          lowpassFreq: 680,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.16,
          filterType: 'lowpass',
          freqStart: 420,
          peakGain: 0.06 * densityScale,
          attack: 0.006,
          trackCombat: true,
        });
        break;
      }
      case 'whirlwind_slash': {
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.16,
          filterType: 'bandpass',
          freqStart: 1850,
          freqEnd: 780,
          q: 1.7,
          peakGain: 0.07 * densityScale,
          attack: 0.008,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t + 0.03,
          type: 'triangle',
          freqStart: 360,
          freqEnd: 180,
          duration: 0.14,
          peakGain: 0.055 * densityScale,
          attack: 0.004,
          lowpassFreq: 1600,
          trackCombat: true,
        });
        break;
      }
      case 'halberd_cleave': {
        // Grounded heavy polearm air-whoosh + crisp forged steel blade cut
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.16,
          filterType: 'bandpass',
          freqStart: 640,
          freqEnd: 1550,
          q: 1.25,
          peakGain: 0.085 * densityScale,
          attack: 0.01,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t + 0.02,
          type: 'triangle',
          freqStart: this.jitter(260, 0.06),
          freqEnd: 105,
          duration: 0.13,
          peakGain: 0.068 * densityScale,
          attack: 0.004,
          lowpassFreq: 1350,
          trackCombat: true,
        });
        break;
      }
      case 'deathblow_hit': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: 120,
          freqEnd: 34,
          duration: 0.25,
          peakGain: 0.12 * densityScale,
          attack: 0.005,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.14,
          filterType: 'bandpass',
          freqStart: 1400,
          freqEnd: 520,
          q: 1.9,
          peakGain: 0.075 * densityScale,
          attack: 0.003,
          trackCombat: true,
        });
        break;
      }
      case 'majestic_smash': {
        // Deep royal greatsword earth-shatter slam + resonant metallic ring
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: 112,
          freqEnd: 26,
          duration: 0.36,
          peakGain: 0.145 * densityScale,
          attack: 0.004,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t + 0.015,
          type: 'triangle',
          freqStart: 420,
          freqEnd: 175,
          duration: 0.24,
          peakGain: 0.08 * densityScale,
          attack: 0.004,
          lowpassFreq: 1900,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.28,
          filterType: 'lowpass',
          freqStart: 560,
          freqEnd: 140,
          peakGain: 0.095 * densityScale,
          attack: 0.006,
          trackCombat: true,
        });
        break;
      }
      case 'frost_cast': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: 660,
          freqEnd: 980,
          duration: 0.14,
          peakGain: 0.045 * densityScale,
          attack: 0.01,
          trackCombat: true,
        });
        break;
      }
      case 'frost_hit': {
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.09,
          filterType: 'bandpass',
          freqStart: 2200,
          freqEnd: 1100,
          q: 2.3,
          peakGain: 0.055 * densityScale,
          attack: 0.003,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: 780,
          freqEnd: 480,
          duration: 0.12,
          peakGain: 0.04 * densityScale,
          attack: 0.004,
          trackCombat: true,
        });
        break;
      }
      case 'fire_boom': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: 138,
          freqEnd: 42,
          duration: 0.26,
          peakGain: 0.1 * densityScale,
          attack: 0.005,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.22,
          filterType: 'lowpass',
          freqStart: 620,
          freqEnd: 210,
          peakGain: 0.08 * densityScale,
          attack: 0.006,
          trackCombat: true,
        });
        break;
      }
      case 'druid_root': {
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.16,
          filterType: 'lowpass',
          freqStart: 480,
          freqEnd: 190,
          peakGain: 0.065 * densityScale,
          attack: 0.012,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: 196,
          freqEnd: 130,
          duration: 0.18,
          peakGain: 0.055 * densityScale,
          attack: 0.012,
          lowpassFreq: 860,
          trackCombat: true,
        });
        break;
      }
      case 'crit_hit': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: 587.33,
          freqEnd: 440,
          duration: 0.11,
          peakGain: 0.065 * densityScale,
          attack: 0.003,
          lowpassFreq: 2400,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t + 0.015,
          type: 'sine',
          freqStart: 880,
          freqEnd: 880,
          duration: 0.11,
          peakGain: 0.04 * densityScale,
          attack: 0.004,
          trackCombat: true,
        });
        break;
      }
      case 'armor_hit': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: this.jitter(195, 0.08),
          freqEnd: 120,
          duration: 0.065,
          peakGain: 0.04 * densityScale,
          attack: 0.003,
          lowpassFreq: 760,
          trackCombat: true,
        });
        break;
      }
      case 'knockback': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: 112,
          freqEnd: 52,
          duration: 0.1,
          peakGain: 0.06 * densityScale,
          attack: 0.004,
          trackCombat: true,
        });
        break;
      }
      case 'unit_death': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: this.jitter(135, 0.08),
          freqEnd: 56,
          duration: 0.14,
          peakGain: 0.05 * densityScale,
          attack: 0.008,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.11,
          filterType: 'lowpass',
          freqStart: 420,
          peakGain: 0.04 * densityScale,
          attack: 0.008,
          trackCombat: true,
        });
        break;
      }
      case 'structure_hit': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: 105,
          freqEnd: 46,
          duration: 0.14,
          peakGain: 0.075 * densityScale,
          attack: 0.004,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.1,
          filterType: 'lowpass',
          freqStart: 440,
          peakGain: 0.055 * densityScale,
          attack: 0.004,
          trackCombat: true,
        });
        break;
      }
      case 'fortress_destroy': {
        this.playTone({
          bus: sfxBus,
          startTime: t,
          type: 'sine',
          freqStart: 88,
          freqEnd: 28,
          duration: 0.52,
          peakGain: 0.14,
          attack: 0.01,
        });
        this.playNoise({
          bus: sfxBus,
          startTime: t,
          duration: 0.48,
          filterType: 'lowpass',
          freqStart: 480,
          freqEnd: 150,
          peakGain: 0.1,
          attack: 0.012,
        });
        break;
      }

      /* ---------------- ENEMY / BOSS / FORTRESS ---------------- */
      case 'boss_telegraph': {
        // Warm ominous war-horn swell (filtered, zero raw sawtooth harshness)
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sawtooth',
          freqStart: 146.83,
          freqEnd: 220,
          duration: 0.28,
          peakGain: 0.085,
          attack: 0.045,
          lowpassFreq: 560,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: 146.83,
          freqEnd: 220,
          duration: 0.28,
          peakGain: 0.07,
          attack: 0.045,
          lowpassFreq: 760,
          trackCombat: true,
        });
        break;
      }
      case 'boss_phase': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sawtooth',
          freqStart: 110,
          freqEnd: 164.81,
          duration: 0.44,
          peakGain: 0.095,
          attack: 0.05,
          lowpassFreq: 640,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: 84,
          freqEnd: 34,
          duration: 0.34,
          peakGain: 0.11,
          attack: 0.008,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.3,
          filterType: 'lowpass',
          freqStart: 420,
          peakGain: 0.075,
          attack: 0.01,
          trackCombat: true,
        });
        break;
      }
      case 'lightning_strike': {
        // Filtered atmospheric thunder crack + rolling low rumble (no raw square, no 2.2kHz blast)
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.065,
          filterType: 'bandpass',
          freqStart: 1250,
          freqEnd: 650,
          q: 1.4,
          peakGain: 0.075 * densityScale,
          attack: 0.003,
          useWhite: true,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t + 0.02,
          duration: 0.26,
          filterType: 'lowpass',
          freqStart: 380,
          freqEnd: 150,
          peakGain: 0.08 * densityScale,
          attack: 0.01,
          trackCombat: true,
        });
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: 280,
          freqEnd: 62,
          duration: 0.2,
          peakGain: 0.07 * densityScale,
          attack: 0.005,
          lowpassFreq: 950,
          trackCombat: true,
        });
        break;
      }
      case 'rift_blink': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'sine',
          freqStart: 520,
          freqEnd: 220,
          duration: 0.16,
          peakGain: 0.055 * densityScale,
          attack: 0.01,
          trackCombat: true,
        });
        break;
      }
      case 'revive_rise': {
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: 164.81,
          freqEnd: 293.66,
          duration: 0.26,
          peakGain: 0.065 * densityScale,
          attack: 0.02,
          lowpassFreq: 950,
          trackCombat: true,
        });
        break;
      }
      case 'fortress_shot': {
        // Restrained wooden ballista crank release (no raw square wave)
        this.playTone({
          bus: combatBus,
          startTime: t,
          type: 'triangle',
          freqStart: 210,
          freqEnd: 92,
          duration: 0.11,
          peakGain: 0.06 * densityScale,
          attack: 0.004,
          lowpassFreq: 880,
          trackCombat: true,
        });
        this.playNoise({
          bus: combatBus,
          startTime: t,
          duration: 0.05,
          filterType: 'bandpass',
          freqStart: 980,
          q: 1.8,
          peakGain: 0.04 * densityScale,
          attack: 0.002,
          trackCombat: true,
        });
        break;
      }

      /* ---------------- SYNERGY SYSTEM ---------------- */
      case 'synergy_basic_activate': {
        this.playTone({
          bus: sfxBus,
          startTime: t,
          type: 'triangle',
          freqStart: 293.66,
          duration: 0.18,
          peakGain: 0.08,
          attack: 0.01,
          lowpassFreq: 2100,
        });
        this.playTone({
          bus: sfxBus,
          startTime: t + 0.07,
          type: 'sine',
          freqStart: 440,
          duration: 0.24,
          peakGain: 0.075,
          attack: 0.012,
        });
        break;
      }
      case 'synergy_tier_up': {
        const notes = [293.66, 369.99, 440, 587.33];
        notes.forEach((f, idx) => {
          this.playTone({
            bus: sfxBus,
            startTime: t + idx * 0.055,
            type: idx % 2 === 0 ? 'triangle' : 'sine',
            freqStart: f,
            duration: idx === 3 ? 0.26 : 0.14,
            peakGain: 0.07,
            attack: 0.008,
            lowpassFreq: 2400,
          });
        });
        break;
      }
      case 'synergy_special_activate': {
        // Warm heroic medieval combination chord bloom
        const chord = [293.66, 440, 587.33, 739.99];
        chord.forEach((f, idx) => {
          this.playTone({
            bus: sfxBus,
            startTime: t + idx * 0.035,
            type: idx === 0 ? 'triangle' : 'sine',
            freqStart: f,
            duration: 0.38,
            peakGain: idx === 0 ? 0.085 : 0.055,
            attack: 0.015,
            lowpassFreq: 2200,
          });
        });
        break;
      }
      case 'synergy_lost': {
        this.playTone({
          bus: sfxBus,
          startTime: t,
          type: 'sine',
          freqStart: 246.94,
          freqEnd: 174.61,
          duration: 0.18,
          peakGain: 0.055,
          attack: 0.01,
        });
        break;
      }
    }
  }

  private playTone(opts: ToneOptions) {
    const ctx = this.ctx;
    if (!ctx) return;
    if (opts.trackCombat && this.activeCombatVoices >= MAX_CONCURRENT_COMBAT_VOICES) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = opts.type;
    osc.frequency.setValueAtTime(Math.max(20, opts.freqStart), opts.startTime);
    if (opts.freqEnd !== undefined && Math.abs(opts.freqEnd - opts.freqStart) > 0.5) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.freqEnd),
        opts.startTime + opts.duration
      );
    }

    const attack = Math.min(opts.attack ?? 0.008, opts.duration * 0.4);
    gain.gain.setValueAtTime(0.0001, opts.startTime);
    gain.gain.linearRampToValueAtTime(opts.peakGain, opts.startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, opts.startTime + opts.duration);

    let tail: AudioNode = osc;
    let filter: BiquadFilterNode | null = null;
    if (opts.lowpassFreq || opts.highpassFreq) {
      filter = ctx.createBiquadFilter();
      filter.type = opts.highpassFreq ? 'highpass' : 'lowpass';
      filter.frequency.setValueAtTime(
        opts.highpassFreq ?? opts.lowpassFreq ?? 2400,
        opts.startTime
      );
      filter.Q.setValueAtTime(opts.filterQ ?? 0.65, opts.startTime);
      tail.connect(filter);
      tail = filter;
    }

    tail.connect(gain);
    gain.connect(opts.bus);

    if (opts.trackCombat) {
      this.activeCombatVoices += 1;
      this.activeCombatNodes.add(osc);
    }

    osc.onended = () => {
      if (opts.trackCombat) {
        this.activeCombatVoices = Math.max(0, this.activeCombatVoices - 1);
        this.activeCombatNodes.delete(osc);
      }
      try {
        osc.disconnect();
        filter?.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    };

    osc.start(opts.startTime);
    osc.stop(opts.startTime + opts.duration + 0.02);
  }

  private playNoise(opts: NoiseOptions) {
    const ctx = this.ctx;
    const buffer = opts.useWhite ? this.whiteBuffer : this.pinkBuffer;
    if (!ctx || !buffer) return;
    if (opts.trackCombat && this.activeCombatVoices >= MAX_CONCURRENT_COMBAT_VOICES) return;

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.frequency.setValueAtTime(Math.max(40, opts.freqStart), opts.startTime);
    if (opts.freqEnd !== undefined && Math.abs(opts.freqEnd - opts.freqStart) > 5) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, opts.freqEnd),
        opts.startTime + opts.duration
      );
    }
    filter.Q.setValueAtTime(opts.q ?? 0.8, opts.startTime);

    const gain = ctx.createGain();
    const attack = Math.min(opts.attack ?? 0.004, opts.duration * 0.4);
    gain.gain.setValueAtTime(0.0001, opts.startTime);
    gain.gain.linearRampToValueAtTime(opts.peakGain, opts.startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, opts.startTime + opts.duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(opts.bus);

    if (opts.trackCombat) {
      this.activeCombatVoices += 1;
      this.activeCombatNodes.add(src);
    }

    src.onended = () => {
      if (opts.trackCombat) {
        this.activeCombatVoices = Math.max(0, this.activeCombatVoices - 1);
        this.activeCombatNodes.delete(src);
      }
      try {
        src.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    };

    const maxOffset = Math.max(0, buffer.duration - opts.duration - 0.05);
    const offset = maxOffset > 0 ? Math.random() * maxOffset : 0;
    src.start(opts.startTime, offset, opts.duration + 0.015);
  }
}

export const soundEngine = new SoundEngine();
