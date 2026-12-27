import React from 'react';
import { SynergyId, SynergyStatusState } from '../game/synergies';

interface SynergyIconProps {
  synergyId: SynergyId;
  statusState?: SynergyStatusState;
  className?: string;
}

export const SynergyIcon: React.FC<SynergyIconProps> = ({
  synergyId,
  statusState = 'active',
  className = 'w-7 h-7',
}) => {
  const isLit = statusState === 'active' || statusState === 'max';
  const isMax = statusState === 'max';
  const isProgressing = statusState === 'progressing';

  const frameStroke = isMax
    ? '#fbbf24'
    : isLit
      ? '#c89b3c'
      : isProgressing
        ? '#64748b'
        : '#334155';

  const frameFill = isMax
    ? '#261e10'
    : isLit
      ? '#1a2234'
      : isProgressing
        ? '#141925'
        : '#0f131c';

  const opacityClass = isLit ? 'opacity-100' : isProgressing ? 'opacity-80' : 'opacity-45 grayscale-[45%]';

  const renderGlyph = () => {
    switch (synergyId) {
      case 'infantry':
        return (
          <>
            {/* Crossed Broadsword & Pike over Heater Shield */}
            <path d="M10 30L30 10" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M30 30L10 10" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
            <path
              d="M14 13H26V22.5C26 27 20 30.5 20 30.5C20 30.5 14 27 14 22.5V13Z"
              fill="#1e4976"
              stroke="#e2e8f0"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M20 15V28M16.5 19.5H23.5" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" />
          </>
        );

      case 'ranged':
        return (
          <>
            {/* Longbow & Drawn Arrow */}
            <path
              d="M15 8.5C24.5 12.5 24.5 27.5 15 31.5"
              stroke="#a16207"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path d="M15 9.5L12 20L15 30.5" stroke="#cbd5e1" strokeWidth="1.1" />
            <path d="M10 20H29" stroke="#e5e7eb" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M26 16.5L32 20L26 23.5L27.5 20Z" fill="#34d399" stroke="#0f172a" strokeWidth="0.9" />
          </>
        );

      case 'cavalry':
        return (
          <>
            {/* Armored Charger Crest & Lance */}
            <path
              d="M12 29L15 19L22 12L29 15L26.5 20H22L21 29H12Z"
              fill="#92400e"
              stroke="#fbbf24"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M22 12L29 15L27.5 18L22.5 16Z" fill="#e2e8f0" />
            <path d="M8.5 23.5H32.5" stroke="#f59e0b" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M28.5 20.8L34 23.5L28.5 26.2Z" fill="#f8fafc" />
          </>
        );

      case 'assassin':
        return (
          <>
            {/* Twin Curved Daggers & Violet Crescent */}
            <path d="M11 29L27 11L29.5 13.5L13.5 31Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
            <path d="M29 29L13 11L10.5 13.5L26.5 31Z" fill="#94a3b8" stroke="#0f172a" strokeWidth="1" />
            <path d="M15.5 16.5C18.5 13 21.5 13 24.5 16.5" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'arcane':
        return (
          <>
            {/* Sunfire Arcane Star & Orb */}
            <path
              d="M20 7.5L22.6 15.6L31 15.6L24.2 20.5L26.8 28.5L20 23.6L13.2 28.5L15.8 20.5L9 15.6L17.4 15.6Z"
              fill="#eab308"
              fillOpacity="0.28"
              stroke="#facc15"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="20" cy="19.5" r="4.2" fill="#facc15" stroke="#0f172a" strokeWidth="1.1" />
            <circle cx="18.8" cy="18.3" r="1.2" fill="#fef9c3" />
          </>
        );

      case 'support':
        return (
          <>
            {/* Reliquary Sunweaver Cross */}
            <circle cx="20" cy="20" r="11" stroke="#2dd4bf" strokeWidth="1.1" strokeDasharray="2.5 2.5" />
            <path
              d="M17.5 10.5H22.5V17.5H29.5V22.5H22.5V29.5H17.5V22.5H10.5V17.5H17.5V10.5Z"
              fill="#34d399"
              stroke="#0f172a"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <circle cx="20" cy="20" r="2.1" fill="#fde047" />
          </>
        );

      case 'heavy':
        return (
          <>
            {/* Iron Tower Pavise & Granite Core */}
            <path
              d="M11.5 10H28.5V25.5L20 31.5L11.5 25.5V10Z"
              fill="#334155"
              stroke="#cbd5e1"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M20 11V30M12.5 19H27.5" stroke="#64748b" strokeWidth="1.4" />
            <path d="M20 14.5L24.2 19L20 23.5L15.8 19Z" fill="#94a3b8" stroke="#0f172a" strokeWidth="1" />
          </>
        );

      case 'siege':
        return (
          <>
            {/* Catapult Frame & Boulder */}
            <path d="M10 26.5H30" stroke="#9a3412" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M13 26.5L20 14L27 26.5" stroke="#ea580c" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="13.5" cy="14" r="3.4" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
            <circle cx="15" cy="28.5" r="3.2" fill="#431407" stroke="#fb923c" strokeWidth="1.3" />
            <circle cx="25" cy="28.5" r="3.2" fill="#431407" stroke="#fb923c" strokeWidth="1.3" />
          </>
        );

      case 'vanguard_protectors':
        return (
          <>
            {/* Shield Protecting Arrows */}
            <path d="M22 13L31 10.5M23 19H32M22 25L31 27.5" stroke="#93c5fd" strokeWidth="1.8" strokeLinecap="round" />
            <path
              d="M10 11.5H21.5V22.5C21.5 27.5 15.8 30.5 15.8 30.5C15.8 30.5 10 27.5 10 22.5V11.5Z"
              fill="#2563eb"
              stroke="#fbbf24"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M15.8 14V26.5" stroke="#fde68a" strokeWidth="1.6" strokeLinecap="round" />
          </>
        );

      case 'arcane_guardians':
        return (
          <>
            {/* Pavise Shield + Sunfire Orb */}
            <path
              d="M10.5 11H23.5V24.5L17 29.5L10.5 24.5V11Z"
              fill="#312e81"
              stroke="#a855f7"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="26.5" cy="16" r="5.5" fill="#eab308" fillOpacity="0.28" stroke="#facc15" strokeWidth="1.3" />
            <circle cx="26.5" cy="16" r="2.7" fill="#fef08a" />
          </>
        );

      case 'combined_arms':
        return (
          <>
            {/* Tri-Weapon Crest: Pike, Lance & Bow */}
            <path d="M20 8V31" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
            <path d="M17.5 12L20 7.5L22.5 12Z" fill="#f8fafc" />
            <path d="M10 27L28 11" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
            <path d="M11 12.5C15.5 18 15.5 23 11 28.5" stroke="#34d399" strokeWidth="2.1" strokeLinecap="round" />
          </>
        );

      case 'sacred_vanguard':
        return (
          <>
            {/* Winged Shield with Emerald Cross */}
            <path
              d="M13 11H27V22.5C27 27.2 20 30.8 20 30.8C20 30.8 13 27.2 13 22.5V11Z"
              fill="#065f46"
              stroke="#fbbf24"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M18.3 14.5H21.7V18.3H25.2V21.7H21.7V25.5H18.3V21.7H14.8V18.3H18.3V14.5Z" fill="#6ee7b7" />
          </>
        );

      case 'death_from_the_flanks':
        return (
          <>
            {/* Twin Crimson Crescent Blades */}
            <path d="M10 28C12 18 19 12 29 10C25 18 20 24 10 28Z" fill="#fb7185" stroke="#0f172a" strokeWidth="1" />
            <path d="M30 29L18 17" stroke="#f43f5e" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M14 29L27 19" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case 'arcane_barrage':
        return (
          <>
            {/* Blazing Magic Arrow Volley */}
            <path d="M9 26L25 11" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
            <path d="M14 30L30 15" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
            <path d="M22.5 10L28 9.5L26.5 14.8Z" fill="#fef08a" />
            <path d="M27.5 14L32.5 13.5L31 18.8Z" fill="#6ee7b7" />
            <circle cx="13" cy="14" r="3" fill="#facc15" />
          </>
        );

      case 'siege_escort':
        return (
          <>
            {/* Siege Wheel Flanked by Escort Shield */}
            <circle cx="24" cy="23.5" r="6.5" fill="#431407" stroke="#fb923c" strokeWidth="2" />
            <path d="M24 17V30M17.5 23.5H30.5" stroke="#fdba74" strokeWidth="1.3" />
            <path
              d="M9.5 11.5H18.5V21C18.5 25 14 27.8 14 27.8C14 27.8 9.5 25 9.5 21V11.5Z"
              fill="#1e3a5f"
              stroke="#fbbf24"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </>
        );

      case 'monster_slayers':
        return (
          <>
            {/* Beast Horned Skull Pierced by Spear & Bolt */}
            <path
              d="M14 14L10.5 9.5M26 14L29.5 9.5"
              stroke="#fed7aa"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M14 14H26L24.5 24.5L20 27.5L15.5 24.5Z"
              fill="#7c2d12"
              stroke="#fb923c"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M11 30L29 12" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'ancient_covenant':
        return (
          <>
            {/* Runic Golem Diamond & Arcane Ring */}
            <circle cx="20" cy="20" r="10.5" stroke="#2dd4bf" strokeWidth="1.4" />
            <path
              d="M20 10.5L27.5 20L20 29.5L12.5 20Z"
              fill="#475569"
              stroke="#99f6e4"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M20 15L23.5 20L20 25L16.5 20Z" fill="#5eead4" />
          </>
        );

      case 'royal_formation':
        return (
          <>
            {/* Royal Bastion Crown & 4-Point Banner */}
            <path
              d="M11 26.5L12.5 15L17 19.5L20 12L23 19.5L27.5 15L29 26.5Z"
              fill="#eab308"
              stroke="#0f172a"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <rect x="11.5" y="27.5" width="17" height="2.6" rx="1" fill="#fef08a" />
          </>
        );

      /* ----------------------- ECONOMIC SYNERGIES (8) ----------------------- */
      case 'quartermaster':
        return (
          <>
            {/* Quartermaster Supply Ledger & Coins */}
            <rect x="10.5" y="13" width="19" height="12" rx="2" fill="#78350f" stroke="#fbbf24" strokeWidth="1.4" />
            <path d="M10.5 18H29.5M18.5 15.5H21.5" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="15" cy="27.5" r="2.6" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.1" />
            <circle cx="25" cy="27.5" r="2.6" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.1" />
          </>
        );

      case 'treasure_hunters':
        return (
          <>
            {/* Treasure Gem & Satchel Coin */}
            <path d="M20 9L28 16.5L20 30L12 16.5Z" fill="#7e22ce" stroke="#e9d5ff" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M14 16.5H26M20 9V30" stroke="#c084fc" strokeWidth="1.2" />
            <circle cx="27.5" cy="26.5" r="3.4" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.2" />
          </>
        );

      case 'trade_network':
        return (
          <>
            {/* Caravan Wheel & Gold Route */}
            <circle cx="20" cy="20" r="8.5" fill="#422006" stroke="#fbbf24" strokeWidth="1.7" />
            <path d="M20 11.5V28.5M11.5 20H28.5M14 14L26 26M26 14L14 26" stroke="#fde047" strokeWidth="1.2" />
            <circle cx="20" cy="20" r="2.5" fill="#fef08a" />
          </>
        );

      case 'recruiters':
        return (
          <>
            {/* War Standard & Vanguard Coin */}
            <path d="M12.5 9.5V30.5" stroke="#cbd5e1" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M13.5 11H28L25 15.8L28 20.5H13.5Z" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.3" />
            <circle cx="24" cy="25.5" r="4" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.2" />
          </>
        );

      case 'spoils_of_war':
        return (
          <>
            {/* Cleaved Blade & Energy Spark */}
            <path d="M11 28L27 11" stroke="#cbd5e1" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M21 10.5L16 19.5H20.5L18.5 29.5L26 18.5H21Z" fill="#facc15" stroke="#0f172a" strokeWidth="0.9" />
          </>
        );

      case 'provisioners':
        return (
          <>
            {/* Rations Crate & Crest */}
            <rect x="11" y="13" width="18" height="15" rx="2.2" fill="#065f46" stroke="#6ee7b7" strokeWidth="1.4" />
            <path d="M11 19H29M20 13V28" stroke="#a7f3d0" strokeWidth="1.3" />
            <circle cx="20" cy="19" r="2.6" fill="#fde047" />
          </>
        );

      case 'royal_treasury':
        return (
          <>
            {/* Iron-Bound Royal Treasury Chest */}
            <path d="M10.5 16.5C10.5 12.8 14.5 11 20 11C25.5 11 29.5 12.8 29.5 16.5V28H10.5V16.5Z" fill="#854d0e" stroke="#fbbf24" strokeWidth="1.5" />
            <path d="M10.5 18.5H29.5" stroke="#fef08a" strokeWidth="1.6" />
            <rect x="18" y="16" width="4" height="5.5" rx="0.8" fill="#fde047" stroke="#0f172a" strokeWidth="0.9" />
          </>
        );

      /* --------------------- ARMY UTILITY SYNERGIES (10) -------------------- */
      case 'commanders':
        return (
          <>
            {/* War Marshal Star & Crossed Chevrons */}
            <path d="M12 27L20 19L28 27" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 21L20 13L28 21" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20" cy="10.5" r="2.2" fill="#facc15" />
          </>
        );

      case 'scouts':
        return (
          <>
            {/* Winged Boot & Forward Chevrons */}
            <path d="M10.5 25.5H27.5L25 21H17V13.5H12.5V25.5Z" fill="#065f46" stroke="#6ee7b7" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M22.5 13L27.5 16.5L22.5 20M26.5 13L31.5 16.5L26.5 20" stroke="#34d399" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'field_medics':
        return (
          <>
            {/* Mending Chalice & Cleanse Spark */}
            <path d="M14 12H26L23.5 21H16.5Z" fill="#0d9488" stroke="#99f6e4" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M20 21V28M15.5 28H24.5" stroke="#5eead4" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M20 9L21.5 13.5L26 15L21.5 16.5L20 21L18.5 16.5L14 15L18.5 13.5Z" fill="#fef08a" />
          </>
        );

      case 'formation_masters':
        return (
          <>
            {/* Interlocking Twin Shields */}
            <path d="M10 12.5H19.5V22.5L14.8 27.5L10 22.5Z" fill="#1e40af" stroke="#93c5fd" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M20.5 12.5H30V22.5L25.2 27.5L20.5 22.5Z" fill="#1d4ed8" stroke="#bfdbfe" strokeWidth="1.4" strokeLinejoin="round" />
          </>
        );

      case 'war_drummers':
        return (
          <>
            {/* War Drum & Crossed Beat Sticks */}
            <ellipse cx="20" cy="21" rx="8.5" ry="6.5" fill="#7c2d12" stroke="#fdba74" strokeWidth="1.5" />
            <path d="M11.5 21H28.5" stroke="#fef08a" strokeWidth="1.2" />
            <path d="M13 11L20 18M27 11L20 18" stroke="#fde047" strokeWidth="1.9" strokeLinecap="round" />
          </>
        );

      case 'rallying_banner':
        return (
          <>
            {/* Pennant Banner & Aura Ring */}
            <path d="M13 9V31" stroke="#e2e8f0" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M14 10.5L29.5 15.5L14 21.5Z" fill="#d97706" stroke="#fde047" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M23 23.5C26 24.5 28 27 28 29.5" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" />
          </>
        );

      case 'engineers':
        return (
          <>
            {/* Drafting Compass & Trajectory Arc */}
            <path d="M11 26C15 13 24 11 29.5 18" stroke="#fb923c" strokeWidth="2" strokeDasharray="3 2" strokeLinecap="round" />
            <circle cx="29.5" cy="18" r="2.8" fill="#fde047" />
            <path d="M12 28.5L18 14L24 28.5" stroke="#cbd5e1" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'bodyguards':
        return (
          <>
            {/* Bastion Shield Guarding Orb */}
            <path d="M10.5 11.5H21.5V22.5L16 28.5L10.5 22.5Z" fill="#334155" stroke="#e2e8f0" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="26.5" cy="20" r="4.5" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.4" />
            <circle cx="26.5" cy="20" r="1.8" fill="#93c5fd" />
          </>
        );

      case 'survivors':
        return (
          <>
            {/* Unbroken Heart Core & Steel Rim */}
            <circle cx="20" cy="20" r="9.5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.6" />
            <path d="M20 26.5C15.5 23 13.5 19.8 14 17C14.4 14.8 17.2 14.5 20 17C22.8 14.5 25.6 14.8 26 17C26.5 19.8 24.5 23 20 26.5Z" fill="#34d399" stroke="#0f172a" strokeWidth="0.9" />
          </>
        );

      case 'logistics_corps':
        return (
          <>
            {/* Twin Crystal Rings & Lightning Core */}
            <circle cx="20" cy="20" r="10" stroke="#c084fc" strokeWidth="1.5" strokeDasharray="3 2" />
            <path d="M21 10.5L15 20.5H20L18.5 29.5L25 19H20Z" fill="#e879f9" stroke="#0f172a" strokeWidth="0.9" />
          </>
        );

      case 'heavy_blades':
        return (
          <>
            {/* Crossed Zweihander & Broadsword over Crimson Slash Arc */}
            <path
              d="M11 16C16.5 10 25 10 30 16"
              stroke="#fbbf24"
              strokeWidth="1.8"
              strokeDasharray="2.5 2"
              strokeLinecap="round"
            />
            <path d="M10.5 29.5L27 11.5L29.5 10.5L28.5 13L12.5 31Z" fill="#f1f5f9" stroke="#0f172a" strokeWidth="0.9" />
            <path d="M29.5 29.5L13 11.5L10.5 10.5L11.5 13L27.5 31Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.9" />
            <path d="M9.5 24L16 30M30.5 24L24 30" stroke="#f87171" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );

      case 'defensive_works':
        return (
          <>
            {/* Watchtower Battlement & Aimed Arrow */}
            <rect x="13" y="25" width="14" height="5" rx="1" fill="#475569" stroke="#cbd5e1" strokeWidth="1.1" />
            <path d="M14.5 25L15.5 14H24.5L25.5 25" fill="#78350f" stroke="#f59e0b" strokeWidth="1.3" strokeLinejoin="round" />
            <rect x="13" y="10.5" width="3.2" height="3.5" fill="#94a3b8" />
            <rect x="18.4" y="10.5" width="3.2" height="3.5" fill="#94a3b8" />
            <rect x="23.8" y="10.5" width="3.2" height="3.5" fill="#94a3b8" />
            <path d="M9.5 18.5H30.5" stroke="#38bdf8" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M27.5 15.8L32.5 18.5L27.5 21.2Z" fill="#bae6fd" />
          </>
        );

      /* ---------------------- PAGE 1 CORE SYNERGIES (7) ---------------------- */
      case 'page1_ironwall_formation':
        return (
          <>
            {/* Battlement Iron Wall flanked by Upright Pike */}
            <path d="M9.5 14H25.5V29.5H9.5V14Z" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M9.5 11H13.5V14H9.5ZM15.5 11H19.5V14H15.5ZM21.5 11H25.5V14H21.5Z" fill="#60a5fa" stroke="#bfdbfe" strokeWidth="0.9" />
            <path d="M13 20H22M17.5 14V29.5" stroke="#bfdbfe" strokeWidth="1.2" />
            <path d="M29.5 9V31" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
            <path d="M27.3 12.2L29.5 7.5L31.7 12.2Z" fill="#fbbf24" stroke="#0f172a" strokeWidth="0.7" />
          </>
        );

      case 'page1_deadeye_brotherhood':
        return (
          <>
            {/* Twin Volley Arrows Crossing Golden Bow Arc */}
            <path d="M14.5 9C23 13 23 27 14.5 31" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M14.5 10L12.5 20L14.5 30" stroke="#a7f3d0" strokeWidth="1" />
            <path d="M9 17.5L28 13" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M25.5 10.6L31.5 12L26.9 15.8Z" fill="#fbbf24" />
            <path d="M10.5 24L29 21.5" stroke="#6ee7b7" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M26.5 19.2L32 21L27.2 24.4Z" fill="#34d399" />
          </>
        );

      case 'page1_breakthrough_legion':
        return (
          <>
            <path d="M9.5 27.5L27.5 11.5" stroke="#f59e0b" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M24 10L30.5 10L29.5 16.5L26.5 13.5Z" fill="#fef08a" stroke="#0f172a" strokeWidth="0.8" />
            <path d="M10 17L19 13L15.5 20L23.5 27" stroke="#e2e8f0" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'page1_colossal_guardians':
        return (
          <>
            <path
              d="M12.5 11L20 8L27.5 11V24.5L20 31.5L12.5 24.5V11Z"
              fill="#334155"
              stroke="#cbd5e1"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <rect x="16" y="15" width="8" height="9" rx="1.2" fill="#64748b" stroke="#e2e8f0" strokeWidth="1.1" />
            <path d="M16 19.5H24M20 15V24" stroke="#38bdf8" strokeWidth="1.2" />
          </>
        );

      case 'page1_siege_convoy':
        return (
          <>
            <circle cx="17" cy="25" r="5.5" fill="#431407" stroke="#fb923c" strokeWidth="1.9" />
            <path d="M17 19.5V30.5M11.5 25H22.5" stroke="#fdba74" strokeWidth="1.2" />
            <path d="M21 26L30.5 10.5" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M27.5 10L31.5 9.5L31 13.8Z" fill="#fbbf24" />
          </>
        );

      case 'page1_battlefield_restoration':
        return (
          <>
            {/* Radiant Sunweaver Healing Orb Over Frontline Chevron */}
            <circle cx="20" cy="15.5" r="5.8" fill="#0f766e" stroke="#99f6e4" strokeWidth="1.3" />
            <path d="M18.6 11.8H21.4V14.1H23.7V16.9H21.4V19.2H18.6V16.9H16.3V14.1H18.6V11.8Z" fill="#fde047" />
            <path d="M10.5 24.5L20 30L29.5 24.5" stroke="#5eead4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13 21.5L20 25.5L27 21.5" stroke="#99f6e4" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'page1_arcane_war_council':
        return (
          <>
            <path d="M10.5 29L27.5 12" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M29.5 29L12.5 12" stroke="#34d399" strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="20" cy="14" r="4.3" fill="#a855f7" stroke="#f5d0fe" strokeWidth="1.3" />
            <circle cx="19" cy="13" r="1.2" fill="#ffffff" />
          </>
        );

      /* ---------------- PAGE 1 CORE EXPANSION SYNERGIES (27) ---------------- */
      case 'page1_unbreakable_vanguard':
      case 'page1_shield_wall_formation':
      case 'page1_war_machine_escort':
        return (
          <>
            {/* Interlocking Bastion Shields & Pike */}
            <path d="M9.5 12.5H20.5V23.5L15 29L9.5 23.5V12.5Z" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M19.5 12.5H30.5V23.5L25 29L19.5 23.5V12.5Z" fill="#334155" stroke="#cbd5e1" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M20 8.5V31.5" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case 'page1_steel_brotherhood':
      case 'page1_united_front':
        return (
          <>
            {/* Twin Tempered Longswords Over Chevron */}
            <path d="M11 29L28 11" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M29 29L12 11" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M13 24.5L20 29L27 24.5" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'page1_spearhead_formation':
      case 'page1_iron_cavalry':
      case 'page1_crushing_advance':
        return (
          <>
            {/* Armored Wedge Lance & Speed Trails */}
            <path d="M9 28L28.5 11.5" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M24.5 9.5L31.5 9L30 16L26.8 12.8Z" fill="#fef08a" stroke="#0f172a" strokeWidth="0.8" />
            <path d="M10 17.5L19 14M12.5 22L22 18.5" stroke="#cbd5e1" strokeWidth="1.7" strokeLinecap="round" />
          </>
        );

      case 'page1_eagle_eye_formation':
      case 'page1_piercing_volley':
      case 'page1_covering_fire':
        return (
          <>
            {/* Extended-Range Flight Arc & Twin Arrows */}
            <path d="M9 25C15 11 25 11 31 19" stroke="#34d399" strokeWidth="1.8" strokeDasharray="2.5 2" strokeLinecap="round" />
            <path d="M10.5 27.5L27 14" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M24.5 12L30.5 12L28.2 17.5Z" fill="#fbbf24" />
            <path d="M14 30L29.5 22" stroke="#22d3ee" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case 'page1_shadow_marksmen':
      case 'page1_swift_execution':
        return (
          <>
            {/* Crescent Dagger & Swift Arrow */}
            <path d="M11 28C13 18 20 12 29.5 10.5C25.5 18 20 23.5 11 28Z" fill="#a78bfa" stroke="#0f172a" strokeWidth="0.9" />
            <path d="M11 16L29.5 26" stroke="#f8fafc" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M26 22L31.5 27L24.5 27.5Z" fill="#fb7185" />
          </>
        );

      case 'page1_arcane_marksmen':
      case 'page1_mystic_fellowship':
        return (
          <>
            {/* Starlit Arcane Bow & Rune Orb */}
            <path d="M14 9.5C22.5 13 22.5 27 14 30.5" stroke="#c084fc" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M14 10.5L12 20L14 29.5" stroke="#e9d5ff" strokeWidth="1" />
            <circle cx="25.5" cy="20" r="4.8" fill="#7e22ce" stroke="#f5d0fe" strokeWidth="1.3" />
            <path d="M25.5 16.5L26.5 19L29 20L26.5 21L25.5 23.5L24.5 21L22 20L24.5 19Z" fill="#fef08a" />
          </>
        );

      case 'page1_fortress_breakers':
      case 'page1_siege_engineers':
      case 'page1_titan_assault':
        return (
          <>
            {/* Flaming Siege Boulder Shattering Battlement */}
            <circle cx="16.5" cy="15.5" r="5.5" fill="#ea580c" stroke="#fde047" strokeWidth="1.3" />
            <path d="M11 29H29V22.5H25V25H21.5V22.5H17.5V25H14V22.5H11V29Z" fill="#475569" stroke="#cbd5e1" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M22.5 11.5L29 18M27.5 10.5L31 14" stroke="#fdba74" strokeWidth="1.6" strokeLinecap="round" />
          </>
        );

      case 'page1_colossus_march':
        return (
          <>
            {/* Heavy Monolith Plate & Forward Chevrons */}
            <path d="M10.5 12L17 9L23.5 12V25L17 29.5L10.5 25V12Z" fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M23.5 13.5L29 19.5L23.5 25.5" stroke="#fbbf24" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M27.5 13.5L32.5 19.5L27.5 25.5" stroke="#94a3b8" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'page1_last_stand_legion':
      case 'page1_divine_guardians':
      case 'page1_sacred_protection':
      case 'page1_arcane_fortress':
        return (
          <>
            {/* Radiant Bastion Halo & Healing Cross */}
            <circle cx="20" cy="20" r="10.5" stroke="#5eead4" strokeWidth="1.4" strokeDasharray="3 2" />
            <path d="M13 13H27V22C27 26.2 20 29.5 20 29.5C20 29.5 13 26.2 13 22V13Z" fill="#0f766e" stroke="#fde047" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M18.6 15.8H21.4V18.6H24.2V21.4H21.4V24.2H18.6V21.4H15.8V18.6H18.6V15.8Z" fill="#fef08a" />
          </>
        );

      case 'page1_balanced_kingdom':
      case 'page1_conquerors_army':
      case 'page1_kings_dominion':
      case 'page1_eternal_kingdom':
        return (
          <>
            {/* Grand Royal Crest Crown & Starburst */}
            <circle cx="20" cy="20" r="11" stroke="#fbbf24" strokeWidth="1.1" strokeDasharray="2 2" />
            <path d="M11 25.5L12.5 14.5L17 18.8L20 11L23 18.8L27.5 14.5L29 25.5Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.2" strokeLinejoin="round" />
            <rect x="11.5" y="26.8" width="17" height="2.8" rx="1" fill="#fde047" stroke="#0f172a" strokeWidth="0.7" />
          </>
        );

      /* ----------------------- PAGE 2 SYNERGIES (20) ------------------------ */
      case 'bloodrage_legion':
      case 'savage_execution':
      case 'battlefield_butchers':
        return (
          <>
            <path d="M11 29L27 11" stroke="#f87171" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M20 11C25 11 29 14.5 29 19C24 19 21 16 20 11Z" fill="#ef4444" stroke="#fecaca" strokeWidth="1.1" />
            <path d="M12 21C15 16 21 16 27 22" stroke="#fbbf24" strokeWidth="1.7" strokeLinecap="round" />
          </>
        );

      case 'twinblade_ambush':
      case 'crimson_blades':
      case 'ruthless_hunters':
        return (
          <>
            <path d="M11 28L25 11L28 13.5L14 30.5Z" fill="#fda4af" stroke="#0f172a" strokeWidth="0.9" />
            <path d="M29 28L15 11L12 13.5L26 30.5Z" fill="#e11d48" stroke="#0f172a" strokeWidth="0.9" />
            <path d="M14 14.5L20 9.5L26 14.5" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'iron_fist_brotherhood':
      case 'ironwall_formation':
      case 'unbroken_frontline':
        return (
          <>
            <path d="M13 13H27V24.5L20 30L13 24.5V13Z" fill="#475569" stroke="#f59e0b" strokeWidth="1.6" strokeLinejoin="round" />
            <rect x="15.5" y="16" width="9" height="7" rx="1.5" fill="#94a3b8" stroke="#0f172a" strokeWidth="1" />
            <path d="M17.5 16V23M20 16V23M22.5 16V23" stroke="#e2e8f0" strokeWidth="1" />
          </>
        );

      case 'whirling_blades':
      case 'polearm_phalanx':
      case 'spearhead_formation':
        return (
          <>
            <path d="M10 29L28 11" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M24 9.5L31 9.5L31 16.5L26 14.5Z" fill="#e0f2fe" stroke="#0f172a" strokeWidth="0.8" />
            <path d="M11 19C13 12 20 10 26 12" stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="2.5 2" strokeLinecap="round" />
          </>
        );

      case 'piercing_vanguard':
      case 'piercing_bolts':
      case 'winter_hunters':
        return (
          <>
            <path d="M9.5 23.5L29 14.5" stroke="#22d3ee" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M25.5 12L31.5 13.5L28 18.8Z" fill="#cffafe" />
            <path d="M12 11.5C18 15 18 23 12 28.5" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'steel_rain':
      case 'frozen_barrage':
        return (
          <>
            <path d="M9 17L22 10M11 23L27 15M15 29L30 21.5" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" />
            <path d="M20 8.8L25 9L23 13.5Z" fill="#e0f2fe" />
            <path d="M25 13.8L30 14L28 18.5Z" fill="#a5f3fc" />
            <path d="M28 20L33 20.5L31 24.8Z" fill="#34d399" />
          </>
        );

      case 'frostfire_alliance':
        return (
          <>
            <path d="M20 8.5C25 13.5 27.5 17.5 27.5 21.5C27.5 26 24.2 29.5 20 29.5" fill="#fb923c" fillOpacity="0.8" />
            <path d="M20 8.5C15 13.5 12.5 17.5 12.5 21.5C12.5 26 15.8 29.5 20 29.5" fill="#38bdf8" fillOpacity="0.8" />
            <path d="M20 11.5V27.5" stroke="#fef9c3" strokeWidth="1.4" strokeLinecap="round" />
          </>
        );

      case 'tempest_grove':
      case 'elemental_overload':
        return (
          <>
            <circle cx="20" cy="20" r="9.5" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="3 2" />
            <path d="M21 9.5L14.5 20.5H19.5L18 30.5L26 18.5H20.8Z" fill="#c084fc" stroke="#fef08a" strokeWidth="0.9" strokeLinejoin="round" />
          </>
        );

      /* ----------------------- PAGE 3 SYNERGIES (20) ------------------------ */
      case 'executioners_court':
      case 'crimson_judgment':
      case 'ironbreakers':
        return (
          <>
            <path d="M12 29L27 12" stroke="#cbd5e1" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M18 10L29 10L27.5 18.5L20 16.5Z" fill="#dc2626" stroke="#fde047" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M11 16L17 16L16 21L10 20Z" fill="#94a3b8" stroke="#0f172a" strokeWidth="0.9" />
          </>
        );

      case 'royal_bloodline':
      case 'kings_wrath':
      case 'champions_oath':
      case 'relentless_titans':
        return (
          <>
            <path d="M11 25L13 13.5L17.5 18L20 10.5L22.5 18L27 13.5L29 25Z" fill="#eab308" stroke="#fef08a" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M20 17V30" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
            <path d="M14.5 26.5H25.5" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case 'sacred_bastion':
      case 'divine_protection':
      case 'divine_fellowship':
        return (
          <>
            <path d="M11.5 10.5H28.5V23C28.5 27.5 20 31.5 20 31.5C20 31.5 11.5 27.5 11.5 23V10.5Z" fill="#0369a1" stroke="#fef08a" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M18.2 14H21.8V18H25.5V21.5H21.8V26H18.2V21.5H14.5V18H18.2V14Z" fill="#fef08a" />
          </>
        );

      case 'colossus_pact':
      case 'unbreakable_guardians':
      case 'fortress_keepers':
      case 'stonebound_defense':
        return (
          <>
            <path d="M12 12L20 8.5L28 12V24L20 31L12 24V12Z" fill="#475569" stroke="#cbd5e1" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M20 12.5L24.5 19L20 25.5L15.5 19Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />
          </>
        );

      case 'royal_marksmen':
      case 'piercing_dominion':
      case 'deadeye_formation':
        return (
          <>
            <circle cx="20" cy="20" r="8.5" stroke="#34d399" strokeWidth="1.5" />
            <path d="M20 8V32M8 20H32" stroke="#6ee7b7" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="20" cy="20" r="3" fill="#fbbf24" />
          </>
        );

      case 'gravebound_legion':
      case 'dark_ascension':
      case 'arcane_cataclysm':
        return (
          <>
            <circle cx="20" cy="20" r="10" fill="#312e81" fillOpacity="0.45" stroke="#c084fc" strokeWidth="1.5" />
            <path d="M20 10L24 18L29.5 20L24 22L20 30L16 22L10.5 20L16 18Z" fill="#a855f7" stroke="#f5d0fe" strokeWidth="1" strokeLinejoin="round" />
            <circle cx="20" cy="20" r="2.2" fill="#e0f2fe" />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 40 40" className={`${className} ${opacityClass}`} fill="none" aria-hidden="true">
      {/* Octagonal Iron/Gold Heraldic Medallion */}
      <polygon
        points="12,2.5 28,2.5 37.5,12 37.5,28 28,37.5 12,37.5 2.5,28 2.5,12"
        fill={frameFill}
        stroke={frameStroke}
        strokeWidth={isMax ? '2.2' : '1.7'}
      />
      <polygon
        points="13.2,4.8 26.8,4.8 35.2,13.2 35.2,26.8 26.8,35.2 13.2,35.2 4.8,26.8 4.8,13.2"
        stroke={isLit ? '#64748b' : '#1e293b'}
        strokeWidth="0.75"
      />
      {renderGlyph()}
    </svg>
  );
};
