import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Layers,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { ARCHER_TURRET_CONFIG, PLAYER_TROOPS } from '../game/config';
import {
  ALL_SYNERGY_DEFINITIONS,
  BASIC_SYNERGY_DEFINITIONS,
  ECONOMIC_SYNERGY_DEFINITIONS,
  EvaluatedSynergyItem,
  HOW_TO_BUILD_TIPS,
  PAGE1_SYNERGY_DEFINITIONS,
  PAGE2_SYNERGY_DEFINITIONS,
  PAGE3_SYNERGY_DEFINITIONS,
  SPECIAL_SYNERGY_DEFINITIONS,
  SYNERGY_GUIDE_EXAMPLES,
  SYNERGY_GUIDE_INTRO,
  SYNERGY_GUIDE_RULES,
  SynergyCategory,
  SynergyDefinition,
  SynergyId,
  UTILITY_SYNERGY_DEFINITIONS,
} from '../game/synergies';
import { ConstructionStructureId, TroopId } from '../game/types';
import { SynergyIcon } from './SynergyIcon';
import { TroopEmblem, TurretEmblem } from './TroopEmblem';

type GuideSection =
  | 'all'
  | 'rules'
  | 'basic'
  | 'economic'
  | 'utility'
  | 'special'
  | 'page1'
  | 'page2'
  | 'page3'
  | 'tips';

const CATEGORY_TITLES: Record<SynergyCategory, string> = {
  basic: 'Basic Synergy',
  economic: 'Economic Synergy',
  utility: 'Army Utility',
  special: 'Special Combination',
  page1: 'Page 1 Core',
  page2: 'Page 2 Specialized',
  page3: 'Page 3 Elite',
};

const ROMAN_TIERS: Record<1 | 2 | 3, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
};

interface SynergyGuideModalProps {
  open: boolean;
  inBattle: boolean;
  synergies?: EvaluatedSynergyItem[];
  troopCounts?: Record<TroopId, number>;
  structureCounts?: Record<ConstructionStructureId, number>;
  activeCount?: number;
  onClose: () => void;
}

export const SynergyGuideModal: React.FC<SynergyGuideModalProps> = ({
  open,
  inBattle,
  synergies,
  troopCounts,
  structureCounts,
  activeCount = 0,
  onClose,
}) => {
  const [section, setSection] = useState<GuideSection>('all');
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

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

  const evaluatedById = useMemo(() => {
    const map = {} as Partial<Record<SynergyId, EvaluatedSynergyItem>>;
    if (synergies) {
      for (const item of synergies) {
        map[item.id] = item;
      }
    }
    return map;
  }, [synergies]);

  if (!open) return null;

  const allDefs = ALL_SYNERGY_DEFINITIONS;
  const anyCollapsed = allDefs.some((d) => collapsedIds[d.id]);

  const toggleCard = (id: SynergyId) => {
    soundEngine.unlock();
    soundEngine.play('ui_click');
    setCollapsedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const toggleExpandAll = () => {
    soundEngine.unlock();
    soundEngine.play('ui_click');
    if (anyCollapsed) {
      setCollapsedIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const def of allDefs) {
        next[def.id] = true;
      }
      setCollapsedIds(next);
    }
  };

  const showRules = section === 'all' || section === 'rules';
  const showBasic = section === 'all' || section === 'basic';
  const showEconomic = section === 'all' || section === 'economic';
  const showUtility = section === 'all' || section === 'utility';
  const showSpecial = section === 'all' || section === 'special';
  const showPage1 = section === 'all' || section === 'page1';
  const showPage2 = section === 'all' || section === 'page2';
  const showPage3 = section === 'all' || section === 'page3';
  const showTips = section === 'all' || section === 'tips';

  const renderSynergyCard = (def: SynergyDefinition) => {
    const liveItem = inBattle ? evaluatedById[def.id] : undefined;
    const activeTier = liveItem?.activeTier ?? 0;
    const isActive = activeTier > 0;
    const isExpanded = !collapsedIds[def.id];
    const isExact = def.requirementMode === 'exact';

    const cardSurface = isActive
      ? 'bg-[#192234] border-amber-400/60'
      : def.kind === 'special'
        ? 'bg-[#151a27] border-amber-500/25'
        : def.kind === 'economic'
          ? 'bg-[#161a24] border-yellow-500/20'
          : def.kind === 'utility'
            ? 'bg-[#131b24] border-emerald-500/20'
            : 'bg-[#141a25] border-slate-800';

    return (
      <article
        key={def.id}
        className={`rounded-xl border transition-colors ${cardSurface}`}
      >
        <button
          type="button"
          onClick={() => toggleCard(def.id)}
          aria-expanded={isExpanded}
          className="w-full text-left px-3.5 py-3 flex items-start justify-between gap-3 cursor-pointer hover:bg-white/[0.02] rounded-xl transition-colors"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <SynergyIcon
                synergyId={def.id}
                statusState={liveItem?.statusState ?? 'active'}
                className="w-6 h-6 shrink-0"
              />
              <h4 className="font-display text-sm sm:text-base font-bold text-[#f4efe6]">
                {def.name}
              </h4>
              <span
                className="text-[11px] font-semibold"
                style={{ color: def.accentColor }}
              >
                {CATEGORY_TITLES[def.kind]}
              </span>
              {inBattle && (
                <span
                  className={`font-mono-num text-[11px] font-bold ${
                    isActive ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  · {isActive ? `Active (Tier ${ROMAN_TIERS[activeTier as 1 | 2 | 3]})` : 'Inactive'}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-300/90 mt-1 leading-relaxed">
              {def.guideDescription}
            </p>

            {/* Qualifying Structures & Troops Strip */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
              {(def.qualifyingStructures ?? []).map((sid) => {
                const liveCount = structureCounts?.[sid] ?? 0;
                const structMeta = liveItem?.structureProgress.find((sp) => sp.structureId === sid);
                const target = structMeta?.target ?? 0;
                return (
                  <div
                    key={sid}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-200"
                  >
                    <TurretEmblem className="w-5 h-5 shrink-0" />
                    <span className="font-medium">{ARCHER_TURRET_CONFIG.name}</span>
                    {inBattle && (
                      <span
                        className={`font-mono-num text-[11px] font-semibold ${
                          liveCount > 0 ? 'text-amber-300' : 'text-slate-500'
                        }`}
                      >
                        {isExact && target > 0 ? `${liveCount}/${target}` : `×${liveCount}`}
                      </span>
                    )}
                  </div>
                );
              })}
              {def.qualifyingTroops.map((tid) => {
                const liveCount = troopCounts?.[tid] ?? 0;
                const troopMeta = liveItem?.troopProgress.find((tp) => tp.troopId === tid);
                const target = troopMeta?.target ?? 0;
                return (
                  <div
                    key={tid}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-200"
                  >
                    <TroopEmblem troopId={tid} className="w-5 h-5 shrink-0" />
                    <span className="font-medium">{PLAYER_TROOPS[tid].name}</span>
                    {inBattle && (
                      <span
                        className={`font-mono-num text-[11px] font-semibold ${
                          liveCount > 0 ? 'text-amber-300' : 'text-slate-500'
                        }`}
                      >
                        {isExact && target > 0 ? `${liveCount}/${target}` : `×${liveCount}`}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <span className="min-h-[32px] min-w-[32px] flex items-center justify-center text-slate-400 shrink-0 mt-0.5">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {isExpanded && (
          <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-800/80 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>
                Applies to: <strong className="text-slate-200 font-semibold">{def.affectedLabel}</strong>
              </span>
              {!isExact && (
                <span className="font-mono-num text-slate-400">
                  Total living qualifying units
                </span>
              )}
            </div>

            {/* Tier Rows */}
            <div className="grid grid-cols-1 gap-1.5">
              {def.tiers.map((tierDef) => {
                const isCurrentTier = inBattle && activeTier === tierDef.tier;
                const requirementSummary = isExact
                  ? [
                      ...(tierDef.structureRequirements ?? []).map(
                        (sr) => `${sr.count} ${ARCHER_TURRET_CONFIG.name}`
                      ),
                      ...tierDef.requirements.map(
                        (r) => `${r.count} ${PLAYER_TROOPS[r.troopId].name}`
                      ),
                    ].join(' + ')
                  : tierDef.label;

                return (
                  <div
                    key={tierDef.tier}
                    className={`rounded-lg border px-2.5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs ${
                      isCurrentTier
                        ? 'bg-emerald-950/35 border-emerald-400/50 text-slate-100'
                        : 'bg-[#0e131c]/85 border-slate-800/90 text-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                      <span
                        className={`font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                          isCurrentTier
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-amber-300'
                        }`}
                      >
                        Tier {ROMAN_TIERS[tierDef.tier]}
                      </span>
                      <span className="font-mono-num font-semibold text-slate-100">
                        {requirementSummary}
                      </span>
                      {isCurrentTier && (
                        <span className="text-[11px] font-bold text-emerald-300 shrink-0">
                          · Active
                        </span>
                      )}
                    </div>
                    <span className="text-slate-300 sm:text-right leading-snug">
                      {tierDef.guideDetail}
                    </span>
                  </div>
                );
              })}
            </div>

            {def.mechanicNote && (
              <p className="text-[11.5px] text-amber-200/85 leading-relaxed pt-0.5">
                Note: {def.mechanicNote}
              </p>
            )}
          </div>
        )}
      </article>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="synergy-guide-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/75 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92dvh] rounded-2xl bg-[#111622] border border-amber-500/35 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <header className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 bg-[#151b29] flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="synergy-guide-title"
                className="font-display text-lg sm:text-2xl font-extrabold text-[#f4efe6] tracking-tight"
              >
                Synergy Guide
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                {inBattle
                  ? `Live Battlefield Reference · ${activeCount} Active ${
                      activeCount === 1 ? 'Synergy' : 'Synergies'
                    } · Only living deployed units & turrets count`
                  : `Complete ${allDefs.length}-Synergy Compendium · Basic, Economic, Utility, Special, Page 1, Page 2 & Page 3`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Synergy Guide"
            className="touch-manipulation min-h-[44px] min-w-[44px] px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Close</span>
          </button>
        </header>

        {/* Section Filter & Expand Toolbar */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-slate-800/90 bg-[#0e131d] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                { id: 'all', label: `All (${allDefs.length})` },
                { id: 'rules', label: 'Rules' },
                { id: 'basic', label: `Basic (${BASIC_SYNERGY_DEFINITIONS.length})` },
                { id: 'economic', label: `Economic (${ECONOMIC_SYNERGY_DEFINITIONS.length})` },
                { id: 'utility', label: `Utility (${UTILITY_SYNERGY_DEFINITIONS.length})` },
                { id: 'special', label: `Special (${SPECIAL_SYNERGY_DEFINITIONS.length})` },
                { id: 'page1', label: `Page 1 (${PAGE1_SYNERGY_DEFINITIONS.length})` },
                { id: 'page2', label: `Page 2 (${PAGE2_SYNERGY_DEFINITIONS.length})` },
                { id: 'page3', label: `Page 3 (${PAGE3_SYNERGY_DEFINITIONS.length})` },
                { id: 'tips', label: 'Tips' },
              ] as { id: GuideSection; label: string }[]
            ).map((tab) => {
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.play('ui_click');
                    setSection(tab.id);
                  }}
                  className={`touch-manipulation min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {(showBasic || showEconomic || showUtility || showSpecial || showPage1 || showPage2 || showPage3) && (
            <button
              type="button"
              onClick={toggleExpandAll}
              className="touch-manipulation min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {anyCollapsed ? 'Expand All Tiers' : 'Collapse All'}
            </button>
          )}
        </div>

        {/* Scrollable Reference Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 space-y-6">
          {/* SECTION 1: INTRODUCTION, CORE RULES & EXAMPLES */}
          {showRules && (
            <section aria-labelledby="guide-overview-heading" className="space-y-4">
              <div className="rounded-xl bg-[#161c2b] border border-amber-500/25 p-4">
                <h3
                  id="guide-overview-heading"
                  className="font-display text-base sm:text-lg font-bold text-amber-300 flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>What Are Synergies?</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#f4efe6]/90 mt-1.5 leading-relaxed">
                  {SYNERGY_GUIDE_INTRO}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
                <div className="lg:col-span-3 rounded-xl bg-[#141a26] border border-slate-800 p-4">
                  <h4 className="font-display text-sm sm:text-base font-bold text-[#f4efe6] mb-2.5 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>Core Battlefield Rules</span>
                  </h4>
                  <ol className="space-y-1.5 text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                    {SYNERGY_GUIDE_RULES.map((rule, idx) => (
                      <li key={rule} className="flex items-start gap-2">
                        <span className="font-mono-num text-amber-300 font-bold shrink-0">
                          {idx + 1}.
                        </span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="lg:col-span-2 rounded-xl bg-[#141a26] border border-slate-800 p-4 flex flex-col gap-3">
                  <h4 className="font-display text-sm sm:text-base font-bold text-[#f4efe6] flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Examples</span>
                  </h4>
                  {SYNERGY_GUIDE_EXAMPLES.map((ex) => (
                    <div
                      key={ex.title}
                      className="rounded-lg bg-[#0f141e] border border-slate-800/90 p-3 space-y-1"
                    >
                      <div className="text-[11px] font-semibold text-amber-300">
                        {ex.title}
                      </div>
                      <div className="font-mono-num text-xs font-bold text-slate-100">
                        {ex.composition}
                      </div>
                      <p className="text-xs text-slate-300 leading-snug">{ex.outcome}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 2: BASIC TROOP SYNERGIES (8) */}
          {showBasic && (
            <section aria-labelledby="guide-basic-heading" className="space-y-3">
              <div className="border-b border-slate-800 pb-2">
                <h3
                  id="guide-basic-heading"
                  className="font-display text-base sm:text-lg font-bold text-sky-300"
                >
                  Basic Troop Synergies ({BASIC_SYNERGY_DEFINITIONS.length})
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Activated by deploying enough living troops from the same battlefield role.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {BASIC_SYNERGY_DEFINITIONS.map(renderSynergyCard)}
              </div>
            </section>
          )}

          {/* SECTION 3: ECONOMIC SYNERGIES (8) */}
          {showEconomic && (
            <section aria-labelledby="guide-economic-heading" className="space-y-3">
              <div className="border-b border-yellow-500/25 pb-2">
                <h3
                  id="guide-economic-heading"
                  className="font-display text-base sm:text-lg font-bold text-yellow-300"
                >
                  Economic Synergies ({ECONOMIC_SYNERGY_DEFINITIONS.length})
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Boost Command Energy flow, deployment discounts, cooldown efficiency, and non-repeatable victory bonuses.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ECONOMIC_SYNERGY_DEFINITIONS.map(renderSynergyCard)}
              </div>
            </section>
          )}

          {/* SECTION 4: ARMY UTILITY SYNERGIES (10) */}
          {showUtility && (
            <section aria-labelledby="guide-utility-heading" className="space-y-3">
              <div className="border-b border-emerald-500/25 pb-2">
                <h3
                  id="guide-utility-heading"
                  className="font-display text-base sm:text-lg font-bold text-emerald-300"
                >
                  Army Utility Synergies ({UTILITY_SYNERGY_DEFINITIONS.length})
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Provide tactical battlefield advantages including attack and march speed, cooldown reduction, healing efficiency, siege engineering, energy capacity, and formation defense.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {UTILITY_SYNERGY_DEFINITIONS.map(renderSynergyCard)}
              </div>
            </section>
          )}

          {/* SECTION 5: SPECIAL COMBINATION SYNERGIES (10) */}
          {showSpecial && (
            <section aria-labelledby="guide-special-heading" className="space-y-3">
              <div className="border-b border-amber-500/25 pb-2">
                <h3
                  id="guide-special-heading"
                  className="font-display text-base sm:text-lg font-bold text-amber-300"
                >
                  Special Combination Synergies ({SPECIAL_SYNERGY_DEFINITIONS.length})
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Activated when all listed troop types and required structures are deployed and active together at the required counts.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SPECIAL_SYNERGY_DEFINITIONS.map(renderSynergyCard)}
              </div>
            </section>
          )}

          {/* SECTION 5B: PAGE 1 CORE SYNERGIES (7) */}
          {showPage1 && (
            <section aria-labelledby="guide-page1-heading" className="space-y-3">
              <div className="border-b border-cyan-500/25 pb-2">
                <h3
                  id="guide-page1-heading"
                  className="font-display text-base sm:text-lg font-bold text-cyan-300"
                >
                  Page 1 Core Synergies ({PAGE1_SYNERGY_DEFINITIONS.length})
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Exclusive passive formations built strictly from Page 1 troops — no Page 2 or Page 3 troops required.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PAGE1_SYNERGY_DEFINITIONS.map(renderSynergyCard)}
              </div>
            </section>
          )}

          {/* SECTION 6: PAGE 2 SPECIALIZED SYNERGIES (20) */}
          {showPage2 && (
            <section aria-labelledby="guide-page2-heading" className="space-y-3">
              <div className="border-b border-rose-500/25 pb-2">
                <h3
                  id="guide-page2-heading"
                  className="font-display text-base sm:text-lg font-bold text-rose-300"
                >
                  Page 2 Specialized Synergies ({PAGE2_SYNERGY_DEFINITIONS.length})
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Exclusive combinations built strictly from Page 2 Specialized troops — no Page 1 or Page 3 troops required.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PAGE2_SYNERGY_DEFINITIONS.map(renderSynergyCard)}
              </div>
            </section>
          )}

          {/* SECTION 7: PAGE 3 ELITE SYNERGIES (20) */}
          {showPage3 && (
            <section aria-labelledby="guide-page3-heading" className="space-y-3">
              <div className="border-b border-violet-500/25 pb-2">
                <h3
                  id="guide-page3-heading"
                  className="font-display text-base sm:text-lg font-bold text-violet-300"
                >
                  Page 3 Elite Synergies ({PAGE3_SYNERGY_DEFINITIONS.length})
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Exclusive combinations built strictly from Page 3 Elite troops — no Page 1 or Page 2 troops required.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PAGE3_SYNERGY_DEFINITIONS.map(renderSynergyCard)}
              </div>
            </section>
          )}

          {/* SECTION 4: HOW TO BUILD SYNERGIES */}
          {showTips && (
            <section aria-labelledby="guide-tips-heading" className="space-y-3 pb-2">
              <div className="border-b border-slate-800 pb-2">
                <h3
                  id="guide-tips-heading"
                  className="font-display text-base sm:text-lg font-bold text-emerald-300 flex items-center gap-2"
                >
                  <Swords className="w-4 h-4 shrink-0" />
                  <span>How to Build Synergies</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Practical tips for planning balanced armies and protecting key combinations.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {HOW_TO_BUILD_TIPS.map((tip, idx) => (
                  <div
                    key={tip.title}
                    className="rounded-xl bg-[#141a26] border border-slate-800 p-3.5 space-y-1.5"
                  >
                    <h4 className="font-display text-sm font-bold text-[#f4efe6]">
                      <span className="font-mono-num text-amber-300 mr-1.5">
                        0{idx + 1}.
                      </span>
                      {tip.title}
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{tip.summary}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <footer className="px-4 sm:px-6 py-2.5 border-t border-slate-800 bg-[#151b29] flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] sm:text-xs text-slate-400 truncate">
            {inBattle
              ? 'Live counts update automatically as troops deploy or fall.'
              : 'All bonus numbers match live battlefield combat rules.'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="touch-manipulation min-h-[42px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
          >
            Back to {inBattle ? 'Battle' : 'Menu'}
          </button>
        </footer>
      </div>
    </div>
  );
};
