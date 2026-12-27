import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  HelpCircle,
  Home,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { BattleStats } from '../game/types';

interface PauseMenuOverlayProps {
  open: boolean;
  stageNumber: number;
  stageName: string;
  stats: BattleStats;
  isExternalModalOpen?: boolean;
  onResumeBattle: () => void;
  onRestartBattle: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onReturnToMenu: () => void;
}

type ConfirmAction = 'restart' | 'menu' | null;

function formatElapsed(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

const PauseCrest: React.FC = () => (
  <svg
    viewBox="0 0 48 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="w-8 h-7 sm:w-9 sm:h-8 [@media(max-height:500px)]:hidden drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]"
  >
    <defs>
      <linearGradient id="bcPauseGold" x1="24" y1="2" x2="24" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fcf0cf" />
        <stop offset="52%" stopColor="#d4aa5a" />
        <stop offset="100%" stopColor="#8a6528" />
      </linearGradient>
    </defs>
    <path d="M2 22H13M35 22H46" stroke="url(#bcPauseGold)" strokeWidth="1.2" strokeOpacity="0.5" />
    <path
      d="M24 3L36 8V21C36 30.8 29.8 37.4 24 41C18.2 37.4 12 30.8 12 21V8L24 3Z"
      fill="rgba(12,16,24,0.9)"
      stroke="url(#bcPauseGold)"
      strokeWidth="1.6"
    />
    {/* Crisp pause pillars inside shield */}
    <rect x="19" y="14.5" width="3.2" height="14" rx="0.8" fill="url(#bcPauseGold)" />
    <rect x="25.8" y="14.5" width="3.2" height="14" rx="0.8" fill="url(#bcPauseGold)" />
  </svg>
);

const ButtonDiamond: React.FC<{ primary?: boolean }> = ({ primary = false }) => (
  <span
    aria-hidden="true"
    className={`inline-block w-1.5 h-1.5 rotate-45 shrink-0 transition-colors ${
      primary ? 'bg-[#f6dd9c] shadow-[0_0_8px_rgba(246,221,156,0.75)]' : 'bg-[#b38942]/45'
    }`}
  />
);

export const PauseMenuOverlay: React.FC<PauseMenuOverlayProps> = ({
  open,
  stageNumber,
  stageName,
  stats,
  isExternalModalOpen = false,
  onResumeBattle,
  onRestartBattle,
  onOpenSettings,
  onOpenHowToPlay,
  onReturnToMenu,
}) => {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(open);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  // Smooth open/close transition while keeping battlefield immediately responsive on resume
  useEffect(() => {
    if (open) {
      setRendered(true);
      setConfirmAction(null);
      const raf = requestAnimationFrame(() => {
        setVisible(true);
      });
      return () => cancelAnimationFrame(raf);
    }

    setVisible(false);
    setConfirmAction(null);
    const timeout = window.setTimeout(() => {
      setRendered(false);
    }, 180);
    return () => window.clearTimeout(timeout);
  }, [open]);

  // Escape cancels confirmation dialog before letting App resume battle
  useEffect(() => {
    if (!open || !confirmAction || isExternalModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        soundEngine.unlock();
        soundEngine.play('ui_click');
        setConfirmAction(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, confirmAction, isExternalModalOpen]);

  if (!rendered) return null;

  const hasActiveProgress =
    stats.elapsedTime > 1 || stats.playerDeployedCount > 0 || stats.enemiesDefeated > 0;

  const handleRestartClick = () => {
    soundEngine.unlock();
    if (hasActiveProgress) {
      soundEngine.play('ui_click');
      setConfirmAction('restart');
    } else {
      onRestartBattle();
    }
  };

  const handleReturnClick = () => {
    soundEngine.unlock();
    if (hasActiveProgress) {
      soundEngine.play('ui_click');
      setConfirmAction('menu');
    } else {
      onReturnToMenu();
    }
  };

  const menuActions: {
    id: string;
    label: string;
    icon: React.ReactNode;
    primary?: boolean;
    subtle?: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'resume',
      label: 'RESUME BATTLE',
      icon: <Play className="w-4 h-4 fill-current shrink-0" />,
      primary: true,
      onClick: onResumeBattle,
    },
    {
      id: 'restart',
      label: 'RESTART BATTLE',
      icon: <RotateCcw className="w-4 h-4 shrink-0 text-[#e6be72]" />,
      onClick: handleRestartClick,
    },
    {
      id: 'settings',
      label: 'SETTINGS',
      icon: <SlidersHorizontal className="w-4 h-4 shrink-0 text-[#e6be72]" />,
      onClick: onOpenSettings,
    },
    {
      id: 'howto',
      label: 'HOW TO PLAY',
      icon: <HelpCircle className="w-4 h-4 shrink-0 text-[#e6be72]" />,
      onClick: onOpenHowToPlay,
    },
    {
      id: 'menu',
      label: 'RETURN TO MAIN MENU',
      icon: <Home className="w-4 h-4 shrink-0 text-[#c9b796]" />,
      subtle: true,
      onClick: handleReturnClick,
    },
  ];

  return (
    <div
      role={open ? 'dialog' : undefined}
      aria-modal={open ? 'true' : undefined}
      aria-labelledby="bc-pause-heading"
      aria-hidden={!open}
      className={`fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 bg-[#060910]/58 backdrop-blur-[3px] transition-opacity duration-200 ease-out ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`bc-panel-frame relative w-full max-w-[344px] sm:max-w-[392px] rounded-[6px] p-5 sm:p-6 [@media(max-height:500px)]:p-3.5 flex flex-col gap-3.5 [@media(max-height:500px)]:gap-2 transition-all duration-200 ease-out ${
          visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-[0.97]'
        }`}
      >
        {/* Subtle inner hairline border frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[5px] rounded-[3px] border border-[#d4aa5a]/16"
        />

        {/* Corner filigree accents */}
        <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-[#e3c072]/55" />
        <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-[#e3c072]/55" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-[#e3c072]/55" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-[#e3c072]/55" />

        {/* Header */}
        <header className="relative flex flex-col items-center text-center gap-1 [@media(max-height:500px)]:gap-0.5">
          <PauseCrest />
          <h2
            id="bc-pause-heading"
            className="font-display bc-title-gold text-[1.7rem] sm:text-[2rem] [@media(max-height:500px)]:text-2xl font-extrabold tracking-[0.2em] leading-none pl-[0.2em]"
          >
            PAUSED
          </h2>
          <div
            aria-hidden="true"
            className="mt-1.5 [@media(max-height:500px)]:mt-1 w-40 h-px"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(220, 178, 96, 0.72) 50%, transparent 100%)',
            }}
          />
          <p className="mt-1 text-xs sm:text-[13px] font-medium text-[#dfd3bc]/90 tracking-[0.02em] truncate max-w-full">
            Level {stageNumber} · {stageName}
          </p>
          {hasActiveProgress && (
            <p className="text-[11px] font-mono-num text-slate-400">
              Wave {Math.max(1, stats.waveNumber)} · {formatElapsed(stats.elapsedTime)}
            </p>
          )}
        </header>

        {/* Main 5 Pause Buttons */}
        {!confirmAction && (
          <nav
            aria-label="Pause Menu"
            className="relative flex flex-col gap-2 sm:gap-2.5 [@media(max-height:500px)]:gap-1.5 pt-1"
          >
            {menuActions.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={action.onClick}
                className={`bc-menu-btn ${
                  action.primary ? 'bc-menu-btn-primary' : ''
                } w-full ${
                  action.primary
                    ? 'min-h-[50px] sm:min-h-[54px] [@media(max-height:500px)]:min-h-[42px]'
                    : 'min-h-[46px] sm:min-h-[48px] [@media(max-height:500px)]:min-h-[38px]'
                } px-4 rounded-[3px] flex items-center justify-between gap-2.5 cursor-pointer whitespace-nowrap`}
              >
                <ButtonDiamond primary={action.primary} />
                <span
                  className={`inline-flex items-center justify-center gap-2 font-display font-bold tracking-[0.12em] ${
                    action.primary
                      ? 'text-[13.5px] sm:text-[15px] text-[#fff6df]'
                      : action.subtle
                        ? 'text-[12px] sm:text-[12.5px] text-[#dfd4be]'
                        : 'text-[12.5px] sm:text-[13.5px] text-[#efe6d4]'
                  }`}
                >
                  {action.icon}
                  <span>{action.label}</span>
                </span>
                <ButtonDiamond primary={action.primary} />
              </button>
            ))}
          </nav>
        )}

        {/* Confirmation View for Restart Battle / Return to Main Menu */}
        {confirmAction && (
          <div className="relative flex flex-col gap-3 pt-1 text-center">
            <div className="rounded-[4px] bg-[#161a24] border border-amber-500/35 px-3.5 py-3 flex flex-col items-center gap-1.5">
              <AlertTriangle className="w-5 h-5 text-amber-300" />
              <h3 className="font-display text-sm sm:text-base font-bold tracking-[0.06em] text-[#fae3ac]">
                {confirmAction === 'restart'
                  ? `Restart Level ${stageNumber}?`
                  : 'Return to Main Menu?'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {confirmAction === 'restart'
                  ? 'Your current battle progress will be discarded and the level will begin again from the start.'
                  : 'Leaving now will discard this active battle. Your saved progression remains safe.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.play('ui_click');
                  setConfirmAction(null);
                }}
                className="bc-menu-btn min-h-[46px] px-3 rounded-[3px] font-display text-xs font-bold tracking-[0.1em] cursor-pointer whitespace-nowrap"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmAction === 'restart') {
                    onRestartBattle();
                  } else {
                    onReturnToMenu();
                  }
                }}
                className="min-h-[46px] px-3 rounded-[3px] border border-rose-400/70 bg-gradient-to-b from-[#7a232e] to-[#4a131a] hover:from-[#962a37] hover:to-[#5e1922] text-[#ffe9ec] font-display text-xs font-bold tracking-[0.08em] shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {confirmAction === 'restart' ? 'RESTART' : 'LEAVE'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
