const STAT_ORDER = ['INT', 'STR', 'AGI', 'RES', 'DEX'];

// Class-specific magical beast familiars unlocked at Level 5 according to class focus
const FAMILIAR_BY_CLASS = {
  'Mage / Wizard': { name: 'Astral Owl of Eldritch Sight', icon: '🦉', desc: 'Grants +10% INT Study XP and keen nocturnal focus.' },
  'Barbarian': { name: 'Infernal War-Behemoth', icon: '🐗', desc: 'Grants +10% STR Gym XP and furious iron discipline.' },
  'Ranger': { name: 'Tempest Wind-Hawk', icon: '🦅', desc: 'Grants +10% AGI Cardio XP and swift athletic cadence.' },
  'Monk': { name: 'Sacred Jade Spirit Turtle', icon: '🐢', desc: 'Protects daily habit streaks and grants +10% RES resilience.' },
  'Bard / Artisan': { name: 'Gilded Mecha-Gryphon', icon: '🦊', desc: 'Grants +15% Gold from coding and practical projects.' },
  'Battlemage / Spellblade': { name: 'Abyssal Dragon Drake', icon: '🐉', desc: 'Dual synergy: +8% INT XP and +8% STR Gym output.' },
  'Arcane Tracker / Chrono-Runner': { name: 'Chrono-Stag of the Cosmos', icon: '🦌', desc: 'Dual synergy: Accelerates study timer XP and cardio stamina.' },
  'Sage / High Priest': { name: 'Celestial Phoenix of Serenity', icon: '🦚', desc: 'Dual synergy: High mindfulness protection and scholarly insight.' },
  'Grand Strategist / Alchemist': { name: 'Chimera of Invention', icon: '🦁', desc: 'Dual synergy: High project reward yields and code speed.' },
  'Warlord / Juggernaut': { name: 'Dread Iron-Titan Wolf', icon: '🐺', desc: 'Dual synergy: Relentless physical energy and sport power.' },
  'Paladin Champion': { name: 'Solar Radiant Seraph', icon: '👑', desc: 'Prestige buff: +12% XP and +15% Gold to all academic and physical trials.' },
  'Unawakened Novice': { name: 'Dormant Arcane Egg', icon: '🥚', desc: 'A mysterious egg glowing with cosmic embers. Hatches at Level 5!' }
};

const CLASSES = [
  { name: 'Mage / Wizard', pair: ['INT'], desc: 'Devoted to the sharpening of the mind. Deep academic focus and LeetCode masteries hit with devastating potency.', bonus: '+15% Study XP' },
  { name: 'Barbarian', pair: ['STR'], desc: 'Strength is a discipline of will. Every rep in the iron temple compounds into physical dominance.', bonus: '+15% Gym XP' },
  { name: 'Ranger', pair: ['AGI'], desc: 'Built for boundless motion — endurance running, athletics, and field speed define your edge.', bonus: 'Bonus Cardio XP' },
  { name: 'Monk', pair: ['RES'], desc: 'Stillness as an impenetrable fortress. Habits and meditation never break under academic stress.', bonus: 'Streak Freeze Boosts' },
  { name: 'Bard / Artisan', pair: ['DEX'], desc: 'Craft is your weapon — coding projects, laboratory rubrics, art and music are your high bounties.', bonus: '+20% Gold from Projects' },
  
  // Dual-Stat Hybrids (50+ in both stats)
  { name: 'Battlemage / Spellblade', pair: ['INT', 'STR'], desc: 'Scholar and gym titan in equal measure — the sharp mind commands a hardened mortal vessel.', bonus: 'Dual INT+STR Synergy' },
  { name: 'Arcane Tracker / Chrono-Runner', pair: ['INT', 'AGI'], desc: 'Scholar and cardio athlete — a mind that calculates as swiftly as the feet can sprint.', bonus: 'Dual INT+AGI Synergy' },
  { name: 'Sage / High Priest', pair: ['INT', 'RES'], desc: 'Scholar and mindfulness monk — high intellect held with an unwavering, serene spirit.', bonus: 'Dual INT+RES Synergy' },
  { name: 'Grand Strategist / Alchemist', pair: ['INT', 'DEX'], desc: 'The coder, the project architect — arcane theories manifested into working software and craft.', bonus: 'Dual INT+DEX Synergy' },
  { name: 'Warlord / Juggernaut', pair: ['STR', 'AGI'], desc: 'Gym power fused with athletic speed — relentless, unyielding physical output.', bonus: 'Dual STR+AGI Synergy' },
  { name: 'Guardian / Iron Paladin', pair: ['STR', 'RES'], desc: 'Gym discipline fortified by unbreakable daily habits — a warrior who never skips a duty.', bonus: 'Dual STR+RES Synergy' },
  { name: 'Weaponsmith / Gladiator', pair: ['STR', 'DEX'], desc: 'Iron strength applied with surgical dexterity — physical might honed into fine craft.', bonus: 'Dual STR+DEX Synergy' },
  { name: 'Shadow Monk / Ninja', pair: ['AGI', 'RES'], desc: 'Endurance runner and stoic meditator — quiet, disciplined focus in constant motion.', bonus: 'Dual AGI+RES Synergy' },
  { name: 'Acrobat / Windwalker', pair: ['AGI', 'DEX'], desc: 'Athletic sport and delicate craft — kinetic, expressive, and razor-sharp.', bonus: 'Dual AGI+DEX Synergy' },
  { name: 'Enchanter / Mystic', pair: ['RES', 'DEX'], desc: 'Sacred habits and creative arts — steady disciplined practice turned into masterwork.', bonus: 'Dual RES+DEX Synergy' },
  
  // Prestige Class (30+ in all 5)
  { name: 'Paladin Champion', pair: ['INT', 'STR', 'AGI', 'RES', 'DEX'], prestige: true, desc: 'Balanced across all 5 mortal disciplines — the legendary all-rounded hero of the High Arcanum.', bonus: '+12% XP to ALL Activities' },
];

const BASE_THRESHOLD = 20;
const HYBRID_THRESHOLD = 50;
const PRESTIGE_THRESHOLD = 30;

function isUnlocked(stats, cls) {
  if (cls.prestige) return STAT_ORDER.every((s) => (stats[s] || 0) >= PRESTIGE_THRESHOLD);
  if (cls.pair.length === 1) return (stats[cls.pair[0]] || 0) >= BASE_THRESHOLD;
  return cls.pair.every((s) => (stats[s] || 0) >= HYBRID_THRESHOLD);
}

function checkClassAwakening(stats, currentClassName) {
  // Check if any class has just become unlocked that could awaken the Novice
  const unlocked = CLASSES.filter(c => isUnlocked(stats, c));
  return unlocked;
}

function classLibrary(stats, currentClassName) {
  return CLASSES.map((c) => ({
    name: c.name,
    pair: c.pair,
    bonus: c.bonus,
    desc: c.desc,
    prestige: !!c.prestige,
    unlocked: isUnlocked(stats, c),
    current: currentClassName === c.name.split(' / ')[0],
  }));
}

function getFamiliarForClass(className, level = 1) {
  if (level < 5) {
    return { name: 'Dormant Arcane Egg', icon: '🥚', desc: 'A mysterious egg glowing with cosmic embers. Hatches at Level 5!', hatched: false };
  }
  const match = Object.entries(FAMILIAR_BY_CLASS).find(([k]) => className.toLowerCase().includes(k.toLowerCase().split(' / ')[0]));
  const pet = match ? match[1] : FAMILIAR_BY_CLASS['Battlemage / Spellblade'];
  return { ...pet, hatched: true };
}

module.exports = {
  STAT_ORDER,
  CLASSES,
  FAMILIAR_BY_CLASS,
  isUnlocked,
  checkClassAwakening,
  classLibrary,
  getFamiliarForClass,
  BASE_THRESHOLD,
  HYBRID_THRESHOLD,
  PRESTIGE_THRESHOLD,
};
