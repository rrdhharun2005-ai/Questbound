const XP_BY_PRIORITY = { high: 85, med: 50, low: 25, boss: 200 };
const STAT_GAIN_BY_PRIORITY = { high: 2, med: 1, low: 1, boss: 4 };
const STAT_COLUMN = { INT: 'stat_int', STR: 'stat_str', AGI: 'stat_agi', RES: 'stat_res', DEX: 'stat_dex' };

function nextXpMax(level) {
  return 500 + (level - 1) * 350;
}

// Applies XP/stat gain for completing tasks, daily rituals, timers, or boss bounties
function computeCompletionGains(user, priority = 'med', cat = 'int', customXp = null, customCoins = null, customStatGain = null) {
  const xpGain = customXp !== null ? customXp : (XP_BY_PRIORITY[priority] || XP_BY_PRIORITY.med);
  const statGain = customStatGain !== null ? customStatGain : (STAT_GAIN_BY_PRIORITY[priority] || STAT_GAIN_BY_PRIORITY.med);
  const coinsGain = customCoins !== null ? customCoins : (priority === 'high' ? 45 : priority === 'boss' ? 100 : 20);
  const statCol = STAT_COLUMN[cat.toUpperCase()] || 'stat_int';

  let xp = user.xp + xpGain;
  let xpMax = user.xp_max || nextXpMax(user.level);
  let level = user.level;
  let coins = user.coins + coinsGain;
  let leveledUp = false;

  while (xp >= xpMax) {
    xp -= xpMax;
    level += 1;
    xpMax = nextXpMax(level);
    coins += level * 25; // level up bonus gold
    leveledUp = true;
  }

  const statValue = Math.min(100, (user[statCol] || 0) + statGain);

  return { xp, xpMax, level, coins, leveledUp, xpGain, coinsGain, statGain, statCol, statValue };
}

// Deducts XP, coins, and stat point when a task is unchecked or un-submitted
function computeCompletionDeductions(user, priority = 'med', cat = 'int', customXp = null, customCoins = null, customStatGain = null) {
  const xpDeduct = customXp !== null ? customXp : (XP_BY_PRIORITY[priority] || XP_BY_PRIORITY.med);
  const statDeduct = customStatGain !== null ? customStatGain : (STAT_GAIN_BY_PRIORITY[priority] || STAT_GAIN_BY_PRIORITY.med);
  const coinsDeduct = customCoins !== null ? customCoins : (priority === 'high' ? 45 : priority === 'boss' ? 100 : 20);
  const statCol = STAT_COLUMN[cat.toUpperCase()] || 'stat_int';

  let coins = Math.max(0, user.coins - coinsDeduct);
  let xp = user.xp - xpDeduct;
  let level = user.level;
  let xpMax = user.xp_max || nextXpMax(level);

  // If XP drops below 0, gracefully downlevel or floor at 0
  while (xp < 0 && level > 1) {
    level -= 1;
    xpMax = nextXpMax(level);
    xp += xpMax;
  }
  if (xp < 0) xp = 0;

  const statValue = Math.max(0, (user[statCol] || 0) - statDeduct);

  return { xp, xpMax, level, coins, statCol, statValue, xpDeduct, coinsDeduct, statDeduct };
}

module.exports = {
  XP_BY_PRIORITY,
  STAT_GAIN_BY_PRIORITY,
  STAT_COLUMN,
  nextXpMax,
  computeCompletionGains,
  computeCompletionDeductions,
};
