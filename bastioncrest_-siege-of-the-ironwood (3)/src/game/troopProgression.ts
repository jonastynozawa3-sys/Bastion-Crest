import { PAGE_1_TROOP_ORDER, PLAYER_TROOPS } from './config';
import { SYNERGY_CAPS } from './synergies';
import { TroopId, TroopRankName, UnitEntity } from './types';

export const MAX_TROOP_LEVEL = 5;

/**
 * Permanent Barracks bonus per rank:
 * Lv1: 0%, Lv2: +4%, Lv3: +8%, Lv4: +12%, Lv5: +16%
 */
export const BARRACKS_BONUS_PER_RANK = 0.04;
export const STORMFORGED_CROWN_HP_BONUS = 0.06;

export const TROOP_RANKS: Record<number, TroopRankName> = {
  1: 'Recruit',
  2: 'Trained',
  3: 'Veteran',
  4: 'Elite',
  5: 'Champion',
};

/**
 * Sensible moderate balance caps enforced on combined cumulative bonuses.
 */
export const STAT_PROGRESSION_CAPS = {
  MAX_HP_MULT: 1.36,
  MAX_DAMAGE_MULT: 1.32,
  MAX_ATTACK_SPEED_MULT: 1.15,
  MAX_ATTACK_SPEED_ABS: 2.0,
  MAX_MOVE_SPEED_MULT: 1.12,
  MAX_MOVE_SPEED_ABS: 155,
  MAX_RANGE_MULT: 1.15,
  MAX_SPLASH_MULT: 1.15,
  MAX_ARMOR: 0.58,
  MAX_PHYSICAL_RESIST_BONUS: 0.12,
  MAX_ALLY_COVER_REDUCTION: 0.18,
  MAX_ARMOR_PENETRATION: 0.30,
  MAX_CRIT_CHANCE: 0.25,
  MAX_CRIT_MULTIPLIER: 1.75,
  MAX_AOE_DAMAGE_BONUS: 0.18,
  MAX_STRUCTURE_DAMAGE_BONUS: 0.25,
  MAX_COUNTER_BONUS_GAIN: 0.18,
  MAX_HEAL_MULT: 1.30,
  MAX_HEAL_SPLASH_RADIUS: 52,
  MIN_CHARGE_COOLDOWN_MULT: 0.80,
  MAX_CHARGE_DAMAGE_BONUS: 0.20,
  MAX_CHARGE_KNOCKBACK_BONUS: 0.25,
  MAX_KNOCKBACK_MULT: 1.20,
  MAX_KNOCKBACK_RESISTANCE: 0.94,
} as const;

export interface Page1RankMultipliers {
  attackSpeedMult: number;
  damageMult: number;
  hpMult: number;
}

/**
 * Authoritative Page 1-only cumulative Rank 1–5 multipliers relative to Rank 1 base stats.
 * For Healer, damageMult scales healing power and attackSpeedMult scales healing frequency.
 */
export const PAGE_1_RANK_MULTIPLIERS: Record<1 | 2 | 3 | 4 | 5, Page1RankMultipliers> = {
  1: { attackSpeedMult: 1.0, damageMult: 1.0, hpMult: 1.0 },
  2: { attackSpeedMult: 1.75, damageMult: 1.5, hpMult: 1.35 },
  3: { attackSpeedMult: 2.5, damageMult: 2.0, hpMult: 1.7 },
  4: { attackSpeedMult: 3.25, damageMult: 2.5, hpMult: 2.1 },
  5: { attackSpeedMult: 4.0, damageMult: 3.0, hpMult: 2.5 },
};

/**
 * Page 1-only progression caps so Page 2 and Page 3 retain STAT_PROGRESSION_CAPS unchanged.
 */
export const PAGE_1_PROGRESSION_CAPS = {
  MAX_HP_MULT: 2.5 + STORMFORGED_CROWN_HP_BONUS,
  MAX_DAMAGE_MULT: 3.0,
  MAX_ATTACK_SPEED_MULT: 4.0,
  MAX_ATTACK_SPEED_ABS: 6.0,
  MAX_HEAL_MULT: 3.0,
} as const;

const PAGE_1_TROOP_ID_SET: ReadonlySet<TroopId> = new Set<TroopId>(PAGE_1_TROOP_ORDER);

export function isPage1Troop(troopId: TroopId): boolean {
  return PAGE_1_TROOP_ID_SET.has(troopId);
}

export function getPage1RankMultipliers(rank: number): Page1RankMultipliers {
  return PAGE_1_RANK_MULTIPLIERS[clampTroopLevel(rank)];
}

/**
 * Cumulative role-specific stat bonuses over Level 1 base stats.
 * Storing cumulative offsets per level prevents accidental compounding/double-multiplication.
 */
export interface TroopLevelMilestone {
  summary: string;
  hpBonusPct?: number;
  damageBonusPct?: number;
  attackSpeedBonusPct?: number;
  moveSpeedBonusPct?: number;
  rangeBonusPct?: number;
  splashRadiusBonusPct?: number;
  armorBonus?: number;
  physicalResistBonus?: number;
  knockbackForceBonusPct?: number;
  knockbackResistBonus?: number;
  allyCoverRadius?: number;
  allyCoverReduction?: number;
  armorPenetration?: number;
  aoeDamageBonus?: number;
  structureDamageBonus?: number;
  healBonusPct?: number;
  healSplashRadius?: number;
  critChance?: number;
  critMultiplier?: number;
  chargeDamageBonusPct?: number;
  chargeCooldownReductionPct?: number;
  chargeKnockbackBonusPct?: number;
  counterBonusGain?: number;
}

export interface TroopProgressionRule {
  milestones: Record<1 | 2 | 3 | 4 | 5, TroopLevelMilestone>;
}

export const TROOP_PROGRESSION_CONFIG: Record<TroopId, TroopProgressionRule> = {
  swordsman: {
    milestones: {
      1: { summary: 'Base frontline stats (1.00× Spd · 1.00× Dmg · 1.00× HP)' },
      2: {
        summary: '1.75× Spd, 1.50× Dmg & 1.35× HP',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg & 1.70× HP',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg & 2.10× HP',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP & +6% armor',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        armorBonus: 0.06,
        knockbackResistBonus: 0.08,
      },
    },
  },
  spearman: {
    milestones: {
      1: { summary: 'Base anti-cavalry stats (1.00× Spd · 1.00× Dmg · 1.00× HP)' },
      2: {
        summary: '1.75× Spd, 1.50× Dmg & 1.35× HP',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg, 1.70× HP & +10% reach',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        rangeBonusPct: 0.1,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg, 2.10× HP & +8% counter',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        rangeBonusPct: 0.1,
        counterBonusGain: 0.08,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP, +15% counter & brace',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        rangeBonusPct: 0.1,
        counterBonusGain: 0.15,
        armorBonus: 0.05,
        knockbackResistBonus: 0.12,
      },
    },
  },
  archer: {
    milestones: {
      1: { summary: 'Base ranged stats (12% armor pen)' },
      2: {
        summary: '1.75× Spd, 1.50× Dmg & 1.35× HP',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg, 1.70× HP & +7% range',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        rangeBonusPct: 0.07,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg, 2.10× HP & +7% range',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        rangeBonusPct: 0.07,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP & 25% armor pen',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        rangeBonusPct: 0.07,
        armorPenetration: 0.25,
      },
    },
  },
  mage: {
    milestones: {
      1: { summary: 'Base anti-armor AoE magic' },
      2: {
        summary: '1.75× Spd, 1.50× Dmg & 1.35× HP',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg, 1.70× HP & +8% range',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        rangeBonusPct: 0.08,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg, 2.10× HP & +8% range',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        rangeBonusPct: 0.08,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP, +10% AoE & blast',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        rangeBonusPct: 0.08,
        aoeDamageBonus: 0.1,
        splashRadiusBonusPct: 0.1,
      },
    },
  },
  tank: {
    milestones: {
      1: {
        summary: 'Bulwark guard (-10% nearby ally damage)',
        allyCoverRadius: 96,
        allyCoverReduction: 0.1,
      },
      2: {
        summary: '1.75× Spd, 1.50× Dmg & 1.35× HP',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
        allyCoverRadius: 98,
        allyCoverReduction: 0.1,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg, 1.70× HP & +7% phys resist',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        physicalResistBonus: 0.07,
        allyCoverRadius: 102,
        allyCoverReduction: 0.1,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg, 2.10× HP & -13% ally cover',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        physicalResistBonus: 0.07,
        knockbackResistBonus: 0.1,
        allyCoverRadius: 110,
        allyCoverReduction: 0.13,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP & -16% ally cover',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        physicalResistBonus: 0.1,
        knockbackResistBonus: 0.14,
        allyCoverRadius: 120,
        allyCoverReduction: 0.16,
      },
    },
  },
  healer: {
    milestones: {
      1: { summary: 'Base healing power (1.00× Rate · 1.00× Heal · 1.00× HP)' },
      2: {
        summary: '1.75× Rate, 1.50× Heal & 1.35× HP',
        hpBonusPct: 0.35,
        healBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
      },
      3: {
        summary: '2.50× Rate, 2.00× Heal, 1.70× HP & +8% range',
        hpBonusPct: 0.7,
        healBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        rangeBonusPct: 0.08,
      },
      4: {
        summary: '3.25× Rate, 2.50× Heal, 2.10× HP & +8% range',
        hpBonusPct: 1.1,
        healBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        rangeBonusPct: 0.08,
      },
      5: {
        summary: '4.00× Rate, 3.00× Heal, 2.50× HP & mending wave (35%)',
        hpBonusPct: 1.5,
        healBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        rangeBonusPct: 0.08,
        healSplashRadius: 46,
      },
    },
  },
  assassin: {
    milestones: {
      1: { summary: 'Base strike & evade stats' },
      2: {
        summary: '1.75× Spd, 1.50× Dmg & 1.35× HP',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg, 1.70× HP & +5% move spd',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        moveSpeedBonusPct: 0.05,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg, 2.10× HP & 14% crit (1.5×)',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        moveSpeedBonusPct: 0.05,
        critChance: 0.14,
        critMultiplier: 1.5,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP & 18% crit (1.65×)',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        moveSpeedBonusPct: 0.05,
        critChance: 0.18,
        critMultiplier: 1.65,
      },
    },
  },
  cavalry: {
    milestones: {
      1: { summary: 'Base charge & gallop speed' },
      2: {
        summary: '1.75× Spd, 1.50× Dmg, 1.35× HP & +6% charge dmg',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
        chargeDamageBonusPct: 0.06,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg, 1.70× HP & +5% move spd',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        chargeDamageBonusPct: 0.06,
        moveSpeedBonusPct: 0.05,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg, 2.10× HP & -12% charge CD',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        chargeDamageBonusPct: 0.06,
        moveSpeedBonusPct: 0.05,
        chargeCooldownReductionPct: 0.12,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP & +12% charge dmg',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        chargeDamageBonusPct: 0.12,
        moveSpeedBonusPct: 0.05,
        chargeCooldownReductionPct: 0.12,
        chargeKnockbackBonusPct: 0.2,
      },
    },
  },
  siege_engine: {
    milestones: {
      1: { summary: 'Base structure damage' },
      2: {
        summary: '1.75× Spd, 1.50× Dmg, 1.35× HP & +8% struct dmg',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
        structureDamageBonus: 0.08,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg, 1.70× HP & +8% struct dmg',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        structureDamageBonus: 0.08,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg, 2.10× HP & +8% struct dmg',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        structureDamageBonus: 0.08,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP & +18% struct dmg',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        structureDamageBonus: 0.18,
        knockbackResistBonus: 0.08,
      },
    },
  },
  golem: {
    milestones: {
      1: { summary: 'Base colossus & slam stats' },
      2: {
        summary: '1.75× Spd, 1.50× Dmg & 1.35× HP',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg, 1.70× HP & +5% phys resist',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        physicalResistBonus: 0.05,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg, 2.10× HP & +10% slam wave',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        physicalResistBonus: 0.05,
        splashRadiusBonusPct: 0.1,
        knockbackForceBonusPct: 0.1,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP & +7% phys resist',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        physicalResistBonus: 0.07,
        splashRadiusBonusPct: 0.1,
        knockbackForceBonusPct: 0.1,
        knockbackResistBonus: 0.05,
      },
    },
  },
  greatsword: {
    milestones: {
      1: { summary: 'Base wide-cleave frontline stats' },
      2: {
        summary: '1.75× Spd, 1.50× Dmg & 1.35× HP',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg, 1.70× HP & +10% cleave arc',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        splashRadiusBonusPct: 0.1,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg, 2.10× HP & +8% cleave pwr',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        splashRadiusBonusPct: 0.1,
        aoeDamageBonus: 0.08,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP & +12% cleave',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        splashRadiusBonusPct: 0.12,
        aoeDamageBonus: 0.12,
        armorBonus: 0.05,
        knockbackResistBonus: 0.1,
      },
    },
  },
  longbowman: {
    milestones: {
      1: { summary: 'Base single-target longbow (18% armor pen)' },
      2: {
        summary: '1.75× Spd, 1.50× Dmg & 1.35× HP',
        hpBonusPct: 0.35,
        damageBonusPct: 0.5,
        attackSpeedBonusPct: 0.75,
      },
      3: {
        summary: '2.50× Spd, 2.00× Dmg, 1.70× HP & +8% range',
        hpBonusPct: 0.7,
        damageBonusPct: 1.0,
        attackSpeedBonusPct: 1.5,
        rangeBonusPct: 0.08,
      },
      4: {
        summary: '3.25× Spd, 2.50× Dmg, 2.10× HP & +8% range',
        hpBonusPct: 1.1,
        damageBonusPct: 1.5,
        attackSpeedBonusPct: 2.25,
        rangeBonusPct: 0.08,
      },
      5: {
        summary: '4.00× Spd, 3.00× Dmg, 2.50× HP & 30% armor pen',
        hpBonusPct: 1.5,
        damageBonusPct: 2.0,
        attackSpeedBonusPct: 3.0,
        rangeBonusPct: 0.08,
        armorPenetration: 0.3,
      },
    },
  },
  berserker: {
    milestones: {
      1: { summary: 'Bloodrage (every 5 hits)' },
      2: { summary: '+5% max HP & +5% axe damage', hpBonusPct: 0.05, damageBonusPct: 0.05 },
      3: {
        summary: '+8% HP, +8% dmg & +6% frenzy speed',
        hpBonusPct: 0.08,
        damageBonusPct: 0.08,
        attackSpeedBonusPct: 0.06,
      },
      4: {
        summary: '+10% dmg, +8% atk spd & +4% move spd',
        hpBonusPct: 0.08,
        damageBonusPct: 0.1,
        attackSpeedBonusPct: 0.08,
        moveSpeedBonusPct: 0.04,
      },
      5: {
        summary: '+13% HP, +12% dmg, +10% atk spd & +5% armor',
        hpBonusPct: 0.13,
        damageBonusPct: 0.12,
        attackSpeedBonusPct: 0.1,
        moveSpeedBonusPct: 0.05,
        armorBonus: 0.05,
      },
    },
  },
  blade_dancer: {
    milestones: {
      1: { summary: 'Whirling Blades (5 hits · crit) & 22% Evasion' },
      2: { summary: '+5% dagger damage & +4% move speed', damageBonusPct: 0.05, moveSpeedBonusPct: 0.04 },
      3: {
        summary: '+8% dmg, +6% atk speed & +5% HP',
        damageBonusPct: 0.08,
        attackSpeedBonusPct: 0.06,
        hpBonusPct: 0.05,
        moveSpeedBonusPct: 0.04,
      },
      4: {
        summary: '14% crit chance (1.5x) & +8% atk speed',
        damageBonusPct: 0.08,
        attackSpeedBonusPct: 0.08,
        hpBonusPct: 0.05,
        moveSpeedBonusPct: 0.06,
        critChance: 0.14,
        critMultiplier: 1.5,
      },
      5: {
        summary: '18% crit, +10% dmg & +10% whirlwind speed',
        damageBonusPct: 0.1,
        attackSpeedBonusPct: 0.1,
        hpBonusPct: 0.07,
        moveSpeedBonusPct: 0.07,
        critChance: 0.18,
        critMultiplier: 1.6,
        armorPenetration: 0.2,
      },
    },
  },
  executioner: {
    milestones: {
      1: { summary: 'Deathblow (5 hits · crit AoE) & bonus vs weakened' },
      2: { summary: '+6% max HP & +5% axe damage', hpBonusPct: 0.06, damageBonusPct: 0.05 },
      3: {
        summary: '+9% HP, +8% dmg & 22% armor pen',
        hpBonusPct: 0.09,
        damageBonusPct: 0.08,
        armorPenetration: 0.22,
      },
      4: {
        summary: '+10% dmg, +8% cleave radius & +6% atk spd',
        hpBonusPct: 0.09,
        damageBonusPct: 0.1,
        armorPenetration: 0.25,
        splashRadiusBonusPct: 0.08,
        attackSpeedBonusPct: 0.06,
      },
      5: {
        summary: '+13% HP/dmg, 28% armor pen & +5% armor',
        hpBonusPct: 0.13,
        damageBonusPct: 0.13,
        armorPenetration: 0.28,
        splashRadiusBonusPct: 0.1,
        attackSpeedBonusPct: 0.06,
        armorBonus: 0.05,
      },
    },
  },
  ice_mage: {
    milestones: {
      1: { summary: 'Wide frost blast chill (24%)' },
      2: { summary: '+6% frost dmg & brief freeze (0.45s)', damageBonusPct: 0.06 },
      3: {
        summary: '+8% range & deeper chill + 0.65s freeze',
        damageBonusPct: 0.06,
        rangeBonusPct: 0.08,
      },
      4: {
        summary: '+7% cast speed & 0.85s freeze',
        damageBonusPct: 0.08,
        rangeBonusPct: 0.08,
        attackSpeedBonusPct: 0.07,
      },
      5: {
        summary: '+11% frost dmg, +10% chill splash & 1.0s freeze',
        damageBonusPct: 0.11,
        rangeBonusPct: 0.08,
        attackSpeedBonusPct: 0.08,
        splashRadiusBonusPct: 0.1,
      },
    },
  },
  fire_sorcerer: {
    milestones: {
      1: { summary: 'Wide crit Fireball AoE + Burn (6 dmg/s for 4s, scales by level)' },
      2: { summary: '+6% firebolt & explosion damage', damageBonusPct: 0.06 },
      3: {
        summary: '+8% fireball radius & +8% range',
        damageBonusPct: 0.06,
        rangeBonusPct: 0.08,
        splashRadiusBonusPct: 0.08,
      },
      4: {
        summary: '+7% cast speed & +8% AoE fire damage',
        damageBonusPct: 0.08,
        rangeBonusPct: 0.08,
        splashRadiusBonusPct: 0.1,
        attackSpeedBonusPct: 0.07,
        aoeDamageBonus: 0.08,
      },
      5: {
        summary: '+12% fire dmg & +14% fireball blast radius',
        damageBonusPct: 0.12,
        rangeBonusPct: 0.08,
        splashRadiusBonusPct: 0.14,
        attackSpeedBonusPct: 0.08,
        aoeDamageBonus: 0.12,
      },
    },
  },
  stormcaller: {
    milestones: {
      1: { summary: 'Crit Chain Lightning (3 targets)' },
      2: { summary: '+6% lightning dmg & 4 chain targets', damageBonusPct: 0.06 },
      3: {
        summary: '+8% range & 5 chain targets',
        damageBonusPct: 0.06,
        rangeBonusPct: 0.08,
      },
      4: {
        summary: '+7% cast speed & 6 chain targets (cap)',
        damageBonusPct: 0.09,
        rangeBonusPct: 0.08,
        attackSpeedBonusPct: 0.07,
      },
      5: {
        summary: '+12% dmg, +9% cast spd & 6 chain targets (cap)',
        damageBonusPct: 0.12,
        rangeBonusPct: 0.1,
        attackSpeedBonusPct: 0.09,
      },
    },
  },
  necromancer: {
    milestones: {
      1: { summary: 'Summons 1 Skeleton Warrior (10s)' },
      2: { summary: '+6% shadow dmg & stronger Skeleton (11s)', damageBonusPct: 0.06, hpBonusPct: 0.04 },
      3: {
        summary: 'Summons 2 Skeletons (12s) & +8% range',
        damageBonusPct: 0.06,
        hpBonusPct: 0.06,
        rangeBonusPct: 0.08,
      },
      4: {
        summary: 'Stronger Twin Skeletons (13s) & +7% cast spd',
        damageBonusPct: 0.09,
        hpBonusPct: 0.08,
        rangeBonusPct: 0.08,
        attackSpeedBonusPct: 0.07,
      },
      5: {
        summary: 'Summons 3 Elite Skeletons (14s)',
        damageBonusPct: 0.12,
        hpBonusPct: 0.1,
        rangeBonusPct: 0.1,
        attackSpeedBonusPct: 0.08,
      },
    },
  },
  druid: {
    milestones: {
      1: { summary: 'Wide Thorny Roots AoE (1.4s root)' },
      2: { summary: '+5% thorn dmg & 1.5s root duration', damageBonusPct: 0.05, hpBonusPct: 0.05 },
      3: {
        summary: '+8% root area & 1.6s root duration',
        damageBonusPct: 0.05,
        hpBonusPct: 0.07,
        splashRadiusBonusPct: 0.08,
        rangeBonusPct: 0.06,
      },
      4: {
        summary: '+7% cast speed & 1.7s root duration',
        damageBonusPct: 0.08,
        hpBonusPct: 0.09,
        splashRadiusBonusPct: 0.1,
        rangeBonusPct: 0.06,
        attackSpeedBonusPct: 0.07,
      },
      5: {
        summary: '+14% root area, +10% dmg & 1.8s root (cap)',
        damageBonusPct: 0.1,
        hpBonusPct: 0.11,
        splashRadiusBonusPct: 0.14,
        rangeBonusPct: 0.08,
        attackSpeedBonusPct: 0.08,
      },
    },
  },
  crossbowman: {
    milestones: {
      1: { summary: 'Base heavy crossbow stats (22% armor pen)' },
      2: { summary: '+6% bolt damage', damageBonusPct: 0.06 },
      3: { summary: '+7% attack range & +5% HP', damageBonusPct: 0.06, rangeBonusPct: 0.07, hpBonusPct: 0.05 },
      4: {
        summary: '+7% reload speed & +6% bolt dmg',
        damageBonusPct: 0.06,
        rangeBonusPct: 0.07,
        hpBonusPct: 0.05,
        attackSpeedBonusPct: 0.07,
      },
      5: {
        summary: '+10% dmg & 30% armor penetration',
        damageBonusPct: 0.1,
        rangeBonusPct: 0.07,
        hpBonusPct: 0.08,
        attackSpeedBonusPct: 0.07,
        armorPenetration: 0.3,
      },
    },
  },
  frost_archer: {
    milestones: {
      1: { summary: 'Base silver-bow stats' },
      2: { summary: '+6% arrow damage', damageBonusPct: 0.06 },
      3: { summary: '+7% attack range & +4% HP', damageBonusPct: 0.06, rangeBonusPct: 0.07, hpBonusPct: 0.04 },
      4: {
        summary: '+7% draw speed',
        damageBonusPct: 0.06,
        rangeBonusPct: 0.07,
        hpBonusPct: 0.04,
        attackSpeedBonusPct: 0.07,
      },
      5: {
        summary: '+10% dmg & 24% armor penetration',
        damageBonusPct: 0.1,
        rangeBonusPct: 0.07,
        hpBonusPct: 0.06,
        attackSpeedBonusPct: 0.07,
        armorPenetration: 0.24,
      },
    },
  },
  paladin: {
    milestones: {
      1: { summary: 'Shield knight · Divine Protection (25 HP / 8s shield, 5 hits)' },
      2: { summary: '+6% max HP & +4% sword dmg', hpBonusPct: 0.06, damageBonusPct: 0.04 },
      3: { summary: '+10% max HP & +6% sword dmg', hpBonusPct: 0.1, damageBonusPct: 0.06 },
      4: {
        summary: '+5% phys resist & poise',
        hpBonusPct: 0.1,
        damageBonusPct: 0.06,
        physicalResistBonus: 0.05,
        knockbackResistBonus: 0.08,
      },
      5: {
        summary: '+14% HP, +8% dmg & +6% armor',
        hpBonusPct: 0.14,
        damageBonusPct: 0.08,
        physicalResistBonus: 0.08,
        armorBonus: 0.06,
        knockbackResistBonus: 0.12,
      },
    },
  },
  halberdier: {
    milestones: {
      1: { summary: 'Base anti-heavy polearm stats' },
      2: { summary: '+5% halberd dmg & +5% HP', hpBonusPct: 0.05, damageBonusPct: 0.05 },
      3: {
        summary: '+8% reach & +8% HP',
        hpBonusPct: 0.08,
        damageBonusPct: 0.05,
        rangeBonusPct: 0.08,
      },
      4: {
        summary: '+6% strike speed & +8% counter bonus',
        hpBonusPct: 0.08,
        damageBonusPct: 0.08,
        rangeBonusPct: 0.08,
        attackSpeedBonusPct: 0.06,
        counterBonusGain: 0.08,
      },
      5: {
        summary: '+12% dmg, +14% counter power & 28% pen',
        hpBonusPct: 0.1,
        damageBonusPct: 0.12,
        rangeBonusPct: 0.08,
        attackSpeedBonusPct: 0.06,
        counterBonusGain: 0.14,
        armorPenetration: 0.28,
        armorBonus: 0.05,
      },
    },
  },
  hammer_warrior: {
    milestones: {
      1: { summary: 'Heavy hammer & 2.25s AoE Ground Slam stun + modest dmg (5 hits)' },
      2: { summary: '+6% max HP & +5% hammer dmg', hpBonusPct: 0.06, damageBonusPct: 0.05 },
      3: {
        summary: '+10% HP, +8% dmg & +12% impact radius',
        hpBonusPct: 0.1,
        damageBonusPct: 0.08,
        splashRadiusBonusPct: 0.12,
      },
      4: {
        summary: '+5% armor, +10% knockback & poise',
        hpBonusPct: 0.1,
        damageBonusPct: 0.08,
        splashRadiusBonusPct: 0.12,
        armorBonus: 0.05,
        knockbackForceBonusPct: 0.1,
        knockbackResistBonus: 0.08,
      },
      5: {
        summary: '+15% HP, +13% dmg & 25% armor pen',
        hpBonusPct: 0.15,
        damageBonusPct: 0.13,
        splashRadiusBonusPct: 0.18,
        armorBonus: 0.06,
        knockbackForceBonusPct: 0.14,
        knockbackResistBonus: 0.12,
        armorPenetration: 0.25,
      },
    },
  },
  bear_paws: {
    milestones: {
      1: { summary: 'Base twin axe-paw strikes & Savage Whirlwind bleed' },
      2: { summary: '+5% claw dmg & +5% max HP', hpBonusPct: 0.05, damageBonusPct: 0.05 },
      3: {
        summary: '+8% attack speed & +12% crit chance',
        hpBonusPct: 0.07,
        damageBonusPct: 0.07,
        attackSpeedBonusPct: 0.08,
        critChance: 0.12,
        critMultiplier: 1.55,
      },
      4: {
        summary: '+10% dmg, +10% move speed & 18% crit',
        hpBonusPct: 0.09,
        damageBonusPct: 0.1,
        attackSpeedBonusPct: 0.08,
        moveSpeedBonusPct: 0.1,
        critChance: 0.18,
        critMultiplier: 1.6,
      },
      5: {
        summary: '+14% dmg, +12% atk speed & 24% crit',
        hpBonusPct: 0.12,
        damageBonusPct: 0.14,
        attackSpeedBonusPct: 0.12,
        moveSpeedBonusPct: 0.12,
        critChance: 0.24,
        critMultiplier: 1.7,
        armorPenetration: 0.24,
      },
    },
  },
  albion_crossbow: {
    milestones: {
      1: { summary: 'Siege crossbow & crit Explosive Energy Bomb (5 hits)' },
      2: { summary: '+6% bolt damage', damageBonusPct: 0.06 },
      3: {
        summary: '+7% range & +5% HP',
        damageBonusPct: 0.06,
        rangeBonusPct: 0.07,
        hpBonusPct: 0.05,
      },
      4: {
        summary: '+7% reload speed & +8% bolt dmg',
        damageBonusPct: 0.08,
        rangeBonusPct: 0.07,
        hpBonusPct: 0.05,
        attackSpeedBonusPct: 0.07,
      },
      5: {
        summary: '+12% dmg, +9% range & 30% armor pen',
        damageBonusPct: 0.12,
        rangeBonusPct: 0.09,
        hpBonusPct: 0.07,
        attackSpeedBonusPct: 0.07,
        armorPenetration: 0.3,
      },
    },
  },
  whispering_bow: {
    milestones: {
      1: { summary: 'Base long-range Mistwood bow stats' },
      2: { summary: '+6% arrow damage', damageBonusPct: 0.06 },
      3: {
        summary: '+8% draw speed & +5% range',
        damageBonusPct: 0.06,
        attackSpeedBonusPct: 0.08,
        rangeBonusPct: 0.05,
      },
      4: {
        summary: '+8% range & +12% crit chance',
        damageBonusPct: 0.08,
        attackSpeedBonusPct: 0.08,
        rangeBonusPct: 0.08,
        critChance: 0.12,
        critMultiplier: 1.55,
      },
      5: {
        summary: '+11% dmg, +12% atk speed & 24% pen',
        damageBonusPct: 0.11,
        attackSpeedBonusPct: 0.12,
        rangeBonusPct: 0.08,
        critChance: 0.16,
        critMultiplier: 1.6,
        armorPenetration: 0.24,
      },
    },
  },
  dagger_pair: {
    milestones: {
      1: { summary: 'Base dual-dagger flanker & evade stats' },
      2: {
        summary: '+6% blade dmg & +10% crit chance',
        damageBonusPct: 0.06,
        critChance: 0.1,
        critMultiplier: 1.55,
      },
      3: {
        summary: '+8% attack speed & +8% move speed',
        damageBonusPct: 0.06,
        attackSpeedBonusPct: 0.08,
        moveSpeedBonusPct: 0.08,
        critChance: 0.15,
        critMultiplier: 1.6,
      },
      4: {
        summary: '+10% dmg, 22% crit & 28% armor pen',
        damageBonusPct: 0.1,
        attackSpeedBonusPct: 0.08,
        moveSpeedBonusPct: 0.1,
        critChance: 0.22,
        critMultiplier: 1.68,
        armorPenetration: 0.28,
      },
      5: {
        summary: '+14% dmg, +12% speed & 25% crit',
        damageBonusPct: 0.14,
        attackSpeedBonusPct: 0.12,
        moveSpeedBonusPct: 0.12,
        critChance: 0.25,
        critMultiplier: 1.75,
        armorPenetration: 0.3,
      },
    },
  },
  holy_staff: {
    milestones: {
      1: { summary: 'Automatic golden healing (1.5× Healer base power) · Divine Light (5 heals)' },
      2: { summary: '+8% heal power & +6% max HP', healBonusPct: 0.08, hpBonusPct: 0.06 },
      3: {
        summary: '+14% heal power & +8% cast range',
        healBonusPct: 0.14,
        hpBonusPct: 0.08,
        rangeBonusPct: 0.08,
      },
      4: {
        summary: '+8% cast speed & +18% heal power',
        healBonusPct: 0.18,
        hpBonusPct: 0.1,
        rangeBonusPct: 0.08,
        attackSpeedBonusPct: 0.08,
      },
      5: {
        summary: 'Area Holy Mend wave & +22% healing',
        healBonusPct: 0.22,
        hpBonusPct: 0.12,
        rangeBonusPct: 0.1,
        attackSpeedBonusPct: 0.1,
        healSplashRadius: 52,
      },
    },
  },
  spear_vanguard: {
    milestones: {
      1: { summary: 'Extended partisan reach & 165u crit Piercing Thrust (5 hits)' },
      2: { summary: '+6% max HP & +5% spear dmg', hpBonusPct: 0.06, damageBonusPct: 0.05 },
      3: {
        summary: '+8% reach & +8% HP',
        hpBonusPct: 0.08,
        damageBonusPct: 0.06,
        rangeBonusPct: 0.08,
      },
      4: {
        summary: '+7% thrust speed & +10% large-foe power',
        hpBonusPct: 0.1,
        damageBonusPct: 0.08,
        rangeBonusPct: 0.08,
        attackSpeedBonusPct: 0.07,
        counterBonusGain: 0.1,
      },
      5: {
        summary: '+12% dmg, +16% large-foe bonus & +5% armor',
        hpBonusPct: 0.12,
        damageBonusPct: 0.12,
        rangeBonusPct: 0.1,
        attackSpeedBonusPct: 0.07,
        counterBonusGain: 0.16,
        armorBonus: 0.05,
        armorPenetration: 0.24,
      },
    },
  },
  kingmaker: {
    milestones: {
      1: { summary: 'Royal cleave & Critical Majestic Smash (5 hits)' },
      2: { summary: '+6% max HP & +5% cleave dmg', hpBonusPct: 0.06, damageBonusPct: 0.05 },
      3: {
        summary: '+10% cleave arc & +8% HP',
        hpBonusPct: 0.08,
        damageBonusPct: 0.07,
        splashRadiusBonusPct: 0.1,
        aoeDamageBonus: 0.08,
      },
      4: {
        summary: '+6% armor, +6% swing speed & poise',
        hpBonusPct: 0.11,
        damageBonusPct: 0.1,
        splashRadiusBonusPct: 0.12,
        aoeDamageBonus: 0.12,
        attackSpeedBonusPct: 0.06,
        armorBonus: 0.06,
        knockbackResistBonus: 0.1,
      },
      5: {
        summary: '+15% HP, +14% cleave dmg & 30% pen',
        hpBonusPct: 0.15,
        damageBonusPct: 0.14,
        splashRadiusBonusPct: 0.16,
        aoeDamageBonus: 0.16,
        attackSpeedBonusPct: 0.08,
        armorBonus: 0.07,
        knockbackResistBonus: 0.14,
        armorPenetration: 0.3,
      },
    },
  },
  battle_support: {
    milestones: {
      1: { summary: 'War banner strike & War Cry aura (5 hits)' },
      2: { summary: '+6% max HP & +5% attack speed', hpBonusPct: 0.06, attackSpeedBonusPct: 0.05 },
      3: {
        summary: '+10% HP, +5% armor & +6% move speed',
        hpBonusPct: 0.1,
        damageBonusPct: 0.05,
        armorBonus: 0.05,
        moveSpeedBonusPct: 0.06,
      },
      4: {
        summary: '+14% HP, +8% atk speed & +8% dmg',
        hpBonusPct: 0.14,
        damageBonusPct: 0.08,
        attackSpeedBonusPct: 0.08,
        armorBonus: 0.06,
        moveSpeedBonusPct: 0.08,
      },
      5: {
        summary: '+18% HP, +10% atk speed & vanguard poise',
        hpBonusPct: 0.18,
        damageBonusPct: 0.1,
        attackSpeedBonusPct: 0.1,
        armorBonus: 0.08,
        moveSpeedBonusPct: 0.1,
        knockbackResistBonus: 0.12,
      },
    },
  },
  stone_golem: {
    milestones: {
      1: { summary: 'High defense & Earthquake Smash (5 hits)' },
      2: { summary: '+6% max HP & +4% armor', hpBonusPct: 0.06, armorBonus: 0.04 },
      3: {
        summary: '+10% HP, +8% slam dmg & +8% splash',
        hpBonusPct: 0.1,
        damageBonusPct: 0.08,
        splashRadiusBonusPct: 0.08,
        armorBonus: 0.05,
      },
      4: {
        summary: '+14% HP, +6% armor & +10% AoE dmg',
        hpBonusPct: 0.14,
        damageBonusPct: 0.1,
        splashRadiusBonusPct: 0.1,
        aoeDamageBonus: 0.1,
        armorBonus: 0.06,
        knockbackResistBonus: 0.08,
      },
      5: {
        summary: '+18% HP, +8% armor & seismic impact',
        hpBonusPct: 0.18,
        damageBonusPct: 0.13,
        splashRadiusBonusPct: 0.14,
        aoeDamageBonus: 0.14,
        armorBonus: 0.08,
        knockbackResistBonus: 0.12,
      },
    },
  },
  holy_tank: {
    milestones: {
      1: { summary: 'Citadel armor & Divine Fortress (5 hits)' },
      2: { summary: '+7% max HP & +4% armor', hpBonusPct: 0.07, armorBonus: 0.04 },
      3: {
        summary: '+11% HP, +6% armor & knockback poise',
        hpBonusPct: 0.11,
        armorBonus: 0.06,
        knockbackResistBonus: 0.06,
      },
      4: {
        summary: '+16% HP, +9% armor & +6% physical resist',
        hpBonusPct: 0.16,
        armorBonus: 0.09,
        physicalResistBonus: 0.06,
        knockbackResistBonus: 0.08,
      },
      5: {
        summary: '+22% HP, +12% armor & sacred bulwark',
        hpBonusPct: 0.22,
        damageBonusPct: 0.06,
        armorBonus: 0.12,
        physicalResistBonus: 0.09,
        knockbackResistBonus: 0.1,
      },
    },
  },
  fire_siege: {
    milestones: {
      1: { summary: 'Flamebreaker (~2.5× total vs buildings)' },
      2: {
        summary: '+6% payload dmg & +6% HP',
        hpBonusPct: 0.06,
        damageBonusPct: 0.06,
      },
      3: {
        summary: '+8% range & +8% blast radius',
        hpBonusPct: 0.09,
        damageBonusPct: 0.09,
        rangeBonusPct: 0.08,
        splashRadiusBonusPct: 0.08,
      },
      4: {
        summary: '+12% dmg, +10% structure bonus & fire rate',
        hpBonusPct: 0.12,
        damageBonusPct: 0.12,
        rangeBonusPct: 0.1,
        splashRadiusBonusPct: 0.1,
        structureDamageBonus: 0.1,
        attackSpeedBonusPct: 0.06,
      },
      5: {
        summary: '+16% dmg, +14% structure bonus & furnace armor',
        hpBonusPct: 0.16,
        damageBonusPct: 0.16,
        rangeBonusPct: 0.12,
        splashRadiusBonusPct: 0.14,
        structureDamageBonus: 0.14,
        attackSpeedBonusPct: 0.09,
        armorBonus: 0.05,
      },
    },
  },
};

export function clampTroopLevel(level: number): 1 | 2 | 3 | 4 | 5 {
  if (!Number.isFinite(level)) return 1;
  return Math.max(1, Math.min(MAX_TROOP_LEVEL, Math.floor(level))) as 1 | 2 | 3 | 4 | 5;
}

export function getBarracksBonusPct(barracksLevel: number): number {
  const rank = clampTroopLevel(barracksLevel);
  return Number(((rank - 1) * BARRACKS_BONUS_PER_RANK).toFixed(4));
}

export function getRankForLevel(level: number): TroopRankName {
  return TROOP_RANKS[clampTroopLevel(level)] ?? 'Recruit';
}

export function getLevelMilestone(troopId: TroopId, level: number): TroopLevelMilestone {
  const lvl = clampTroopLevel(level);
  return TROOP_PROGRESSION_CONFIG[troopId].milestones[lvl];
}

export function computeEffectiveTroopCoreStats(params: {
  troopId: TroopId;
  barracksLevel: number;
  fieldLevel: number;
  hasStormforgedCrown: boolean;
}): {
  maxHp: number;
  damage: number;
  attackSpeed: number;
  healAmount: number;
  totalHpBonusPct: number;
  totalDamageBonusPct: number;
  totalAttackSpeedBonusPct: number;
  totalHealBonusPct: number;
} {
  const def = PLAYER_TROOPS[params.troopId];
  const relicHpPct = params.hasStormforgedCrown ? STORMFORGED_CROWN_HP_BONUS : 0;

  if (isPage1Troop(params.troopId)) {
    const effectiveRank = clampTroopLevel(Math.max(params.barracksLevel, params.fieldLevel));
    const mults = getPage1RankMultipliers(effectiveRank);
    // Page 1 uses exact universal rank multipliers (do not stack legacy +4%/rank barracks offset on top)
    const hpMult = Math.min(PAGE_1_PROGRESSION_CAPS.MAX_HP_MULT, mults.hpMult + relicHpPct);
    const dmgMult = Math.min(PAGE_1_PROGRESSION_CAPS.MAX_DAMAGE_MULT, mults.damageMult);
    const healMult = Math.min(PAGE_1_PROGRESSION_CAPS.MAX_HEAL_MULT, mults.damageMult);
    const atkSpdMult = Math.min(
      PAGE_1_PROGRESSION_CAPS.MAX_ATTACK_SPEED_MULT,
      mults.attackSpeedMult
    );
    const attackSpeed = Math.min(
      PAGE_1_PROGRESSION_CAPS.MAX_ATTACK_SPEED_ABS,
      Number((def.attackSpeed * atkSpdMult).toFixed(3))
    );

    return {
      maxHp: Math.round(def.maxHp * hpMult),
      damage: Math.round(def.damage * dmgMult),
      attackSpeed,
      healAmount: def.healAmount ? Math.round(def.healAmount * healMult) : 0,
      totalHpBonusPct: Math.round((hpMult - 1) * 100),
      totalDamageBonusPct: Math.round((dmgMult - 1) * 100),
      totalAttackSpeedBonusPct: Math.round((atkSpdMult - 1) * 100),
      totalHealBonusPct: def.healAmount ? Math.round((healMult - 1) * 100) : 0,
    };
  }

  const barracksPct = getBarracksBonusPct(params.barracksLevel);
  const m = getLevelMilestone(params.troopId, params.fieldLevel);

  const hpMult = Math.min(
    STAT_PROGRESSION_CAPS.MAX_HP_MULT,
    1 + barracksPct + relicHpPct + (m.hpBonusPct ?? 0)
  );
  const dmgMult = Math.min(
    STAT_PROGRESSION_CAPS.MAX_DAMAGE_MULT,
    1 + barracksPct + (m.damageBonusPct ?? 0)
  );
  const healMult = Math.min(
    STAT_PROGRESSION_CAPS.MAX_HEAL_MULT,
    1 + barracksPct + (m.healBonusPct ?? 0)
  );

  return {
    maxHp: Math.round(def.maxHp * hpMult),
    damage: Math.round(def.damage * dmgMult),
    attackSpeed: def.attackSpeed,
    healAmount: def.healAmount ? Math.round(def.healAmount * healMult) : 0,
    totalHpBonusPct: Math.round((hpMult - 1) * 100),
    totalDamageBonusPct: Math.round((dmgMult - 1) * 100),
    totalAttackSpeedBonusPct: 0,
    totalHealBonusPct: def.healAmount ? Math.round((healMult - 1) * 100) : 0,
  };
}

export function applyLevelStatsToUnit(
  unit: UnitEntity,
  targetLevel: number,
  healFromLevelUp: boolean,
  preserveHpRatio = false
): void {
  const isPage1 =
    unit.faction === 'player' && !unit.isTemporarySummon && isPage1Troop(unit.defId);
  const level = clampTroopLevel(targetLevel);
  const effectiveRank = isPage1
    ? clampTroopLevel(Math.max(level, unit.barracksLevel ?? 1))
    : level;
  const m = getLevelMilestone(unit.defId, effectiveRank);

  const prevMaxHp = unit.maxHp;
  const syn = unit.synergyBonuses;

  const barracksHpPct = unit.barracksHpBonusPct ?? 0;
  const barracksDmgPct = unit.barracksDamageBonusPct ?? 0;
  const relicHpPct = unit.relicHpBonusPct ?? 0;

  // Cumulative additive calculation from true unbuffed base stats prevents compounding
  let progHpMult: number;
  let dmgMult: number;
  let healMult: number;
  let progAtkSpdMult: number;

  if (isPage1) {
    const p1 = getPage1RankMultipliers(effectiveRank);
    // Exact universal Page 1 rank multipliers + relic bonus (never double-counted with legacy barracksPct)
    progHpMult = Math.min(PAGE_1_PROGRESSION_CAPS.MAX_HP_MULT, p1.hpMult + relicHpPct);
    dmgMult = Math.min(PAGE_1_PROGRESSION_CAPS.MAX_DAMAGE_MULT, p1.damageMult);
    healMult = Math.min(PAGE_1_PROGRESSION_CAPS.MAX_HEAL_MULT, p1.damageMult);
    progAtkSpdMult = Math.min(
      PAGE_1_PROGRESSION_CAPS.MAX_ATTACK_SPEED_MULT,
      p1.attackSpeedMult
    );
  } else {
    progHpMult = Math.min(
      STAT_PROGRESSION_CAPS.MAX_HP_MULT,
      1 + barracksHpPct + relicHpPct + (m.hpBonusPct ?? 0)
    );
    dmgMult = Math.min(
      STAT_PROGRESSION_CAPS.MAX_DAMAGE_MULT,
      1 + barracksDmgPct + (m.damageBonusPct ?? 0)
    );
    healMult = Math.min(
      STAT_PROGRESSION_CAPS.MAX_HEAL_MULT,
      1 + barracksDmgPct + (m.healBonusPct ?? 0)
    );
    progAtkSpdMult = Math.min(
      STAT_PROGRESSION_CAPS.MAX_ATTACK_SPEED_MULT,
      1 + (m.attackSpeedBonusPct ?? 0)
    );
  }

  const hpMult = progHpMult + Math.min(SYNERGY_CAPS.MAX_HP_BONUS_PCT, syn?.maxHpBonusPct ?? 0);

  const synAtkSpdBonus = Math.min(
    SYNERGY_CAPS.MAX_ATTACK_SPEED_BONUS_PCT,
    (syn?.attackSpeedPct ?? 0) +
      (unit.synergyAtkSpdBuffTimer > 0 ? SYNERGY_CAPS.COMBINED_ARMS_ATK_SPD_BONUS : 0) +
      (unit.synergySiegeEscortActive ? SYNERGY_CAPS.SIEGE_ESCORT_ATK_SPD_BONUS : 0) +
      (unit.synergyRallyBuffTimer > 0 ? unit.synergyRallyAtkSpdPct ?? 0 : 0)
  );
  const focusAtkSpdBonus = unit.focusBuffTimer > 0 ? 0.38 : 0;
  const atkSpdMult = progAtkSpdMult + synAtkSpdBonus + focusAtkSpdBonus;

  const progMoveSpdMult = Math.min(
    STAT_PROGRESSION_CAPS.MAX_MOVE_SPEED_MULT,
    1 + (m.moveSpeedBonusPct ?? 0)
  );
  const synMoveSpdBonus = Math.min(
    SYNERGY_CAPS.MAX_MOVE_SPEED_BONUS_PCT,
    (syn?.moveSpeedPct ?? 0) +
      (unit.synergyMoveSpdBuffTimer > 0 ? SYNERGY_CAPS.FLANK_KILL_SPEED_BONUS : 0) +
      (unit.synergyRallyBuffTimer > 0 ? unit.synergyRallyMoveSpdPct ?? 0 : 0)
  );
  const moveSpdMult = progMoveSpdMult + synMoveSpdBonus;

  const progRangeMult = Math.min(STAT_PROGRESSION_CAPS.MAX_RANGE_MULT, 1 + (m.rangeBonusPct ?? 0));
  const focusRangeBonus = unit.focusBuffTimer > 0 ? 0.25 : 0;
  const rangeMult =
    progRangeMult +
    Math.min(SYNERGY_CAPS.MAX_ATTACK_RANGE_BONUS_PCT, syn?.attackRangePct ?? 0) +
    focusRangeBonus;
  const progSplashMult = Math.min(
    STAT_PROGRESSION_CAPS.MAX_SPLASH_MULT,
    1 + (m.splashRadiusBonusPct ?? 0)
  );
  const splashMult =
    progSplashMult + Math.min(SYNERGY_CAPS.MAX_SPLASH_BONUS_PCT, syn?.splashRadiusPct ?? 0);

  const kbForceMult = Math.min(
    STAT_PROGRESSION_CAPS.MAX_KNOCKBACK_MULT,
    1 + (m.knockbackForceBonusPct ?? 0)
  );
  const abilityCdRed = Math.min(
    SYNERGY_CAPS.MAX_ABILITY_COOLDOWN_REDUCTION_PCT,
    syn?.abilityCooldownReductionPct ?? 0
  );
  const chargeCdMult = Math.max(
    STAT_PROGRESSION_CAPS.MIN_CHARGE_COOLDOWN_MULT,
    (1 - (m.chargeCooldownReductionPct ?? 0)) * (1 - abilityCdRed)
  );
  const chargeDmgBonus =
    Math.min(STAT_PROGRESSION_CAPS.MAX_CHARGE_DAMAGE_BONUS, m.chargeDamageBonusPct ?? 0) +
    Math.min(SYNERGY_CAPS.MAX_CHARGE_DAMAGE_BONUS_PCT, syn?.chargeDamageBonusPct ?? 0);

  const newMaxHp = Math.round(unit.baseMaxHp * hpMult);
  const newDamage = Math.round(unit.baseDamage * dmgMult);
  const maxAtkSpdAbs = isPage1
    ? PAGE_1_PROGRESSION_CAPS.MAX_ATTACK_SPEED_ABS
    : STAT_PROGRESSION_CAPS.MAX_ATTACK_SPEED_ABS;
  const newAttackSpeed = Math.min(
    maxAtkSpdAbs,
    Number((unit.baseAttackSpeed * atkSpdMult).toFixed(3))
  );
  const newHealAmount =
    unit.baseHealAmount > 0 ? Math.round(unit.baseHealAmount * healMult) : 0;
  const newMoveSpeed = Math.min(
    STAT_PROGRESSION_CAPS.MAX_MOVE_SPEED_ABS,
    Math.round(unit.baseMoveSpeed * moveSpdMult)
  );
  const newAttackRange = Math.round(unit.baseAttackRange * rangeMult);
  const newSplashRadius =
    unit.baseSplashRadius > 0 ? Math.round(unit.baseSplashRadius * splashMult) : 0;
  const progArmor = Math.min(
    STAT_PROGRESSION_CAPS.MAX_ARMOR,
    unit.baseArmor + (m.armorBonus ?? 0)
  );
  const newArmor = Math.min(
    0.62,
    Number((progArmor + Math.min(SYNERGY_CAPS.MAX_ARMOR_BONUS, syn?.armorBonus ?? 0)).toFixed(3))
  );
  const newKnockbackForce = Math.round(unit.baseKnockbackForce * kbForceMult);
  const newKnockbackResist = Math.min(
    STAT_PROGRESSION_CAPS.MAX_KNOCKBACK_RESISTANCE,
    Number(
      (
        unit.baseKnockbackResistance +
        (m.knockbackResistBonus ?? 0) +
        Math.min(SYNERGY_CAPS.MAX_KNOCKBACK_RESIST_BONUS, syn?.knockbackResistBonus ?? 0)
      ).toFixed(3)
    )
  );
  const newChargeCooldown =
    unit.baseChargeCooldown > 0
      ? Number((unit.baseChargeCooldown * chargeCdMult).toFixed(2))
      : 0;
  const newChargeMultiplier =
    unit.baseChargeMultiplier > 1
      ? Number((unit.baseChargeMultiplier * (1 + chargeDmgBonus)).toFixed(3))
      : unit.baseChargeMultiplier;

  unit.maxHp = newMaxHp;
  if (healFromLevelUp) {
    const maxHpGain = Math.max(0, newMaxHp - prevMaxHp);
    const levelHealBonus = Math.round(newMaxHp * 0.06);
    unit.hp = Math.min(newMaxHp, unit.hp + maxHpGain + levelHealBonus);
  } else if (preserveHpRatio) {
    if (unit.hp > 0 && unit.animState !== 'dying') {
      unit.hp = Math.min(newMaxHp, unit.hp);
    }
  } else {
    unit.hp = newMaxHp;
  }

  unit.damage = newDamage;
  unit.attackSpeed = newAttackSpeed;
  unit.attackCycleDuration = 1 / Math.max(0.1, newAttackSpeed);
  unit.healAmount = newHealAmount;
  unit.moveSpeed = newMoveSpeed;
  unit.attackRange = newAttackRange;
  unit.splashRadius = newSplashRadius;
  unit.armor = newArmor;
  unit.knockbackForce = newKnockbackForce;
  unit.knockbackResistance = newKnockbackResist;
  unit.chargeCooldown = newChargeCooldown;
  unit.chargeMultiplier = newChargeMultiplier;

  const baseArmorPen = PLAYER_TROOPS[unit.defId]?.armorPenetration ?? 0;
  unit.armorPenetration = Math.min(
    STAT_PROGRESSION_CAPS.MAX_ARMOR_PENETRATION,
    Number(Math.max(baseArmorPen, m.armorPenetration ?? 0).toFixed(3))
  );
  unit.magicResist = 0;
  const baseEvadeCd = PLAYER_TROOPS[unit.defId]?.evadeCooldown ?? 0;
  unit.evadeCooldown =
    baseEvadeCd > 0 ? Number((baseEvadeCd * (1 - abilityCdRed)).toFixed(2)) : 0;
  const baseCloseVuln = PLAYER_TROOPS[unit.defId]?.closeVulnerabilityMultiplier ?? 1;
  unit.closeVulnerabilityMultiplier = baseCloseVuln;

  unit.physicalResistBonus = Math.min(
    STAT_PROGRESSION_CAPS.MAX_PHYSICAL_RESIST_BONUS,
    m.physicalResistBonus ?? 0
  );
  unit.allyCoverRadius = m.allyCoverRadius ?? 0;
  unit.allyCoverReduction = Math.min(
    STAT_PROGRESSION_CAPS.MAX_ALLY_COVER_REDUCTION,
    m.allyCoverReduction ?? 0
  );
  unit.critChance = Math.min(
    STAT_PROGRESSION_CAPS.MAX_CRIT_CHANCE,
    Number((m.critChance ?? 0).toFixed(3))
  );
  unit.critMultiplier = Math.min(
    STAT_PROGRESSION_CAPS.MAX_CRIT_MULTIPLIER,
    m.critMultiplier ?? 1.5
  );
  unit.aoeDamageBonus = Math.min(
    STAT_PROGRESSION_CAPS.MAX_AOE_DAMAGE_BONUS,
    m.aoeDamageBonus ?? 0
  );
  unit.structureDamageBonus = Math.min(
    STAT_PROGRESSION_CAPS.MAX_STRUCTURE_DAMAGE_BONUS,
    m.structureDamageBonus ?? 0
  );
  unit.counterBonusGain = Math.min(
    STAT_PROGRESSION_CAPS.MAX_COUNTER_BONUS_GAIN,
    m.counterBonusGain ?? 0
  );
  unit.healSplashRadius = Math.min(
    STAT_PROGRESSION_CAPS.MAX_HEAL_SPLASH_RADIUS,
    m.healSplashRadius ?? 0
  );
  unit.chargeKnockbackBonus = Math.min(
    STAT_PROGRESSION_CAPS.MAX_CHARGE_KNOCKBACK_BONUS,
    m.chargeKnockbackBonusPct ?? 0
  );
}

