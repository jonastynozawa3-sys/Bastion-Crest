import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crosshair,
  Heart,
  Shield,
  Sparkles,
  Swords,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  ARMOR_TYPE_LABELS,
  ATTACK_TYPE_LABELS,
  PAGE_1_TROOP_ORDER,
  PAGE_2_TROOP_ORDER,
  PAGE_3_TROOP_ORDER,
  PLAYER_TROOPS,
  TROOP_CATEGORIES,
} from '../game/config';
import { getTroopBarracksPreviewStats } from '../game/progress';
import {
  clampTroopLevel,
  getRankForLevel,
  MAX_TROOP_LEVEL,
  PAGE_1_RANK_MULTIPLIERS,
} from '../game/troopProgression';
import { PlayerProgress } from '../game/types';
import { GalleryTroopId, TroopPortrait } from './TroopPortrait';

interface VanguardGalleryProps {
  progress: PlayerProgress;
}

type VanguardPage = 1 | 2 | 3;

const SKELETON_SUMMON_LEVELS = [
  { level: 1, count: 1, hp: 78, damage: 10, lifetime: 10.0 },
  { level: 2, count: 1, hp: 92, damage: 11, lifetime: 11.0 },
  { level: 3, count: 2, hp: 105, damage: 13, lifetime: 12.0 },
  { level: 4, count: 2, hp: 120, damage: 14, lifetime: 13.0 },
  { level: 5, count: 3, hp: 136, damage: 16, lifetime: 14.0 },
] as const;

const SKELETON_BASE = {
  name: 'Skeleton Warrior',
  title: 'Necromancer Summon',
  categoryLabel: 'Undead Summon',
  role: 'Temporary Melee Summon',
  hp: 78,
  damage: 10,
  attackSpeed: 1.05,
  attackRange: 34,
  moveSpeed: 76,
  armor: 0.04,
  attackType: 'normal' as const,
  armorType: 'light' as const,
  lifetime: 11.0,
  description:
    'Raised by the Necromancer to reinforce the frontline in battle. Scales with your Necromancer class rank and fades after its duration expires.',
};

const PAGE_META: Record<
  VanguardPage,
  { roman: string; label: string; troops: GalleryTroopId[]; subtitle: string }
> = {
  1: {
    roman: 'I',
    label: 'Page I',
    troops: PAGE_1_TROOP_ORDER,
    subtitle: '12 Core Vanguard Troops',
  },
  2: {
    roman: 'II',
    label: 'Page II',
    troops: PAGE_2_TROOP_ORDER,
    subtitle: '12 Specialist & Magic Troops',
  },
  3: {
    roman: 'III',
    label: 'Page III',
    troops: [...PAGE_3_TROOP_ORDER, 'skeleton_warrior'],
    subtitle: '12 Elite Troops + Skeleton Warrior',
  },
};

const CATEGORY_LABELS: Record<string, string> = TROOP_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item.label;
    return acc;
  },
  {} as Record<string, string>
);

function getShortCardName(id: GalleryTroopId): string {
  if (id === 'skeleton_warrior') return 'Skeleton Warrior';
  return PLAYER_TROOPS[id].name;
}

function formatRangeLabel(range: number): string {
  if (range <= 70) return `${range} · Melee`;
  return `${range} · Ranged`;
}

export const VanguardGallery: React.FC<VanguardGalleryProps> = ({
  progress,
}) => {
  const [page, setPage] = useState<VanguardPage>(1);
  const [selectedId, setSelectedId] = useState<GalleryTroopId>(PAGE_1_TROOP_ORDER[0]);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const pageMeta = PAGE_META[page];
  const pageTroops = pageMeta.troops;

  // Keep selected troop synchronized with active page
  const activeId: GalleryTroopId = pageTroops.includes(selectedId)
    ? selectedId
    : pageTroops[0];

  const handleSelectPage = (nextPage: VanguardPage) => {
    if (nextPage === page) return;
    soundEngine.unlock();
    soundEngine.play('ui_click');
    setPage(nextPage);
    setSelectedId(PAGE_META[nextPage].troops[0]);
  };

  const handleSelectCard = (id: GalleryTroopId) => {
    soundEngine.unlock();
    soundEngine.play('troop_select');
    if (id === activeId && typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileDrawerOpen(true);
      return;
    }
    setSelectedId(id);
  };

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [mobileDrawerOpen]);

  const necromancerClassLevel = clampTroopLevel(progress.troopLevels.necromancer ?? 1);
  const activeSkeletonTier =
    SKELETON_SUMMON_LEVELS.find((s) => s.level === necromancerClassLevel) ??
    SKELETON_SUMMON_LEVELS[0];

  // Shared details panel renderer for both desktop sidebar & mobile drawer
  const renderDetailsContent = (onCloseDrawer?: () => void) => {
    const isSkeleton = activeId === 'skeleton_warrior';

    if (isSkeleton) {
      return (
        <div className="flex flex-col gap-3.5 sm:gap-3 lg:h-full">
          {/* Header with close control on mobile drawer */}
          {onCloseDrawer && (
            <div className="flex items-center justify-between border-b border-[#c49a4e]/25 pb-2.5 sm:pb-2 shrink-0">
              <span className="font-display text-[14px] sm:text-xs tracking-[0.12em] sm:tracking-[0.14em] text-[#e5c67f] font-bold">
                UNIT DETAILS
              </span>
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="Close troop details"
                className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-[4px] sm:rounded-[3px] bg-[#161c28] hover:bg-[#222a3a] border border-[#c49a4e]/35 sm:border-[#c49a4e]/30 text-[#e4d6bb] cursor-pointer"
              >
                <X className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>
            </div>
          )}

          {/* Hero Portrait */}
          <div className="relative w-full h-[196px] sm:h-[168px] rounded-[6px] sm:rounded-[4px] overflow-hidden border border-teal-500/40 bg-[#071012] shrink-0">
            <TroopPortrait
              troopId="skeleton_warrior"
              animated
              label="Skeleton Warrior portrait"
              className="w-full h-full"
            />
            <span className="absolute top-2 left-2 px-2.5 py-1 sm:px-2 sm:py-0.5 rounded-[3px] sm:rounded-[2px] bg-[#071012]/88 border border-teal-400/50 text-[12px] sm:text-[10px] font-display font-bold tracking-[0.06em] sm:tracking-[0.08em] text-teal-200">
              SUMMON
            </span>
          </div>

          {/* Identity */}
          <div className="text-center shrink-0">
            <h3 className="font-display text-[22px] sm:text-lg font-extrabold tracking-[0.03em] sm:tracking-[0.04em] bc-title-gold leading-tight">
              {SKELETON_BASE.name}
            </h3>
            <p className="text-[13.5px] sm:text-[11px] text-teal-300/90 mt-1 sm:mt-0.5">
              {SKELETON_BASE.categoryLabel} · {SKELETON_BASE.role}
            </p>
          </div>

          {/* Level & Summon Link */}
          <div className="rounded-[6px] sm:rounded-[4px] bg-[#0f171c] border border-teal-500/25 p-3.5 sm:p-2.5 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-1 text-[13px] sm:text-[11px] mb-1.5 sm:mb-1">
              <span className="font-semibold text-teal-200">
                Current Tier (Necromancer Class Lv.{necromancerClassLevel})
              </span>
              <span className="font-mono-num text-[#f1cf82] font-bold">
                {activeSkeletonTier.count}× · {activeSkeletonTier.lifetime}s
              </span>
            </div>
            <div className="w-full h-2 sm:h-1.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-teal-500 to-cyan-300"
                style={{ width: `${(necromancerClassLevel / MAX_TROOP_LEVEL) * 100}%` }}
              />
            </div>
            <p className="text-[12.5px] sm:text-[10px] text-slate-300 sm:text-slate-400 mt-1.5 sm:mt-1 leading-relaxed sm:leading-normal">
              Temporary undead ally — scales with your Necromancer&apos;s permanent class rank.
            </p>
          </div>

          {/* Real Combat Stats */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-1.5 shrink-0">
            <div className="rounded-[4px] sm:rounded-[3px] bg-[#131823] border border-slate-800/90 px-3 py-2.5 sm:px-2.5 sm:py-1.5">
              <div className="flex items-center gap-1.5 sm:gap-1 text-[12px] sm:text-[10px] text-slate-300 sm:text-slate-400">
                <Swords className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-amber-300 shrink-0" />
                Attack Damage
              </div>
              <div className="font-mono-num text-[17px] sm:text-sm font-bold text-[#f4efe6] mt-0.5 sm:mt-0">
                {activeSkeletonTier.damage}
              </div>
            </div>
            <div className="rounded-[4px] sm:rounded-[3px] bg-[#131823] border border-slate-800/90 px-3 py-2.5 sm:px-2.5 sm:py-1.5">
              <div className="flex items-center gap-1.5 sm:gap-1 text-[12px] sm:text-[10px] text-slate-300 sm:text-slate-400">
                <Zap className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-sky-300 shrink-0" />
                Attack Speed
              </div>
              <div className="font-mono-num text-[17px] sm:text-sm font-bold text-[#f4efe6] mt-0.5 sm:mt-0">
                {SKELETON_BASE.attackSpeed.toFixed(2)} /s
              </div>
            </div>
            <div className="rounded-[4px] sm:rounded-[3px] bg-[#131823] border border-slate-800/90 px-3 py-2.5 sm:px-2.5 sm:py-1.5">
              <div className="flex items-center gap-1.5 sm:gap-1 text-[12px] sm:text-[10px] text-slate-300 sm:text-slate-400">
                <Crosshair className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-emerald-300 shrink-0" />
                Attack Range
              </div>
              <div className="font-mono-num text-[14px] sm:text-xs font-bold text-[#f4efe6] mt-0.5 sm:mt-0">
                {formatRangeLabel(SKELETON_BASE.attackRange)}
              </div>
            </div>
            <div className="rounded-[4px] sm:rounded-[3px] bg-[#131823] border border-slate-800/90 px-3 py-2.5 sm:px-2.5 sm:py-1.5">
              <div className="flex items-center gap-1.5 sm:gap-1 text-[12px] sm:text-[10px] text-slate-300 sm:text-slate-400">
                <Heart className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-rose-300 shrink-0" />
                Health (HP)
              </div>
              <div className="font-mono-num text-[17px] sm:text-sm font-bold text-[#f4efe6] mt-0.5 sm:mt-0">
                {activeSkeletonTier.hp}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] sm:text-[11px] text-slate-300 rounded-[4px] sm:rounded-none bg-[#111622] sm:bg-transparent border border-slate-800/80 sm:border-0 px-3 py-2 sm:px-1 sm:py-0 shrink-0">
            <span>
              {ATTACK_TYPE_LABELS[SKELETON_BASE.attackType]} Atk ·{' '}
              {ARMOR_TYPE_LABELS[SKELETON_BASE.armorType]} Armor
            </span>
            <span className="font-mono-num text-teal-300">
              {Math.round(SKELETON_BASE.armor * 100)}% Armor
            </span>
          </div>

          {/* Description */}
          <div className="rounded-[6px] sm:rounded-[4px] bg-[#131823] border border-slate-800/90 p-3.5 sm:p-2.5 shrink-0">
            <div className="text-[14px] sm:text-[11px] font-display font-bold text-teal-300 mb-1.5 sm:mb-1">
              Summon Behavior
            </div>
            <p className="text-[14px] sm:text-[11.5px] text-slate-200 sm:text-slate-300 leading-relaxed">
              {SKELETON_BASE.description}
            </p>
          </div>

          {/* Necromancer Scaling Table */}
          <div className="rounded-[6px] sm:rounded-[4px] bg-[#101520] border border-slate-800/90 p-3.5 sm:p-2.5 shrink-0">
            <div className="text-[13.5px] sm:text-[10.5px] font-display font-bold text-[#e5c67f] mb-2 sm:mb-1.5">
              Scaling by Necromancer Class Level
            </div>
            <div className="space-y-1.5 sm:space-y-1">
              {SKELETON_SUMMON_LEVELS.map((row) => {
                const isCurr = row.level === necromancerClassLevel;
                return (
                  <div
                    key={row.level}
                    className={`flex items-center justify-between text-[12.5px] sm:text-[10.5px] font-mono-num px-2.5 py-2 sm:px-2 sm:py-1 rounded-[3px] sm:rounded-[2px] ${
                      isCurr
                        ? 'bg-teal-500/15 text-teal-200 border border-teal-400/35'
                        : 'text-slate-300 sm:text-slate-400'
                    }`}
                  >
                    <span>Lv.{row.level}</span>
                    <span>{row.count}×</span>
                    <span>{row.hp} HP</span>
                    <span>{row.damage} Dmg</span>
                    <span>{row.lifetime}s</span>
                  </div>
                );
              })}
            </div>
          </div>

          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              className="sm:hidden bc-menu-btn min-h-[48px] w-full rounded-[4px] font-display text-[14px] font-bold tracking-[0.08em] flex items-center justify-center shrink-0 mt-1 cursor-pointer"
            >
              BACK TO ROSTER
            </button>
          )}
        </div>
      );
    }

    const def = PLAYER_TROOPS[activeId];
    const preview = getTroopBarracksPreviewStats(progress, activeId);
    const isHealer = activeId === 'healer' || activeId === 'holy_staff';

    return (
      <div className="flex flex-col gap-3.5 sm:gap-2.5 lg:h-full">
        {/* Header with close control on mobile drawer */}
        {onCloseDrawer && (
          <div className="flex items-center justify-between border-b border-[#c49a4e]/25 pb-2.5 sm:pb-2 shrink-0">
            <span className="font-display text-[14px] sm:text-xs tracking-[0.12em] sm:tracking-[0.14em] text-[#e5c67f] font-bold">
              TROOP DETAILS
            </span>
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close troop details"
              className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-[4px] sm:rounded-[3px] bg-[#161c28] hover:bg-[#222a3a] border border-[#c49a4e]/35 sm:border-[#c49a4e]/30 text-[#e4d6bb] cursor-pointer"
            >
              <X className="w-5 h-5 sm:w-4 sm:h-4" />
            </button>
          </div>
        )}

        {/* Large Animated Character Portrait */}
        <div className="relative w-full h-[192px] sm:h-[164px] rounded-[6px] sm:rounded-[4px] overflow-hidden border border-[#c49a4e]/45 bg-[#090d14] shrink-0 shadow-[inset_0_0_24px_rgba(0,0,0,0.65)]">
          <TroopPortrait
            troopId={activeId}
            animated
            label={`${def.name} portrait`}
            className="w-full h-full"
          />
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2.5 py-1 sm:px-2 sm:py-0.5 rounded-[3px] sm:rounded-[2px] bg-[#0a0e16]/88 border border-emerald-400/45 text-[12px] sm:text-[10px] font-display font-bold tracking-[0.04em] sm:tracking-[0.06em] text-emerald-300">
            <Unlock className="w-3 h-3 sm:w-2.5 sm:h-2.5" />
            UNLOCKED
          </span>
          <span className="absolute top-2 right-2 px-2.5 py-1 sm:px-2 sm:py-0.5 rounded-[3px] sm:rounded-[2px] bg-[#0a0e16]/88 border border-[#c49a4e]/45 font-mono-num text-[12px] sm:text-[10px] font-bold text-[#f3d48c]">
            {def.energyCost}E · {def.cooldown}s
          </span>
        </div>

        {/* Name, Title, Category */}
        <div className="text-center shrink-0">
          <h3 className="font-display text-[22px] sm:text-lg font-extrabold tracking-[0.03em] sm:tracking-[0.04em] bc-title-gold leading-tight">
            {def.name}
          </h3>
          <p className="text-[13.5px] sm:text-[11px] text-sky-300/95 mt-1 sm:mt-0.5 leading-snug">
            {CATEGORY_LABELS[def.category] ?? def.category} · {def.role}
          </p>
        </div>

        {/* Class-Wide Rank Progress */}
        <div className="rounded-[6px] sm:rounded-[4px] bg-[#121722] border border-[#c49a4e]/25 p-3.5 sm:p-2.5 shrink-0 space-y-2 sm:space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13.5px] sm:text-[11px]">
            <span className="font-semibold text-[#f1cf82]">
              Class Rank {preview.rank}/{MAX_TROOP_LEVEL} · {getRankForLevel(preview.rank)}
            </span>
            <span className="font-mono-num text-emerald-300 font-semibold">
              {preview.isPage1
                ? preview.rank > 1
                  ? `${preview.attackSpeedMult.toFixed(2)}× Spd · ${preview.damageMult.toFixed(2)}× ${isHealer ? 'Heal' : 'Dmg'} · ${preview.hpMult.toFixed(2)}× HP`
                  : 'Base Stats'
                : preview.bonusPct > 0
                  ? `+${preview.bonusPct}% Bonus`
                  : 'Base Stats'}
            </span>
          </div>
          <div className="w-full h-2 sm:h-1.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-[#b8862e] via-[#e2bc6b] to-[#f9e3a8] transition-all duration-200"
              style={{ width: `${(preview.rank / MAX_TROOP_LEVEL) * 100}%` }}
            />
          </div>
          <div className="text-[12px] sm:text-[10px] font-mono-num text-slate-300 sm:text-slate-400">
            {preview.isPage1
              ? preview.rank > 1
                ? `Rank ${preview.rank} (${getRankForLevel(preview.rank)}): +${preview.totalAttackSpeedBonusPct}% ${isHealer ? 'Heal Rate' : 'Atk Spd'}, +${isHealer ? preview.totalHealBonusPct : preview.totalDamageBonusPct}% ${isHealer ? 'Heal' : 'Dmg'}, +${preview.totalHpBonusPct}% HP`
                : 'Page I ranks grant up to 4.00× speed, 3.00× power, and 2.50× HP at Champion'
              : preview.bonusPct > 0
                ? `Class Mastery Bonus: +${preview.bonusPct}% HP & ${isHealer ? 'Heal' : 'Dmg'} (all deployed units)`
                : 'Permanent class-wide bonuses apply to every deployed soldier'}
          </div>
        </div>

        {/* Core Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-1.5 shrink-0">
          <div className="rounded-[4px] sm:rounded-[3px] bg-[#131823] border border-slate-800/90 px-3 py-2.5 sm:px-2.5 sm:py-1.5">
            <div className="flex items-center gap-1.5 sm:gap-1 text-[12px] sm:text-[10px] text-slate-300 sm:text-slate-400">
              {isHealer ? (
                <Heart className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-emerald-300 shrink-0" />
              ) : (
                <Swords className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-amber-300 shrink-0" />
              )}
              {isHealer ? 'Heal Power' : 'Attack Damage'}
            </div>
            <div className="font-mono-num text-[17px] sm:text-sm font-bold text-[#f4efe6] mt-0.5 sm:mt-0">
              {isHealer ? preview.healAmount : preview.damage}
              {preview.isPage1 && preview.rank > 1 ? (
                <span className="text-[12px] sm:text-[9px] text-emerald-300 ml-1">
                  {preview.damageMult.toFixed(2)}×
                </span>
              ) : null}
            </div>
          </div>
          <div className="rounded-[4px] sm:rounded-[3px] bg-[#131823] border border-slate-800/90 px-3 py-2.5 sm:px-2.5 sm:py-1.5">
            <div className="flex items-center gap-1.5 sm:gap-1 text-[12px] sm:text-[10px] text-slate-300 sm:text-slate-400">
              <Zap className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-sky-300 shrink-0" />
              {isHealer ? 'Heal Rate' : 'Attack Speed'}
            </div>
            <div className="font-mono-num text-[17px] sm:text-sm font-bold text-[#f4efe6] mt-0.5 sm:mt-0">
              {preview.attackSpeed.toFixed(2)} /s
              {preview.isPage1 && preview.rank > 1 ? (
                <span className="text-[12px] sm:text-[9px] text-sky-300 ml-1">
                  {preview.attackSpeedMult.toFixed(2)}×
                </span>
              ) : null}
            </div>
          </div>
          <div className="rounded-[4px] sm:rounded-[3px] bg-[#131823] border border-slate-800/90 px-3 py-2.5 sm:px-2.5 sm:py-1.5">
            <div className="flex items-center gap-1.5 sm:gap-1 text-[12px] sm:text-[10px] text-slate-300 sm:text-slate-400">
              <Crosshair className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-emerald-300 shrink-0" />
              {isHealer ? 'Heal Range' : 'Attack Range'}
            </div>
            <div className="font-mono-num text-[14px] sm:text-xs font-bold text-[#f4efe6] mt-0.5 sm:mt-0">
              {formatRangeLabel(def.attackRange)}
            </div>
          </div>
          <div className="rounded-[4px] sm:rounded-[3px] bg-[#131823] border border-slate-800/90 px-3 py-2.5 sm:px-2.5 sm:py-1.5">
            <div className="flex items-center gap-1.5 sm:gap-1 text-[12px] sm:text-[10px] text-slate-300 sm:text-slate-400">
              <Heart className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-rose-300 shrink-0" />
              Health (HP)
            </div>
            <div className="font-mono-num text-[17px] sm:text-sm font-bold text-[#f4efe6] mt-0.5 sm:mt-0">
              {preview.hp}
              {preview.isPage1 && preview.rank > 1 ? (
                <span className="text-[12px] sm:text-[9px] text-rose-300 ml-1">
                  {preview.hpMult.toFixed(2)}×
                </span>
              ) : null}
              {preview.hasCrownRelic ? (
                <span className="text-[12px] sm:text-[9px] text-emerald-300 ml-1">+6%</span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] sm:text-[10.5px] text-slate-300 rounded-[4px] sm:rounded-none bg-[#111622] sm:bg-transparent border border-slate-800/80 sm:border-0 px-3 py-2 sm:px-0.5 sm:py-0 shrink-0">
          <span>
            {ATTACK_TYPE_LABELS[def.attackType]} Atk · {ARMOR_TYPE_LABELS[def.armorType]} Armor
          </span>
          <span className="font-mono-num text-slate-300 sm:text-slate-400 inline-flex items-center">
            <Shield className="inline w-3.5 h-3.5 sm:w-3 sm:h-3 mr-1 sm:mr-0.5 text-slate-400" />
            {Math.round(def.armor * 100)}% Armor
          </span>
        </div>

        {/* Special Ability & Description */}
        <div className="rounded-[6px] sm:rounded-[4px] bg-[#131823] border border-slate-800/90 p-3.5 sm:p-2.5 shrink-0 space-y-2 sm:space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[15px] sm:text-[11px] font-display font-bold text-[#f1cf82] inline-flex items-center gap-1.5 sm:gap-1 leading-snug sm:truncate">
              <Sparkles className="w-4 h-4 sm:w-3 sm:h-3 shrink-0" />
              {def.specialAbilityName ? def.specialAbilityName : 'Combat Specialty'}
            </span>
            {def.specialAbilityName && (def.specialAttackChargeMax ?? 0) > 0 && (
              <span className="font-mono-num text-[12.5px] sm:text-[10px] font-bold text-rose-300 shrink-0">
                {def.specialAttackChargeMax} hits
              </span>
            )}
          </div>
          <p className="text-[13.5px] sm:text-[10.5px] text-sky-200/95 sm:text-sky-200/90 leading-relaxed sm:leading-snug">
            {def.counterHint}
          </p>
          <p className="text-[14px] sm:text-[11px] text-slate-200 sm:text-slate-300 leading-relaxed">
            {def.description}
          </p>
        </div>

        {/* Page 1 Cumulative Rank 1–5 Scaling Table */}
        {preview.isPage1 ? (
          <div className="mt-auto rounded-[6px] sm:rounded-[4px] bg-[#101520] border border-[#c49a4e]/30 p-3.5 sm:p-2.5 shrink-0">
            <div className="text-[13.5px] sm:text-[10.5px] font-display font-bold text-[#e5c67f] mb-2 sm:mb-1.5">
              Rank 1–5 Progression (Cumulative)
            </div>
            <div className="space-y-1">
              {([1, 2, 3, 4, 5] as const).map((r) => {
                const mult = PAGE_1_RANK_MULTIPLIERS[r];
                const isCurr = r === preview.rank;
                return (
                  <div
                    key={r}
                    className={`flex items-center justify-between text-[12px] sm:text-[10px] font-mono-num px-2 py-1.5 sm:px-2 sm:py-1 rounded-[3px] sm:rounded-[2px] ${
                      isCurr
                        ? 'bg-amber-500/15 text-[#fae0a2] border border-[#e5c67f]/45 font-bold'
                        : 'text-slate-300 sm:text-slate-400'
                    }`}
                  >
                    <span className="font-sans font-semibold min-w-[78px]">
                      R{r} {getRankForLevel(r)}
                    </span>
                    <span className="text-sky-300">{mult.attackSpeedMult.toFixed(2)}× Spd</span>
                    <span className="text-emerald-300">
                      {mult.damageMult.toFixed(2)}× {isHealer ? 'Heal' : 'Dmg'}
                    </span>
                    <span className="text-rose-300">{mult.hpMult.toFixed(2)}× HP</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Class-Wide Progression Summary (Page II & III) */
          <div className="mt-auto rounded-[6px] sm:rounded-[4px] bg-[#111723] border border-[#c49a4e]/30 p-3.5 sm:p-2.5 shrink-0 space-y-1.5 sm:space-y-1">
            <div className="text-[13.5px] sm:text-[11px] font-display font-bold text-[#f1cf82] tracking-[0.03em] sm:tracking-[0.04em]">
              Class-Wide Progression
            </div>
            <p className="text-[13px] sm:text-[10.5px] text-slate-300 leading-relaxed sm:leading-snug">
              This troop deploys with its permanent class rank bonuses and active campaign relics.
              Units are not lost from your roster when defeated in battle.
            </p>
          </div>
        )}

        {onCloseDrawer && (
          <button
            type="button"
            onClick={onCloseDrawer}
            className="sm:hidden bc-menu-btn min-h-[48px] w-full rounded-[4px] font-display text-[14px] font-bold tracking-[0.08em] flex items-center justify-center shrink-0 mt-1 cursor-pointer"
          >
            BACK TO ROSTER
          </button>
        )}
      </div>
    );
  };

  // Docked Mobile/Tablet summary bar info
  const activeIsSkeleton = activeId === 'skeleton_warrior';
  const activeSummaryName = getShortCardName(activeId);
  const activeSummaryMeta = activeIsSkeleton
    ? `Summon · ${activeSkeletonTier.damage} Dmg · ${activeSkeletonTier.hp} HP`
    : (() => {
        const prev = getTroopBarracksPreviewStats(progress, activeId);
        const healerUnit = activeId === 'healer' || activeId === 'holy_staff';
        const val = healerUnit ? `+${prev.healAmount} Heal` : `${prev.damage} Dmg`;
        return `Rank ${prev.rank} · ${val} · ${prev.attackSpeed.toFixed(2)}/s`;
      })();

  const gridColumnsClass =
    page === 3
      ? 'bc-vanguard-grid-p3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5 lg:grid-rows-4 xl:grid-rows-3'
      : 'bc-vanguard-grid-p12 sm:grid-cols-4 lg:grid-cols-4 lg:grid-rows-3';

  return (
    <div className="flex flex-col gap-2 sm:gap-2.5 min-h-0 flex-1 overflow-hidden">
      {/* === MOBILE-ONLY (< 640px) PAGE NAVIGATION BAR === */}
      <div className="sm:hidden flex flex-col gap-1 shrink-0">
        <div
          role="tablist"
          aria-label="Vanguard Pages"
          className="grid grid-cols-3 gap-1.5 w-full"
        >
          {([1, 2, 3] as VanguardPage[]).map((p) => {
            const active = page === p;
            const meta = PAGE_META[p];
            const countUnit = p === 3 ? 'units' : 'troops';
            return (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectPage(p)}
                className={`min-h-[46px] px-1.5 py-1 rounded-[4px] border flex flex-col items-center justify-center leading-tight transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-[#a87729] to-[#5e4012] border-[#f4d489] text-[#fff8e6] shadow-[0_0_16px_rgba(218,168,72,0.28)]'
                    : 'bg-[#121722] hover:bg-[#1a2232] border-[#333c4e] text-slate-200'
                }`}
              >
                <span className="font-display text-[13.5px] font-bold tracking-[0.02em] whitespace-nowrap">
                  {meta.label}
                </span>
                <span
                  className={`font-sans text-[12px] font-medium mt-0.5 whitespace-nowrap ${
                    active ? 'text-[#fae4ae]' : 'text-slate-400'
                  }`}
                >
                  {meta.troops.length} {countUnit}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 bg-[#101520]/85 border border-[#c49a4e]/20 rounded-[4px] px-1 py-0.5">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => handleSelectPage((Math.max(1, page - 1) as VanguardPage))}
            aria-label="Previous Vanguard page"
            className={`min-h-[36px] min-w-[44px] flex items-center justify-center rounded-[3px] border transition-colors shrink-0 ${
              page === 1
                ? 'bg-[#0e121a] border-slate-800/70 text-slate-600 cursor-not-allowed'
                : 'bg-[#151b28] hover:bg-[#1e2638] border-[#c49a4e]/40 text-[#e6be72] cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-[12px] font-medium text-[#e4d5b3] text-center leading-tight px-1">
            {pageMeta.subtitle}
          </span>

          <button
            type="button"
            disabled={page === 3}
            onClick={() => handleSelectPage((Math.min(3, page + 1) as VanguardPage))}
            aria-label="Next Vanguard page"
            className={`min-h-[36px] min-w-[44px] flex items-center justify-center rounded-[3px] border transition-colors shrink-0 ${
              page === 3
                ? 'bg-[#0e121a] border-slate-800/70 text-slate-600 cursor-not-allowed'
                : 'bg-[#151b28] hover:bg-[#1e2638] border-[#c49a4e]/40 text-[#e6be72] cursor-pointer'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* === TABLET & DESKTOP (>= 640px) PAGE NAVIGATION BAR — preserved verbatim === */}
      <div className="hidden sm:flex items-center justify-between gap-2 shrink-0 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => handleSelectPage((Math.max(1, page - 1) as VanguardPage))}
            aria-label="Previous Vanguard page"
            className={`min-h-[40px] min-w-[38px] flex items-center justify-center rounded-[3px] border transition-colors shrink-0 ${
              page === 1
                ? 'bg-[#0e121a] border-slate-800/70 text-slate-600 cursor-not-allowed'
                : 'bg-[#151b28] hover:bg-[#1e2638] border-[#c49a4e]/35 text-[#e6be72] cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            role="tablist"
            aria-label="Vanguard Pages"
            className="grid grid-cols-3 gap-1.5 flex-1 max-w-lg"
          >
            {([1, 2, 3] as VanguardPage[]).map((p) => {
              const active = page === p;
              const meta = PAGE_META[p];
              return (
                <button
                  key={p}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectPage(p)}
                  className={`min-h-[40px] px-2 sm:px-3 rounded-[3px] border font-display text-xs sm:text-[13px] font-bold tracking-[0.08em] flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-[#9c6f27] to-[#5e4012] border-[#f0ce82] text-[#fff6df] shadow-[0_0_16px_rgba(218,168,72,0.22)]'
                      : 'bg-[#121722] hover:bg-[#1a2232] border-[#333c4e] hover:border-[#b9934c]/60 text-slate-300'
                  }`}
                >
                  <span>{meta.label.toUpperCase()}</span>
                  <span
                    className={`font-mono-num text-[10.5px] font-semibold ${
                      active ? 'text-[#f8e0a4]' : 'text-slate-400'
                    }`}
                  >
                    ({meta.troops.length})
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={page === 3}
            onClick={() => handleSelectPage((Math.min(3, page + 1) as VanguardPage))}
            aria-label="Next Vanguard page"
            className={`min-h-[40px] min-w-[38px] flex items-center justify-center rounded-[3px] border transition-colors shrink-0 ${
              page === 3
                ? 'bg-[#0e121a] border-slate-800/70 text-slate-600 cursor-not-allowed'
                : 'bg-[#151b28] hover:bg-[#1e2638] border-[#c49a4e]/35 text-[#e6be72] cursor-pointer'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <span className="hidden md:inline text-[11px] font-medium text-[#d8caa9]/85 whitespace-nowrap shrink-0">
          {pageMeta.subtitle}
        </span>
      </div>

      {/* === GALLERY + SIDE DETAILS PANEL === */}
      <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_328px] xl:grid-cols-[minmax(0,1fr)_360px] gap-2.5 sm:gap-3 overflow-hidden">
        {/* LEFT: RESPONSIVE CHARACTER PORTRAIT GALLERY */}
        <div
          className={`grid ${gridColumnsClass} gap-2.5 flex-1 min-h-0 overflow-y-auto lg:overflow-hidden pr-0.5 pb-1.5 sm:pb-0 content-start lg:content-stretch`}
        >
          {pageTroops.map((id) => {
            const isSkeleton = id === 'skeleton_warrior';
            const selected = id === activeId;
            const rank = isSkeleton ? necromancerClassLevel : progress.troopLevels[id] ?? 1;
            const name = getShortCardName(id);

            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => handleSelectCard(id)}
                className={`group relative rounded-[6px] sm:rounded-[4px] border overflow-hidden flex flex-col text-left transition-all duration-150 cursor-pointer min-h-[188px] sm:min-h-[132px] lg:min-h-0 ${
                  selected
                    ? 'bg-gradient-to-b from-[#2a2319] to-[#131722] border-[#f4d489] shadow-[0_0_20px_rgba(224,178,82,0.34),inset_0_0_12px_rgba(224,178,82,0.14)] ring-1 ring-[#f3d896]/70 sm:ring-[#f3d896]/55'
                    : isSkeleton
                      ? 'bg-[#101820] border-teal-700/50 hover:border-teal-400/75 hover:bg-[#132028]'
                      : 'bg-[#121722] border-[#2c3343] hover:border-[#b9934c]/65 hover:bg-[#182030]'
                }`}
              >
                {/* Portrait Canvas */}
                <div className="relative h-[116px] sm:h-auto sm:flex-1 sm:min-h-[82px] lg:min-h-0 w-full overflow-hidden shrink-0 sm:shrink">
                  <TroopPortrait
                    troopId={id}
                    label={`${name} portrait`}
                    className="w-full h-full transition-transform duration-150 group-hover:scale-[1.04]"
                  />

                  {/* Subtle corner level / unlock indicator */}
                  <span
                    className={`absolute top-1.5 right-1.5 px-2 py-1 sm:px-1.5 sm:py-0.5 rounded-[3px] sm:rounded-[2px] text-[12px] sm:text-[9.5px] font-mono-num font-bold leading-none border ${
                      isSkeleton
                        ? 'bg-[#071314]/90 border-teal-400/50 text-teal-200'
                        : selected
                          ? 'bg-[#1e1709]/92 border-[#f0cf82]/70 text-[#fae0a2]'
                          : 'bg-[#0b0f17]/88 border-slate-700/80 text-slate-100 sm:text-slate-200'
                    }`}
                  >
                    {isSkeleton ? `SMN` : `R${rank}`}
                  </span>

                  {/* Subtle bottom gold bar accent on selected card */}
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[3px] sm:h-[2px]"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, #f4d68c 50%, transparent 100%)',
                      }}
                    />
                  )}
                </div>

                {/* Card Footer: Name + Status */}
                <div
                  className={`flex-1 sm:flex-none sm:shrink-0 flex flex-col justify-between px-2 py-2 sm:px-2 sm:py-1.5 border-t ${
                    selected
                      ? 'bg-[#1c1a15]/95 border-[#d6ab56]/45 sm:border-[#d6ab56]/40'
                      : 'bg-[#0d111a]/95 border-slate-800/80'
                  }`}
                >
                  <div
                    className={`w-full min-w-0 font-display text-[13.5px] min-[370px]:text-[15px] sm:text-[11.5px] font-bold leading-[1.2] sm:leading-tight tracking-[0.01em] sm:tracking-normal whitespace-normal sm:whitespace-nowrap sm:truncate break-words min-h-[2.4em] sm:min-h-0 flex items-center sm:block ${
                      selected ? 'text-[#fff3d2]' : 'text-[#f0e7d5] sm:text-[#eae1d0]'
                    }`}
                  >
                    {name}
                  </div>
                  <div className="mt-1.5 sm:mt-0.5 flex items-center justify-between gap-1 text-[12px] sm:text-[9.5px] leading-tight sm:leading-none">
                    <span
                      className={
                        isSkeleton
                          ? 'text-teal-300 font-medium'
                          : 'text-emerald-300/95 sm:text-emerald-300/90 font-medium'
                      }
                    >
                      {isSkeleton ? 'Summon' : 'Unlocked'}
                    </span>
                    <span className="font-mono-num text-slate-300 sm:text-slate-400">
                      {`Lv.${rank}/${MAX_TROOP_LEVEL}`}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* RIGHT (DESKTOP): PERSISTENT DETAILS SIDE PANEL */}
        <aside
          aria-label="Selected Troop Details"
          className="hidden lg:flex flex-col min-h-0 h-full overflow-y-auto pr-0.5 rounded-[4px] bg-[#0e121b]/95 border border-[#c49a4e]/35 p-3 shadow-[inset_0_1px_0_rgba(255,232,182,0.08)]"
        >
          {renderDetailsContent()}
        </aside>

        {/* MOBILE & TABLET (< lg): COMPACT DOCKED INSPECTION BAR */}
        <div className="lg:hidden shrink-0 rounded-[6px] sm:rounded-[4px] bg-[#101520]/96 border border-[#c49a4e]/50 sm:border-[#c49a4e]/45 px-2.5 py-2.5 sm:py-2 flex items-center justify-between gap-2.5 shadow-lg">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-[52px] h-[52px] sm:w-11 sm:h-11 rounded-[4px] sm:rounded-[3px] overflow-hidden border border-[#c49a4e]/50 sm:border-[#c49a4e]/45 bg-[#090d14] shrink-0">
              <TroopPortrait troopId={activeId} label={`${activeSummaryName} icon`} className="w-full h-full" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-[15px] sm:text-sm font-bold text-[#fff2cf] leading-tight line-clamp-1 sm:truncate">
                {activeSummaryName}
              </div>
              <div className="text-[12.5px] sm:text-[10.5px] font-mono-num text-slate-200 sm:text-slate-300 mt-0.5 sm:mt-0 truncate">
                {activeSummaryMeta}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.play('menu_open');
              setMobileDrawerOpen(true);
            }}
            className="bc-menu-btn bc-menu-btn-primary min-h-[46px] sm:min-h-[40px] px-4 sm:px-3.5 rounded-[4px] sm:rounded-[3px] font-display text-[13px] sm:text-[11px] font-bold tracking-[0.06em] sm:tracking-[0.08em] inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <span>DETAILS</span>
            <ChevronUp className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>
      </div>

      {/* MOBILE / TABLET EXPANDABLE DETAILS DRAWER */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeSummaryName} details`}
          onClick={() => setMobileDrawerOpen(false)}
          className="lg:hidden fixed inset-0 z-40 flex items-end justify-center bg-[#04060b]/82 backdrop-blur-xs pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bc-panel-frame bc-mobile-scroll w-full max-w-lg sm:max-w-md max-h-[92dvh] sm:max-h-[86dvh] rounded-[8px] sm:rounded-[6px] p-4 sm:p-3.5 overflow-y-auto bc-menu-enter"
          >
            {renderDetailsContent(() => setMobileDrawerOpen(false))}
          </div>
        </div>
      )}
    </div>
  );
};
