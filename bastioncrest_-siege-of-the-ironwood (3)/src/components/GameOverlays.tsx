import React from 'react';
import {
  ArrowRight,
  Crown,
  Home,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { COMMAND_ENERGY_CONFIG, PLAYER_TROOPS } from '../game/config';
import { isLevelUnlocked } from '../game/progress';
import { getStageById, TOTAL_LEVELS } from '../game/stages';
import { SYNERGY_BALANCE } from '../game/synergies';
import {
  BattleOutcomeSummary,
  BattleRewardOutcome,
  BattleStats,
  GamePhase,
  PlayerProgress,
  TroopId,
} from '../game/types';
import { MainMenuScreen, MenuView } from './MainMenuScreen';
import { PauseMenuOverlay } from './PauseMenuOverlay';

interface GameOverlaysProps {
  phase: GamePhase;
  selectedStageId: string;
  countdownTimer: number;
  stats: BattleStats;
  rewardOutcome: BattleRewardOutcome | null;
  battleOutcome: BattleOutcomeSummary | null;
  progress: PlayerProgress;
  muted: boolean;
  onSelectStage: (stageId: string) => void;
  onStartBattle: () => void;
  onContinueNextLevel: () => void;
  onManageArmyAfterBattle: (selectUnlockedNext: boolean) => void;
  onResumeBattle: () => void;
  onRestartBattle: () => void;
  onReturnToMenu: () => void;
  onToggleMute: () => void;
  onOpenAudioSettings: () => void;
  onOpenHowToPlay: () => void;
  onOpenSynergyGuide: () => void;
  onMenuViewChange?: (view: MenuView) => void;
  isExternalModalOpen?: boolean;
}

function formatDuration(seconds: number): string {
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export const GameOverlays: React.FC<GameOverlaysProps> = ({
  phase,
  selectedStageId,
  countdownTimer,
  stats,
  rewardOutcome,
  battleOutcome,
  progress,
  muted,
  onSelectStage,
  onStartBattle,
  onContinueNextLevel,
  onManageArmyAfterBattle,
  onResumeBattle,
  onRestartBattle,
  onReturnToMenu,
  onToggleMute,
  onOpenAudioSettings,
  onOpenHowToPlay,
  onOpenSynergyGuide,
  onMenuViewChange,
  isExternalModalOpen = false,
}) => {
  const activeStage = getStageById(selectedStageId);

  if (phase === 'BATTLE' || phase === 'PAUSED') {
    return (
      <PauseMenuOverlay
        open={phase === 'PAUSED'}
        stageNumber={activeStage.stageNumber}
        stageName={activeStage.name}
        stats={stats}
        isExternalModalOpen={isExternalModalOpen}
        onResumeBattle={onResumeBattle}
        onRestartBattle={onRestartBattle}
        onOpenSettings={onOpenAudioSettings}
        onOpenHowToPlay={onOpenHowToPlay}
        onReturnToMenu={onReturnToMenu}
      />
    );
  }

  if (phase === 'COUNTDOWN') {
    const countNum = Math.max(1, Math.ceil(countdownTimer));
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] pointer-events-none">
        <div className="text-center px-6 py-5 rounded-2xl bg-[#11151f]/88 border border-amber-500/35 shadow-2xl">
          <p className="text-xs sm:text-sm font-semibold text-amber-200/90 mb-0.5">
            Level {activeStage.stageNumber}: {activeStage.name} · {activeStage.factionName}
          </p>
          <p className="text-xs text-slate-300 mb-2">
            Command Energy: {COMMAND_ENERGY_CONFIG.STARTING_ENERGY} (+{COMMAND_ENERGY_CONFIG.REGEN_PER_SECOND}/s) · Prepare Your Vanguard
          </p>
          <p className="font-display text-5xl sm:text-7xl font-extrabold text-amber-300 font-mono-num">
            {countNum}
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'MENU') {
    return (
      <MainMenuScreen
        selectedStageId={selectedStageId}
        progress={progress}
        muted={muted}
        isExternalModalOpen={isExternalModalOpen}
        onSelectStage={onSelectStage}
        onStartBattle={onStartBattle}
        onToggleMute={onToggleMute}
        onOpenAudioSettings={onOpenAudioSettings}
        onOpenSynergyGuide={onOpenSynergyGuide}
        onMenuViewChange={onMenuViewChange}
      />
    );
  }



  const isVictory = phase === 'VICTORY';
  const nextLevelNum = Math.min(TOTAL_LEVELS, activeStage.stageNumber + 1);
  const canContinueNext =
    isVictory &&
    activeStage.stageNumber < TOTAL_LEVELS &&
    isLevelUnlocked(progress, nextLevelNum);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div
        className={`w-full max-w-xl rounded-2xl bg-[#121722] border shadow-2xl p-5 sm:p-6 flex flex-col gap-3.5 text-center my-auto max-h-[92dvh] ${
          isVictory ? 'border-amber-400/50' : 'border-rose-500/40'
        }`}
      >
        {/* Result Banner */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
              isVictory
                ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-400'
            }`}
          >
            {isVictory ? <Trophy className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
          </div>
          <h2
            className={`font-display text-2xl sm:text-3xl font-extrabold ${
              isVictory ? 'text-amber-300' : 'text-rose-400'
            }`}
          >
            {isVictory
              ? `Level ${activeStage.stageNumber} Complete!`
              : `Level ${activeStage.stageNumber} Defeat`}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            {isVictory
              ? `${activeStage.factionName} Keep has crumbled at ${activeStage.name}.`
              : `Valorian Bastion fell at ${activeStage.name} — regroup and retry.`}
          </p>

          {isVictory && battleOutcome?.unlockedNextLevel && (
            <div className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-300">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Level {battleOutcome.unlockedNextLevel} Unlocked!</span>
            </div>
          )}
        </div>

        {/* Scrollable Battle Breakdown */}
        <div className="flex flex-col gap-2.5 overflow-y-auto pr-1 min-h-0 text-left">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="rounded-xl bg-[#181f2e] border border-slate-800 p-2.5">
              <div className="text-[11px] text-slate-400">Duration</div>
              <div className="mt-0.5 font-mono-num text-sm font-bold text-slate-100">
                {formatDuration(stats.elapsedTime)}
              </div>
            </div>
            <div className="rounded-xl bg-[#181f2e] border border-slate-800 p-2.5">
              <div className="text-[11px] text-slate-400">Enemies Slain</div>
              <div className="mt-0.5 font-mono-num text-sm font-bold text-emerald-300">
                {stats.enemiesDefeated}
              </div>
            </div>
            <div className="rounded-xl bg-[#181f2e] border border-slate-800 p-2.5">
              <div className="text-[11px] text-slate-400">Units Lost</div>
              <div className="mt-0.5 font-mono-num text-sm font-bold text-rose-300">
                {stats.playerUnitsLost}
              </div>
            </div>
            <div className="rounded-xl bg-[#181f2e] border border-slate-800 p-2.5">
              <div className="text-[11px] text-slate-400">Keep Damage</div>
              <div className="mt-0.5 font-mono-num text-sm font-bold text-sky-300">
                {stats.damageToEnemyFortress}
              </div>
            </div>
          </div>

          {isVictory && rewardOutcome && (
            <div className="rounded-xl bg-[#172030] border border-amber-500/30 p-3 flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                <span>Victory Bonuses Claimed</span>
                {rewardOutcome.isFirstClear && (
                  <span className="text-emerald-300">First-Clear Bonus!</span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono-num text-slate-200">
                <span>+{rewardOutcome.ironIngotsEarned} Iron</span>
                <span className="text-purple-300">+{rewardOutcome.arcaneShardsEarned} Arcane</span>
              </div>
              {(rewardOutcome.synergyIronBonus ||
                rewardOutcome.synergyArcaneBonus ||
                rewardOutcome.unlockedTradeNetworkTier) && (
                <div className="text-[11px] text-emerald-300 font-mono-num">
                  Synergy Bonuses:{' '}
                  {[
                    rewardOutcome.synergyIronBonus
                      ? `+${rewardOutcome.synergyIronBonus} Iron`
                      : null,
                    rewardOutcome.synergyArcaneBonus
                      ? `+${rewardOutcome.synergyArcaneBonus} Arcane`
                      : null,
                    rewardOutcome.unlockedTradeNetworkTier
                      ? `Trade Network T${rewardOutcome.unlockedTradeNetworkTier} (+${SYNERGY_BALANCE.trade_network.nextStartEnergy[rewardOutcome.unlockedTradeNetworkTier - 1]} Next Start Energy)`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}
              <div className="text-xs text-sky-300">
                Fragments:{' '}
                {Object.entries(rewardOutcome.fragmentsEarned)
                  .map(([id, amt]) => `${PLAYER_TROOPS[id as TroopId].name} +${amt}`)
                  .join(', ')}
              </div>
              {rewardOutcome.unlockedRelic && (
                <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5 pt-0.5">
                  <Crown className="w-3.5 h-3.5 shrink-0" />
                  Relic Unlocked: {rewardOutcome.unlockedRelic}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1 shrink-0">
          {canContinueNext ? (
            <button
              type="button"
              onClick={onContinueNextLevel}
              className="flex-1 min-h-[46px] rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Continue to Level {nextLevelNum}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestartBattle}
              className="flex-1 min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {isVictory ? `Replay Level ${activeStage.stageNumber}` : `Retry Level ${activeStage.stageNumber}`}
            </button>
          )}

          {canContinueNext && (
            <button
              type="button"
              onClick={onRestartBattle}
              className="min-h-[46px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Replay
            </button>
          )}

          <button
            type="button"
            onClick={() => onManageArmyAfterBattle(canContinueNext)}
            className="flex-1 min-h-[46px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            {canContinueNext ? 'Army & Levels' : 'Levels Menu'}
          </button>
        </div>
      </div>
    </div>
  );
};
