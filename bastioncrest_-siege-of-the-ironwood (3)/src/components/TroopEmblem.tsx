import React, { useId } from 'react';
import { TroopId } from '../game/types';

interface TroopEmblemProps {
  troopId: TroopId;
  className?: string;
}

interface MedallionDefsProps {
  uid: string;
  bgInner: string;
  bgMid: string;
  bgOuter: string;
  accentTint?: string;
}

const MedallionDefs: React.FC<MedallionDefsProps> = ({
  uid,
  bgInner,
  bgMid,
  bgOuter,
  accentTint,
}) => (
  <defs>
    <clipPath id={`clip-${uid}`}>
      <circle cx="32" cy="32" r="25.6" />
    </clipPath>

    {/* Antique-gold medallion outer bezel */}
    <linearGradient id={`gold-${uid}`} x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#d9b96b" />
      <stop offset="28%" stopColor="#b08b3f" />
      <stop offset="65%" stopColor="#7a5d25" />
      <stop offset="100%" stopColor="#4c3814" />
    </linearGradient>

    {/* Inner dark-iron chamfer */}
    <linearGradient id={`ironRing-${uid}`} x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#56606e" />
      <stop offset="45%" stopColor="#2b313b" />
      <stop offset="100%" stopColor="#12151b" />
    </linearGradient>

    {/* Burnished steel plate gradient */}
    <linearGradient id={`steel-${uid}`} x1="14" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#b9c3cf" />
      <stop offset="38%" stopColor="#7d8794" />
      <stop offset="75%" stopColor="#48505c" />
      <stop offset="100%" stopColor="#262b33" />
    </linearGradient>

    {/* Darker tempered iron plate */}
    <linearGradient id={`darkIron-${uid}`} x1="16" y1="14" x2="48" y2="54" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#6a7380" />
      <stop offset="45%" stopColor="#3b414c" />
      <stop offset="100%" stopColor="#1b1f26" />
    </linearGradient>

    {/* Weapon blade edge */}
    <linearGradient id={`blade-${uid}`} x1="18" y1="8" x2="46" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#e3e9f0" />
      <stop offset="42%" stopColor="#a7b2bf" />
      <stop offset="80%" stopColor="#626b78" />
      <stop offset="100%" stopColor="#353b45" />
    </linearGradient>

    {/* Boiled leather & timber */}
    <linearGradient id={`leather-${uid}`} x1="16" y1="16" x2="46" y2="52" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stopColor="#7a5333" />
      <stop offset="50%" stopColor="#52351e" />
      <stop offset="100%" stopColor="#2c1b0e" />
    </linearGradient>

    {/* Atmospheric portrait backdrop */}
    <radialGradient id={`bg-${uid}`} cx="38%" cy="32%" r="68%">
      <stop offset="0%" stopColor={bgInner} />
      <stop offset="55%" stopColor={bgMid} />
      <stop offset="100%" stopColor={bgOuter} />
    </radialGradient>

    {accentTint && (
      <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={accentTint} stopOpacity="0.6" />
        <stop offset="100%" stopColor={accentTint} stopOpacity="0" />
      </radialGradient>
    )}
  </defs>
);

const MedallionShell: React.FC<{ uid: string; children: React.ReactNode }> = ({
  uid,
  children,
}) => (
  <>
    {/* Outer dark iron shadow perimeter */}
    <circle cx="32" cy="32" r="30.6" fill="#090b10" />
    {/* Antique-gold bezel */}
    <circle
      cx="32"
      cy="32"
      r="29.1"
      fill="#10131a"
      stroke={`url(#gold-${uid})`}
      strokeWidth="2.3"
    />
    {/* Recessed dark-iron inner collar */}
    <circle
      cx="32"
      cy="32"
      r="26.8"
      fill={`url(#bg-${uid})`}
      stroke={`url(#ironRing-${uid})`}
      strokeWidth="1.5"
    />
    {/* Clipped portrait scene */}
    <g clipPath={`url(#clip-${uid})`}>{children}</g>
    {/* Subtle vignette & upper-left bezel rim sheen */}
    <circle
      cx="32"
      cy="32"
      r="25.8"
      stroke="#080a0f"
      strokeOpacity="0.65"
      strokeWidth="1.2"
    />
    <path
      d="M 12.2 12.2 A 28 28 0 0 1 51.8 12.2"
      stroke="#edd28b"
      strokeOpacity="0.38"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
  </>
);

export const TroopEmblem: React.FC<TroopEmblemProps> = ({ troopId, className = 'w-10 h-10' }) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  switch (troopId) {
    /* 1. SWORDSMAN — Armored infantry soldier with sword & heater shield */
    case 'swordsman':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#243347" bgMid="#16202e" bgOuter="#0b0f16" />
          <MedallionShell uid={uid}>
            {/* Cloak silhouette */}
            <path d="M12 58L18 39H46L52 58Z" fill="#1b2d44" stroke="#0d1016" strokeWidth="1.1" />
            {/* Steel pauldrons & breastplate */}
            <path
              d="M14 58L17 42C20 38 25 36.5 32 36.5C39 36.5 44 38 47 42L50 58Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            {/* Valorian surcoat & central chest ridge */}
            <path d="M24 38L32 42L40 38L38.5 58H25.5Z" fill="#233d5c" stroke="#0d1016" strokeWidth="1" />
            <path d="M32 38V57" stroke={`url(#gold-${uid})`} strokeWidth="1.3" />
            {/* Layered pauldrons */}
            <path
              d="M13 43.5C13 38.5 17.5 35.5 23 36.5L25 43.5C21 44.5 16.5 45 13 43.5Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            <path
              d="M51 43.5C51 38.5 46.5 35.5 41 36.5L39 43.5C43 44.5 47.5 45 51 43.5Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            {/* Steel gorget */}
            <path
              d="M25 34.5H39L37 39.5C34 40.8 30 40.8 27 39.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1"
            />
            {/* Barbute / Infantry Helm */}
            <path
              d="M23.5 25C23.5 16.5 27 12.5 32 12.5C37 12.5 40.5 16.5 40.5 25L38.5 34.5C35 36.2 29 36.2 25.5 34.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            {/* Helm medial ridge & brow trim */}
            <path d="M32 12.5V22.5" stroke="#dce4ef" strokeWidth="1.2" strokeOpacity="0.65" />
            <path d="M24.5 23.5H39.5" stroke={`url(#gold-${uid})`} strokeWidth="1.3" />
            {/* T-visor opening with shadowed face */}
            <path
              d="M26.5 24.5H37.5V27.2H33.5V33.8H30.5V27.2H26.5Z"
              fill="#0c0f15"
              stroke="#1f242e"
              strokeWidth="0.8"
            />
            {/* Upright Broadsword (right foreground) */}
            <path
              d="M46.5 12L49.5 15.5L46.5 41.5L43 41.5L43.5 15.5Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M46.2 15V39.5" stroke="#535c69" strokeWidth="1" />
            <path
              d="M39.5 41.5H50.5"
              stroke={`url(#gold-${uid})`}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path d="M45 43V51" stroke={`url(#leather-${uid})`} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="45" cy="52" r="2" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.9" />
            {/* Left-shoulder Heater Shield corner */}
            <path
              d="M10.5 34.5H23.5V46C23.5 51.8 17 56.5 17 56.5C17 56.5 10.5 51.8 10.5 46Z"
              fill="#1c3554"
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M17 36V54.5M12 43H22" stroke="#c8a556" strokeWidth="1.4" />
          </MedallionShell>
        </svg>
      );

    /* 2. SPEARMAN — Armored pikeman carrying a long spear */
    case 'spearman':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#213542" bgMid="#13212b" bgOuter="#0a1015" />
          <MedallionShell uid={uid}>
            {/* Long Ash Pike Shaft running diagonally behind/across */}
            <path
              d="M12 56L45 16"
              stroke={`url(#leather-${uid})`}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path d="M12 56L45 16" stroke="#0d1016" strokeWidth="3.6" strokeOpacity="0.25" />
            {/* Crimson-slate tattered pennant under spearhead */}
            <path
              d="M39 23.5L32.5 29.5L37 31.5L39.5 25Z"
              fill="#6e282d"
              stroke="#0d1016"
              strokeWidth="0.9"
            />
            {/* Leaf-Bladed Steel Spearhead */}
            <path
              d="M42.5 18.5L51.5 9.5L47.5 22.5L44 21Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M44.5 19L50.5 11" stroke="#eef3f8" strokeWidth="0.9" strokeOpacity="0.7" />
            <path d="M41.5 19.5L45.5 23" stroke={`url(#gold-${uid})`} strokeWidth="2.1" strokeLinecap="round" />

            {/* Mail & Scale Brigandine Shoulders */}
            <path
              d="M14 58L18 42C21 38.5 26 37 32 37C38 37 43 38.5 46 42L50 58Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            {/* Surcoat V-tabard & leather baldric */}
            <path d="M23 39L32 45L41 39L39 58H25Z" fill="#243c4f" stroke="#0d1016" strokeWidth="1" />
            <path d="M20 40L41 56" stroke={`url(#leather-${uid})`} strokeWidth="3" />
            <rect x="29" y="46" width="3.5" height="3.5" rx="0.6" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.8" />

            {/* Head & Iron Kettle Helmet (Chapel-de-fer) */}
            <path
              d="M26 31.5C26 27.5 28.5 25 32 25C35.5 25 38 27.5 38 31.5V37.5H26Z"
              fill="#191d24"
              stroke="#0d1016"
              strokeWidth="1"
            />
            {/* Shadowed face opening & steel nose/cheek guard */}
            <path d="M28 28.5H36V33.5H28Z" fill="#0d1016" />
            <path d="M29.2 30.2H31.2M33 30.2H34.8" stroke="#9aa4b2" strokeWidth="0.9" strokeLinecap="round" />
            {/* Kettle Hat Dome */}
            <path
              d="M22.5 25.5C22.5 18.2 26.8 14.5 32 14.5C37.2 14.5 41.5 18.2 41.5 25.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            {/* Characteristic wide sloping brim */}
            <path
              d="M17.5 27.2C23.5 23.8 40.5 23.8 46.5 27.2L44.5 29.2C39 26.6 25 26.6 19.5 29.2Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Steel buckler on left forearm */}
            <circle cx="19" cy="49" r="7.5" fill={`url(#darkIron-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
            <circle cx="19" cy="49" r="2.6" fill={`url(#steel-${uid})`} stroke="#0d1016" strokeWidth="0.9" />
          </MedallionShell>
        </svg>
      );

    /* 3. ARCHER — Leather-armored soldier with a standard bow */
    case 'archer':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#213327" bgMid="#142018" bgOuter="#0a100c" />
          <MedallionShell uid={uid}>
            {/* Quiver & arrow fletchings behind right shoulder */}
            <path d="M38 30L46 18L50 20.5L42 35Z" fill={`url(#leather-${uid})`} stroke="#0d1016" strokeWidth="1.1" />
            <path d="M46 18L48.5 14.5M48 19.5L51 16.2" stroke="#9aa4b2" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M47.5 15.5L49.5 13.8M49.5 17L51.5 15.3" stroke="#5d8c69" strokeWidth="1.5" strokeLinecap="round" />

            {/* Forest-wool cloak & boiled-leather jerkin */}
            <path
              d="M14 58L19 40C22 37 26.5 36 32 36C37.5 36 42 37 45 40L50 58Z"
              fill="#233a2c"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path
              d="M21 41C24 38.5 28 37.5 32 37.5C36 37.5 40 38.5 43 41L41.5 58H22.5Z"
              fill={`url(#leather-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            {/* Leather chest strap & iron studs */}
            <path d="M23 39L38 56" stroke="#301e10" strokeWidth="3.2" />
            <circle cx="28" cy="45" r="1.2" fill={`url(#gold-${uid})`} />
            <circle cx="33" cy="50.5" r="1.2" fill={`url(#gold-${uid})`} />

            {/* Hooded Ranger Head */}
            <path
              d="M21.5 29C21.5 19.5 26 14 32 14C38 14 42.5 19.5 42.5 29L40.5 38.5H23.5Z"
              fill="#264030"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            {/* Inner hood shadow & sharp jaw */}
            <path
              d="M25.5 25C25.5 20.5 28.5 18 32 18C35.5 18 38.5 20.5 38.5 25C38.5 30 36 34.5 32 35.5C28 34.5 25.5 30 25.5 25Z"
              fill="#0d120f"
            />
            <path
              d="M27.5 29.2C27.5 27.5 29.5 26.8 32 26.8C34.5 26.8 36.5 27.5 36.5 29.2C36 32.5 34.2 34.8 32 35.2C29.8 34.8 28 32.5 27.5 29.2Z"
              fill="#8f725c"
            />
            <path d="M29 25.5H31.2M33 25.5H35" stroke="#c8d1dc" strokeWidth="0.9" strokeLinecap="round" />

            {/* Curved Yew Standard Bow & Drawn Arrow */}
            <path
              d="M19 14C29.5 21 29.5 43 19 50"
              stroke={`url(#leather-${uid})`}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path d="M19 14.5L13.5 32L19 49.5" stroke="#cfc4ac" strokeWidth="1.1" />
            {/* Nocked Broadhead Arrow */}
            <path d="M13.5 32H45.5" stroke="#c7a97d" strokeWidth="1.8" strokeLinecap="round" />
            <path
              d="M42.5 28.8L49.5 32L42.5 35.2L44 32Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            <path d="M12 29.8L15.5 32L12 34.2" stroke="#5d8c69" strokeWidth="1.6" strokeLinecap="round" />
          </MedallionShell>
        </svg>
      );

    /* 4. CAVALRY — Armored mounted knight */
    case 'cavalry':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#38251a" bgMid="#22160f" bgOuter="#0f0a07" />
          <MedallionShell uid={uid}>
            {/* Knight in Rear-Upper Saddle */}
            <path
              d="M12 45L15 30C17.5 27.5 21.5 26.5 25.5 27L29 36L16 47Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            {/* Muted Crimson Knight Plume */}
            <path
              d="M17 15C13 13.5 10.5 15.5 9.5 19.5C13 18.5 15.5 18.8 18 20.5Z"
              fill="#7c262c"
              stroke="#0d1016"
              strokeWidth="1"
            />
            {/* Knight Close-Helm */}
            <path
              d="M16.5 22C16.5 15.8 19.5 13 23.5 13C27 13 29.5 15.8 29.5 21L28 27H17.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path d="M23 18.5H29L27.5 22H23Z" fill="#0d1016" />
            <path d="M22.5 18.5H28.5" stroke={`url(#gold-${uid})`} strokeWidth="1.1" />

            {/* Couched Steel-Tipped Lance cutting across */}
            <path d="M8 34.5H49" stroke={`url(#leather-${uid})`} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M18 34.5H25" stroke={`url(#gold-${uid})`} strokeWidth="3.2" strokeLinecap="round" />
            <path
              d="M46.5 31.2L55.5 34.5L46.5 37.8Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />

            {/* Armored Warhorse Chest & Neck (foreground right) */}
            <path
              d="M16 58L22 41L32 30L39.5 23L47.5 25.5L51 35L45.5 38.5L40 37.5L39 45L42 58H16Z"
              fill={`url(#leather-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Steel Peytral (horse chest armor) */}
            <path
              d="M21 44C26 41 34 41.5 39.5 46L37.5 55.5H19Z"
              fill={`url(#darkIron-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.2"
            />
            {/* Steel Chamfron (armored horse head plate) */}
            <path
              d="M36.5 23L47.5 25.5L50.8 34.5L45.5 37.2L38.5 31.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <path d="M40.5 24.5L48.5 33.5" stroke={`url(#gold-${uid})`} strokeWidth="1.2" />
            <circle cx="43.5" cy="28" r="1.1" fill="#0d1016" />
          </MedallionShell>
        </svg>
      );

    /* 5. HEALER — Medieval battlefield medic */
    case 'healer':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs
            uid={uid}
            bgInner="#1b3a33"
            bgMid="#112420"
            bgOuter="#091311"
            accentTint="#56b893"
          />
          <MedallionShell uid={uid}>
            {/* Subtle restorative glow behind apothecary lantern */}
            <circle cx="46" cy="26" r="11" fill={`url(#glow-${uid})`} />

            {/* Heavy Cleric Mantle & Linen Vestments */}
            <path
              d="M13 58L17.5 40C20.5 36.5 26 35 32 35C38 35 43.5 36.5 46.5 40L51 58Z"
              fill="#22453c"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            {/* Iron-trimmed layered shoulder cowl */}
            <path
              d="M18 40.5C22 44.5 27 46 32 46C37 46 42 44.5 46 40.5L42 36C39 37.5 35.5 38 32 38C28.5 38 25 37.5 22 36Z"
              fill="#2f5c50"
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            {/* Leather medic cross-strap & pouch */}
            <path d="M20 39L39 57" stroke={`url(#leather-${uid})`} strokeWidth="3.2" />
            <rect
              x="25"
              y="47"
              width="9"
              height="8"
              rx="1.2"
              fill={`url(#leather-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1"
            />
            {/* Embossed medic cross on chest clasp / satchel */}
            <path d="M32 38.5V43.5M29.5 41H34.5" stroke={`url(#gold-${uid})`} strokeWidth="1.6" strokeLinecap="round" />

            {/* Cowled Hood & Circlet */}
            <path
              d="M21 31C21 19.5 25.5 13.5 32 13.5C38.5 13.5 43 19.5 43 31L40.5 38.5H23.5Z"
              fill="#274f45"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path
              d="M25.5 26C25.5 21 28.2 18.5 32 18.5C35.8 18.5 38.5 21 38.5 26C38.5 31 35.5 35 32 35.5C28.5 35 25.5 31 25.5 26Z"
              fill="#0d1412"
            />
            <path
              d="M27.5 28.5C27.5 26.5 29.5 25.5 32 25.5C34.5 25.5 36.5 26.5 36.5 28.5C36.2 32 34.2 34.5 32 35C29.8 34.5 27.8 32 27.5 28.5Z"
              fill="#997f6a"
            />
            {/* Antique-gold brow band */}
            <path d="M25.5 22.5C28 21.5 36 21.5 38.5 22.5" stroke={`url(#gold-${uid})`} strokeWidth="1.3" />

            {/* Apothecary Staff & Brass Reliquary Lantern */}
            <path d="M46 57V31" stroke={`url(#leather-${uid})`} strokeWidth="2.8" strokeLinecap="round" />
            <path
              d="M42.5 22.5H49.5L51 29.5L46 32.5L41 29.5Z"
              fill="#5ec49e"
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M46 19V22.5M46 24V29M43.8 26.5H48.2" stroke={`url(#gold-${uid})`} strokeWidth="1.4" strokeLinecap="round" />
          </MedallionShell>
        </svg>
      );

    /* 6. ASSASSIN — Hooded rogue with dual daggers */
    case 'assassin':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#262234" bgMid="#161420" bgOuter="#09080e" />
          <MedallionShell uid={uid}>
            {/* Dark Layered Mantle & Studded Leather */}
            <path
              d="M12 58L17 40C20.5 37 25.5 36 32 36C38.5 36 43.5 37 47 40L52 58Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path d="M18 41L32 47L46 41L43 56H21Z" fill="#23202e" stroke="#0d1016" strokeWidth="1.1" />

            {/* Deep Pointed Assassin Cowl */}
            <path
              d="M20 33L22.5 18.5L32 12L41.5 18.5L44 33L39.5 40H24.5Z"
              fill="#252230"
              stroke="#0d1016"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Shadowed Face + Cloth Half-Mask */}
            <path
              d="M25.5 24.5C25.5 20.2 28.5 18 32 18C35.5 18 38.5 20.2 38.5 24.5C38.5 30.5 35.5 35 32 36C28.5 35 25.5 30.5 25.5 24.5Z"
              fill="#0b0a10"
            />
            <path
              d="M26 28.5L32 30.5L38 28.5L36.5 35.5L32 37L27.5 35.5Z"
              fill="#332f42"
              stroke="#0d1016"
              strokeWidth="0.9"
            />
            {/* Sharp shadowed eyes */}
            <path d="M27.8 25.2L30.5 25.8M36.2 25.2L33.5 25.8" stroke="#c8cdd8" strokeWidth="1.1" strokeLinecap="round" />

            {/* Dual Crossed Steel Daggers */}
            <path
              d="M15 48L43 22L46.5 24.5L18.5 50.5Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M49 48L21 22L17.5 24.5L45.5 50.5Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Crossguards & Wrapped Hilts */}
            <path d="M14 43L21 50M50 43L43 50" stroke={`url(#gold-${uid})`} strokeWidth="2.3" strokeLinecap="round" />
            <path d="M12.5 51.5L17 47M51.5 51.5L47 47" stroke={`url(#leather-${uid})`} strokeWidth="2.6" strokeLinecap="round" />
          </MedallionShell>
        </svg>
      );

    /* 7. MAGE — Medieval battle mage with staff */
    case 'mage':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs
            uid={uid}
            bgInner="#29224a"
            bgMid="#18142e"
            bgOuter="#0b0916"
            accentTint="#eab308"
          />
          <MedallionShell uid={uid}>
            {/* Arcane Sun-Stone Glow */}
            <circle cx="47.5" cy="19.5" r="11.5" fill={`url(#glow-${uid})`} />

            {/* Battle-Mage Armored Pauldrons & Robed Chest */}
            <path
              d="M13 58L17.5 40.5C21 37 26 35.5 32 35.5C38 35.5 43 37 46.5 40.5L51 58Z"
              fill="#231e42"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path
              d="M14 43.5C14.5 38.5 18.5 35.5 24 36.5L25.5 43C21.5 44.5 17 44.5 14 43.5Z"
              fill={`url(#darkIron-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.1"
            />
            <path
              d="M50 43.5C49.5 38.5 45.5 35.5 40 36.5L38.5 43C42.5 44.5 47 44.5 50 43.5Z"
              fill={`url(#darkIron-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.1"
            />
            <path d="M27 38L32 49L37 38" stroke={`url(#gold-${uid})`} strokeWidth="1.4" />

            {/* Deep Draped War-Mage Hood */}
            <path
              d="M20.5 33.5L22.5 18.5L32 12.5L41.5 18.5L43.5 33.5L39.5 39.5H24.5Z"
              fill="#2a234f"
              stroke="#0d1016"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M22.5 18.5L32 13L41.5 18.5"
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Shadowed Face & Grey-Bearded Focus */}
            <path
              d="M25.5 25C25.5 20.5 28.5 18 32 18C35.5 18 38.5 20.5 38.5 25C38.5 30.5 35.5 35.5 32 36.5C28.5 35.5 25.5 30.5 25.5 25Z"
              fill="#0d0c16"
            />
            <path d="M28 29L32 37.5L36 29C34.5 28 29.5 28 28 29Z" fill="#7d8494" stroke="#0d1016" strokeWidth="0.9" />
            <path d="M28.5 25.5H30.8M33.2 25.5H35.5" stroke="#fde047" strokeWidth="1.1" strokeLinecap="round" />

            {/* Gnarled Iron-Bound Oak Staff & Sun-Stone Finial */}
            <path d="M40.5 57L46.5 24" stroke={`url(#leather-${uid})`} strokeWidth="3.1" strokeLinecap="round" />
            <path
              d="M42.5 23.5L47.5 15L52 22.5"
              stroke={`url(#gold-${uid})`}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="47.5" cy="19.5" r="4.2" fill="#e6ac2e" stroke="#0d1016" strokeWidth="1.1" />
            <circle cx="46.3" cy="18.2" r="1.4" fill="#fef3c7" />
          </MedallionShell>
        </svg>
      );

    /* 8. TANK — Heavily armored shield-bearing warrior */
    case 'tank':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#232c3a" bgMid="#151b24" bgOuter="#0a0d12" />
          <MedallionShell uid={uid}>
            {/* Massive Juggernaut Shoulders */}
            <path
              d="M11 58L14 40C18 35.5 24.5 34 33 34C41.5 34 48 35.5 51.5 40L54 58Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.4"
            />
            {/* Multi-lame heavy pauldrons */}
            <path
              d="M39 36.5C44.5 35.5 50 38 52.5 43L48 49.5L39 46Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path d="M41 41.5L51.5 43.5" stroke="#0d1016" strokeWidth="1.1" />

            {/* Heavy Greathelm */}
            <path
              d="M23.5 22C23.5 15.5 27.5 12.5 33 12.5C38.5 12.5 42.5 15.5 42.5 22V34.5C39 36.5 27 36.5 23.5 34.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            {/* Antique-gold cross brow & central nasal rib */}
            <path d="M33 13V35.5M23.8 23H42.2" stroke={`url(#gold-${uid})`} strokeWidth="2.1" />
            <path d="M26 21.5H31.5V23.8H26ZM34.5 21.5H40V23.8H34.5Z" fill="#0b0d12" />
            {/* Breathing vents */}
            <path d="M26.5 27.5H30M26.5 30.2H30M36 27.5H39.5M36 30.2H39.5" stroke="#161a22" strokeWidth="1.2" strokeLinecap="round" />

            {/* Towering Riveted Tower Pavise Shield */}
            <path
              d="M11.5 25.5H33.5V48.5L22.5 57.5L11.5 48.5Z"
              fill="#1c3047"
              stroke={`url(#gold-${uid})`}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M13.5 27.5H22.5V54.8L13.5 47.4Z"
              fill="#26405e"
            />
            <path d="M22.5 27V55.5M13 39H32" stroke={`url(#steel-${uid})`} strokeWidth="1.8" />
            <circle cx="22.5" cy="39" r="4" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="1.1" />
            <circle cx="15.2" cy="29.5" r="0.9" fill="#cbd5e1" />
            <circle cx="29.8" cy="29.5" r="0.9" fill="#cbd5e1" />
          </MedallionShell>
        </svg>
      );

    /* 9. SIEGE CART — Detailed medieval siege machine */
    case 'siege_engine':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#352418" bgMid="#1f150e" bgOuter="#0e0906" />
          <MedallionShell uid={uid}>
            {/* Ground shadow */}
            <ellipse cx="32" cy="49.5" rx="20" ry="3.2" fill="#070504" fillOpacity="0.65" />

            {/* Iron-Braced Timber Chassis */}
            <path
              d="M13 42.5L49 42.5L51 46.5L11 46.5Z"
              fill={`url(#leather-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            {/* A-Frame Heavy Oak Supports */}
            <path
              d="M18 42.5L31.5 23L44 42.5"
              stroke={`url(#leather-${uid})`}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <path
              d="M18 42.5L31.5 23L44 42.5"
              stroke="#0d1016"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            {/* Iron gusset plate at apex */}
            <path
              d="M27.5 27L31.5 21.5L35.5 27Z"
              fill={`url(#darkIron-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1"
            />

            {/* Throwing Arm & Sling Cup */}
            <path d="M19 20L45.5 34.5" stroke="#8f5d32" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M29.5 25.8L35 28.8" stroke={`url(#gold-${uid})`} strokeWidth="3.8" strokeLinecap="round" />
            {/* Granite Stone Payload */}
            <circle cx="18.5" cy="19.5" r="5" fill={`url(#steel-${uid})`} stroke="#0d1016" strokeWidth="1.2" />
            <path d="M16 18L19 16.5L21 19" stroke="#cbd5e1" strokeWidth="0.9" strokeOpacity="0.6" />

            {/* Coiled Torsion Rope Drum */}
            <rect
              x="27"
              y="37.5"
              width="9"
              height="5"
              rx="1"
              fill="#a3865b"
              stroke="#0d1016"
              strokeWidth="1"
            />

            {/* Spoked Iron-Rimmed Oak Wheels */}
            {[20, 44].map((wx) => (
              <g key={wx}>
                <circle
                  cx={wx}
                  cy="46.5"
                  r="6.2"
                  fill="#452b16"
                  stroke={`url(#steel-${uid})`}
                  strokeWidth="1.8"
                />
                <path
                  d={`M${wx - 4.2} 46.5H${wx + 4.2}M${wx} 42.3V50.7`}
                  stroke="#7a5230"
                  strokeWidth="1.2"
                />
                <circle cx={wx} cy="46.5" r="1.8" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.8" />
              </g>
            ))}
          </MedallionShell>
        </svg>
      );

    /* 10. GOLEM — Massive stone creature with glowing eyes */
    case 'golem':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs
            uid={uid}
            bgInner="#212d36"
            bgMid="#131b21"
            bgOuter="#090d10"
            accentTint="#58c7e8"
          />
          <MedallionShell uid={uid}>
            {/* Massive Craggy Granite Shoulders */}
            <path
              d="M9 58L13 36L21 29H43L51 36L55 58Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Sunlit left stone facets */}
            <path d="M13 36L21 29L27 36L23 58H9Z" fill="#505b66" stroke="#0d1016" strokeWidth="1" />
            <path d="M43 29L51 36L55 58H43L40 36Z" fill="#2d343d" stroke="#0d1016" strokeWidth="1" />

            {/* Tarnished Bronze Chest Harness & Runic Core */}
            <path
              d="M27 39L32 35L37 39L35 50H29Z"
              fill="#26313a"
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.2"
            />
            <path
              d="M32 38L36 43L32 48L28 43Z"
              fill="#5ad2f4"
              stroke="#0d1016"
              strokeWidth="1"
            />
            <path d="M32 40V46" stroke="#e0f7ff" strokeWidth="1.2" strokeLinecap="round" />

            {/* Monolithic Stone Head & Heavy Brow */}
            <path
              d="M21 24L25 13H39L43 24L40 34H24Z"
              fill="#596470"
              stroke="#0d1016"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M25 13H32V34H24L21 24Z" fill="#6d7987" />
            {/* Cracked stone fissure */}
            <path d="M35 13L33 18.5L36 21" stroke="#181c22" strokeWidth="1.1" strokeLinecap="round" />
            {/* Deep recessed shadow under brow */}
            <path d="M23.5 22.5H40.5L39 27.5H25Z" fill="#0d1117" />

            {/* Glowing Runic Eyes */}
            <circle cx="28" cy="25" r="4" fill={`url(#glow-${uid})`} />
            <circle cx="36" cy="25" r="4" fill={`url(#glow-${uid})`} />
            <path d="M25.8 24.8L29.8 25.4L27.5 26.5Z" fill="#7be0fc" />
            <path d="M38.2 24.8L34.2 25.4L36.5 26.5Z" fill="#7be0fc" />
            <circle cx="28" cy="25.3" r="0.9" fill="#f0fbff" />
            <circle cx="36" cy="25.3" r="0.9" fill="#f0fbff" />
          </MedallionShell>
        </svg>
      );

    /* 11. GREATSWORD WARRIOR — Heavily armored two-handed sword fighter */
    case 'greatsword':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#381b21" bgMid="#211014" bgOuter="#0e0709" />
          <MedallionShell uid={uid}>
            {/* Heavy Zweihander Blade resting diagonally behind/across */}
            <path
              d="M14 48L46.5 11.5L51.5 9.5L49 15L17.5 51Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M20 44.5L48.5 12.5" stroke="#535c69" strokeWidth="1" />

            {/* Gothic Blackened Plate & Crimson Tabard */}
            <path
              d="M13 58L16.5 40.5C20.5 36.5 26 35 32 35C38 35 43.5 36.5 47.5 40.5L51 58Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path d="M24 38L32 45L40 38L38 58H26Z" fill="#5e1f26" stroke="#0d1016" strokeWidth="1" />
            {/* Fluted Spiked Pauldrons */}
            <path
              d="M11 43C12 36.5 17.5 33.5 23.5 36L25 43.5C20.5 45 15 45 11 43Z"
              fill={`url(#steel-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.2"
            />
            <path
              d="M53 43C52 36.5 46.5 33.5 40.5 36L39 43.5C43.5 45 49 45 53 43Z"
              fill={`url(#steel-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.2"
            />

            {/* Pointed Gothic Armet Helmet */}
            <path
              d="M24 23C24 16 27.5 12.5 32 12.5C36.5 12.5 40 16 40 23L37.5 35H26.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            {/* Beaked Visor & Gold Trim */}
            <path
              d="M25.5 23.5L32 21.5L38.5 23.5L36.5 31L32 33L27.5 31Z"
              fill={`url(#darkIron-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1"
            />
            <path d="M27 24.5L31 25.5M37 24.5L33 25.5" stroke="#0a0c10" strokeWidth="1.6" strokeLinecap="round" />

            {/* Zweihander Crossguard, Parrying Lugs & Long Grip */}
            <path
              d="M16.5 39L26 48.5"
              stroke={`url(#gold-${uid})`}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path d="M13 52L21 44" stroke={`url(#leather-${uid})`} strokeWidth="3.4" strokeLinecap="round" />
            <circle cx="12" cy="53" r="2.2" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.9" />
          </MedallionShell>
        </svg>
      );

    /* 12. LONGBOWMAN — Specialized longbow soldier */
    case 'longbowman':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#1c2c40" bgMid="#111b28" bgOuter="#080d14" />
          <MedallionShell uid={uid}>
            {/* Slate-Blue Cloak & Riveted Brigandine */}
            <path
              d="M14 58L18 40C21.5 37 26.5 36 32.5 36C38.5 36 43 37 46 40L50 58Z"
              fill="#1f3147"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path
              d="M22 40.5C25 38 29 37.2 33 37.2C37 37.2 40.5 38 43 40.5L41.5 58H23.5Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            {/* Brass brigandine rivets */}
            <circle cx="28" cy="44" r="1" fill={`url(#gold-${uid})`} />
            <circle cx="37" cy="44" r="1" fill={`url(#gold-${uid})`} />
            <circle cx="28" cy="50" r="1" fill={`url(#gold-${uid})`} />
            <circle cx="37" cy="50" r="1" fill={`url(#gold-${uid})`} />

            {/* Open-Faced Steel Archer's Sallet Helmet (distinct from hooded Archer) */}
            <path
              d="M24 27.5C24 22.5 27.5 20 32.5 20C37.5 20 40.5 22.5 40.5 27.5C40.5 32.5 37.5 36 32.5 36.5C27.5 36 24 32.5 24 27.5Z"
              fill="#917762"
              stroke="#0d1016"
              strokeWidth="1"
            />
            {/* Sallet Dome & Extended Neck Tail */}
            <path
              d="M20.5 26C21.5 16.5 26.5 13 32.5 13C38.5 13 42.5 17 43 24.5L39.5 26C35 23.5 28 23.5 23 26.5L19 29Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M23.5 23.8H41.5" stroke={`url(#gold-${uid})`} strokeWidth="1.2" />
            <path d="M30 26.8H32.5M34.8 26.8H37.2" stroke="#181b22" strokeWidth="1.1" strokeLinecap="round" />

            {/* Tall English Warbow spanning nearly full medallion height */}
            <path
              d="M19.5 10.5C31 19 31 45 19.5 53.5"
              stroke={`url(#leather-${uid})`}
              strokeWidth="3.3"
              strokeLinecap="round"
            />
            {/* Gold horn bow-nocks */}
            <circle cx="19.5" cy="10.5" r="1.5" fill={`url(#gold-${uid})`} />
            <circle cx="19.5" cy="53.5" r="1.5" fill={`url(#gold-${uid})`} />
            {/* Drawn Bowstring */}
            <path d="M19.5 11L13.5 32L19.5 53" stroke="#cbd5e1" strokeWidth="1.1" />
            {/* Heavy Bodkin War Arrow */}
            <path d="M13.5 32H49" stroke="#d8be89" strokeWidth="2" strokeLinecap="round" />
            <path
              d="M46 29.2L53.5 32L46 34.8L47.5 32Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            <path d="M12 29.5L15.8 32L12 34.5" stroke="#5385b8" strokeWidth="1.7" strokeLinecap="round" />
          </MedallionShell>
        </svg>
      );

    /* 13. BERSERKER — Dual-wielding axe fury warrior */
    case 'berserker':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#3c1b1d" bgMid="#211012" bgOuter="#0d0708" accentTint="#dc2626" />
          <MedallionShell uid={uid}>
            <circle cx="32" cy="30" r="22" fill={`url(#glow-${uid})`} opacity="0.48" />
            {/* Fur-Trimmed Ironhide Mantle & Crimson War Harness */}
            <path
              d="M12 58L17 39C20.5 36.5 26 35.5 32 35.5C38 35.5 43.5 36.5 47 39L52 58Z"
              fill="#3d2822"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path d="M16 40.5C21 37 26 36.5 32 36.5C38 36.5 43 37 48 40.5" stroke="#857063" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M23 39L41 56M41 39L23 56" stroke="#7f1d1d" strokeWidth="2.8" />
            <circle cx="32" cy="47.5" r="2.8" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="1" />

            {/* Crossed Dual Battleaxes behind shoulders */}
            <path d="M15 47L46 15M49 47L18 15" stroke={`url(#leather-${uid})`} strokeWidth="2.6" strokeLinecap="round" />
            {/* Left Axe Blade */}
            <path
              d="M11 22C13 15 17 12 22 14L20 24C16 25 13 24 11 22Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Right Axe Blade */}
            <path
              d="M53 22C51 15 47 12 42 14L44 24C48 25 51 24 53 22Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />

            {/* Scarred Face, Crimson War Paint & Braided Beard */}
            <path
              d="M24 27C24 21 27.5 18 32 18C36.5 18 40 21 40 27V33.5L36.5 41L32 43.5L27.5 41L24 33.5Z"
              fill="#9a7b66"
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            {/* Braided Dark Beard */}
            <path
              d="M25.5 31L27 42.5L32 45.5L37 42.5L38.5 31C35.5 33.5 28.5 33.5 25.5 31Z"
              fill="#2c1d18"
              stroke="#0d1016"
              strokeWidth="1"
            />
            {/* Iron Viking Brow Helm with Short Iron Horns */}
            <path
              d="M23 24C23.5 16.5 27.5 13.5 32 13.5C36.5 13.5 40.5 16.5 41 24Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path d="M23.5 21.5C19 19 18 14.5 20.5 12.5C21 15 22.5 17 25 18.5" fill={`url(#steel-${uid})`} stroke="#0d1016" strokeWidth="1" />
            <path d="M40.5 21.5C45 19 46 14.5 43.5 12.5C43 15 41.5 17 39 18.5" fill={`url(#steel-${uid})`} stroke="#0d1016" strokeWidth="1" />
            <path d="M23 23.8H41" stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
            <path d="M27.5 26.8H30M34 26.8H36.5" stroke="#dc2626" strokeWidth="1.3" strokeLinecap="round" />
          </MedallionShell>
        </svg>
      );

    /* 14. BLADE DANCER — Agile dual-sword duelist */
    case 'blade_dancer':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#183244" bgMid="#0e1e2b" bgOuter="#070d14" accentTint="#38bdf8" />
          <MedallionShell uid={uid}>
            <circle cx="32" cy="30" r="22" fill={`url(#glow-${uid})`} opacity="0.32" />
            {/* Sleek Midnight Brigandine & Flowing Teal-Edged Scarf */}
            <path
              d="M15 58L19 40C22.5 37 27 36 32 36C37 36 41.5 37 45 40L49 58Z"
              fill="#192838"
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path
              d="M19.5 39C25 36.5 39 36.5 44.5 39L41 44.5L23 44.5Z"
              fill="#164e63"
              stroke="#0d1016"
              strokeWidth="1"
            />
            <path d="M22 41L42 41" stroke={`url(#gold-${uid})`} strokeWidth="1.2" />

            {/* Dual Curved Saber Blades sweeping upward */}
            <path
              d="M16 49C13 35 16 20 26 11C22 22 20 35 21 47Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <path
              d="M48 49C51 35 48 20 38 11C42 22 44 35 43 47Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <path d="M15 47H23M41 47H49" stroke={`url(#gold-${uid})`} strokeWidth="2.2" strokeLinecap="round" />

            {/* Half-Masked Duelist Helm & Sharp Eyes */}
            <path
              d="M25 26C25 20.5 28 17.5 32 17.5C36 17.5 39 20.5 39 26C39 31.5 36 35.5 32 36C28 35.5 25 31.5 25 26Z"
              fill="#1e293b"
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            <path
              d="M24 23C24.5 16.5 28 14 32 14C36 14 39.5 16.5 40 23L37 24.5C33.5 22.8 30.5 22.8 27 24.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            <path d="M28 25.5L30.5 26.2M36 25.5L33.5 26.2" stroke="#7dd3fc" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M26 29L32 34L38 29V35L32 38L26 35Z" fill="#0e7490" stroke="#0d1016" strokeWidth="0.9" />
          </MedallionShell>
        </svg>
      );

    /* 15. EXECUTIONER — Heavy two-handed headsman */
    case 'executioner':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#351920" bgMid="#1b0e12" bgOuter="#0a0608" accentTint="#e11d48" />
          <MedallionShell uid={uid}>
            <circle cx="32" cy="30" r="22" fill={`url(#glow-${uid})`} opacity="0.34" />
            {/* Massive Vertical Executioner Blade Centered Behind */}
            <path
              d="M28.5 8H35.5V41H28.5Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path d="M32 10V39" stroke="#475569" strokeWidth="1.1" />

            {/* Heavy Black-Iron Pauldrons & Breastplate */}
            <path
              d="M12 58L16 39C20 36 25.5 35 32 35C38.5 35 44 36 48 39L52 58Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.4"
            />
            <path d="M16 40C20 35 24 35.5 26 42L14 46Z" fill={`url(#steel-${uid})`} stroke="#0d1016" strokeWidth="1.1" />
            <path d="M48 40C44 35 40 35.5 38 42L50 46Z" fill={`url(#steel-${uid})`} stroke="#0d1016" strokeWidth="1.1" />

            {/* Iron-Grated Executioner Hood & Visor */}
            <path
              d="M24 27C24 19 27.5 15 32 15C36.5 15 40 19 40 27L39 36.5H25Z"
              fill="#1f1b24"
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path
              d="M25.5 22.5C28 21 36 21 38.5 22.5L37.5 34.5L32 37L26.5 34.5Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            <path d="M27.5 26.5H31M33 26.5H36.5" stroke="#fb7185" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M29 31.5H35" stroke={`url(#gold-${uid})`} strokeWidth="1.2" />

            {/* Heavy Crossguard & Pommel in Foreground */}
            <path d="M18 46.5H46" stroke={`url(#gold-${uid})`} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M32 46.5V56.5" stroke={`url(#leather-${uid})`} strokeWidth="3.4" strokeLinecap="round" />
            <circle cx="32" cy="57" r="2.2" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.9" />
          </MedallionShell>
        </svg>
      );

    /* 16. ICE MAGE — Frost crystal caster */
    case 'ice_mage':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#173852" bgMid="#0e2235" bgOuter="#060e18" accentTint="#7dd3fc" />
          <MedallionShell uid={uid}>
            <circle cx="38" cy="24" r="18" fill={`url(#glow-${uid})`} opacity="0.52" />
            {/* Frost-Lined Cobalt Cloak & Silver Mantlet */}
            <path
              d="M14 58L19 39C22.5 36.5 27 35.5 32 35.5C37 35.5 41.5 36.5 45 39L50 58Z"
              fill="#153554"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path
              d="M21 38.5C25 36 39 36 43 38.5L39.5 46L32 48L24.5 46Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            {/* Ice Rune Brooch */}
            <path d="M32 40L35 43.5L32 47L29 43.5Z" fill="#7dd3fc" stroke="#0d1016" strokeWidth="0.9" />

            {/* Pointed Frost-Trimmed Cowl */}
            <path
              d="M22.5 35C22.5 24 25.5 14 32 12.5C38.5 14 41.5 24 41.5 35Z"
              fill="#1b4368"
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <ellipse cx="32" cy="26.5" rx="5.5" ry="6.5" fill="#0d1521" stroke="#38bdf8" strokeWidth="0.9" />
            <path d="M29.2 26H30.8M33.2 26H34.8" stroke="#bae6fd" strokeWidth="1.4" strokeLinecap="round" />

            {/* Rimewood Staff & Crystalline Ice Shard */}
            <path d="M46 56V25" stroke={`url(#steel-${uid})`} strokeWidth="2.8" strokeLinecap="round" />
            <path
              d="M46 11L51 19L46 27L41 19Z"
              fill="#bae6fd"
              stroke="#0284c7"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M46 13.5V24.5M43 19H49" stroke="#ffffff" strokeWidth="0.9" strokeOpacity="0.8" />
          </MedallionShell>
        </svg>
      );

    /* 17. FIRE SORCERER — Burning fireball pyromancer */
    case 'fire_sorcerer':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#4a1d14" bgMid="#29100b" bgOuter="#100604" accentTint="#f97316" />
          <MedallionShell uid={uid}>
            <circle cx="43" cy="25" r="18" fill={`url(#glow-${uid})`} opacity="0.62" />
            {/* Scorched Crimson Mantle & Brass Rune Collar */}
            <path
              d="M14 58L19 39C22.5 36.5 27 35.5 32 35.5C37 35.5 41.5 36.5 45 39L50 58Z"
              fill="#681c18"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path
              d="M21 39C25 36 39 36 43 39L40 45.5H24Z"
              fill={`url(#gold-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />

            {/* Flame-Crowned Iron Circlet & Ember Hood */}
            <path
              d="M22.5 35C22.5 24 25.5 14 31.5 13C37.5 14 40.5 24 40.5 35Z"
              fill="#4a1412"
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <ellipse cx="31.5" cy="26.5" rx="5.5" ry="6.5" fill="#160a09" stroke="#f59e0b" strokeWidth="0.9" />
            <path d="M28.8 26H30.5M32.5 26H34.2" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M26 19.5L31.5 12L37 19.5" stroke={`url(#gold-${uid})`} strokeWidth="1.4" strokeLinejoin="round" />

            {/* Ignited Fireball Orb & Bronze Staff */}
            <path d="M46 56V30" stroke={`url(#leather-${uid})`} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="46" cy="22" r="7.5" fill="#ea580c" stroke="#fed7aa" strokeWidth="1.2" />
            <circle cx="46" cy="22" r="4.2" fill="#fde047" />
            <path d="M46 11C48 15 51 17 49 22C47 18 45 18 43 21C43 16 44.5 13.5 46 11Z" fill="#fb923c" />
          </MedallionShell>
        </svg>
      );

    /* 18. STORMCALLER — Chain-lightning tempest caster */
    case 'stormcaller':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#1a3454" bgMid="#101f36" bgOuter="#070c17" accentTint="#38bdf8" />
          <MedallionShell uid={uid}>
            <circle cx="42" cy="22" r="19" fill={`url(#glow-${uid})`} opacity="0.52" />
            {/* Tempest Indigo Cloak & Copper Lightning Pauldrons */}
            <path
              d="M14 58L19 39C22.5 36.5 27 35.5 32 35.5C37 35.5 41.5 36.5 45 39L50 58Z"
              fill="#1c2f4f"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path d="M19 39.5L32 45L45 39.5L42 48H22Z" fill={`url(#darkIron-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1" />

            {/* Storm Crown & Shadowed Hood */}
            <path
              d="M22.5 35C22.5 24 25.5 14 31.5 13C37.5 14 40.5 24 40.5 35Z"
              fill="#1e2d48"
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <ellipse cx="31.5" cy="26.5" rx="5.5" ry="6.5" fill="#0a111f" stroke="#7dd3fc" strokeWidth="0.9" />
            <path d="M29 26H30.6M32.4 26H34" stroke="#7dd3fc" strokeWidth="1.5" strokeLinecap="round" />

            {/* Arc Staff & Crackling Lightning Bolt */}
            <path d="M46 56V26" stroke={`url(#steel-${uid})`} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M42 26C42 21 50 21 50 26" stroke={`url(#gold-${uid})`} strokeWidth="2" strokeLinecap="round" />
            <path
              d="M48 10L41.5 21H46.5L42.5 31L52.5 18.5H47Z"
              fill="#7dd3fc"
              stroke="#0c4a6e"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </MedallionShell>
        </svg>
      );

    /* 19. NECROMANCER — Skull-staff undead summoner */
    case 'necromancer':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#143635" bgMid="#0c2021" bgOuter="#060c0e" accentTint="#2dd4bf" />
          <MedallionShell uid={uid}>
            <circle cx="44" cy="24" r="18" fill={`url(#glow-${uid})`} opacity="0.5" />
            {/* Tattered Deathshroud Vestments & Ribbed Iron Guard */}
            <path
              d="M14 58L19 39C22.5 36.5 27 35.5 32 35.5C37 35.5 41.5 36.5 45 39L50 58Z"
              fill="#192328"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path d="M23 41H41M25 45H39M27 49H37" stroke="#b9c3cf" strokeWidth="1.8" strokeLinecap="round" />

            {/* Deep Funeral Hood & Bone Half-Skull Visor */}
            <path
              d="M21.5 36C21.5 23 25 13.5 31.5 12C38 13.5 41.5 23 41.5 36Z"
              fill="#161b22"
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path
              d="M26 24.5C26 20 28.5 18 31.5 18C34.5 18 37 20 37 24.5C37 29.5 34.5 33 31.5 33.5C28.5 33 26 29.5 26 24.5Z"
              fill="#0a0e12"
              stroke="#2dd4bf"
              strokeWidth="0.9"
            />
            {/* Glowing Teal Eye Pinpoints & Bone Jaw Clasp */}
            <circle cx="29.5" cy="25" r="1.3" fill="#5eead4" />
            <circle cx="33.5" cy="25" r="1.3" fill="#5eead4" />
            <path d="M27.5 30.5H35.5L34 34H29Z" fill="#cbd5e1" stroke="#0d1016" strokeWidth="0.8" />

            {/* Bone-Crowned Necromancer Staff */}
            <path d="M46.5 56V25" stroke="#2c2420" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="46.5" cy="19.5" r="5.2" fill="#cbd5e1" stroke="#0d1016" strokeWidth="1.1" />
            <circle cx="44.8" cy="19" r="1.1" fill="#14b8a6" />
            <circle cx="48.2" cy="19" r="1.1" fill="#14b8a6" />
            <path d="M44.5 22.8H48.5" stroke="#0d1016" strokeWidth="1" />
          </MedallionShell>
        </svg>
      );

    /* 20. DRUID — Thorny root & woodland warden */
    case 'druid':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#1d3b27" bgMid="#102317" bgOuter="#07100b" accentTint="#4ade80" />
          <MedallionShell uid={uid}>
            <circle cx="43" cy="24" r="18" fill={`url(#glow-${uid})`} opacity="0.45" />
            {/* Moss-Green Warden Cloak & Living Bark Mantle */}
            <path
              d="M14 58L19 39C22.5 36.5 27 35.5 32 35.5C37 35.5 41.5 36.5 45 39L50 58Z"
              fill="#1f442a"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path
              d="M21 38.5C25 36.5 39 36.5 43 38.5L39.5 46L32 48L24.5 46Z"
              fill={`url(#leather-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            <circle cx="32" cy="43" r="2.6" fill="#4ade80" stroke={`url(#gold-${uid})`} strokeWidth="1.2" />

            {/* Antler Crown & Woodland Hood */}
            <path d="M25.5 18C21 15.5 19.5 11.5 21 9M22 14.5L18.5 15" stroke="#b08b3f" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M37.5 18C42 15.5 43.5 11.5 42 9M41 14.5L44.5 15" stroke="#b08b3f" strokeWidth="1.8" strokeLinecap="round" />
            <path
              d="M22.5 35C22.5 24 25.5 14.5 31.5 13.5C37.5 14.5 40.5 24 40.5 35Z"
              fill="#183822"
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <ellipse cx="31.5" cy="26.5" rx="5.5" ry="6.5" fill="#9a7b66" stroke="#0d1016" strokeWidth="1" />
            <path d="M27.5 30C29 36 34 36 35.5 30" fill="#3a2a20" stroke="#0d1016" strokeWidth="0.9" />
            <path d="M29 25.5H30.5M32.5 25.5H34" stroke="#181b22" strokeWidth="1.2" strokeLinecap="round" />

            {/* Gnarled Ironwood Staff & Emerald Blossom */}
            <path d="M46.5 56V22C46.5 18 49 15 51.5 14" stroke={`url(#leather-${uid})`} strokeWidth="3" strokeLinecap="round" />
            <circle cx="46.5" cy="20" r="4.5" fill="#22c55e" stroke="#bbf7d0" strokeWidth="1.2" />
            <circle cx="46.5" cy="20" r="1.8" fill="#fef08a" />
          </MedallionShell>
        </svg>
      );

    /* 21. CROSSBOWMAN — Armored arbalestier with leather brigandine, cervelliere & mechanical crossbow */
    case 'crossbowman':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#2d3434" bgMid="#191e1c" bgOuter="#0b0d0c" accentTint="#94a3b8" />
          <MedallionShell uid={uid}>
            {/* Olive-slate padded gambeson & dark-leather riveted brigandine */}
            <path
              d="M14 58L18 41C21.5 37.5 26 36.5 31 36.5C36 36.5 40.5 37.5 44 41L48 58Z"
              fill="#3a4638"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path
              d="M21 38.5L31 43L41 38.5L39.5 58H22.5Z"
              fill={`url(#leather-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            <circle cx="26.5" cy="45" r="1" fill="#cbd5e1" />
            <circle cx="35.5" cy="45" r="1" fill="#cbd5e1" />
            <circle cx="26.5" cy="51" r="1" fill="#cbd5e1" />
            <circle cx="35.5" cy="51" r="1" fill="#cbd5e1" />
            {/* Steel pauldrons */}
            <path
              d="M13 43.5C13 38.5 17 35.8 22 36.8L23.5 43.5C19.5 44.5 16 44.8 13 43.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            {/* Open-faced Cervelliere Steel Skullcap & Leather Cheek Flaps */}
            <path
              d="M21.5 25L20 34.5L25 36.5L27 32H35L37 36.5L41.5 34.5L40 25Z"
              fill={`url(#leather-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            <ellipse cx="31" cy="27.5" rx="6.2" ry="6.8" fill="#c99f80" stroke="#0d1016" strokeWidth="1" />
            <path d="M27.5 26.8H34.5" stroke="#1e1b18" strokeWidth="1.4" strokeLinecap="round" />
            <path
              d="M21 24.5C21 16.5 25.4 13 31 13C36.6 13 41 16.5 41 24.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <rect x="20.6" y="22.4" width="20.8" height="2.8" rx="0.8" fill={`url(#darkIron-${uid})`} stroke="#0d1016" strokeWidth="0.9" />
            <circle cx="25" cy="23.8" r="0.8" fill={`url(#gold-${uid})`} />
            <circle cx="31" cy="23.8" r="0.8" fill={`url(#gold-${uid})`} />
            <circle cx="37" cy="23.8" r="0.8" fill={`url(#gold-${uid})`} />

            {/* Mechanical Crossbow (tilted forward in foreground) */}
            <g transform="translate(36 39) rotate(-22)">
              {/* Curved steel bow prod */}
              <path
                d="M-2 -18C5.5 -12.5 5.5 12.5 -2 18"
                stroke={`url(#steel-${uid})`}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path d="M-2 -18C5.5 -12.5 5.5 12.5 -2 18" stroke="#f1f5f9" strokeWidth="1" strokeOpacity="0.65" />
              {/* Bowstring pulled back to catch */}
              <path d="M-2 -17.5L-9.5 0L-2 17.5" stroke="#e2e8f0" strokeWidth="1.1" />
              {/* Oak tiller stock */}
              <rect
                x="-15"
                y="-2.5"
                width="27"
                height="5"
                rx="1.2"
                fill={`url(#leather-${uid})`}
                stroke="#0d1016"
                strokeWidth="1.1"
              />
              {/* Iron stirrup & heavy steel quarrel bolt */}
              <ellipse cx="14" cy="0" rx="2.4" ry="3.4" stroke={`url(#darkIron-${uid})`} strokeWidth="1.5" />
              <path d="M-9.5 0H14.5" stroke="#d8be89" strokeWidth="1.7" />
              <path d="M13 -2.5L18.5 0L13 2.5Z" fill={`url(#blade-${uid})`} stroke="#0d1016" strokeWidth="0.8" />
              {/* Brass windlass ratchet wheel */}
              <circle cx="-8.5" cy="0.2" r="2.2" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.8" />
            </g>
          </MedallionShell>
        </svg>
      );

    /* 22. FROST ARCHER — Icy blue & silver archer, fur trim & frost bow */
    case 'frost_archer':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#1c3b57" bgMid="#102336" bgOuter="#07101a" accentTint="#7dd3fc" />
          <MedallionShell uid={uid}>
            <circle cx="42" cy="24" r="18" fill={`url(#glow-${uid})`} opacity="0.4" />
            {/* Icy-blue tunic, fur shoulder mantle & silver chest guard */}
            <path
              d="M14 58L19 39.5C22.5 36.5 27 35.5 32 35.5C37 35.5 41.5 36.5 45 39.5L50 58Z"
              fill="#1d567c"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path
              d="M21.5 40.5C24.5 38 28 37.2 32 37.2C36 37.2 39.5 38 42.5 40.5L40.5 58H23.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.15"
            />
            {/* White-silver fur collar */}
            <path
              d="M19 39.5C23 35.2 27.5 34.5 32 34.5C36.5 34.5 41 35.2 45 39.5C41 42 36.5 42.2 32 41.2C27.5 42.2 23 42 19 39.5Z"
              fill="#e2edf7"
              stroke="#0d1016"
              strokeWidth="1"
            />
            <path d="M32 41.5V56.5" stroke="#7dd3fc" strokeWidth="1.2" strokeOpacity="0.85" />
            {/* Pointed Glacial Hood, Fur Rim & Silver Circlet */}
            <path
              d="M20.5 31C20.5 19.5 25.5 13 32 12C38.5 13 43.5 19.5 43.5 31L40.5 38H23.5Z"
              fill="#1d567c"
              stroke="#0d1016"
              strokeWidth="1.25"
            />
            <path
              d="M25.5 25.5C25.5 21 28.5 18.8 32 18.8C35.5 18.8 38.5 21 38.5 25.5C38.5 29.8 36 34 32 35C28 34 25.5 29.8 25.5 25.5Z"
              fill="#0c1521"
            />
            <path d="M24.2 22.8C26.5 18.5 37.5 18.5 39.8 22.8" stroke="#e2edf7" strokeWidth="2.0" strokeLinecap="round" />
            <path d="M29 26.2H30.8M33.2 26.2H35" stroke="#bae6fd" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M24.5 20L32 17.4L39.5 20" stroke="#f1f5f9" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="32" cy="17.8" r="1.6" fill="#7dd3fc" stroke="#0d1016" strokeWidth="0.7" />

            {/* Silver-and-Ice Frost Bow & Frost Arrow */}
            <path
              d="M44 12C51.5 19.5 51.5 42.5 44 50"
              stroke="#cbd5e1"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path d="M44 12C48.5 16.5 49.5 22 49.5 24M44 50C48.5 45.5 49.5 40 49.5 38" stroke="#7dd3fc" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M44 13L40 31L44 49" stroke="#e0f2fe" strokeWidth="0.95" />
            <path d="M35 31H53.5" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M51 28.4L56.8 31L51 33.6Z" fill="#f0f9ff" stroke="#0284c7" strokeWidth="0.8" />
            {/* Subtle diamond frost motes */}
            <path d="M49.5 13L51 15L49.5 17L48 15Z" fill="#e0f2fe" />
            <path d="M53.5 21L54.7 22.5L53.5 24L52.3 22.5Z" fill="#bae6fd" />
          </MedallionShell>
        </svg>
      );

    /* 23. PALADIN — Holy knight with ivory cape, winged/crowned armet, shield & sword */
    case 'paladin':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#3a311e" bgMid="#1f1a11" bgOuter="#0d0b07" accentTint="#facc15" />
          <MedallionShell uid={uid}>
            {/* Ivory & gold holy knight cape behind shoulders */}
            <path
              d="M11 58L15 39C18.5 36.5 22.5 35.5 27 36L24 58Z"
              fill="#f1efe8"
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.3"
            />
            {/* Silver plate cuirass & ivory-gold surcoat */}
            <path
              d="M15 58L18.5 40C22 36.5 26 35.5 32 35.5C38 35.5 42 36.5 45.5 40L49 58Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path d="M24 38L32 42L40 38L38.5 58H25.5Z" fill="#f8fafc" stroke="#0d1016" strokeWidth="1" />
            <path d="M32 38V57M27 44H37" stroke={`url(#gold-${uid})`} strokeWidth="2.1" />
            {/* Fluted Gold-Rimmed Pauldrons */}
            <path
              d="M12.5 43.5C12.5 38 17 35 23 36.2L24.5 43.5C20 44.5 16 45 12.5 43.5Z"
              fill={`url(#steel-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.5"
            />
            <path
              d="M51.5 43.5C51.5 38 47 35 41 36.2L39.5 43.5C44 44.5 48 45 51.5 43.5Z"
              fill={`url(#steel-${uid})`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.5"
            />
            {/* Winged & Crowned Pointed Armet Helm */}
            <path
              d="M23.5 22L16.5 14L20.5 23.5L18.5 26.5L23.5 27.5Z"
              fill={`url(#gold-${uid})`}
              stroke="#0d1016"
              strokeWidth="1"
            />
            <path
              d="M40.5 22L47.5 14L43.5 23.5L45.5 26.5L40.5 27.5Z"
              fill={`url(#gold-${uid})`}
              stroke="#0d1016"
              strokeWidth="1"
            />
            <path
              d="M23.5 24C23.5 15 27.2 11.5 32 11.5C36.8 11.5 40.5 15 40.5 24L42 29L32 36.5L22 29Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M24.5 18L32 14.5L39.5 18" stroke={`url(#gold-${uid})`} strokeWidth="2.1" strokeLinecap="round" />
            <path d="M25.5 23.5H38.5V25.8H25.5Z" fill="#0d1016" />
            <path d="M32 18V35" stroke={`url(#gold-${uid})`} strokeWidth="1.3" />

            {/* Upright Gilded Broadsword (right foreground) */}
            <path
              d="M47 11.5L50 15L47 41.5L43.5 41.5L44 15Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M39.5 41.5H51" stroke={`url(#gold-${uid})`} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M45.2 43V51" stroke={`url(#leather-${uid})`} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="45.2" cy="52" r="2.1" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.9" />

            {/* Tall Gilded Holy Shield (left foreground) */}
            <path
              d="M9.5 33H24.5V46.5C24.5 53 17 57.5 17 57.5C17 57.5 9.5 53 9.5 46.5Z"
              fill="#f1efe8"
              stroke={`url(#gold-${uid})`}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path d="M17 35.5V55.5M11 43H23" stroke={`url(#gold-${uid})`} strokeWidth="2.1" />
          </MedallionShell>
        </svg>
      );

    /* 24. HALBERDIER — Steel infantry with Sallet+Bevor & long Halberd */
    case 'halberdier':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#2d333b" bgMid="#181c22" bgOuter="#090b0e" accentTint="#9ca3af" />
          <MedallionShell uid={uid}>
            {/* Long Ash Halberd Shaft */}
            <path
              d="M12 58L45 18"
              stroke={`url(#leather-${uid})`}
              strokeWidth="3.3"
              strokeLinecap="round"
            />
            {/* Halberd Three-Part Steel Head: Tall Top Spike + Curved Axe Crescent + Rear Beak */}
            <path
              d="M43.5 19.8L54 6.5L47.5 22.8Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M43 18C36.8 18 33.8 24.5 37.5 31.2L45.2 23Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M46 18.8L53 20.8L46.8 23.2Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.0"
            />
            {/* Crimson polearm tassel & brass collar */}
            <path d="M40.5 23.8L37 31.5L42 29.8Z" fill="#7c292d" stroke="#0d1016" strokeWidth="0.8" />
            <path d="M42 20L46 23.5" stroke={`url(#gold-${uid})`} strokeWidth="2.2" strokeLinecap="round" />

            {/* Articulated Steel Cuirass & Burgundy Waist Sash (NO blue surcoat) */}
            <path
              d="M14 58L18 41C21.5 37.5 26 36.5 32 36.5C38 36.5 42.5 37.5 46 41L50 58Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path d="M20.5 46C26 48.8 38 48.8 43.5 46" stroke="#334155" strokeWidth="1.4" />
            <rect x="20.5" y="51.5" width="23" height="4.5" fill="#682327" stroke="#0d1016" strokeWidth="0.9" />
            <rect x="29.5" y="51" width="5" height="5.5" rx="0.8" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.8" />

            {/* Steel Bevor Chin Guard & Swept Gothic Sallet Helm */}
            <path
              d="M24 31H39.5L38 39C34.5 40.5 29.5 40.5 26 39Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.05"
            />
            <path
              d="M19.5 28.5L22.5 23.5C22.8 16.5 27 13.5 32.5 13.5C38 13.5 41.5 17.5 41.5 25L41 28.5L31 29.5L21 30.2Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path d="M27.5 25.5H39.8V27.6H27.5Z" fill="#0d1016" />
            <path d="M23.5 22.5C28 19.5 36.5 19.5 40.5 22.5" stroke="#f1f5f9" strokeWidth="1.1" strokeOpacity="0.65" />
          </MedallionShell>
        </svg>
      );

    /* 25. HAMMER WARRIOR — Horned iron great-helm & colossal two-handed warhammer */
    case 'hammer_warrior':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#2d3b4e" bgMid="#171f2b" bgOuter="#080b10" accentTint="#94a3b8" />
          <MedallionShell uid={uid}>
            {/* Long oak warhammer haft */}
            <path d="M14 56L45 19" stroke={`url(#leather-${uid})`} strokeWidth="3.6" strokeLinecap="round" />
            {/* Massive iron hammerhead & rear fluke */}
            <path
              d="M32 14L41 7L54 18L45 25Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M49 21L56 26L46 24Z" fill={`url(#blade-${uid})`} stroke="#0d1016" strokeWidth="1.0" />
            <path d="M33.5 12.5L42.5 5.5" stroke={`url(#gold-${uid})`} strokeWidth="2.4" strokeLinecap="round" />

            {/* Heavy iron shoulder plate */}
            <path
              d="M12 58L16 40C20 36.5 25 35.5 31 35.5C37 35.5 42 36.5 46 40L50 58Z"
              fill={`url(#darkIron-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            {/* Horned Barbute Helm */}
            <path
              d="M22 25L16.5 15L24.5 20.5ZM40 25L45.5 15L37.5 20.5Z"
              fill={`url(#gold-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.0"
            />
            <path
              d="M22 26C22 18.5 26 15.5 31 15.5C36 15.5 40 18.5 40 26L39 38C35 40 27 40 23 38Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.25"
            />
            <path d="M25.5 25.5H36.5V27.8H32.2V34.5H29.8V27.8H25.5Z" fill="#0d1016" />
          </MedallionShell>
        </svg>
      );

    /* 26. BEAR PAWS WARRIOR — Fur-mantled fury fighter with twin triple-claw gauntlets */
    case 'bear_paws':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#4a1f1d" bgMid="#261010" bgOuter="#0d0505" accentTint="#ef4444" />
          <MedallionShell uid={uid}>
            <circle cx="32" cy="30" r="20" fill={`url(#glow-${uid})`} opacity="0.55" />
            {/* Fur-pelt shoulder mantle */}
            <path
              d="M11 58L15 39C19.5 34.5 25 33.5 32 33.5C39 33.5 44.5 34.5 49 39L53 58Z"
              fill={`url(#leather-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            {/* Bear hood crest */}
            <circle cx="24.5" cy="18.5" r="3.4" fill="#6e4a30" stroke="#0d1016" strokeWidth="1.1" />
            <circle cx="39.5" cy="18.5" r="3.4" fill="#6e4a30" stroke="#0d1016" strokeWidth="1.1" />
            <path
              d="M22.5 27.5C22.5 19.5 26.5 16.5 32 16.5C37.5 16.5 41.5 19.5 41.5 27.5L39.5 37.5C35.5 39.5 28.5 39.5 24.5 37.5Z"
              fill="#543722"
              stroke="#0d1016"
              strokeWidth="1.25"
            />
            <path d="M26.5 27.5H37.5L35.5 34H28.5Z" fill="#c99f80" stroke="#0d1016" strokeWidth="1.0" />
            <path d="M28 29.5L30.5 30.2M36 29.5L33.5 30.2" stroke="#0d1016" strokeWidth="1.5" strokeLinecap="round" />

            {/* Left & Right Bear Paw Triple-Claw Blades */}
            <path d="M12 46L17 29L20 45ZM16 49L22 30L24 47ZM20 52L27 33L28 50Z" fill={`url(#blade-${uid})`} stroke="#0d1016" strokeWidth="1.0" />
            <path d="M52 46L47 29L44 45ZM48 49L42 30L40 47ZM44 52L37 33L36 50Z" fill={`url(#blade-${uid})`} stroke="#0d1016" strokeWidth="1.0" />
          </MedallionShell>
        </svg>
      );

    /* 27. CROSSBOW SPECIALIST (ALBION) — Brimmed huntsman with brass repeater arbalest */
    case 'albion_crossbow':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#1e444a" bgMid="#102529" bgOuter="#060e10" accentTint="#eab308" />
          <MedallionShell uid={uid}>
            {/* Teal-and-leather huntsman coat */}
            <path
              d="M14 58L18 40C21.5 36.5 26 35.5 32 35.5C38 35.5 42.5 36.5 46 40L50 58Z"
              fill="#1d4b53"
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            {/* Huntsman Head + Wide-Brimmed Hat + Brass Sight */}
            <path d="M25.5 26C25.5 22 28.5 20 32 20C35.5 20 38.5 22 38.5 26C38.5 31 35.5 34.5 32 35.5C28.5 34.5 25.5 31 25.5 26Z" fill="#c99f80" stroke="#0d1016" strokeWidth="1.1" />
            <path d="M23.5 22L26 13.5H38L40.5 22Z" fill="#3a2415" stroke="#0d1016" strokeWidth="1.1" />
            <ellipse cx="32" cy="22.5" rx="14.5" ry="3.2" fill="#1b434b" stroke="#0d1016" strokeWidth="1.15" />
            <circle cx="35.5" cy="27.2" r="2.3" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.9" />

            {/* Repeater Arbalest Magazine + Twin Steel Limbs */}
            <path d="M18 44C24 38.5 40 38.5 46 44" stroke={`url(#steel-${uid})`} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M18 44L32 49L46 44" stroke="#e2e8f0" strokeWidth="1.1" />
            <rect x="28.5" y="38.5" width="7" height="12" rx="1.2" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="1.0" />
            <path d="M32 33V52" stroke={`url(#blade-${uid})`} strokeWidth="2.1" strokeLinecap="round" />
          </MedallionShell>
        </svg>
      );

    /* 28. WHISPERING BOW RANGER — Emerald hooded sharpshooter & recurve longbow */
    case 'whispering_bow':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#1d4431" bgMid="#0f251b" bgOuter="#060f0b" accentTint="#34d399" />
          <MedallionShell uid={uid}>
            <circle cx="40" cy="26" r="18" fill={`url(#glow-${uid})`} opacity="0.45" />
            {/* Whispering Recurve Bow */}
            <path
              d="M36 10C48 16 49 26 45 32C49 38 48 48 36 54"
              stroke={`url(#leather-${uid})`}
              strokeWidth="3.1"
              strokeLinecap="round"
            />
            <path d="M36 11L35 53" stroke="#d1fae5" strokeWidth="1.0" />
            <path d="M27 32H52" stroke="#e6e2d3" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M54 32L48.5 29.2L48.5 34.8Z" fill="#34d399" stroke="#0d1016" strokeWidth="0.9" />

            {/* Hooded Emerald Ranger */}
            <path
              d="M12 58L15 41C18.5 37.5 23 36.5 28.5 36.5C34 36.5 38.5 38 41 41.5L44 58Z"
              fill="#22543d"
              stroke="#0d1016"
              strokeWidth="1.25"
            />
            <path
              d="M19 31C19.5 19.5 23.5 14.5 29.5 14.5C35.5 14.5 38.5 19 38 29.5L32.5 34.5H23.5Z"
              fill="#193d2c"
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path d="M24 27.5C24 23.5 26.5 21.5 29.5 21.5C32.5 21.5 35 23.5 35 27.5C35 31.5 32.5 34 29.5 34.5C26.5 34 24 31.5 24 27.5Z" fill="#c99f80" stroke="#0d1016" strokeWidth="1.0" />
          </MedallionShell>
        </svg>
      );

    /* 29. DAGGER PAIR ASSASSIN — Midnight-masked rogue & crossed curved daggers */
    case 'dagger_pair':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#2e2047" bgMid="#181026" bgOuter="#08050e" accentTint="#c084fc" />
          <MedallionShell uid={uid}>
            {/* Crossed twin curved assassin daggers */}
            <path
              d="M15 49L44 16C45.5 19.5 42 26 19 52Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.15"
            />
            <path
              d="M49 49L20 16C18.5 19.5 22 26 45 52Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.15"
            />
            {/* Masked Shadow Hood */}
            <path
              d="M16 58L20 41C23.5 37.5 27.5 36.5 32 36.5C36.5 36.5 40.5 37.5 44 41L48 58Z"
              fill="#261a3b"
              stroke="#0d1016"
              strokeWidth="1.25"
            />
            <path
              d="M21 31C21.5 18.5 25.5 13.5 32 13.5C38.5 13.5 42.5 18.5 43 31L39 36.5H25Z"
              fill="#1a112b"
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path d="M26 24.5H38V27.8H26Z" fill="#c99f80" />
            <path d="M25.5 28H38.5L37.5 35.5H26.5Z" fill="#0d1016" />
            <path d="M28 26L30.5 26.6M36 26L33.5 26.6" stroke="#0d1016" strokeWidth="1.4" strokeLinecap="round" />
          </MedallionShell>
        </svg>
      );

    /* 30. HOLY STAFF CLERIC — Ivory-gold priest with radiant sunburst Holy Staff */
    case 'holy_staff':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#4d3b18" bgMid="#261c0b" bgOuter="#0d0903" accentTint="#fde047" />
          <MedallionShell uid={uid}>
            <circle cx="44" cy="23" r="18" fill={`url(#glow-${uid})`} opacity="0.6" />
            {/* Radiant Sunburst Holy Staff */}
            <path d="M44 58V22" stroke={`url(#gold-${uid})`} strokeWidth="3.0" strokeLinecap="round" />
            <circle cx="44" cy="19" r="6.5" stroke="#fef08a" strokeWidth="2.1" fill="none" />
            <path d="M44 9V29M34 19H54" stroke={`url(#gold-${uid})`} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="44" cy="19" r="2.6" fill="#fef08a" />

            {/* Ivory Vestments & Gold-Trimmed Mitre Hood */}
            <path
              d="M11 58L15 41C18.5 37.5 23 36.5 29 36.5C35 36.5 39.5 37.5 42 41L46 58Z"
              fill="#ebe6d9"
              stroke="#0d1016"
              strokeWidth="1.25"
            />
            <rect x="26.5" y="36.5" width="5" height="21.5" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.9" />
            <path
              d="M19 32C19.5 20 23.5 14 29.5 13.5C35.5 14 39.5 20 40 32L35 36.5H24Z"
              fill="#ebe6d9"
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path d="M24 28.5C24 24.5 26.5 22 29.5 22C32.5 22 35 24.5 35 28.5C35 32.5 32.5 35 29.5 35.5C26.5 35 24 32.5 24 28.5Z" fill="#c99f80" stroke="#0d1016" strokeWidth="1.0" />
            <path d="M22.5 20.5H36.5" stroke={`url(#gold-${uid})`} strokeWidth="2.2" strokeLinecap="round" />
          </MedallionShell>
        </svg>
      );

    /* 31. SPEAR VANGUARD — Plumed bascinet lancer with winged partisan spear & targe */
    case 'spear_vanguard':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#421c21" bgMid="#210d10" bgOuter="#0a0405" accentTint="#f87171" />
          <MedallionShell uid={uid}>
            {/* Long winged partisan spear */}
            <path d="M12 56L48 16" stroke={`url(#leather-${uid})`} strokeWidth="3.0" strokeLinecap="round" />
            <path
              d="M46 18L56 7L49 21L52 24L43 20L42 13Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M40 24L35 32L43 29Z" fill="#991b1b" stroke="#0d1016" strokeWidth="0.8" />

            {/* Plumed Steel Bascinet & Crimson Surcoat */}
            <path
              d="M15 58L19 41C22.5 37.5 26.5 36.5 32 36.5C37.5 36.5 41.5 37.5 45 41L49 58Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.25"
            />
            <rect x="29" y="36.5" width="6" height="21.5" fill="#7f1d1d" stroke="#0d1016" strokeWidth="0.9" />
            <path d="M25 14C17 11 12 16 14 23C19 20 23 19 26 20Z" fill="#991b1b" stroke="#0d1016" strokeWidth="1.0" />
            <path
              d="M23 28C23 20 26.5 15.5 32 15.5C37.5 15.5 41 20 41 28L38 36H26Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path d="M27.5 26.5H39V28.6H27.5Z" fill="#0d1016" />
            {/* Crimson-trimmed Round Targe */}
            <circle cx="17.5" cy="46.5" r="9.5" fill={`url(#darkIron-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="2.0" />
            <circle cx="17.5" cy="46.5" r="3.2" fill="#991b1b" stroke="#0d1016" strokeWidth="0.9" />
          </MedallionShell>
        </svg>
      );

    /* 32. KINGMAKER CHAMPION — Crowned sovereign great-helm & winged royal greatsword */
    case 'kingmaker':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#4a1a28" bgMid="#240b13" bgOuter="#0b0306" accentTint="#facc15" />
          <MedallionShell uid={uid}>
            <circle cx="32" cy="24" r="19" fill={`url(#glow-${uid})`} opacity="0.5" />
            {/* Towering Winged-Guard Kingmaker Greatsword */}
            <path
              d="M44 43L52 10L47.5 44Z"
              fill={`url(#blade-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M40 39L47 43.5L54 41" stroke={`url(#gold-${uid})`} strokeWidth="2.6" strokeLinecap="round" />

            {/* Royal Sovereign Plate & Crimson Cape */}
            <path
              d="M11 58L16 40C20 36.5 25 35.5 31.5 35.5C38 35.5 43 36.5 47 40L52 58Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.3"
            />
            <path d="M25.5 39L31.5 48L37.5 39Z" fill={`url(#gold-${uid})`} stroke="#0d1016" strokeWidth="0.9" />

            {/* Crowned Sovereign Greathelm */}
            <path
              d="M22.5 20H40.5L39.5 37.5C35 39.5 28 39.5 23.5 37.5Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.25"
            />
            <path
              d="M21 20L20.5 11.5L26 15.5L31.5 9.5L37 15.5L42.5 11.5L42 20Z"
              fill={`url(#gold-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <path d="M26 26H37V28.2H32.5V35H30.5V28.2H26Z" fill="#0d1016" />
          </MedallionShell>
        </svg>
      );

    /* 33. BATTLE SUPPORT — Gold-trimmed banner-bearer with crimson cape & glowing war banner */
    case 'battle_support':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#422126" bgMid="#241115" bgOuter="#0f0709" accentTint="#fbbf24" />
          <MedallionShell uid={uid}>
            <circle cx="44" cy="20" r="14" fill={`url(#glow-${uid})`} />
            {/* Crimson Cape */}
            <path d="M12 58L18 35H40L44 58Z" fill="#7f1d1d" stroke="#0d1016" strokeWidth="1.2" />
            {/* Gold-trimmed Breastplate */}
            <path
              d="M17 58L20 39C23 36.5 27 35.5 31 35.5C35 35.5 39 36.5 41 39L43 58Z"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.2"
            />
            <path d="M24 38L30 43L36 38M30 43V57" stroke={`url(#gold-${uid})`} strokeWidth="1.6" />
            {/* Plumed Officer Helm */}
            <path d="M22.5 24C22.5 16.5 25.5 13 30 13C34.5 13 37.5 16.5 37.5 24L35.5 34H24.5Z" fill={`url(#steel-${uid})`} stroke="#0d1016" strokeWidth="1.2" />
            <path d="M23.5 22.5H36.5" stroke={`url(#gold-${uid})`} strokeWidth="1.5" />
            <path d="M26 24.5H34V27H26Z" fill="#0d1016" />
            <path d="M28 13C24 8 18 9 16 14C20 13 24 13 28 15Z" fill="#b91c1c" stroke="#0d1016" strokeWidth="0.9" />
            {/* Towering Glowing War Banner */}
            <path d="M45.5 9V57" stroke={`url(#gold-${uid})`} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M45.5 11L42 15L45.5 19L49 15Z" fill="#fef08a" stroke="#92400e" strokeWidth="0.9" />
            <path d="M45.5 19H57V36L51.2 31.5L45.5 36Z" fill="#b91c1c" stroke={`url(#gold-${uid})`} strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M51.2 21.5L53.6 26L51.2 29.5L48.8 26Z" fill="#fef08a" />
          </MedallionShell>
        </svg>
      );

    /* 34. STONE GOLEM — Massive stone titan with glowing magical rune cracks */
    case 'stone_golem':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#243342" bgMid="#131c26" bgOuter="#090d12" accentTint="#38bdf8" />
          <MedallionShell uid={uid}>
            <circle cx="32" cy="30" r="20" fill={`url(#glow-${uid})`} />
            {/* Massive Craggy Stone Shoulders */}
            <path
              d="M9 58L11 35L19 25L45 25L53 35L55 58Z"
              fill="#64748b"
              stroke="#0d1016"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M11 35L21 31L26 57H11Z" fill="#475569" stroke="#0d1016" strokeWidth="1" />
            <path d="M53 35L43 31L38 57H53Z" fill="#334155" stroke="#0d1016" strokeWidth="1" />
            {/* Angular Stone Head */}
            <path d="M23 14L32 10L41 14L39 27L25 27Z" fill="#7c8a99" stroke="#0d1016" strokeWidth="1.4" strokeLinejoin="round" />
            {/* Glowing Magical Cracks & Core */}
            <path d="M32 30L37 38L32 46L27 38Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.1" />
            <path d="M19 36L27 38M45 36L37 38M32 46V55M24 28L28 33M40 28L36 33" stroke="#7dd3fc" strokeWidth="1.7" strokeLinecap="round" />
            {/* Glowing Rune Eyes */}
            <rect x="26.5" y="19" width="4" height="2.4" rx="0.8" fill="#e0f2fe" />
            <rect x="33.5" y="19" width="4" height="2.4" rx="0.8" fill="#e0f2fe" />
          </MedallionShell>
        </svg>
      );

    /* 35. HOLY TANK — White & gold plate titan with ENORMOUS sanctuary shield */
    case 'holy_tank':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#3e3924" bgMid="#211e13" bgOuter="#0d0b07" accentTint="#fde047" />
          <MedallionShell uid={uid}>
            <circle cx="32" cy="30" r="22" fill={`url(#glow-${uid})`} />
            {/* Heavy White-and-Gold Shoulders & Helm */}
            <path d="M14 58L16 33C20 28 44 28 48 33L50 58Z" fill="#f1f5f9" stroke="#0d1016" strokeWidth="1.3" />
            <path d="M23 26C23 16 26.5 11.5 32 11.5C37.5 11.5 41 16 41 26L39 34H25Z" fill="#f8fafc" stroke="#0d1016" strokeWidth="1.3" />
            <path d="M25.5 22H38.5M32 11.5V22" stroke={`url(#gold-${uid})`} strokeWidth="1.8" />
            <path d="M26.5 24H37.5V26.2H26.5Z" fill="#0d1016" />
            {/* ENORMOUS White & Gold Citadel Shield dominating foreground */}
            <path
              d="M15 29.5H49V45.5C49 52.5 32 58.5 32 58.5C32 58.5 15 52.5 15 45.5Z"
              fill="#f8fafc"
              stroke={`url(#gold-${uid})`}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M32 32V56M19 42H45" stroke="#eab308" strokeWidth="3.0" strokeLinecap="round" />
            <circle cx="32" cy="42" r="3.4" fill="#fef08a" stroke="#a16207" strokeWidth="1.1" />
          </MedallionShell>
        </svg>
      );

    /* 36. FIRE SIEGE — Reinforced wood & iron mobile furnace cart with flaming payload */
    case 'fire_siege':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <MedallionDefs uid={uid} bgInner="#4a2211" bgMid="#261007" bgOuter="#0f0603" accentTint="#f97316" />
          <MedallionShell uid={uid}>
            <circle cx="34" cy="24" r="18" fill={`url(#glow-${uid})`} />
            {/* Blazing Flaming Ammo */}
            <path d="M30 8C34 12 40 16 39 24C39 29 34 32 29 32C24 32 20 28 21 22C22 16 26 14 30 8Z" fill="#f97316" stroke="#7c2d12" strokeWidth="1.1" />
            <path d="M30 14C32 17 35 20 34.5 24.5C34 28 31.5 30 29 30C26.5 30 24.5 28 25 24.5C25.5 21 28 18 30 14Z" fill="#fde047" />
            {/* Reinforced Wood & Iron Furnace Frame */}
            <path d="M12 31H48L51 44H11Z" fill={`url(#leather-${uid})`} stroke="#0d1016" strokeWidth="1.4" />
            <rect x="20" y="33" width="22" height="9" rx="1.5" fill="#1c1917" stroke="#b45309" strokeWidth="1.3" />
            <path d="M23 39C25 34.5 29 34 31 39C33 34 37 34.5 39 39Z" fill="#fb923c" />
            {/* Iron-rimmed Fiery Wheels */}
            {[20, 44].map((wx) => (
              <g key={wx}>
                <circle cx={wx} cy="48" r="7.2" fill="#292524" stroke="#f97316" strokeWidth="2.1" />
                <circle cx={wx} cy="48" r="2.2" fill="#fde047" />
                <path d={`M${wx - 5.5} 48H${wx + 5.5}M${wx} ${48 - 5.5}V${48 + 5.5}`} stroke="#78350f" strokeWidth="1.3" />
              </g>
            ))}
          </MedallionShell>
        </svg>
      );
  }
};

/* 13. ARCHER TURRET — Timber-and-stone watchtower with two archers */
export const TurretEmblem: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <MedallionDefs uid={uid} bgInner="#233042" bgMid="#151d29" bgOuter="#090c12" />
      <MedallionShell uid={uid}>
        {/* Two Armored Archers standing on the elevated fighting deck */}
        {[22.5, 41.5].map((ax, idx) => (
          <g key={ax}>
            {/* Body tunic & leather baldric */}
            <path
              d={`M${ax - 5.2} 28.5V22.5C${ax - 5.2} 20.5 ${ax - 3} 19.5 ${ax} 19.5C${ax + 3} 19.5 ${ax + 5.2} 20.5 ${ax + 5.2} 22.5V28.5Z`}
              fill="#223e5e"
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            {/* Steel kettle helm / hood */}
            <circle
              cx={ax}
              cy="15.8"
              r="3.6"
              fill={`url(#steel-${uid})`}
              stroke="#0d1016"
              strokeWidth="1.1"
            />
            <path
              d={`M${ax - 4.4} 16.5C${ax - 2} 15.2 ${ax + 2} 15.2 ${ax + 4.4} 16.5`}
              stroke={`url(#gold-${uid})`}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            {/* Raised Yew Bow per archer */}
            <path
              d={
                idx === 0
                  ? `M${ax - 5.5} 14.5C${ax - 8.5} 18 ${ax - 8.5} 23.5 ${ax - 5.5} 26.5`
                  : `M${ax + 5.5} 14.5C${ax + 8.5} 18 ${ax + 8.5} 23.5 ${ax + 5.5} 26.5`
              }
              stroke={`url(#leather-${uid})`}
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d={
                idx === 0
                  ? `M${ax - 9.5} 20.5H${ax - 2}`
                  : `M${ax + 2} 20.5H${ax + 9.5}`
              }
              stroke="#d8be89"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Elevated Oak Timber Deck & Iron-Rimmed Battlement Parapet */}
        <rect
          x="12"
          y="27"
          width="40"
          height="5.5"
          rx="1"
          fill={`url(#leather-${uid})`}
          stroke="#0d1016"
          strokeWidth="1.2"
        />
        {/* Stone Merlons / Crenellations along deck front */}
        <rect x="13.5" y="23.5" width="6.5" height="5" fill={`url(#steel-${uid})`} stroke="#0d1016" strokeWidth="1" />
        <rect x="28.75" y="23.5" width="6.5" height="5" fill={`url(#steel-${uid})`} stroke="#0d1016" strokeWidth="1" />
        <rect x="44" y="23.5" width="6.5" height="5" fill={`url(#steel-${uid})`} stroke="#0d1016" strokeWidth="1" />

        {/* Cross-Braced Timber Watchtower Framing */}
        <path d="M16 49L18.5 32.5M48 49L45.5 32.5" stroke={`url(#leather-${uid})`} strokeWidth="4.2" strokeLinecap="round" />
        <path d="M16 49L18.5 32.5M48 49L45.5 32.5" stroke="#0d1016" strokeWidth="1" />
        <path d="M18.5 47.5L44.5 33.5M45.5 47.5L19.5 33.5" stroke="#633f22" strokeWidth="2.8" strokeLinecap="round" />
        {/* Iron Joint Brackets */}
        <circle cx="18.5" cy="34" r="1.4" fill={`url(#darkIron-${uid})`} stroke="#0d1016" strokeWidth="0.7" />
        <circle cx="45.5" cy="34" r="1.4" fill={`url(#darkIron-${uid})`} stroke="#0d1016" strokeWidth="0.7" />
        {/* Front Valorian Crest Shield on Tower */}
        <path
          d="M27.5 35.5H36.5V41.5L32 45L27.5 41.5Z"
          fill="#1b3452"
          stroke={`url(#gold-${uid})`}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M32 36.8V43.5M29 39.5H35" stroke="#d9b96b" strokeWidth="1.1" />

        {/* Mortared Stone Block Base */}
        <rect
          x="11"
          y="47.5"
          width="42"
          height="9.5"
          rx="1.5"
          fill={`url(#darkIron-${uid})`}
          stroke="#0d1016"
          strokeWidth="1.3"
        />
        <path d="M11.5 52H52.5M22 48V52M38 48V52M30 52V56.5" stroke="#1b2029" strokeWidth="1.1" />
        <path d="M12.5 48.5H51.5" stroke="#8a95a3" strokeOpacity="0.4" strokeWidth="0.8" />
      </MedallionShell>
    </svg>
  );
};
