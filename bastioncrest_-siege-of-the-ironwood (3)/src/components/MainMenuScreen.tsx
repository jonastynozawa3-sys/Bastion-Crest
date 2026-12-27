import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Crown,
  Gem,
  Hammer,
  HelpCircle,
  Lock,
  Shield,
  Skull,
  SlidersHorizontal,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import castleDesktop from '../assets/images/bastioncrest_menu_castle_1797618615515.jpg';
import castleMobile from '../assets/images/bastioncrest_menu_mobile_1797618616171.jpg';
import { soundEngine } from '../game/audio';
import { COMMAND_ENERGY_CONFIG } from '../game/config';
import { ENEMY_FACTIONS, ENEMY_UNITS } from '../game/factions';
import { isLevelUnlocked } from '../game/progress';
import { GAME_LEVELS, getStageById, TOTAL_LEVELS } from '../game/stages';
import { SYNERGY_BALANCE } from '../game/synergies';
import { PlayerProgress } from '../game/types';
import { HowToPlayGuide } from './HowToPlayGuide';
import { VanguardGallery } from './VanguardGallery';

export interface MainMenuScreenProps {
  selectedStageId: string;
  progress: PlayerProgress;
  muted: boolean;
  isExternalModalOpen?: boolean;
  onSelectStage: (stageId: string) => void;
  onStartBattle: () => void;
  onToggleMute: () => void;
  onOpenAudioSettings: () => void;
  onOpenSynergyGuide: () => void;
  onMenuViewChange?: (view: MenuView) => void;
}

export type MenuView = 'home' | 'levels' | 'vanguard' | 'howto';

const LEVEL_TIERS = [
  { minLevel: 1, maxLevel: 5, label: 'Levels 1–5 · Borderland Front' },
  { minLevel: 6, maxLevel: 10, label: 'Levels 6–10 · Thornwild & Siege' },
  { minLevel: 11, maxLevel: 15, label: 'Levels 11–15 · Citadel & Necropolis' },
  { minLevel: 16, maxLevel: 20, label: 'Levels 16–20 · Astral Sanctum' },
];

const EMBERS = [
  { left: '8%', bottom: '6%', size: 2.5, delay: '0s', duration: '9.5s', drift: '22px' },
  { left: '16%', bottom: '4%', size: 2, delay: '2.1s', duration: '11s', drift: '-14px' },
  { left: '24%', bottom: '10%', size: 3, delay: '4.4s', duration: '8.5s', drift: '18px' },
  { left: '34%', bottom: '5%', size: 2, delay: '1.2s', duration: '10.2s', drift: '28px' },
  { left: '44%', bottom: '8%', size: 2.5, delay: '6.0s', duration: '9.0s', drift: '-12px' },
  { left: '53%', bottom: '14%', size: 3, delay: '3.2s', duration: '8.2s', drift: '16px' },
  { left: '61%', bottom: '18%', size: 2, delay: '5.1s', duration: '11.4s', drift: '-20px' },
  { left: '69%', bottom: '24%', size: 2.5, delay: '0.8s', duration: '7.8s', drift: '24px' },
  { left: '76%', bottom: '20%', size: 2, delay: '4.0s', duration: '9.8s', drift: '-16px' },
  { left: '84%', bottom: '28%', size: 3, delay: '2.7s', duration: '8.6s', drift: '14px' },
  { left: '91%', bottom: '16%', size: 2, delay: '6.8s', duration: '10.6s', drift: '-22px' },
  { left: '58%', bottom: '2%', size: 2.5, delay: '7.2s', duration: '12s', drift: '20px' },
  { left: '29%', bottom: '2%', size: 2, delay: '5.5s', duration: '10.8s', drift: '10px' },
  { left: '73%', bottom: '8%', size: 2, delay: '1.8s', duration: '9.2s', drift: '26px' },
];

const HeraldicCrest: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 64 56"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="bcCrestGold" x1="32" y1="2" x2="32" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fcf0cf" />
        <stop offset="52%" stopColor="#d4aa5a" />
        <stop offset="100%" stopColor="#8a6528" />
      </linearGradient>
    </defs>
    {/* Flanking delicate sword/wing lines */}
    <path d="M4 28H20M44 28H60" stroke="url(#bcCrestGold)" strokeWidth="1.2" strokeOpacity="0.55" />
    <circle cx="8" cy="28" r="1.5" fill="url(#bcCrestGold)" fillOpacity="0.7" />
    <circle cx="56" cy="28" r="1.5" fill="url(#bcCrestGold)" fillOpacity="0.7" />
    {/* Outer shield silhouette */}
    <path
      d="M32 4L48 10.5V27C48 39.2 39.5 47.2 32 52C24.5 47.2 16 39.2 16 27V10.5L32 4Z"
      fill="rgba(12,16,24,0.88)"
      stroke="url(#bcCrestGold)"
      strokeWidth="1.8"
    />
    {/* Inner double border */}
    <path
      d="M32 8L44.5 13V26.6C44.5 36.2 38 42.9 32 47.2C26 42.9 19.5 36.2 19.5 26.6V13L32 8Z"
      stroke="url(#bcCrestGold)"
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    {/* Stylized bastion tower */}
    <path
      d="M25 18H28V21H30.5V18H33.5V21H36V18H39V25L37 26.5V37H34.5V31.5C34.5 30.1 33.4 29 32 29C30.6 29 29.5 30.1 29.5 31.5V37H27V26.5L25 25V18Z"
      fill="url(#bcCrestGold)"
    />
  </svg>
);

const CornerDiamond: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    aria-hidden="true"
    className={`inline-block w-1.5 h-1.5 rotate-45 shrink-0 transition-all duration-150 ${
      active
        ? 'bg-[#f6dd9c] scale-110 shadow-[0_0_8px_rgba(246,221,156,0.85)]'
        : 'bg-[#b38942]/45 scale-100'
    }`}
  />
);

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  selectedStageId,
  progress,
  muted,
  isExternalModalOpen = false,
  onSelectStage,
  onStartBattle,
  onToggleMute,
  onOpenAudioSettings,
  onOpenSynergyGuide,
  onMenuViewChange,
}) => {
  const [view, setView] = useState<MenuView>('home');

  useEffect(() => {
    onMenuViewChange?.(view);
  }, [view, onMenuViewChange]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [desktopBgFailed, setDesktopBgFailed] = useState(false);
  const [mobileBgFailed, setMobileBgFailed] = useState(false);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeStage = getStageById(selectedStageId);
  const stageBoss = activeStage.bossId ? ENEMY_UNITS[activeStage.bossId] : null;

  const navItems: {
    id: 'play' | 'vanguard' | 'howto' | 'settings';
    label: string;
    primary?: boolean;
    meta?: string;
    onSelect: () => void;
  }[] = [
    {
      id: 'play',
      label: 'PLAY',
      primary: true,
      onSelect: () => {
        soundEngine.unlock();
        soundEngine.play('menu_open');
        setView('levels');
      },
    },
    {
      id: 'vanguard',
      label: 'VANGUARD',
      onSelect: () => {
        soundEngine.unlock();
        soundEngine.play('menu_open');
        setView('vanguard');
      },
    },
    {
      id: 'howto',
      label: 'HOW TO PLAY',
      onSelect: () => {
        soundEngine.unlock();
        soundEngine.play('menu_open');
        setView('howto');
      },
    },
    {
      id: 'settings',
      label: 'SETTINGS',
      onSelect: () => {
        onOpenAudioSettings();
      },
    },
  ];

  // Keyboard navigation on the title screen + Escape back from sub-panels
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isExternalModalOpen) return;

      if (view !== 'home') {
        if (e.key === 'Escape') {
          e.preventDefault();
          soundEngine.unlock();
          soundEngine.play('menu_close');
          setView('home');
        }
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev + 1) % navItems.length;
          btnRefs.current[next]?.focus();
          soundEngine.unlock();
          soundEngine.play('ui_click');
          return next;
        });
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev - 1 + navItems.length) % navItems.length;
          btnRefs.current[next]?.focus();
          soundEngine.unlock();
          soundEngine.play('ui_click');
          return next;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExternalModalOpen, navItems.length, view]);

  const handleBackToHome = () => {
    soundEngine.unlock();
    soundEngine.play('menu_close');
    setView('home');
  };

  const subViewTitle: Record<Exclude<MenuView, 'home'>, string> = {
    levels: 'Campaign Levels',
    vanguard: 'Vanguard Roster',
    howto: 'How to Play',
  };

  return (
    <div className="fixed inset-0 z-30 overflow-hidden bg-[#080b11] text-[#f4efe6]">
      {/* === 1. CINEMATIC MEDIEVAL CASTLE BACKDROP === */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse at 74% 38%, rgba(196, 134, 48, 0.22) 0%, rgba(19, 25, 38, 0.92) 44%, #070a10 100%)',
        }}
      >
        {!desktopBgFailed && (
          <img
            src={castleDesktop}
            alt="Moonlit medieval fortress citadel rising above misty mountain cliffs with flickering amber braziers"
            referrerPolicy="no-referrer"
            onError={() => setDesktopBgFailed(true)}
            className="hidden md:block absolute inset-0 w-full h-full object-cover object-[68%_42%] bc-castle-drift"
          />
        )}
        {!mobileBgFailed && (
          <img
            src={castleMobile}
            alt="Vertical view of a fortified medieval castle citadel and torchlit stone bridge under storm clouds"
            referrerPolicy="no-referrer"
            onError={() => setMobileBgFailed(true)}
            className="md:hidden absolute inset-0 w-full h-full object-cover object-[50%_42%] bc-castle-drift"
          />
        )}

        {/* Warm flickering torch glow highlights aligned with fortress braziers */}
        <div
          className="hidden md:block absolute bc-torch-glow"
          style={{
            right: '14%',
            top: '36%',
            width: '32vw',
            height: '28vw',
            borderRadius: '9999px',
            background:
              'radial-gradient(circle, rgba(245, 166, 56, 0.24) 0%, rgba(190, 96, 22, 0.08) 46%, transparent 72%)',
          }}
        />
        <div
          className="md:hidden absolute bc-torch-glow"
          style={{
            left: '20%',
            top: '38%',
            width: '62vw',
            height: '38vw',
            borderRadius: '9999px',
            background:
              'radial-gradient(circle, rgba(245, 166, 56, 0.2) 0%, rgba(190, 96, 22, 0.06) 50%, transparent 76%)',
          }}
        />

        {/* Subtle drifting valley fog bands */}
        <div
          className="absolute -left-[15%] right-[-15%] bottom-[-4%] h-[34%] bc-fog-a"
          style={{
            background:
              'radial-gradient(ellipse 65% 58% at 32% 72%, rgba(140, 158, 184, 0.22) 0%, rgba(62, 76, 98, 0.08) 54%, transparent 80%)',
          }}
        />
        <div
          className="absolute -left-[15%] right-[-15%] bottom-[2%] h-[28%] bc-fog-b"
          style={{
            background:
              'radial-gradient(ellipse 55% 52% at 68% 70%, rgba(164, 178, 198, 0.18) 0%, rgba(72, 86, 110, 0.06) 52%, transparent 80%)',
          }}
        />

        {/* Delicate rising amber embers */}
        {EMBERS.map((ember, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#fbbf24] bc-ember"
            style={{
              left: ember.left,
              bottom: ember.bottom,
              width: `${ember.size}px`,
              height: `${ember.size}px`,
              boxShadow: '0 0 8px rgba(245, 158, 11, 0.85)',
              animationDelay: ember.delay,
              animationDuration: ember.duration,
              ['--ember-drift' as string]: ember.drift,
            }}
          />
        ))}

        {/* Directional contrast scrims — preserve unobstructed castle brightness */}
        <div
          className="hidden md:block absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(6, 9, 14, 0.86) 0%, rgba(7, 10, 16, 0.68) 32%, rgba(7, 10, 16, 0.18) 56%, rgba(6, 9, 14, 0.26) 100%)',
          }}
        />
        <div
          className="md:hidden absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6, 9, 14, 0.82) 0%, rgba(7, 10, 16, 0.22) 28%, rgba(7, 10, 16, 0.08) 52%, rgba(6, 9, 14, 0.86) 80%, rgba(6, 9, 14, 0.96) 100%)',
          }}
        />
        {/* Soft vignette edge grounding */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 60% 45%, transparent 45%, rgba(4, 6, 10, 0.62) 100%)',
          }}
        />
      </div>

      {/* === 2. MAIN TITLE VIEW === */}
      {view === 'home' && (
        <div className="bc-mobile-scroll relative z-10 w-full h-dvh overflow-y-auto md:overflow-hidden flex flex-col justify-between gap-8 sm:gap-0 md:justify-start md:items-start pt-[max(3.5rem,calc(env(safe-area-inset-top)+2.75rem))] pb-[max(2rem,calc(env(safe-area-inset-bottom)+1.5rem))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:px-8 sm:pt-8 sm:pb-6 md:pl-[6vw] lg:pl-[7.5vw] md:pt-[7vh] lg:pt-[8.5vh] [@media(max-height:520px)]:pt-4 [@media(max-height:520px)]:pb-4 [@media(max-height:520px)]:gap-3">
          {/* Subtle corner mute control */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
            className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] sm:top-5 sm:right-5 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-sm bg-[#0e121b]/75 hover:bg-[#19202e]/90 border border-[#c49a4e]/35 hover:border-[#e6be72]/75 text-[#dfd3bc] hover:text-[#fff4d6] backdrop-blur-xs transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Logo Header — positioned cleanly in dark sky on mobile, upper-left on desktop */}
          <header className="bc-logo-enter w-full md:w-[340px] lg:w-[388px] flex flex-col items-center md:items-center text-center shrink-0 pt-2 sm:pt-0">
            <HeraldicCrest className="w-14 h-12 sm:w-14 sm:h-12 [@media(max-height:520px)]:w-9 [@media(max-height:520px)]:h-8 mb-2.5 sm:mb-2 [@media(max-height:520px)]:mb-1 drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)]" />
            <h1 className="font-display bc-title-gold font-extrabold tracking-[0.07em] sm:tracking-[0.14em] text-[clamp(1.62rem,8vw,2.4rem)] sm:text-[clamp(2rem,8.4vw,2.75rem)] md:text-[clamp(2.35rem,3.6vw,3.3rem)] [@media(max-height:520px)]:text-[1.75rem] leading-[1.08] sm:leading-[1.06] whitespace-nowrap select-none max-w-full">
              BASTIONCREST
            </h1>
            <div
              aria-hidden="true"
              className="mt-2.5 sm:mt-2 [@media(max-height:520px)]:mt-1 w-44 sm:w-56 md:w-64 h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(220, 178, 96, 0.78) 50%, transparent 100%)',
              }}
            />
          </header>

          {/* Four Primary Navigation Buttons — Exact Required Order */}
          <nav
            aria-label="Main Menu"
            className="bc-menu-enter w-full max-w-[340px] sm:max-w-[320px] md:max-w-[340px] lg:max-w-[368px] mx-auto md:mx-0 md:mt-10 lg:mt-12 [@media(max-height:520px)]:mt-2 flex flex-col gap-3 sm:gap-2.5 md:gap-3 [@media(max-height:520px)]:gap-2 shrink-0 pb-1 sm:pb-0"
            style={{ animationDelay: '90ms' }}
          >
            {navItems.map((item, idx) => {
              const isActive = activeIndex === idx;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    btnRefs.current[idx] = el;
                  }}
                  type="button"
                  data-active={isActive ? 'true' : 'false'}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => {
                    setActiveIndex(idx);
                    item.onSelect();
                  }}
                  className={`bc-menu-btn ${
                    item.primary ? 'bc-menu-btn-primary' : ''
                  } w-full min-h-[54px] sm:min-h-[48px] md:min-h-[52px] [@media(max-height:520px)]:min-h-[42px] px-4 sm:px-5 rounded-[4px] sm:rounded-[3px] grid grid-cols-[1fr_auto_1fr] sm:flex sm:items-center sm:justify-between items-center gap-2 sm:gap-3 cursor-pointer whitespace-nowrap shrink-0 md:hover:translate-x-1 md:data-[active=true]:translate-x-1`}
                >
                  <span className="flex items-center justify-start">
                    <CornerDiamond active={isActive} />
                  </span>
                  <span
                    className={`font-display font-bold tracking-[0.11em] sm:tracking-[0.18em] text-[15px] sm:text-[15px] md:text-[16px] [@media(max-height:520px)]:text-[13.5px] text-center ${
                      item.primary ? 'text-[#fff4d6]' : ''
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="flex items-center justify-end min-w-[6px]">
                    {item.meta ? (
                      <span className="font-mono-num text-[12px] sm:text-[11px] font-bold text-[#f7d88b] mr-1.5">
                        {item.meta}
                      </span>
                    ) : null}
                    <CornerDiamond active={isActive} />
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* === 3. MOBILE-ONLY HOW TO PLAY SCREEN === */}
      {view === 'howto' && (
        <HowToPlayGuide
          backLabel="BACK TO MENU"
          onBack={handleBackToHome}
          onOpenSynergyGuide={onOpenSynergyGuide}
        />
      )}

      {/* === 4. SUB-VIEWS (CAMPAIGN LEVELS, VANGUARD) === */}
      {(view === 'levels' || view === 'vanguard') && (
        <div
          className={`relative z-20 w-full h-dvh flex items-center justify-center bg-[#05070c]/68 backdrop-blur-sm ${
            view === 'vanguard'
              ? 'pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[max(0.4rem,env(safe-area-inset-left))] pr-[max(0.4rem,env(safe-area-inset-right))] sm:p-3.5 md:p-4 overflow-hidden'
              : 'pt-[max(0.625rem,env(safe-area-inset-top))] pb-[max(0.625rem,env(safe-area-inset-bottom))] pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))] sm:p-5 overflow-y-auto'
          }`}
        >
          <div
            className={`bc-panel-frame bc-menu-enter w-full rounded-[6px] flex flex-col my-auto ${
              view === 'vanguard'
                ? 'max-w-[1360px] h-full sm:h-[95dvh] lg:h-[92dvh] p-2.5 sm:p-4 gap-2 sm:gap-2.5 overflow-hidden'
                : 'max-w-4xl p-4 sm:p-5 gap-3.5 max-h-[94dvh]'
            }`}
          >
            {/* Mobile-only (< 640px) crisp stacked sub-view header */}
            <header className="sm:hidden flex flex-col gap-1.5 shrink-0 pb-2 border-b border-[#c49a4e]/25">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleBackToHome}
                  className="bc-menu-btn min-h-[40px] px-3 rounded-[4px] flex items-center gap-1.5 text-[13px] font-display font-bold tracking-[0.06em] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 text-[#e6be72]" />
                  <span>MENU</span>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenAudioSettings}
                    aria-label="Open audio settings"
                    title="Settings"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[4px] bg-[#161c28] hover:bg-[#222a3a] border border-[#c49a4e]/30 text-[#e4d6bb] transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onToggleMute}
                    aria-label={muted ? 'Unmute sound' : 'Mute sound'}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[4px] bg-[#161c28] hover:bg-[#222a3a] border border-[#c49a4e]/30 text-[#e4d6bb] transition-colors cursor-pointer"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <h2 className="font-display text-[19px] font-extrabold tracking-[0.04em] bc-title-gold leading-tight px-0.5">
                {subViewTitle[view]}
              </h2>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] font-mono-num text-slate-300 px-0.5 leading-snug">
                <span className="inline-flex items-center gap-1 text-slate-200 whitespace-nowrap">
                  <Hammer className="w-3.5 h-3.5 text-slate-400" />
                  {progress.ironIngots}I
                </span>
                <span className="inline-flex items-center gap-1 text-purple-300 whitespace-nowrap">
                  <Gem className="w-3.5 h-3.5 text-purple-400" />
                  {progress.arcaneShards}A
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-300 whitespace-nowrap">
                  <Crown className="w-3.5 h-3.5 text-emerald-400" />
                  {progress.unlockedRelics.length}/4 Rel
                </span>
              </div>
            </header>

            {/* Tablet & Desktop (>= 640px) Ornate Sub-View Header — preserved verbatim */}
            <header className="hidden sm:flex flex-wrap items-center justify-between gap-2.5 shrink-0 pb-3 border-b border-[#c49a4e]/25">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={handleBackToHome}
                  className="bc-menu-btn min-h-[44px] px-3 sm:px-3.5 rounded-[3px] flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold tracking-[0.08em] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 text-[#e6be72]" />
                  <span>MENU</span>
                </button>
                <div className="min-w-0">
                  <h2 className="font-display text-lg sm:text-2xl font-extrabold tracking-[0.06em] bc-title-gold truncate">
                    {subViewTitle[view]}
                  </h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-mono-num text-slate-300">
                    <span className="inline-flex items-center gap-1 text-slate-200">
                      <Hammer className="w-3 h-3 text-slate-400" />
                      {progress.ironIngots}I
                    </span>
                    <span className="inline-flex items-center gap-1 text-purple-300">
                      <Gem className="w-3 h-3 text-purple-400" />
                      {progress.arcaneShards}A
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <Crown className="w-3 h-3 text-emerald-400" />
                      {progress.unlockedRelics.length}/4 Relics
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onOpenAudioSettings}
                  aria-label="Open audio settings"
                  title="Settings"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[3px] bg-[#161c28] hover:bg-[#222a3a] border border-[#c49a4e]/30 text-[#e4d6bb] transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={muted ? 'Unmute sound' : 'Mute sound'}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-[3px] bg-[#161c28] hover:bg-[#222a3a] border border-[#c49a4e]/30 text-[#e4d6bb] transition-colors cursor-pointer"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </header>

            {/* VIEW: CAMPAIGN LEVELS (PLAY) */}
            {view === 'levels' && (
              <>
                <div className="flex flex-col gap-3 min-h-0 flex-1 overflow-y-auto pr-1 max-h-[58dvh]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 px-0.5">
                    <span>
                      Completed:{' '}
                      <strong className="font-mono-num text-[#f2d48f]">
                        {progress.completedLevels.length}/{TOTAL_LEVELS}
                      </strong>
                    </span>
                    <span className="font-mono-num text-[#e5c67f]">
                      Unlocked up to Level {progress.highestUnlockedLevel}
                    </span>
                  </div>

                  {LEVEL_TIERS.map((tier) => {
                    const tierLevels = GAME_LEVELS.filter(
                      (lvl) => lvl.stageNumber >= tier.minLevel && lvl.stageNumber <= tier.maxLevel
                    );
                    const tierUnlocked = progress.highestUnlockedLevel >= tier.minLevel;

                    return (
                      <div key={tier.label} className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2 px-1">
                          <span className="text-xs font-display font-bold tracking-[0.04em] text-[#efe5d2]">
                            {tier.label}
                          </span>
                          <span
                            className={`text-[11px] font-medium ${
                              tierUnlocked ? 'text-[#e5c67f]' : 'text-slate-500'
                            }`}
                          >
                            {tierUnlocked ? 'Unlocked Tier' : `Clear Level ${tier.minLevel - 1} to unlock`}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {tierLevels.map((stage) => {
                            const unlocked = isLevelUnlocked(progress, stage.stageNumber);
                            const completed = progress.completedLevels.includes(stage.stageNumber);
                            const selected = stage.id === selectedStageId;
                            const isFrontier =
                              stage.stageNumber === progress.highestUnlockedLevel && !completed;
                            const factionInfo = ENEMY_FACTIONS[stage.enemyFaction];
                            const boss = stage.bossId ? ENEMY_UNITS[stage.bossId] : null;
                            const structureCount = stage.initialStructures?.length ?? 0;

                            return (
                              <button
                                key={stage.id}
                                type="button"
                                disabled={!unlocked}
                                onClick={() => {
                                  if (unlocked) onSelectStage(stage.id);
                                }}
                                className={`text-left rounded-[4px] border p-3 flex flex-col gap-1 transition-all ${
                                  !unlocked
                                    ? 'bg-[#10141e] border-slate-800/70 opacity-50 cursor-not-allowed'
                                    : selected
                                      ? 'bg-[#1e2330] border-[#e4be6e] shadow-[0_0_16px_rgba(220,174,84,0.16)] cursor-pointer'
                                      : 'bg-[#141925] hover:bg-[#1a2131] border-[#333a4a] hover:border-[#b48e48]/60 cursor-pointer'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-display text-sm font-bold text-[#f4efe6] truncate">
                                    Level {stage.stageNumber}: {stage.name}
                                  </span>
                                  {!unlocked ? (
                                    <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                  ) : completed ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 shrink-0">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Done
                                    </span>
                                  ) : isFrontier ? (
                                    <span className="text-[11px] font-bold text-[#f1cf82] shrink-0">
                                      Next
                                    </span>
                                  ) : null}
                                </div>

                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                  <span className="font-semibold truncate" style={{ color: factionInfo.color }}>
                                    {stage.factionName}
                                  </span>
                                  {boss ? (
                                    <span className="inline-flex items-center gap-1 text-rose-300 font-semibold shrink-0">
                                      <Skull className="w-3 h-3" />
                                      Boss
                                    </span>
                                  ) : structureCount > 0 ? (
                                    <span className="text-slate-400 shrink-0">
                                      {structureCount} {structureCount === 1 ? 'Tower' : 'Towers'}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 shrink-0">
                                      {stage.waves.length} Waves
                                    </span>
                                  )}
                                </div>

                                <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug">
                                  {unlocked
                                    ? stage.subtitle
                                    : `Complete Level ${stage.stageNumber - 1} to unlock.`}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* Selected Stage Briefing */}
                  {(() => {
                    const pendingTradeTier = progress.pendingTradeNetworkTier ?? 0;
                    const tradeEnergyBonus =
                      pendingTradeTier > 0
                        ? SYNERGY_BALANCE.trade_network.nextStartEnergy[pendingTradeTier - 1] ?? 0
                        : 0;
                    return (
                      <div className="rounded-[4px] bg-[#141a26] border border-[#c49a4e]/25 p-3.5 flex flex-col gap-1.5 mt-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#f1cf82]">
                            {activeStage.difficultyLabel} · {COMMAND_ENERGY_CONFIG.STARTING_ENERGY}
                            {tradeEnergyBonus > 0 ? ` (+${tradeEnergyBonus} Trade Network)` : ''} Energy (+
                            {COMMAND_ENERGY_CONFIG.REGEN_PER_SECOND}/s)
                            {stageBoss ? ` · Boss: ${stageBoss.name}` : ''}
                          </span>
                          <span className="font-mono-num text-slate-300">
                            Keep {activeStage.enemyFortressHp} HP
                          </span>
                        </div>
                        <p className="text-xs text-sky-200/90">
                          Tactical Tip: {activeStage.recommendedHint}
                        </p>
                        {activeStage.initialStructures && activeStage.initialStructures.length > 0 && (
                          <p className="text-xs text-amber-200/85">
                            Forward Defenses:{' '}
                            {activeStage.initialStructures
                              .map((s) => ENEMY_UNITS[s.enemyId].name)
                              .join(', ')}
                          </p>
                        )}
                        {activeStage.rewards.firstClearBonus.relicName &&
                          !progress.completedLevels.includes(activeStage.stageNumber) && (
                            <p className="text-xs text-emerald-300/90">
                              Milestone Relic: {activeStage.rewards.firstClearBonus.relicName} —{' '}
                              {activeStage.rewards.firstClearBonus.relicDescription}
                            </p>
                          )}
                      </div>
                    );
                  })()}
                </div>

                {/* Launch Footer */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 shrink-0 border-t border-[#c49a4e]/20">
                  <span className="text-xs text-slate-400 text-center sm:text-left">
                    Ready to deploy against <strong className="text-[#f4efe6]">{activeStage.factionName}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={onStartBattle}
                    className="bc-menu-btn bc-menu-btn-primary w-full sm:w-auto min-h-[48px] px-7 rounded-[3px] font-display font-bold tracking-[0.08em] text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Swords className="w-4 h-4 text-[#fae0a2]" />
                    <span>
                      START LEVEL {activeStage.stageNumber}: {activeStage.name.toUpperCase()}
                    </span>
                  </button>
                </div>
              </>
            )}

            {/* VIEW: VANGUARD ROSTER GALLERY */}
            {view === 'vanguard' && (
              <VanguardGallery progress={progress} />
            )}

          </div>
        </div>
      )}
    </div>
  );
};
