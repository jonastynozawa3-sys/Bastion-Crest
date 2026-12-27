export { SoundtrackEngine } from './engine';
export type { SoundtrackStateSnapshot } from './engine';
export {
  ALL_SOUNDTRACK_IDS,
  BOSS_SOUNDTRACK_IDS,
  LEVEL_SOUNDTRACK_IDS,
  SOUNDTRACK_MANIFEST,
  getNextLikelyTrackId,
  resolveBossTrackId,
  resolveLevelTrackId,
} from './manifest';
export type {
  MusicIntensityStage,
  SoundtrackAssetEntry,
  SoundtrackCategory,
  SoundtrackStemManifest,
  SoundtrackTrackId,
} from './manifest';
export { TRACK_COMPOSITIONS } from './compositions';
export type { TrackComposition, TrackPalette } from './compositions';
