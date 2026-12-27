import { TRACK_COMPOSITIONS, TrackComposition } from './compositions';
import {
  getNextLikelyTrackId,
  MusicIntensityStage,
  SOUNDTRACK_MANIFEST,
  SoundtrackAssetEntry,
  SoundtrackTrackId,
} from './manifest';

type AudioStoppable = {
  stop: (when?: number) => void;
  disconnect: () => void;
};

const ONE_SHOT_TRACK_IDS = new Set<SoundtrackTrackId>(['screen_victory', 'screen_defeat']);
const ONE_SHOT_TOTAL_STEPS = 64;
const ONE_SHOT_TAIL_HOLD_SEC = 0.35;
const ONE_SHOT_FADE_SEC = 1.6;
const ONE_SHOT_DISPOSE_PAD_SEC = 0.25;

interface ActiveDeck {
  id: number;
  trackId: SoundtrackTrackId;
  composition: TrackComposition;
  deckGain: GainNode;
  dryGain: GainNode;
  wetGain: GainNode;
  filter: BiquadFilterNode;
  stageAGain: GainNode;
  stageBGain: GainNode;
  stageCGain: GainNode;
  timerId: ReturnType<typeof setInterval> | null;
  stepIndex: number;
  nextStepTime: number;
  nodes: Set<AudioStoppable>;
  fadeOutTimer: ReturnType<typeof setTimeout> | null;
  pendingRetire: boolean;
  oneShot: boolean;
  oneShotStepsDone: boolean;
  oneShotFadeStarted: boolean;
  oneShotFadeStartTime: number | null;
  oneShotDisposeAt: number | null;
  lastNoteEndTime: number;
  disposed: boolean;
}

export interface SoundtrackStateSnapshot {
  trackId: SoundtrackTrackId | null;
  title: string;
  subtitle: string;
  category: 'screen' | 'level' | 'boss' | 'silent';
  intensity: MusicIntensityStage;
  paused: boolean;
  suspendedForBackground: boolean;
  source: 'procedural_orchestral_synth';
  preloadedTrackId: SoundtrackTrackId | null;
  oneShotCompleted?: boolean;
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Generates a warm, compact stereo concert-hall impulse response buffer (1.65s).
 * Soft low-passed early reflections + smooth exponential decay give modern JRPG
 * piano & orchestral strings lush depth without muddiness or excessive memory.
 */
function createConcertHallImpulse(ctx: AudioContext, durationSec = 1.65): AudioBuffer {
  const length = Math.max(2048, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let lp = 0;
    const damp = ch === 0 ? 0.62 : 0.58;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      // Smooth envelope: gentle fade-in (first 12ms) + natural tail decay
      const attack = Math.min(1, i / (ctx.sampleRate * 0.012));
      const decay = Math.pow(1 - t, 2.75);
      const white = Math.random() * 2 - 1;
      lp = lp * damp + white * (1 - damp);
      data[i] = lp * attack * decay * 0.55;
    }
  }
  return buffer;
}

/**
 * Dual-Deck Layered Modern Japanese Fantasy RPG & Orchestral Soundtrack Engine.
 *
 * Key capabilities:
 * - 34 distinct original compositions (20 levels, 10 bosses, 4 screens)
 * - True synchronized 3-stage dynamic layers (Stage A / B / C) for all 20 levels
 * - Smooth musical crossfades between tracks (zero abrupt cuts, zero duplicate timers)
 * - Exact playback position preservation & gentle lowpass continuation when paused
 * - Shared stereo concert-hall reverb + soft pink-noise percussion buffer
 * - Android / mobile backgrounding lifecycle (`suspendForBackground` / `resumeFromBackground`)
 * - Preload & release hooks ready for optional future `.ogg`/`.m4a` studio stems
 */
export class SoundtrackEngine {
  private ctx: AudioContext | null = null;
  private outputBus: GainNode | null = null;
  private pauseGain: GainNode | null = null;
  private pauseFilter: BiquadFilterNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbReturn: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private activeDeck: ActiveDeck | null = null;
  private retiringDecks = new Set<ActiveDeck>();
  private nextDeckId = 1;

  private desiredTrackId: SoundtrackTrackId | null = null;
  private completedOneShotTrackId: SoundtrackTrackId | null = null;
  private desiredIntensity: MusicIntensityStage = 'A';
  private isPaused = false;
  private isEnabled = true;
  private isBackgroundSuspended = false;
  private preloadedTrackId: SoundtrackTrackId | null = null;
  private lastStageId = 'level_1';
  private lastStageBossId: string | null = null;

  /** Tracks optional external audio asset buffers when real studio masters are later provided. */
  private cachedExternalManifestIds = new Set<SoundtrackTrackId>();

  public attach(ctx: AudioContext, outputBus: GainNode, noiseBuffer: AudioBuffer | null) {
    if (this.ctx === ctx && this.outputBus === outputBus) {
      if (noiseBuffer) this.noiseBuffer = noiseBuffer;
      return;
    }

    this.hardStopAll();
    this.ctx = ctx;
    this.outputBus = outputBus;
    this.noiseBuffer = noiseBuffer;

    // Master pause continuation bus (soft lowpass dip + gentle attenuation on pause)
    this.pauseGain = ctx.createGain();
    this.pauseGain.gain.setValueAtTime(this.isPaused ? 0.32 : 1.0, ctx.currentTime);

    this.pauseFilter = ctx.createBiquadFilter();
    this.pauseFilter.type = 'lowpass';
    this.pauseFilter.frequency.setValueAtTime(this.isPaused ? 1950 : 6200, ctx.currentTime);
    this.pauseFilter.Q.setValueAtTime(0.5, ctx.currentTime);

    this.pauseGain.connect(this.pauseFilter);
    this.pauseFilter.connect(outputBus);

    // Shared warm concert hall reverb (allocated once per AudioContext)
    try {
      const convolver = ctx.createConvolver();
      convolver.buffer = createConcertHallImpulse(ctx, 1.65);
      const returnGain = ctx.createGain();
      returnGain.gain.setValueAtTime(0.82, ctx.currentTime);

      const reverbHighpass = ctx.createBiquadFilter();
      reverbHighpass.type = 'highpass';
      reverbHighpass.frequency.setValueAtTime(170, ctx.currentTime);
      reverbHighpass.Q.setValueAtTime(0.6, ctx.currentTime);

      const reverbLowpass = ctx.createBiquadFilter();
      reverbLowpass.type = 'lowpass';
      reverbLowpass.frequency.setValueAtTime(3400, ctx.currentTime);

      convolver.connect(reverbHighpass);
      reverbHighpass.connect(reverbLowpass);
      reverbLowpass.connect(returnGain);
      returnGain.connect(this.pauseGain);

      this.reverbNode = convolver;
      this.reverbReturn = returnGain;
    } catch {
      this.reverbNode = null;
      this.reverbReturn = null;
    }

    this.syncPlayback();
  }

  public setNoiseBuffer(noiseBuffer: AudioBuffer | null) {
    this.noiseBuffer = noiseBuffer;
  }

  public setEnabled(enabled: boolean) {
    if (this.isEnabled === enabled) return;
    this.isEnabled = enabled;
    if (!enabled) {
      // Preserve an active victory/defeat one-shot deck while muted so unmuting
      // never restarts the fanfare from step 0 (musicBus gain handles silence).
      if (this.activeDeck && this.activeDeck.oneShot && !this.activeDeck.disposed) {
        return;
      }
      this.fadeOutActiveDeck(0.22);
    } else {
      this.syncPlayback();
    }
  }

  public setTargetTrack(
    trackId: SoundtrackTrackId | null,
    options?: {
      crossfadeSec?: number;
      stageId?: string;
      stageBossId?: string | null;
      forceRestart?: boolean;
    }
  ) {
    if (options?.stageId) this.lastStageId = options.stageId;
    if (options?.stageBossId !== undefined) this.lastStageBossId = options.stageBossId;

    const changed = this.desiredTrackId !== trackId;
    this.desiredTrackId = trackId;

    if (options?.forceRestart || trackId === null || trackId !== this.completedOneShotTrackId) {
      this.completedOneShotTrackId = null;
    }

    if (trackId) {
      this.preloadNextTrack(trackId);
    }

    if (!options?.forceRestart && trackId && this.completedOneShotTrackId === trackId) {
      return;
    }

    if (!changed && !options?.forceRestart && this.activeDeck && this.activeDeck.trackId === trackId) {
      // Ensure active deck still running if returning from pause/background/mute
      this.ensureDeckTimer(this.activeDeck);
      return;
    }

    this.syncPlayback(options?.crossfadeSec, options?.forceRestart);
  }

  public setIntensity(stage: MusicIntensityStage) {
    if (this.desiredIntensity === stage) return;
    this.desiredIntensity = stage;
    if (this.activeDeck && !this.activeDeck.disposed) {
      this.applyDeckIntensity(this.activeDeck, stage, 1.35);
    }
  }

  public getIntensity(): MusicIntensityStage {
    return this.desiredIntensity;
  }

  public setPaused(paused: boolean) {
    if (this.isPaused === paused) return;
    this.isPaused = paused;
    if (!this.ctx || !this.pauseGain || !this.pauseFilter) return;

    const t = this.ctx.currentTime;
    // Gentle continuation: keep current soundtrack softly murmuring beneath the Pause Menu
    // without restarting playback position.
    if (paused) {
      this.pauseGain.gain.setTargetAtTime(0.32, t, 0.16);
      this.pauseFilter.frequency.setTargetAtTime(1950, t, 0.16);
    } else {
      this.pauseGain.gain.setTargetAtTime(1.0, t, 0.22);
      this.pauseFilter.frequency.setTargetAtTime(6200, t, 0.22);
      if (this.activeDeck) {
        this.ensureDeckTimer(this.activeDeck);
      }
    }
  }

  /**
   * Called on Android/mobile `visibilitychange` (hidden) or `pagehide`.
   * Pauses scheduler timers immediately while preserving exact `stepIndex`.
   */
  public suspendForBackground() {
    this.isBackgroundSuspended = true;
    if (this.activeDeck && this.activeDeck.timerId !== null) {
      clearInterval(this.activeDeck.timerId);
      this.activeDeck.timerId = null;
    }
    for (const deck of this.retiringDecks) {
      if (deck.timerId !== null) {
        clearInterval(deck.timerId);
        deck.timerId = null;
      }
    }
  }

  /**
   * Called on Android/mobile `visibilitychange` (visible) or `pageshow`.
   * Resumes a single scheduler timer from the preserved step without overlap.
   */
  public resumeFromBackground() {
    if (!this.isBackgroundSuspended) return;
    this.isBackgroundSuspended = false;

    // Clean up any retiring decks whose fade timer elapsed while suspended
    for (const deck of Array.from(this.retiringDecks)) {
      if (deck.pendingRetire) {
        this.disposeDeckImmediate(deck);
        this.retiringDecks.delete(deck);
      }
    }

    if (!this.ctx) return;

    if (this.activeDeck && !this.activeDeck.disposed) {
      if (!this.isEnabled && !this.activeDeck.oneShot) return;
      // Re-anchor timing cleanly only if steps remain (avoid catch-up burst or restarting tail)
      if (!this.activeDeck.oneShotStepsDone) {
        this.activeDeck.nextStepTime = this.ctx.currentTime + 0.08;
      }
      this.ensureDeckTimer(this.activeDeck);
    } else if (this.isEnabled) {
      if (this.desiredTrackId && this.completedOneShotTrackId === this.desiredTrackId) {
        return;
      }
      this.syncPlayback(0.5);
    }
  }

  public getNowPlaying(): SoundtrackStateSnapshot {
    const id = this.desiredTrackId;
    const entry: SoundtrackAssetEntry | null = id ? SOUNDTRACK_MANIFEST[id] : null;
    return {
      trackId: id,
      title: entry?.title ?? 'Silence',
      subtitle: entry?.subtitle ?? '',
      category: entry?.category ?? 'silent',
      intensity: this.desiredIntensity,
      paused: this.isPaused,
      suspendedForBackground: this.isBackgroundSuspended,
      source: 'procedural_orchestral_synth',
      preloadedTrackId: this.preloadedTrackId,
      oneShotCompleted: Boolean(id && this.completedOneShotTrackId === id),
    };
  }

  /**
   * Tracks which single upcoming composition should be warm/ready next
   * and releases references to unused tracks to keep mobile memory minimal.
   */
  public preloadNextTrack(currentTrackId: SoundtrackTrackId) {
    const nextId = getNextLikelyTrackId(
      currentTrackId,
      this.lastStageId,
      (this.lastStageBossId as SoundtrackAssetEntry['bossId']) ?? null
    );
    this.preloadedTrackId = nextId;
    this.cachedExternalManifestIds.add(currentTrackId);
    this.cachedExternalManifestIds.add(nextId);
    this.releaseUnusedTracks();
  }

  public releaseUnusedTracks() {
    for (const id of this.cachedExternalManifestIds) {
      if (id !== this.desiredTrackId && id !== this.preloadedTrackId) {
        this.cachedExternalManifestIds.delete(id);
      }
    }
  }

  public hardStopAll() {
    if (this.activeDeck) {
      this.disposeDeckImmediate(this.activeDeck);
      this.activeDeck = null;
    }
    for (const deck of this.retiringDecks) {
      this.disposeDeckImmediate(deck);
    }
    this.retiringDecks.clear();
  }

  private getDefaultCrossfadeSec(fromId: SoundtrackTrackId | null, toId: SoundtrackTrackId): number {
    if (!fromId) return 0.7;
    if (toId.startsWith('boss_')) return 1.05;
    if (fromId.startsWith('boss_') && toId.startsWith('level_')) return 1.3;
    if (toId === 'screen_victory' || toId === 'screen_defeat') return 0.75;
    if (toId === 'screen_vanguard' || fromId === 'screen_vanguard') return 0.85;
    return 1.1;
  }

  private syncPlayback(explicitCrossfadeSec?: number, forceRestart = false) {
    const ctx = this.ctx;
    if (!ctx || !this.pauseGain) return;

    const target = this.desiredTrackId;
    if (!target) {
      this.fadeOutActiveDeck(0.28);
      return;
    }

    if (!this.isEnabled) {
      if (this.activeDeck && this.activeDeck.oneShot && !this.activeDeck.disposed && this.activeDeck.trackId === target) {
        return;
      }
      this.fadeOutActiveDeck(0.28);
      return;
    }

    if (!forceRestart && this.completedOneShotTrackId === target) {
      return;
    }

    if (
      !forceRestart &&
      this.activeDeck &&
      !this.activeDeck.disposed &&
      this.activeDeck.trackId === target
    ) {
      this.applyDeckIntensity(this.activeDeck, this.desiredIntensity, 1.1);
      this.ensureDeckTimer(this.activeDeck);
      return;
    }

    const prevId = this.activeDeck?.trackId ?? null;
    const crossfadeSec = explicitCrossfadeSec ?? this.getDefaultCrossfadeSec(prevId, target);

    // Smoothly retire current deck
    if (this.activeDeck) {
      this.retireDeck(this.activeDeck, crossfadeSec);
      this.activeDeck = null;
    }

    // Create fresh deck for new track
    const deck = this.createDeck(ctx, target);
    this.activeDeck = deck;

    const t = ctx.currentTime;
    deck.deckGain.gain.setValueAtTime(0.0001, t);
    deck.deckGain.gain.linearRampToValueAtTime(1.0, t + Math.max(0.18, crossfadeSec * 0.85));

    this.applyDeckIntensity(deck, this.desiredIntensity, 0.05);
    this.ensureDeckTimer(deck);
  }

  private createDeck(ctx: AudioContext, trackId: SoundtrackTrackId): ActiveDeck {
    const composition = TRACK_COMPOSITIONS[trackId];
    const deckGain = ctx.createGain();
    deckGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(composition.palette.brightnessHz, ctx.currentTime);
    filter.Q.setValueAtTime(0.55, ctx.currentTime);

    const dryGain = ctx.createGain();
    dryGain.gain.setValueAtTime(1 - composition.palette.reverbWet * 0.35, ctx.currentTime);

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(composition.palette.reverbWet, ctx.currentTime);

    const stageAGain = ctx.createGain();
    stageAGain.gain.setValueAtTime(1.0, ctx.currentTime);
    const stageBGain = ctx.createGain();
    stageBGain.gain.setValueAtTime(composition.hasFullDynamicLayers ? 0.0001 : 1.0, ctx.currentTime);
    const stageCGain = ctx.createGain();
    stageCGain.gain.setValueAtTime(composition.hasFullDynamicLayers ? 0.0001 : 1.0, ctx.currentTime);

    stageAGain.connect(filter);
    stageBGain.connect(filter);
    stageCGain.connect(filter);

    filter.connect(deckGain);
    deckGain.connect(dryGain);
    dryGain.connect(this.pauseGain!);

    if (this.reverbNode) {
      deckGain.connect(wetGain);
      wetGain.connect(this.reverbNode);
    }

    return {
      id: this.nextDeckId++,
      trackId,
      composition,
      deckGain,
      dryGain,
      wetGain,
      filter,
      stageAGain,
      stageBGain,
      stageCGain,
      timerId: null,
      stepIndex: 0,
      nextStepTime: ctx.currentTime + 0.08,
      nodes: new Set(),
      fadeOutTimer: null,
      pendingRetire: false,
      oneShot: ONE_SHOT_TRACK_IDS.has(trackId),
      oneShotStepsDone: false,
      oneShotFadeStarted: false,
      oneShotFadeStartTime: null,
      oneShotDisposeAt: null,
      lastNoteEndTime: ctx.currentTime + 0.08,
      disposed: false,
    };
  }

  private applyDeckIntensity(deck: ActiveDeck, stage: MusicIntensityStage, rampSec: number) {
    if (!this.ctx || deck.disposed) return;
    const t = this.ctx.currentTime;
    const tc = Math.max(0.04, rampSec / 3);

    if (!deck.composition.hasFullDynamicLayers) {
      deck.stageAGain.gain.setTargetAtTime(1.0, t, tc);
      deck.stageBGain.gain.setTargetAtTime(1.0, t, tc);
      deck.stageCGain.gain.setTargetAtTime(1.0, t, tc);
      return;
    }

    // Dynamic 3-Stage Layer Mix for all 20 campaign levels
    const bTarget = stage === 'A' ? 0.0001 : 1.0;
    const cTarget = stage === 'C' ? 1.0 : 0.0001;

    deck.stageAGain.gain.setTargetAtTime(1.0, t, tc);
    deck.stageBGain.gain.setTargetAtTime(bTarget, t, tc);
    deck.stageCGain.gain.setTargetAtTime(cTarget, t, tc);

    // Subtle brightness bloom as battle intensifies (never harsh)
    const baseHz = deck.composition.palette.brightnessHz;
    const targetHz =
      stage === 'A' ? Math.max(2800, baseHz * 0.84) : stage === 'B' ? baseHz * 0.94 : baseHz * 1.04;
    deck.filter.frequency.setTargetAtTime(Math.min(5400, targetHz), t, tc);
  }

  private completeOneShotDeck(deck: ActiveDeck) {
    if (deck.disposed) return;
    if (this.activeDeck === deck) {
      this.activeDeck = null;
    }
    this.completedOneShotTrackId = deck.trackId;
    this.disposeDeckImmediate(deck);
  }

  private ensureDeckTimer(deck: ActiveDeck) {
    if (!this.ctx || deck.disposed || this.isBackgroundSuspended) return;
    if (!this.isEnabled && !deck.oneShot) return;
    if (deck.timerId !== null) return;

    const stepDur = 60 / deck.composition.bpm / 2; // Eighth-note pulse (8 steps/bar)
    if (!deck.oneShotStepsDone && deck.nextStepTime < this.ctx.currentTime) {
      deck.nextStepTime = this.ctx.currentTime + 0.05;
    }

    const pump = () => {
      if (!this.ctx || deck.disposed || this.isBackgroundSuspended) return;
      if (!this.isEnabled && !deck.oneShot) return;
      if (this.ctx.state !== 'running') return;

      const now = this.ctx.currentTime;

      if (deck.oneShot && deck.oneShotStepsDone) {
        if (
          !deck.oneShotFadeStarted &&
          deck.oneShotFadeStartTime !== null &&
          now >= deck.oneShotFadeStartTime
        ) {
          deck.oneShotFadeStarted = true;
          const remainingFade = deck.oneShotDisposeAt
            ? Math.max(0.2, Math.min(ONE_SHOT_FADE_SEC, deck.oneShotDisposeAt - now - 0.15))
            : ONE_SHOT_FADE_SEC;
          try {
            deck.deckGain.gain.cancelScheduledValues(now);
            deck.deckGain.gain.setValueAtTime(Math.max(0.0001, deck.deckGain.gain.value), now);
            deck.deckGain.gain.exponentialRampToValueAtTime(0.0001, now + remainingFade);
          } catch {
            // ignore mock/teardown errors
          }
        }
        if (deck.oneShotDisposeAt !== null && now >= deck.oneShotDisposeAt) {
          this.completeOneShotDeck(deck);
        }
        return;
      }

      const lookahead = now + 0.34;
      while (deck.nextStepTime < lookahead) {
        if (deck.oneShot && deck.stepIndex >= ONE_SHOT_TOTAL_STEPS) {
          deck.oneShotStepsDone = true;
          deck.oneShotFadeStartTime =
            Math.max(deck.lastNoteEndTime, deck.nextStepTime) + ONE_SHOT_TAIL_HOLD_SEC;
          deck.oneShotDisposeAt =
            deck.oneShotFadeStartTime + ONE_SHOT_FADE_SEC + ONE_SHOT_DISPOSE_PAD_SEC;
          break;
        }
        this.scheduleStep(this.ctx, deck, deck.stepIndex, deck.nextStepTime, stepDur);
        deck.nextStepTime += stepDur;
        if (deck.oneShot) {
          deck.stepIndex += 1;
          if (deck.stepIndex >= ONE_SHOT_TOTAL_STEPS) {
            deck.oneShotStepsDone = true;
            deck.oneShotFadeStartTime =
              Math.max(deck.lastNoteEndTime, deck.nextStepTime) + ONE_SHOT_TAIL_HOLD_SEC;
            deck.oneShotDisposeAt =
              deck.oneShotFadeStartTime + ONE_SHOT_FADE_SEC + ONE_SHOT_DISPOSE_PAD_SEC;
            break;
          }
        } else {
          deck.stepIndex = (deck.stepIndex + 1) % 64;
        }
      }
    };

    pump();
    if (!deck.disposed) {
      deck.timerId = setInterval(pump, 95);
    }
  }

  private fadeOutActiveDeck(durationSec: number) {
    if (!this.activeDeck) return;
    this.retireDeck(this.activeDeck, durationSec);
    this.activeDeck = null;
  }

  private retireDeck(deck: ActiveDeck, fadeSec: number) {
    if (deck.disposed) return;
    if (deck.timerId !== null) {
      clearInterval(deck.timerId);
      deck.timerId = null;
    }
    this.retiringDecks.add(deck);

    if (this.ctx) {
      const t = this.ctx.currentTime;
      try {
        deck.deckGain.gain.cancelScheduledValues(t);
        deck.deckGain.gain.setValueAtTime(Math.max(0.0001, deck.deckGain.gain.value), t);
        deck.deckGain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.1, fadeSec));
      } catch {
        // ignore
      }
    }

    deck.fadeOutTimer = setTimeout(() => {
      if (this.isBackgroundSuspended || (this.ctx && this.ctx.state === 'suspended')) {
        deck.pendingRetire = true;
        deck.fadeOutTimer = null;
        return;
      }
      this.disposeDeckImmediate(deck);
      this.retiringDecks.delete(deck);
    }, Math.ceil((fadeSec + 0.16) * 1000));
  }

  private disposeDeckImmediate(deck: ActiveDeck) {
    if (deck.disposed) return;
    deck.disposed = true;
    if (deck.timerId !== null) {
      clearInterval(deck.timerId);
      deck.timerId = null;
    }
    if (deck.fadeOutTimer !== null) {
      clearTimeout(deck.fadeOutTimer);
      deck.fadeOutTimer = null;
    }
    const stopAt = this.ctx ? this.ctx.currentTime + 0.02 : undefined;
    for (const node of deck.nodes) {
      try {
        node.stop(stopAt);
        node.disconnect();
      } catch {
        // ignore
      }
    }
    deck.nodes.clear();

    try {
      deck.stageAGain.disconnect();
      deck.stageBGain.disconnect();
      deck.stageCGain.disconnect();
      deck.filter.disconnect();
      deck.deckGain.disconnect();
      deck.dryGain.disconnect();
      deck.wetGain.disconnect();
    } catch {
      // ignore
    }
  }

  // =========================================================================
  // BAR / STEP ORCHESTRAL ARRANGEMENT SCHEDULER (64 steps = 8 bars × 8 eighth notes)
  // =========================================================================
  private scheduleStep(
    ctx: AudioContext,
    deck: ActiveDeck,
    step: number,
    time: number,
    stepDur: number
  ) {
    const comp = deck.composition;
    const pal = comp.palette;
    const barIdx = Math.floor(step / 8) % comp.chords.length;
    const barStep = step % 8;
    const chord = comp.chords[barIdx];
    const barDur = stepDur * 8;
    const trim = pal.trim;

    // -----------------------------------------------------------------------
    // STAGE A — Foundation: Warm Strings Pad, Piano/Celesta Arp, Lead Melody
    // -----------------------------------------------------------------------
    if (barStep === 0) {
      // Sustained lush chord pad across full bar (gentle swell, never muddy)
      if (pal.stringGain > 0.05) {
        this.playStringChord(
          ctx,
          deck,
          deck.stageAGain,
          time,
          chord.notes,
          barDur * 1.06,
          0.032 * pal.stringGain * trim,
          pal.chorusCents,
          1700
        );
      }
      // Atmospheric synth shimmer pad for modern Japanese fantasy RPG feel
      if (pal.synthGain > 0.08) {
        this.playSynthPad(
          ctx,
          deck,
          deck.stageAGain,
          time,
          [chord.notes[0] + 12, chord.notes[Math.min(2, chord.notes.length - 1)] + 12],
          barDur * 1.08,
          0.018 * pal.synthGain * trim
        );
      }
      // Soft grounding pedal root on Stage A
      this.playWarmBass(
        ctx,
        deck,
        deck.stageAGain,
        time,
        chord.bassMidi,
        barDur * 0.96,
        0.042 * pal.bassGain * trim,
        'piano_pedal'
      );
    }

    // Rhythmic Piano / Harp / Celesta Arpeggio (Stage A core motion)
    if (pal.arpStyle !== 'none') {
      const deg = comp.arpPattern[step];
      if (deg !== null && deg !== undefined) {
        const noteMidi = chord.notes[deg % chord.notes.length] + comp.arpOctaveShift;
        const accent = barStep === 0 ? 1.15 : barStep === 4 ? 1.0 : 0.78;
        if (pal.arpStyle === 'piano_flow') {
          this.playPianoNote(
            ctx,
            deck,
            deck.stageAGain,
            time,
            noteMidi,
            stepDur * 2.2,
            0.036 * pal.pianoGain * trim * accent
          );
        } else if (pal.arpStyle === 'celesta_shimmer') {
          this.playBellNote(
            ctx,
            deck,
            deck.stageAGain,
            time,
            noteMidi,
            stepDur * 2.8,
            0.025 * Math.max(0.45, pal.bellGain) * trim * accent
          );
        } else if (pal.arpStyle === 'harp_weave') {
          this.playPianoNote(
            ctx,
            deck,
            deck.stageAGain,
            time,
            noteMidi,
            stepDur * 2.5,
            0.032 * Math.max(0.5, pal.pianoGain) * trim * accent,
            true
          );
        } else if (pal.arpStyle === 'synth_pulse' || pal.arpStyle === 'skitter_dark' || pal.arpStyle === 'lightning_run') {
          // Put rapid synth/skitter pulses lightly on Stage A and stronger on Stage B
          const targetBus = pal.arpStyle === 'synth_pulse' ? deck.stageBGain : deck.stageAGain;
          this.playSynthArpNote(
            ctx,
            deck,
            targetBus,
            time,
            noteMidi,
            stepDur * (pal.arpStyle === 'lightning_run' ? 0.9 : 1.1),
            0.026 * Math.max(0.5, pal.synthGain) * trim * accent,
            pal.arpStyle === 'skitter_dark' ? 2100 : 2800
          );
        }
      }
    }

    // Primary Melody (Always audible on Stage A!)
    const melMidi = comp.melody[step];
    if (melMidi !== null && melMidi !== undefined) {
      // Calculate natural hold duration until next note attack
      let holdSteps = 1;
      for (let k = 1; k < 6; k++) {
        const nextIdx = step + k;
        if (deck.oneShot && nextIdx >= ONE_SHOT_TOTAL_STEPS) break;
        if (comp.melody[nextIdx % 64] !== null) break;
        holdSteps++;
      }
      const melDur = Math.min(barDur * 0.95, stepDur * (holdSteps + 0.35));
      this.playLeadMelody(
        ctx,
        deck,
        deck.stageAGain,
        time,
        melMidi,
        melDur,
        0.058 * pal.leadGain * trim,
        pal.leadInstrument
      );
    }

    // Subtle heartbeat pulse on Stage A for gentle momentum
    if (barStep === 0 && pal.drumStyle !== 'none' && pal.drumGain > 0.1) {
      this.playTaikoHit(ctx, deck, deck.stageAGain, time, 68, 0.032 * pal.drumGain * trim, 0.22);
    }

    // -----------------------------------------------------------------------
    // STAGE B — Developing Battle: Bass Pulse, Rhythmic Strings, Modern Drums
    // -----------------------------------------------------------------------
    // Rhythmic bass / cello groove
    if (pal.bassStyle === 'driving_octave' || pal.bassStyle === 'pulsing_synth') {
      if (barStep % 2 === 0 || (pal.bassStyle === 'pulsing_synth' && barStep === 7)) {
        const oct = barStep % 4 === 2 ? 12 : 0;
        this.playWarmBass(
          ctx,
          deck,
          deck.stageBGain,
          time,
          chord.bassMidi + oct,
          stepDur * 1.65,
          0.048 * pal.bassGain * trim,
          pal.bassStyle
        );
      }
    } else if (barStep === 0 || barStep === 4) {
      this.playWarmBass(
        ctx,
        deck,
        deck.stageBGain,
        time,
        chord.bassMidi + (barStep === 4 ? 7 : 0),
        stepDur * 3.6,
        0.05 * pal.bassGain * trim,
        pal.bassStyle
      );
    }

    // Staccato rhythmic string ostinato
    if (comp.stringPulse === 'ostinato' || comp.stringPulse === 'driving') {
      const hit = comp.stringPulse === 'driving' ? barStep % 2 === 0 || barStep === 7 : barStep % 2 === 0;
      if (hit) {
        const ostMidi = chord.notes[barStep % 4 === 2 ? 2 : 1];
        this.playStaccatoString(
          ctx,
          deck,
          deck.stageBGain,
          time,
          ostMidi,
          stepDur * 0.9,
          0.026 * pal.stringGain * trim
        );
      }
    } else if (comp.stringPulse === 'gentle' && (barStep === 0 || barStep === 4)) {
      this.playStaccatoString(
        ctx,
        deck,
        deck.stageBGain,
        time,
        chord.notes[1],
        stepDur * 1.9,
        0.02 * pal.stringGain * trim
      );
    }

    // Percussion groove (Stage B)
    this.scheduleDrumStep(ctx, deck, deck.stageBGain, time, barStep, barIdx, pal.drumStyle, pal.drumGain * trim, false);

    // Mid-bar warm piano chord bloom on Stage B
    if (barStep === 0 && pal.pianoGain > 0.35) {
      for (let i = 0; i < Math.min(3, chord.notes.length); i++) {
        this.playPianoNote(
          ctx,
          deck,
          deck.stageBGain,
          time + i * 0.016,
          chord.notes[i],
          stepDur * 4.2,
          0.024 * pal.pianoGain * trim
        );
      }
    }

    // -----------------------------------------------------------------------
    // STAGE C — Major Confrontation: Heroic Brass, Counter-Melody, Octave Lift, Big Drums
    // -----------------------------------------------------------------------
    if (pal.brassGain > 0.08 && (barStep === 0 || (barStep === 4 && barIdx % 2 === 1))) {
      const brassNotes =
        barIdx % 2 === 0
          ? [chord.notes[0], chord.notes[Math.min(2, chord.notes.length - 1)]]
          : [chord.notes[1]];
      this.playBrassSwell(
        ctx,
        deck,
        deck.stageCGain,
        time,
        brassNotes,
        stepDur * (barStep === 0 ? 6.2 : 3.6),
        0.032 * pal.brassGain * trim
      );
    }

    // Soaring Counter-Melody / Harmony Strings on Stage C
    const cMel = comp.counterMelody[step];
    if (cMel !== null && cMel !== undefined) {
      let cHold = 1;
      for (let k = 1; k < 6; k++) {
        const nextIdx = step + k;
        if (deck.oneShot && nextIdx >= ONE_SHOT_TOTAL_STEPS) break;
        if (comp.counterMelody[nextIdx % 64] !== null) break;
        cHold++;
      }
      this.playLeadMelody(
        ctx,
        deck,
        deck.stageCGain,
        time,
        cMel,
        Math.min(barDur * 0.9, stepDur * (cHold + 0.35)),
        0.032 * pal.stringGain * trim,
        'strings'
      );
    }

    // Subtle heroic octave doubling of primary melody on Stage C for climactic lift
    if (melMidi !== null && melMidi !== undefined && barStep % 2 === 0 && pal.leadGain > 0.2) {
      const liftedMidi = melMidi >= 78 ? melMidi - 12 : melMidi + 12;
      this.playBellNote(
        ctx,
        deck,
        deck.stageCGain,
        time,
        liftedMidi,
        stepDur * 2.2,
        0.016 * Math.max(0.45, pal.bellGain) * trim
      );
    }

    // Climactic Stage C percussion accents
    this.scheduleDrumStep(ctx, deck, deck.stageCGain, time, barStep, barIdx, pal.drumStyle, pal.drumGain * trim, true);
  }

  private scheduleDrumStep(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    barStep: number,
    barIdx: number,
    style: TrackComposition['palette']['drumStyle'],
    gainScale: number,
    isStageC: boolean
  ) {
    if (style === 'none' || gainScale <= 0.01) return;

    if (!isStageC) {
      switch (style) {
        case 'soft_pulse':
          if (barStep === 0) this.playTaikoHit(ctx, deck, bus, time, 74, 0.045 * gainScale, 0.22);
          if (barStep === 4) this.playShaker(ctx, deck, bus, time, 0.018 * gainScale);
          break;
        case 'modern_light':
          if (barStep === 0 || barStep === 5) this.playTaikoHit(ctx, deck, bus, time, 76, 0.052 * gainScale, 0.2);
          if (barStep === 2 || barStep === 6) this.playShaker(ctx, deck, bus, time, 0.022 * gainScale);
          if (barStep === 4) this.playSoftSnare(ctx, deck, bus, time, 0.028 * gainScale);
          break;
        case 'jrpg_drive':
        case 'heroic_march':
          if (barStep === 0 || barStep === 3 || barStep === 6) {
            this.playTaikoHit(ctx, deck, bus, time, 78, 0.062 * gainScale, 0.21);
          }
          if (barStep === 2 || barStep === 4 || barStep === 7) {
            this.playSoftSnare(ctx, deck, bus, time, 0.032 * gainScale);
          }
          if (barStep % 2 === 1) this.playShaker(ctx, deck, bus, time, 0.02 * gainScale);
          break;
        case 'taiko_war':
        case 'apex_finale':
          if (barStep === 0 || barStep === 3 || barStep === 5) {
            this.playTaikoHit(ctx, deck, bus, time, barStep === 0 ? 66 : 84, 0.072 * gainScale, 0.26);
          }
          if (barStep === 2 || barStep === 6) this.playSoftSnare(ctx, deck, bus, time, 0.038 * gainScale);
          if (barStep === 4) this.playTaikoHit(ctx, deck, bus, time, 96, 0.052 * gainScale, 0.18);
          break;
        case 'dark_electronic':
          if (barStep === 0 || barStep === 6) this.playTaikoHit(ctx, deck, bus, time, 60, 0.062 * gainScale, 0.24);
          if (barStep === 4) this.playSoftSnare(ctx, deck, bus, time, 0.028 * gainScale);
          if (barStep % 2 === 1) this.playShaker(ctx, deck, bus, time, 0.018 * gainScale);
          break;
        case 'industrial_anvil':
          if (barStep === 0 || barStep === 4) {
            this.playTaikoHit(ctx, deck, bus, time, 58, 0.078 * gainScale, 0.28);
          }
          if (barStep === 2 || barStep === 6) {
            this.playMetallicAnvil(ctx, deck, bus, time, 0.026 * gainScale);
          }
          if (barStep === 7 && barIdx % 2 === 1) {
            this.playMetallicAnvil(ctx, deck, bus, time, 0.018 * gainScale);
          }
          break;
        case 'gothic_toll':
          if (barStep === 0) {
            this.playTaikoHit(ctx, deck, bus, time, 56, 0.072 * gainScale, 0.34);
          }
          if (barStep === 4 && barIdx % 2 === 0) {
            this.playMetallicAnvil(ctx, deck, bus, time, 0.016 * gainScale);
          }
          if (barStep === 6) this.playTaikoHit(ctx, deck, bus, time, 74, 0.044 * gainScale, 0.2);
          break;
        case 'tempest_storm':
          if (barStep % 2 === 0) {
            this.playTaikoHit(ctx, deck, bus, time, barStep === 0 ? 64 : 88, 0.062 * gainScale, 0.19);
          }
          if (barStep === 2 || barStep === 6 || barStep === 7) {
            this.playSoftSnare(ctx, deck, bus, time, 0.032 * gainScale);
          }
          if (barStep % 2 === 1) this.playShaker(ctx, deck, bus, time, 0.022 * gainScale);
          break;
      }
      return;
    }

    // Stage C extra cinematic energy accents
    if (barStep === 0 && (barIdx === 0 || barIdx === 4)) {
      this.playTaikoHit(ctx, deck, bus, time, 52, 0.068 * gainScale, 0.4);
      this.playCymbalSwell(ctx, deck, bus, time, 0.028 * gainScale, 0.9);
    }
    if (barStep === 7 && (barIdx === 3 || barIdx === 7)) {
      this.playSoftSnare(ctx, deck, bus, time, 0.04 * gainScale);
      this.playTaikoHit(ctx, deck, bus, time, 92, 0.05 * gainScale, 0.18);
    }
    if (style === 'industrial_anvil' && barStep === 4) {
      this.playMetallicAnvil(ctx, deck, bus, time, 0.022 * gainScale);
    }
  }

  // =========================================================================
  // EXPRESSIVE INSTRUMENT VOICES (Warm, Lush, Zero Harshness)
  // =========================================================================
  private trackNoteEnd(deck: ActiveDeck, endTime: number) {
    if (endTime > deck.lastNoteEndTime) {
      deck.lastNoteEndTime = endTime;
    }
  }

  private trackNode(deck: ActiveDeck, node: AudioStoppable, cleanup: () => void) {
    deck.nodes.add(node);
    const anyNode = node as OscillatorNode;
    anyNode.onended = () => {
      deck.nodes.delete(node);
      try {
        cleanup();
      } catch {
        // ignore
      }
    };
  }

  private playPianoNote(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    midi: number,
    duration: number,
    peakGain: number,
    harpLike = false
  ) {
    if (peakGain <= 0.0005) return;
    const freq = midiToHz(midi);
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * (harpLike ? 2 : 2.002), time);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(harpLike ? 0.18 : 0.24, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(3600, freq * 4.5 + 900), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 1.9), time + duration * 0.85);
    filter.Q.setValueAtTime(0.5, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + (harpLike ? 0.012 : 0.009));
    gain.gain.exponentialRampToValueAtTime(peakGain * 0.42, time + Math.min(0.24, duration * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    this.trackNode(deck, osc1, () => {
      osc1.disconnect();
      osc2.disconnect();
      g2.disconnect();
      filter.disconnect();
      gain.disconnect();
    });

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.04);
    osc2.stop(time + duration + 0.04);
    this.trackNoteEnd(deck, time + duration + 0.04);
  }

  private playStringChord(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    midis: readonly number[],
    duration: number,
    perVoiceGain: number,
    chorusCents: number,
    lpHz: number
  ) {
    if (perVoiceGain <= 0.0005) return;
    const attack = Math.min(0.65, duration * 0.24);
    const release = Math.min(0.75, duration * 0.28);

    const mix = ctx.createGain();
    mix.gain.setValueAtTime(0.0001, time);
    mix.gain.linearRampToValueAtTime(perVoiceGain, time + attack);
    mix.gain.setValueAtTime(perVoiceGain * 0.92, Math.max(time + attack + 0.05, time + duration - release));
    mix.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.08);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lpHz * 0.72, time);
    filter.frequency.linearRampToValueAtTime(lpHz, time + attack * 1.4);
    filter.Q.setValueAtTime(0.55, time);

    mix.connect(filter);
    filter.connect(bus);

    const count = Math.min(4, midis.length);
    for (let i = 0; i < count; i++) {
      const freq = midiToHz(midis[i]);
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = i === 0 ? 'triangle' : 'sawtooth';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(freq, time);
      oscB.frequency.setValueAtTime(freq, time);
      oscA.detune.setValueAtTime(-chorusCents, time);
      oscB.detune.setValueAtTime(chorusCents, time);

      oscA.connect(mix);
      oscB.connect(mix);

      if (i === 0) {
        this.trackNode(deck, oscA, () => {
          oscA.disconnect();
          oscB.disconnect();
          mix.disconnect();
          filter.disconnect();
        });
      } else {
        deck.nodes.add(oscA);
        deck.nodes.add(oscB);
        oscA.onended = () => {
          deck.nodes.delete(oscA);
          oscA.disconnect();
        };
        oscB.onended = () => {
          deck.nodes.delete(oscB);
          oscB.disconnect();
        };
      }

      oscA.start(time);
      oscB.start(time);
      oscA.stop(time + duration + 0.12);
      oscB.stop(time + duration + 0.12);
    }
    this.trackNoteEnd(deck, time + duration + 0.12);
  }

  private playSynthPad(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    midis: readonly number[],
    duration: number,
    peakGain: number
  ) {
    if (peakGain <= 0.0005) return;
    const attack = Math.min(0.85, duration * 0.3);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.12);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, time);
    filter.Q.setValueAtTime(0.7, time);

    gain.connect(filter);
    filter.connect(bus);

    midis.forEach((midi, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToHz(midi), time);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -7 : 7, time);
      osc.connect(gain);

      if (idx === 0) {
        this.trackNode(deck, osc, () => {
          osc.disconnect();
          gain.disconnect();
          filter.disconnect();
        });
      } else {
        deck.nodes.add(osc);
        osc.onended = () => {
          deck.nodes.delete(osc);
          osc.disconnect();
        };
      }

      osc.start(time);
      osc.stop(time + duration + 0.16);
    });
    this.trackNoteEnd(deck, time + duration + 0.16);
  }

  private playStaccatoString(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    midi: number,
    duration: number,
    peakGain: number
  ) {
    if (peakGain <= 0.0005) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToHz(midi), time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1550, time);
    filter.Q.setValueAtTime(0.8, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    this.trackNode(deck, osc, () => {
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
    });

    osc.start(time);
    osc.stop(time + duration + 0.03);
    this.trackNoteEnd(deck, time + duration + 0.03);
  }

  private playBrassSwell(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    midis: readonly number[],
    duration: number,
    peakGain: number
  ) {
    if (peakGain <= 0.0005) return;
    const attack = Math.min(0.32, duration * 0.25);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);
    filter.frequency.linearRampToValueAtTime(1580, time + attack * 1.15);
    filter.frequency.exponentialRampToValueAtTime(640, time + duration);
    filter.Q.setValueAtTime(0.75, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    filter.connect(gain);
    gain.connect(bus);

    midis.forEach((midi, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(midiToHz(midi), time);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, time);
      osc.connect(filter);

      if (idx === 0) {
        this.trackNode(deck, osc, () => {
          osc.disconnect();
          filter.disconnect();
          gain.disconnect();
        });
      } else {
        deck.nodes.add(osc);
        osc.onended = () => {
          deck.nodes.delete(osc);
          osc.disconnect();
        };
      }
      osc.start(time);
      osc.stop(time + duration + 0.05);
    });
    this.trackNoteEnd(deck, time + duration + 0.05);
  }

  private playBellNote(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    midi: number,
    duration: number,
    peakGain: number
  ) {
    if (peakGain <= 0.0005) return;
    const freq = midiToHz(midi);
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2.0, time);
    g2.gain.setValueAtTime(0.18, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(bus);

    this.trackNode(deck, osc1, () => {
      osc1.disconnect();
      osc2.disconnect();
      g2.disconnect();
      gain.disconnect();
    });

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.04);
    osc2.stop(time + duration + 0.04);
    this.trackNoteEnd(deck, time + duration + 0.04);
  }

  private playSynthArpNote(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    midi: number,
    duration: number,
    peakGain: number,
    lpHz: number
  ) {
    if (peakGain <= 0.0005) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToHz(midi), time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lpHz, time);
    filter.frequency.exponentialRampToValueAtTime(780, time + duration);
    filter.Q.setValueAtTime(1.1, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    this.trackNode(deck, osc, () => {
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
    });

    osc.start(time);
    osc.stop(time + duration + 0.03);
    this.trackNoteEnd(deck, time + duration + 0.03);
  }

  private playWarmBass(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    midi: number,
    duration: number,
    peakGain: number,
    style: TrackComposition['palette']['bassStyle']
  ) {
    if (peakGain <= 0.0005) return;
    const freq = Math.max(44, midiToHz(midi));
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = style === 'pulsing_synth' || style === 'driving_octave' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(style === 'sub_omen' ? 220 : style === 'pulsing_synth' ? 540 : 420, time);
    filter.Q.setValueAtTime(style === 'pulsing_synth' ? 1.4 : 0.6, time);

    const attack = style === 'warm_cello' || style === 'sub_omen' ? 0.065 : 0.015;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + Math.min(attack, duration * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    this.trackNode(deck, osc, () => {
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
    });

    osc.start(time);
    osc.stop(time + duration + 0.04);
    this.trackNoteEnd(deck, time + duration + 0.04);
  }

  private playLeadMelody(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    midi: number,
    duration: number,
    peakGain: number,
    instrument: TrackComposition['palette']['leadInstrument']
  ) {
    if (peakGain <= 0.0005) return;
    switch (instrument) {
      case 'piano':
        this.playPianoNote(ctx, deck, bus, time, midi, duration * 1.15, peakGain);
        break;
      case 'bell':
        this.playBellNote(ctx, deck, bus, time, midi, duration * 1.35, peakGain * 0.72);
        this.playPianoNote(ctx, deck, bus, time, midi - 12, duration, peakGain * 0.42);
        break;
      case 'brass':
        this.playBrassSwell(ctx, deck, bus, time, [midi], duration * 1.02, peakGain * 0.68);
        this.playStringChord(ctx, deck, bus, time, [midi], duration * 1.02, peakGain * 0.32, 5, 2200);
        break;
      case 'synth_lead':
        this.playSynthArpNote(ctx, deck, bus, time, midi, duration * 1.08, peakGain * 0.68, 3200);
        this.playStringChord(ctx, deck, bus, time, [midi], duration * 1.02, peakGain * 0.28, 7, 2500);
        break;
      case 'strings':
        this.playStringChord(ctx, deck, bus, time, [midi], duration * 1.08, peakGain * 0.56, 7, 2600);
        break;
      case 'mixed_heroic':
      default:
        this.playPianoNote(ctx, deck, bus, time, midi, duration * 1.05, peakGain * 0.68);
        this.playStringChord(ctx, deck, bus, time, [midi], duration * 1.05, peakGain * 0.34, 6, 2400);
        break;
    }
  }

  private playTaikoHit(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    startHz: number,
    peakGain: number,
    duration: number
  ) {
    if (peakGain <= 0.0005) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz * 1.35, time);
    osc.frequency.exponentialRampToValueAtTime(Math.max(36, startHz * 0.62), time + duration * 0.72);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    this.trackNode(deck, osc, () => {
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
    });

    osc.start(time);
    osc.stop(time + duration + 0.03);
    this.trackNoteEnd(deck, time + duration + 0.03);
  }

  private playSoftSnare(ctx: AudioContext, deck: ActiveDeck, bus: GainNode, time: number, peakGain: number) {
    if (!this.noiseBuffer || peakGain <= 0.0005) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1180, time);
    filter.Q.setValueAtTime(1.1, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    this.trackNode(deck, src, () => {
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
    });

    const maxOff = Math.max(0, this.noiseBuffer.duration - 0.15);
    src.start(time, Math.random() * maxOff, 0.12);
    this.trackNoteEnd(deck, time + 0.12);
  }

  private playShaker(ctx: AudioContext, deck: ActiveDeck, bus: GainNode, time: number, peakGain: number) {
    if (!this.noiseBuffer || peakGain <= 0.0005) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(3600, time);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(5800, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);

    src.connect(filter);
    filter.connect(lp);
    lp.connect(gain);
    gain.connect(bus);

    this.trackNode(deck, src, () => {
      src.disconnect();
      filter.disconnect();
      lp.disconnect();
      gain.disconnect();
    });

    const maxOff = Math.max(0, this.noiseBuffer.duration - 0.1);
    src.start(time, Math.random() * maxOff, 0.07);
    this.trackNoteEnd(deck, time + 0.07);
  }

  private playCymbalSwell(
    ctx: AudioContext,
    deck: ActiveDeck,
    bus: GainNode,
    time: number,
    peakGain: number,
    duration: number
  ) {
    if (!this.noiseBuffer || peakGain <= 0.0005) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2800, time);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(5200, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    src.connect(hp);
    hp.connect(lp);
    lp.connect(gain);
    gain.connect(bus);

    this.trackNode(deck, src, () => {
      src.disconnect();
      hp.disconnect();
      lp.disconnect();
      gain.disconnect();
    });

    src.start(time, 0, Math.min(this.noiseBuffer.duration - 0.05, duration));
    this.trackNoteEnd(deck, time + Math.min(this.noiseBuffer.duration - 0.05, duration));
  }

  private playMetallicAnvil(ctx: AudioContext, deck: ActiveDeck, bus: GainNode, time: number, peakGain: number) {
    if (peakGain <= 0.0005) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(340, time);
    osc2.frequency.setValueAtTime(518, time);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920, time);
    filter.Q.setValueAtTime(2.6, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    this.trackNode(deck, osc1, () => {
      osc1.disconnect();
      osc2.disconnect();
      filter.disconnect();
      gain.disconnect();
    });

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 0.26);
    osc2.stop(time + 0.26);
    this.trackNoteEnd(deck, time + 0.26);
  }
}
