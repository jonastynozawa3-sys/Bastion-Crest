import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Castle,
  ChevronDown,
  ChevronUp,
  ChevronsDownUp,
  ChevronsUpDown,
  Compass,
  Crown,
  Flame,
  Layers,
  Pause,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Volume2,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  ARCHER_TURRET_CONFIG,
  COMMAND_ENERGY_CONFIG,
  FORTRESS_BASE_STATS,
  PAGE_1_TROOP_ORDER,
  PAGE_2_TROOP_ORDER,
  PAGE_3_TROOP_ORDER,
} from '../game/config';
import { TOTAL_LEVELS } from '../game/stages';
import {
  ALL_SYNERGY_DEFINITIONS,
  BASIC_SYNERGY_DEFINITIONS,
  ECONOMIC_SYNERGY_DEFINITIONS,
  PAGE1_SYNERGY_DEFINITIONS,
  PAGE2_SYNERGY_DEFINITIONS,
  PAGE3_SYNERGY_DEFINITIONS,
  SPECIAL_SYNERGY_DEFINITIONS,
  UTILITY_SYNERGY_DEFINITIONS,
} from '../game/synergies/definitions';
import { BARRACKS_BONUS_PER_RANK, MAX_TROOP_LEVEL } from '../game/troopProgression';

export interface HowToPlayGuideProps {
  /** Label shown on the top and bottom navigation return button */
  backLabel: string;
  /** Called when player taps Back / Return */
  onBack: () => void;
  /** Opens the full interactive Synergy Guide modal */
  onOpenSynergyGuide: () => void;
}

type SectionId =
  | 'start'
  | 'energy'
  | 'controls'
  | 'troops'
  | 'synergies'
  | 'progression'
  | 'waves'
  | 'defense'
  | 'bosses'
  | 'audio';

const ALL_SECTION_IDS: readonly SectionId[] = [
  'start',
  'energy',
  'controls',
  'troops',
  'synergies',
  'progression',
  'waves',
  'defense',
  'bosses',
  'audio',
];

const INITIAL_OPEN: ReadonlySet<SectionId> = new Set<SectionId>(['start', 'energy']);

const BOSS_LIST: readonly { level: number; name: string }[] = [
  { level: 2, name: 'The Ashen Hound' },
  { level: 4, name: 'The Iron Juggernaut' },
  { level: 6, name: 'The Thornbound Matriarch' },
  { level: 8, name: 'The Brood Queen' },
  { level: 10, name: 'The Oathbreaker' },
  { level: 12, name: 'The Grave King' },
  { level: 14, name: 'The Hollow Reaper' },
  { level: 16, name: 'The Abyssal Tyrant' },
  { level: 18, name: 'The Storm Wyrm' },
  { level: 20, name: 'Sovereign of the Black Gate' },
];

const RELIC_LIST: readonly { level: number; name: string }[] = [
  { level: 4, name: 'Legionbreaker Crest' },
  { level: 8, name: 'Wildheart Banner' },
  { level: 12, name: 'Sunfire Ward' },
  { level: 20, name: 'Stormforged Crown' },
];

interface GuideSectionProps {
  id: SectionId;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accentClass: string;
  open: boolean;
  onToggle: (id: SectionId) => void;
  children: React.ReactNode;
}

const GuideSection: React.FC<GuideSectionProps> = ({
  id,
  title,
  subtitle,
  icon,
  accentClass,
  open,
  onToggle,
  children,
}) => {
  return (
    <section
      aria-labelledby={`htp-head-${id}`}
      className={`rounded-[8px] border transition-colors overflow-hidden ${
        open
          ? 'bg-[#131926] border-[#c49a4e]/45 shadow-[0_6px_22px_rgba(0,0,0,0.38)]'
          : 'bg-[#101520] border-[#283144]'
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-expanded={open}
        aria-controls={`htp-panel-${id}`}
        className="touch-manipulation w-full min-h-[60px] px-3.5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer active:bg-[#1b2436] transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-[6px] border flex items-center justify-center shrink-0 ${accentClass}`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <h3
              id={`htp-head-${id}`}
              className="font-display text-[15px] font-bold tracking-[0.03em] text-[#f5ecd7] leading-snug break-words"
            >
              {title}
            </h3>
            <p className="text-[12.5px] text-slate-400 leading-snug mt-0.5 break-words">
              {subtitle}
            </p>
          </div>
        </div>
        <span className="w-8 h-8 rounded-[5px] bg-[#182030] border border-slate-700/80 flex items-center justify-center text-[#e6c47a] shrink-0">
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {open && (
        <div
          id={`htp-panel-${id}`}
          className="px-3.5 pb-4 pt-1 border-t border-[#c49a4e]/15 space-y-3 text-[14px] leading-[1.6] text-slate-200/95"
        >
          {children}
        </div>
      )}
    </section>
  );
};

interface StatPillProps {
  label: string;
  value: string;
  tone?: 'gold' | 'sky' | 'emerald' | 'rose' | 'slate';
}

const StatBox: React.FC<StatPillProps> = ({ label, value, tone = 'gold' }) => {
  const valueTone =
    tone === 'sky'
      ? 'text-sky-300'
      : tone === 'emerald'
        ? 'text-emerald-300'
        : tone === 'rose'
          ? 'text-rose-300'
          : tone === 'slate'
            ? 'text-slate-100'
            : 'text-[#f4d68c]';

  return (
    <div className="rounded-[6px] bg-[#0c1019] border border-slate-800/90 px-2.5 py-2 min-w-0">
      <div className="text-[12px] text-slate-400 leading-tight">{label}</div>
      <div className={`font-mono-num text-[15px] font-bold mt-0.5 leading-tight break-words ${valueTone}`}>
        {value}
      </div>
    </div>
  );
};

/**
 * Single mobile-first How to Play / Instructions experience for Bastioncrest.
 * Shared by both the Main Menu and the Pause Menu so every player sees one
 * unified, accurate, up-to-date fantasy strategy guide designed for phones in
 * both portrait and landscape orientations.
 */
export const HowToPlayGuide: React.FC<HowToPlayGuideProps> = ({
  backLabel,
  onBack,
  onOpenSynergyGuide,
}) => {
  const [openSections, setOpenSections] = useState<Set<SectionId>>(
    () => new Set(INITIAL_OPEN)
  );

  const allExpanded = openSections.size === ALL_SECTION_IDS.length;

  const toggleSection = (id: SectionId) => {
    soundEngine.unlock();
    soundEngine.play('ui_click');
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    soundEngine.unlock();
    soundEngine.play('ui_click');
    if (allExpanded) {
      setOpenSections(new Set(INITIAL_OPEN));
    } else {
      setOpenSections(new Set(ALL_SECTION_IDS));
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#06090f] text-[#f4efe6] overflow-hidden">
      {/* Subtle iron & ambient background vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(196, 154, 78, 0.14) 0%, rgba(9, 13, 21, 0.96) 52%, rgba(5, 7, 12, 1) 100%)',
        }}
      />

      {/* Sticky Safe-Area Top Header */}
      <header className="relative z-10 shrink-0 border-b border-[#c49a4e]/30 bg-[#0d121d]/95 backdrop-blur-sm pt-[max(0.65rem,env(safe-area-inset-top))] pb-2.5 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
        <div className="w-full max-w-[680px] mx-auto flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onBack();
            }}
            className="touch-manipulation bc-menu-btn min-h-[44px] px-3.5 rounded-[5px] flex items-center gap-1.5 font-display text-[13px] font-bold tracking-[0.06em] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#e6be72]" />
            <span>{backLabel}</span>
          </button>

          <div className="text-right min-w-0">
            <h2
              id="how-to-play-title"
              className="font-display text-[19px] font-extrabold tracking-[0.05em] bc-title-gold leading-tight"
            >
              How to Play
            </h2>
            <p className="text-[12px] text-slate-400 leading-tight mt-0.5">
              Field Guide
            </p>
          </div>
        </div>
      </header>

      {/* Smooth Vertical Scroll Area */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto bc-mobile-scroll pt-3.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
        <div className="w-full max-w-[680px] mx-auto flex flex-col gap-3">
          {/* Quick Intro Card */}
          <div className="rounded-[8px] border border-[#c49a4e]/35 bg-[#121826]/95 p-3.5 space-y-3">
            <p className="text-[14px] leading-[1.58] text-slate-200">
              Command your army from <strong className="text-[#f4d68c]">Valorian Bastion</strong>,
              counter incoming enemy waves, build forward defenses, and shatter the enemy Keep across
              all <strong className="text-[#f4efe6]">{TOTAL_LEVELS} campaign levels</strong>.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <StatBox label="Campaign" value={`${TOTAL_LEVELS} Lvls`} tone="gold" />
              <StatBox label="Troops" value="36 Units" tone="sky" />
              <StatBox label="Bosses" value="10 Foes" tone="rose" />
            </div>
          </div>

          {/* Expand / Collapse All Control */}
          <div className="flex items-center justify-between gap-2 px-0.5 pt-0.5">
            <span className="font-display text-[12.5px] font-bold tracking-[0.08em] text-[#d9c494] uppercase">
              Instructions ({ALL_SECTION_IDS.length} Topics)
            </span>
            <button
              type="button"
              onClick={toggleAll}
              className="touch-manipulation min-h-[40px] px-3 rounded-[5px] bg-[#141b2a] hover:bg-[#1d273b] border border-[#c49a4e]/35 text-[12.5px] font-semibold text-[#f1d491] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {allExpanded ? (
                <>
                  <ChevronsDownUp className="w-3.5 h-3.5" />
                  <span>Compact</span>
                </>
              ) : (
                <>
                  <ChevronsUpDown className="w-3.5 h-3.5" />
                  <span>Expand All</span>
                </>
              )}
            </button>
          </div>

          {/* 1. Quick Start & Battle Flow */}
          <GuideSection
            id="start"
            title="1. Quick Start & Battle Flow"
            subtitle="How to begin a level and control battle pacing"
            icon={<Swords className="w-5 h-5" />}
            accentClass="bg-[#c49a4e]/15 border-[#c49a4e]/45 text-[#f2cf82]"
            open={openSections.has('start')}
            onToggle={toggleSection}
          >
            <ol className="space-y-2 list-decimal list-inside marker:text-[#f2cf82] marker:font-bold">
              <li>
                From the Main Menu, tap <strong className="text-[#f4efe6]">Play</strong> to open
                Campaign Levels.
              </li>
              <li>
                Choose any unlocked level to preview its enemy faction, wave count, and boss warning.
              </li>
              <li>
                Tap <strong className="text-[#f4efe6]">Start Battle</strong>. A brief{' '}
                <strong className="font-mono-num text-[#f4d68c]">
                  {COMMAND_ENERGY_CONFIG.COUNTDOWN_SECONDS}s countdown
                </strong>{' '}
                lets you prepare before the first wave arrives.
              </li>
              <li>
                Deploy troops continuously, push across the warpath, and destroy the enemy Keep to
                win and unlock the next level.
              </li>
            </ol>

            <div className="rounded-[6px] bg-[#0c1019] border border-slate-800 px-3 py-2.5 flex items-start gap-2.5">
              <Pause className="w-4 h-4 text-sky-300 shrink-0 mt-1" />
              <p className="text-[13.5px] leading-[1.55] text-slate-300">
                <strong className="text-slate-100">Battle Pace &amp; Pause:</strong> Battles run in
                real time (there is no fast-forward speed toggle). Tap the{' '}
                <strong className="text-slate-100">Pause</strong> button in the top bar anytime to
                freeze the battlefield, restart, adjust audio, or open this guide.
              </p>
            </div>
          </GuideSection>

          {/* 2. Bottom Army Bar & Command Energy */}
          <GuideSection
            id="energy"
            title="2. Bottom Army Bar & Energy"
            subtitle="Deploying troops with Command Energy and cooldowns"
            icon={<Zap className="w-5 h-5" />}
            accentClass="bg-amber-500/15 border-amber-400/45 text-amber-300"
            open={openSections.has('energy')}
            onToggle={toggleSection}
          >
            <p>
              Bastioncrest has <strong className="text-[#f4efe6]">no gold economy</strong>. Every
              troop and turret is deployed solely with{' '}
              <strong className="text-[#f4d68c]">Command Energy</strong> and its own individual
              cooldown timer.
            </p>

            <div className="grid grid-cols-3 gap-2">
              <StatBox
                label="Starts At"
                value={`${COMMAND_ENERGY_CONFIG.STARTING_ENERGY}`}
                tone="gold"
              />
              <StatBox
                label="Max Cap"
                value={`${COMMAND_ENERGY_CONFIG.MAX_ENERGY}`}
                tone="sky"
              />
              <StatBox
                label="Regen"
                value={`+${COMMAND_ENERGY_CONFIG.REGEN_PER_SECOND}/s`}
                tone="emerald"
              />
            </div>

            <ul className="space-y-1.5 list-disc list-inside marker:text-amber-300">
              <li>
                Tap any lit troop card in the bottom army bar to deploy that soldier immediately
                from <strong className="text-[#f4efe6]">Valorian Bastion</strong>.
              </li>
              <li>
                Each class tracks its <strong className="text-[#f4efe6]">own cooldown</strong>, so
                you can alternate between different units without waiting on the entire bar.
              </li>
              <li>
                Use the <strong className="text-[#f4efe6]">Page I / II / III</strong> tabs above
                the army bar to switch across all 36 playable classes mid-battle.
              </li>
            </ul>
          </GuideSection>

          {/* 3. Camera, Turrets & Unit Inspection */}
          <GuideSection
            id="controls"
            title="3. Camera, Turrets & Inspection"
            subtitle="Touch navigation, forward watchtowers, and ally info"
            icon={<Compass className="w-5 h-5" />}
            accentClass="bg-sky-500/15 border-sky-400/45 text-sky-300"
            open={openSections.has('controls')}
            onToggle={toggleSection}
          >
            <ul className="space-y-2 list-disc list-inside marker:text-sky-300">
              <li>
                <strong className="text-[#f4efe6]">Pan the Battlefield:</strong> Swipe left or right
                directly on the battlefield, or drag across the minimap to scout the front.
              </li>
              <li>
                <strong className="text-[#f4efe6]">Auto Camera:</strong> Toggle the camera button to
                automatically follow the frontline clash, or stay free to look wherever you want.
              </li>
              <li>
                <strong className="text-[#f4efe6]">Inspect Any Ally:</strong> Tap a living friendly
                soldier on the road to view their class rank, HP, damage or heal power, range, and
                special ability charge.
              </li>
            </ul>

            <div className="rounded-[6px] bg-[#0c1019] border border-sky-500/25 p-3 space-y-2">
              <div className="font-display text-[14px] font-bold text-sky-200 flex items-center gap-2">
                <Shield className="w-4 h-4 shrink-0" />
                <span>Archer Turret (Forward Defense)</span>
              </div>
              <p className="text-[13.5px] leading-[1.55] text-slate-300">
                Tap the Turret build button, pick a valid spot inside the highlighted forward build
                zone, and confirm placement. Its twin archers fire rapid alternating arrows and help
                trigger structural synergies.
              </p>
              <div className="grid grid-cols-3 gap-2">
                <StatBox
                  label="Cost"
                  value={`${ARCHER_TURRET_CONFIG.energyCost} E`}
                  tone="gold"
                />
                <StatBox
                  label="Cooldown"
                  value={`${ARCHER_TURRET_CONFIG.cooldown}s`}
                  tone="sky"
                />
                <StatBox
                  label="Limit"
                  value={`Max ${ARCHER_TURRET_CONFIG.maxActive}`}
                  tone="emerald"
                />
              </div>
            </div>
          </GuideSection>

          {/* 4. Troop Roles, Pages & Special Abilities */}
          <GuideSection
            id="troops"
            title="4. Troop Pages, Roles & Abilities"
            subtitle="36 playable classes, 18 specials, and armor matchups"
            icon={<Layers className="w-5 h-5" />}
            accentClass="bg-purple-500/15 border-purple-400/45 text-purple-300"
            open={openSections.has('troops')}
            onToggle={toggleSection}
          >
            <div className="space-y-2">
              <div className="rounded-[6px] bg-[#0c1019] border border-slate-800 p-2.5">
                <div className="text-[13px] font-bold text-[#f4d68c]">
                  Page I — Vanguard ({PAGE_1_TROOP_ORDER.length} Classes)
                </div>
                <p className="text-[13px] text-slate-300 mt-0.5 leading-snug">
                  Core frontline fighters, archers, mounted cavalry, assassins, mages, tanks, siege
                  engines, and healers.
                </p>
              </div>
              <div className="rounded-[6px] bg-[#0c1019] border border-slate-800 p-2.5">
                <div className="text-[13px] font-bold text-sky-300">
                  Page II — Specialists &amp; Magic ({PAGE_2_TROOP_ORDER.length} Classes)
                </div>
                <p className="text-[13px] text-slate-300 mt-0.5 leading-snug">
                  Berserkers, polearm halberdiers, agile duelists, frost/crossbow specialists,
                  elemental casters, rooting druids, and Battle Support (War Cry banner buff).
                </p>
              </div>
              <div className="rounded-[6px] bg-[#0c1019] border border-slate-800 p-2.5">
                <div className="text-[13px] font-bold text-purple-300">
                  Page III — Albion Specialists ({PAGE_3_TROOP_ORDER.length} Classes)
                </div>
                <p className="text-[13px] text-slate-300 mt-0.5 leading-snug">
                  Elite champions including Hammer Warrior, Whispering Bow Ranger, Paladin,
                  Executioner, Kingmaker, Necromancer, Ice Mage, Stone Golem (Earthquake Smash),
                  Holy Tank (Divine Fortress), and Fire Siege (Flamebreaker ~2.5× total vs buildings).
                </p>
              </div>
            </div>

            <p className="text-[13.5px] text-slate-300">
              <strong className="text-[#f4efe6]">Special Abilities:</strong> 18 classes wield
              signature combat specials—such as cleaves, arrow volleys, shields, War Cry, Divine
              Fortress, Earthquake Smash, stuns, or heals. They charge automatically through attacks
              or cooldowns and trigger right in battle. Browse exact details for every unit inside{' '}
              <strong className="text-[#f4efe6]">Vanguard</strong>.
            </p>

            <div className="space-y-1.5">
              <div className="font-display text-[13.5px] font-bold text-[#f4d68c]">
                Attack vs. Armor Counters
              </div>
              <div className="grid grid-cols-2 gap-2 text-[12.5px] leading-snug">
                <div className="rounded-[6px] bg-[#0c1019] border border-slate-800 p-2.5">
                  <div className="font-bold text-slate-100">Normal</div>
                  <div className="text-emerald-300">Strong vs Light (+15%)</div>
                  <div className="text-rose-300">Weak vs Heavy / Keep</div>
                </div>
                <div className="rounded-[6px] bg-[#0c1019] border border-slate-800 p-2.5">
                  <div className="font-bold text-sky-200">Piercing</div>
                  <div className="text-emerald-300">Strong vs Light (+30%)</div>
                  <div className="text-rose-300">Weak vs Heavy / Keep</div>
                </div>
                <div className="rounded-[6px] bg-[#0c1019] border border-slate-800 p-2.5">
                  <div className="font-bold text-purple-200">Magic</div>
                  <div className="text-emerald-300">Strong vs Heavy (+32%)</div>
                  <div className="text-rose-300">Weak vs Fortified</div>
                </div>
                <div className="rounded-[6px] bg-[#0c1019] border border-slate-800 p-2.5">
                  <div className="font-bold text-amber-200">Siege</div>
                  <div className="text-emerald-300">Strong vs Keep (+35%)</div>
                  <div className="text-rose-300">Weak vs Light / Med</div>
                </div>
              </div>
            </div>
          </GuideSection>

          {/* 5. Army Synergies & Thresholds */}
          <GuideSection
            id="synergies"
            title="5. Army Synergies & Thresholds"
            subtitle={`${ALL_SYNERGY_DEFINITIONS.length} synergies across 7 categories (Tiers I–III)`}
            icon={<Sparkles className="w-5 h-5" />}
            accentClass="bg-amber-500/15 border-[#d4aa5a]/45 text-[#f4d68c]"
            open={openSections.has('synergies')}
            onToggle={toggleSection}
          >
            <p>
              Pairing specific <strong className="text-[#f4efe6]">living allies</strong> on the
              battlefield activates passive combat bonuses, stronger Command Energy recovery, and
              reduced deployment costs. Synergies scale through{' '}
              <strong className="text-[#f4d68c]">Tier I, Tier II, and Tier III</strong> as you field
              more matching troops.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <StatBox label="Basic" value={`${BASIC_SYNERGY_DEFINITIONS.length}`} tone="gold" />
              <StatBox
                label="Economic"
                value={`${ECONOMIC_SYNERGY_DEFINITIONS.length}`}
                tone="emerald"
              />
              <StatBox label="Utility" value={`${UTILITY_SYNERGY_DEFINITIONS.length}`} tone="sky" />
              <StatBox
                label="Special Combos"
                value={`${SPECIAL_SYNERGY_DEFINITIONS.length}`}
                tone="rose"
              />
              <StatBox
                label="Page 1"
                value={`${PAGE1_SYNERGY_DEFINITIONS.length}`}
                tone="sky"
              />
              <StatBox
                label="Page 2"
                value={`${PAGE2_SYNERGY_DEFINITIONS.length}`}
                tone="rose"
              />
              <StatBox
                label="Page 3"
                value={`${PAGE3_SYNERGY_DEFINITIONS.length}`}
                tone="gold"
              />
            </div>

            <div className="rounded-[6px] bg-[#0c1019] border border-[#c49a4e]/25 p-3 space-y-1 text-[13px] leading-snug">
              <div className="font-bold text-[#f4d68c]">Example: Infantry Synergy</div>
              <div className="text-slate-300">
                <strong className="text-slate-100">Tier I:</strong> 2 Swordsmen + 1 Spearman
              </div>
              <div className="text-slate-300">
                <strong className="text-slate-100">Tier II:</strong> 3 Swordsmen + 2 Spearmen
              </div>
              <div className="text-slate-300">
                <strong className="text-slate-100">Tier III:</strong> 4 Swordsmen + 3 Spearmen
              </div>
              <div className="text-slate-400 pt-1">
                If a required ally falls, that synergy drops immediately until replaced.
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenSynergyGuide();
              }}
              className="touch-manipulation bc-menu-btn min-h-[46px] w-full px-4 rounded-[5px] font-display text-[13px] font-bold tracking-[0.06em] flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#f1cf82]" />
              <span>BROWSE ALL {ALL_SYNERGY_DEFINITIONS.length} SYNERGIES</span>
            </button>
          </GuideSection>

          {/* 6. Class-Wide Troop Progression & Upgrades */}
          <GuideSection
            id="progression"
            title="6. Class-Wide Progression"
            subtitle={`Permanent class ranks up to Rank ${MAX_TROOP_LEVEL} & campaign relics`}
            icon={<Crown className="w-5 h-5" />}
            accentClass="bg-emerald-500/15 border-emerald-400/45 text-emerald-300"
            open={openSections.has('progression')}
            onToggle={toggleSection}
          >
            <p>
              Every deployed soldier fights with the permanent bonuses of its troop class rather
              than tracking individual soldiers between battles. Fallen troops are never lost from
              your roster.
            </p>

            <ul className="space-y-1.5 list-disc list-inside marker:text-emerald-300">
              <li>
                <strong className="text-[#f4efe6]">Class Rank Bonus:</strong> Each troop class
                keeps its rank from <strong className="font-mono-num">Rank 1</strong> to{' '}
                <strong className="font-mono-num">Rank {MAX_TROOP_LEVEL}</strong>. Page I troops
                scale up to <strong className="font-mono-num">4.00×</strong> speed,{' '}
                <strong className="font-mono-num">3.00×</strong> damage/heal, and{' '}
                <strong className="font-mono-num">2.50×</strong> HP at Champion; Page II–III retain{' '}
                <strong className="font-mono-num">+{Math.round(BARRACKS_BONUS_PER_RANK * 100)}%</strong>{' '}
                bonus HP and Damage/Heal per rank above Rank 1.
              </li>
              <li>
                <strong className="text-[#f4efe6]">Fortress &amp; Relics:</strong> Clearing campaign
                levels earns Iron Ingots, Arcane Shards, troop fragments, fortress upgrades, and
                powerful relics such as the <strong className="text-emerald-300">Stormforged Crown</strong>.
              </li>
              <li>
                <strong className="text-[#f4efe6]">Summoned Skeletons:</strong> Temporary Necromancer
                summons scale with your Necromancer&apos;s class rank and fade once their duration
                expires.
              </li>
            </ul>
          </GuideSection>

          {/* 7. Enemy Waves & Continuous Reinforcements */}
          <GuideSection
            id="waves"
            title="7. Waves & Reinforcements"
            subtitle="Ongoing enemy assaults and campaign rank scaling"
            icon={<Flame className="w-5 h-5" />}
            accentClass="bg-orange-500/15 border-orange-400/45 text-orange-300"
            open={openSections.has('waves')}
            onToggle={toggleSection}
          >
            <ul className="space-y-2 list-disc list-inside marker:text-orange-300">
              <li>
                Every campaign level launches <strong className="text-[#f4efe6]">3 scheduled waves</strong>{' '}
                drawn from that stage&apos;s enemy faction: <em>Iron Legion</em>,{' '}
                <em>Wild Horde</em>, <em>Undead</em>, or <em>Arcane Order</em>.
              </li>
              <li>
                <strong className="text-[#f4efe6]">Continuous Reinforcements:</strong> Once the final
                scheduled wave finishes, enemy reinforcements (<strong className="font-mono-num text-orange-300">REINF</strong>)
                keep marching automatically until you destroy the enemy Keep or your bastion falls.
              </li>
              <li>
                <strong className="text-[#f4efe6]">Progressive Enemy Strength:</strong> As you
                advance from Level 1 to Level 20, enemies climb from{' '}
                <strong className="text-slate-100">Rank 1 (Basic)</strong> all the way to{' '}
                <strong className="text-rose-300">Rank 10 (Apex)</strong> with smarter mixes and
                stronger formations.
              </li>
            </ul>
          </GuideSection>

          {/* 8. Castle Defense & Winning Battles */}
          <GuideSection
            id="defense"
            title="8. Castle Defense & Victory"
            subtitle="Fortress HP rules, ballista defense, and Warded Keeps"
            icon={<Castle className="w-5 h-5" />}
            accentClass="bg-sky-500/15 border-sky-400/45 text-sky-300"
            open={openSections.has('defense')}
            onToggle={toggleSection}
          >
            <p>
              Bastioncrest does <strong className="text-[#f4efe6]">not</strong> use player lives.
              Each battle is decided solely by <strong className="text-[#f4d68c]">Fortress HP</strong>:
            </p>
            <ul className="space-y-1.5 list-disc list-inside marker:text-sky-300">
              <li>
                <strong className="text-[#f4efe6]">Your Bastion:</strong>{' '}
                <strong className="font-mono-num text-slate-100">
                  {FORTRESS_BASE_STATS.PLAYER.name}
                </strong>{' '}
                starts at{' '}
                <strong className="font-mono-num text-emerald-300">
                  {FORTRESS_BASE_STATS.PLAYER.maxHp} base HP
                </strong>{' '}
                (boosted by fortress upgrades and relics) and fires defensive ballista bolts at
                approaching enemies. If it falls to 0 HP, the battle is lost.
              </li>
              <li>
                <strong className="text-[#f4efe6]">Enemy Keep:</strong> Break down the enemy Keep
                to 0 HP to achieve Victory immediately and halt enemy reinforcements.
              </li>
              <li>
                <strong className="text-[#f4efe6]">Warded Keep (Boss Levels):</strong> On boss
                stages, the enemy Keep is shielded by a dark ward until that level&apos;s boss is
                slain—defeat the boss first to expose the Keep!
              </li>
            </ul>
          </GuideSection>

          {/* 9. Boss Encounters & Campaign Progression */}
          <GuideSection
            id="bosses"
            title="9. Bosses & Campaign Progress"
            subtitle="10 unique bosses, unlocking levels, and 4 Relics"
            icon={<Skull className="w-5 h-5" />}
            accentClass="bg-rose-500/15 border-rose-400/45 text-rose-300"
            open={openSections.has('bosses')}
            onToggle={toggleSection}
          >
            <p>
              Every even-numbered stage unleashes a unique boss with multi-phase attacks, telegraphed
              strikes, and its own battle theme. Watch for ground telegraphs and prepare counters
              before pushing into the enemy Keep.
            </p>

            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-1.5 text-[12.5px]">
              {BOSS_LIST.map((b) => (
                <div
                  key={b.level}
                  className="rounded-[5px] bg-[#0c1019] border border-slate-800 px-2.5 py-2 flex items-center gap-2 min-w-0"
                >
                  <span className="font-mono-num font-bold text-rose-300 shrink-0">
                    Lv.{b.level}
                  </span>
                  <span className="text-slate-200 leading-tight break-words">{b.name}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="font-display text-[13.5px] font-bold text-[#f4d68c]">
                First-Clear Campaign Relics
              </div>
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-1.5 text-[12.5px]">
                {RELIC_LIST.map((r) => (
                  <div
                    key={r.level}
                    className="rounded-[5px] bg-[#0c1019] border border-[#c49a4e]/25 px-2.5 py-2 flex items-center gap-2 min-w-0"
                  >
                    <span className="font-mono-num font-bold text-emerald-300 shrink-0">
                      Lv.{r.level}
                    </span>
                    <span className="text-slate-200 leading-tight break-words">{r.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[13px] text-slate-300">
              Clearing a stage automatically unlocks the next level and saves your campaign
              progress, resources, troop ranks, and relics on your device.
            </p>
          </GuideSection>

          {/* 10. Audio & Settings */}
          <GuideSection
            id="audio"
            title="10. Soundtrack & Audio Controls"
            subtitle="Separate music and SFX controls saved automatically"
            icon={<Volume2 className="w-5 h-5" />}
            accentClass="bg-slate-600/25 border-slate-500/45 text-slate-200"
            open={openSections.has('audio')}
            onToggle={toggleSection}
          >
            <p>
              Open <strong className="text-[#f4efe6]">Settings</strong> from the Main Menu, top
              battle bar, or Pause Menu to adjust <strong className="text-[#f4d68c]">Master</strong>,{' '}
              <strong className="text-[#f4d68c]">Background Music</strong>,{' '}
              <strong className="text-[#f4d68c]">Sound Effects</strong>, and{' '}
              <strong className="text-[#f4d68c]">Interface</strong> volumes separately—or toggle
              Music Mute and SFX Mute independently. Your settings are saved automatically.
            </p>
          </GuideSection>

          {/* Complete Synergy Compendium CTA */}
          <div className="rounded-[8px] bg-[#141a28] border border-[#c49a4e]/40 p-4 flex flex-col gap-3 mt-1">
            <div>
              <div className="font-display text-[15px] font-bold text-[#f4efe6]">
                Complete Synergy Compendium
              </div>
              <p className="text-[13px] text-slate-300 mt-0.5 leading-snug">
                Review exact troop requirements and Tier I–III bonuses for all{' '}
                {ALL_SYNERGY_DEFINITIONS.length} synergies.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onOpenSynergyGuide();
              }}
              className="touch-manipulation bc-menu-btn bc-menu-btn-primary min-h-[48px] w-full px-5 rounded-[5px] font-display font-bold tracking-[0.08em] text-[13.5px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>OPEN SYNERGY GUIDE</span>
            </button>
          </div>

          {/* Bottom Return Button for effortless one-hand reach */}
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onBack();
            }}
            className="touch-manipulation bc-menu-btn min-h-[48px] w-full rounded-[5px] font-display text-[13.5px] font-bold tracking-[0.08em] flex items-center justify-center gap-2 cursor-pointer mt-1"
          >
            <ArrowLeft className="w-4 h-4 text-[#e6be72]" />
            <span>{backLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
