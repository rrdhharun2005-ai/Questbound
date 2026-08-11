const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { serializeUser } = require('../utils/serialize');
const { computeCompletionGains } = require('../utils/xp');

const router = express.Router();

const BAZAAR_CATALOG = [
  { id: 'b1', name: 'Mana Potion (Streak Freeze)', icon: '🧪', price: 250, desc: 'Shields your daily habit streak from breaking if you miss a day.', type: 'potion' },
  { id: 'b2', name: 'Tome of Ancient Insight', icon: '📜', price: 400, desc: 'Instantly grants +300 Soul Essence XP and +2 INT stat points.', type: 'xp' },
  { id: 'b3', name: 'Elixir of Unyielding Focus', icon: '🍷', price: 300, desc: 'Boosts study timer XP yield by +25% for the next 3 study sessions.', type: 'buff' },
  { id: 'b4', name: 'Abyssal Dragon Armor Skin', icon: '🐲', price: 800, desc: 'Cosmetic mythical armor for your familiar companion.', type: 'skin' },
  { id: 'b5', name: 'Golden Solar Aura Crest', icon: '✨', price: 600, desc: 'Gives your hero profile badge a radiant shimmering solar glow.', type: 'aura' },
];

// GET /api/bazaar - Catalog & user purchases
router.get('/', requireAuth, (req, res) => {
  const purchases = db.prepare('SELECT * FROM bazaar_purchases WHERE user_id = ? ORDER BY purchased_at DESC').all(req.user.id);
  res.json({
    catalog: BAZAAR_CATALOG,
    purchases,
    treasury: req.user.coins,
    potions: req.user.potions,
    user: serializeUser(req.user),
  });
});

// POST /api/bazaar/buy - Purchase item from virtual black market
router.post('/buy', requireAuth, (req, res) => {
  const { itemId } = req.body;
  const item = BAZAAR_CATALOG.find(x => x.id === itemId);
  if (!item) return res.status(404).json({ error: 'Item not found in Mystic Bazaar' });

  const u = req.user;
  if (u.coins < item.price) {
    return res.status(400).json({ error: `Insufficient gold! You need ${item.price - u.coins} more gold.` });
  }

  const remainingCoins = u.coins - item.price;
  let potions = u.potions;
  let equippedSkin = u.equipped_skin;
  let equippedAura = u.equipped_aura;

  if (item.type === 'potion') {
    potions += 1;
  } else if (item.type === 'skin') {
    equippedSkin = 'abyssal_dragon';
  } else if (item.type === 'aura') {
    equippedAura = 'solar_halo';
  }

  db.prepare('UPDATE users SET coins = ?, potions = ?, equipped_skin = ?, equipped_aura = ? WHERE id = ?')
    .run(remainingCoins, potions, equippedSkin, equippedAura, u.id);

  // If item was an instant XP tome, award XP + INT
  if (item.type === 'xp') {
    const g = computeCompletionGains(u, 'high', 'int', 300, 0, 2);
    db.prepare(`UPDATE users SET xp = ?, xp_max = ?, level = ?, ${g.statCol} = ? WHERE id = ?`)
      .run(g.xp, g.xpMax, g.level, g.statValue, u.id);
  }

  db.prepare('INSERT INTO bazaar_purchases (user_id, item_id, item_name, price) VALUES (?, ?, ?, ?)')
    .run(u.id, item.id, item.name, item.price);

  const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(u.id);

  res.json({
    message: `Purchased ${item.name} from the Mystic Bazaar!`,
    item,
    user: serializeUser(updatedUser),
  });
});

module.exports = router;
