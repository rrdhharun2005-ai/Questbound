/* ================================================================
   8. 3D SCROLLING ANIMATED LANDING PAGE ENGINE
   ================================================================ */

// Sound FX state
let soundFXEnabled = true;
function toggleAudioAmbience(){
  soundFXEnabled = !soundFXEnabled;
  const label = document.getElementById('l-sound-label');
  if(label) label.textContent = soundFXEnabled ? 'SFX: ON' : 'SFX: MUTED';
  if(soundFXEnabled) {
    playFantasySound('coin');
    triggerToast('🔊 Fantasy sound effects enabled.');
  } else {
    triggerToast('🔇 Sound effects muted.');
  }
}

// Override playFantasySound to respect soundFXEnabled
const originalPlayFantasySound = playFantasySound;
playFantasySound = function(type){
  if(soundFXEnabled) {
    try {
      originalPlayFantasySound(type);
    } catch(e){}
  }
};

// Smooth Anchor Scroll
function smoothScrollTo(elementId){
  const el = document.getElementById(elementId);
  if(el){
    el.scrollIntoView({ behavior: 'smooth' });
    playFantasySound('complete');
  }
}

// Launch Instant Demo
function launchDemoMode(){
  loadDemoAriaState();
  renderTopbar();
  showView('dashboard');
  playFantasySound('awakening');
  triggerToast('⚔️ Level 12 Battlemage Demo loaded! Explore all quests & features.');
}

// -------------------------------------------------------------
// Interactive Stat Allocator Simulator (Chapter 2)
// -------------------------------------------------------------
let simStats = { INT: 50, STR: 40, AGI: 10, RES: 15, DEX: 5 };
function adjustSimStat(key, delta){
  const currentTotal = Object.values(simStats).reduce((a, b) => a + b, 0);
  if(delta > 0 && currentTotal + delta > 150){
    triggerToast('⚠️ Max stat allocation points (150) reached!');
    return;
  }
  if(simStats[key] + delta < 0) return;
  simStats[key] += delta;
  
  document.getElementById(`alloc-val-${key}`).textContent = simStats[key];
  const newTotal = Object.values(simStats).reduce((a, b) => a + b, 0);
  document.getElementById('alloc-total-points').textContent = newTotal;
  
  // Calculate archetype
  const { INT, STR, AGI, RES, DEX } = simStats;
  let title = '🌱 UNAWAKENED NOVICE';
  let desc = 'You are just beginning your quest. Complete study sessions and gym workouts to awaken your class!';

  if(INT >= 30 && STR >= 30 && AGI >= 30 && RES >= 30 && DEX >= 30){
    title = '👑 APEX POLYMATH GRANDMASTER';
    desc = 'Legendary balanced mastery across all academic, physical, and engineering dimensions.';
  } else if(INT >= 40 && STR >= 35){
    title = '⚔️ AWAKENED BATTLE-SCHOLAR';
    desc = 'High intellect & iron physique synthesis. You conquer complex exam problem sets by day and shatter gym PRs by night.';
  } else if(INT >= 40 && DEX >= 35){
    title = '🔮 AWAKENED TECHNOMANCER';
    desc = 'Deep theoretical comprehension combined with software & hardware prototyping prowess.';
  } else if(RES >= 40 && INT >= 35){
    title = '🧘 AWAKENED CYBER-MONK';
    desc = 'Unbreakable mental clarity, deep focus flow states, and ironclad habit consistency.';
  } else if(AGI >= 40 && RES >= 35){
    title = '🌪️ AWAKENED SHADOW-RUNNER';
    desc = 'High velocity execution and endurance. You blaze through back-to-back tasks without fatigue.';
  } else if(STR >= 40 && RES >= 35){
    title = '⚡ AWAKENED BIO-HACKER';
    desc = 'Optimized physical and metabolic resilience. High workout intensity with rapid recovery cycles.';
  } else if(INT >= 35){
    title = '📘 MASTER SCHOLAR';
    desc = 'Academic specialist dedicated to research, literature mastery, and perfect exam scoring.';
  } else if(STR >= 35){
    title = '🏋️ TITAN ATHLETE';
    desc = 'Dedicated to heavy physical discipline, strength conditioning, and raw bodily fortitude.';
  } else if(AGI >= 35){
    title = '⚡ GALE RUNNER';
    desc = 'Specialist in speed, sprint productivity intervals, and cardiovascular endurance.';
  } else if(RES >= 35){
    title = '🛡️ SAGE MONK';
    desc = 'Master of stoic routine, mindfulness, and unbroken habit streaks.';
  } else if(DEX >= 35){
    title = '🛠️ ARTISAN BUILDER';
    desc = 'Maker, software engineer, and designer who turns ideas into live deployed products.';
  }

  document.getElementById('alloc-result-class').textContent = title;
  document.getElementById('alloc-result-desc').textContent = desc;
  playFantasySound('coin');
}

// -------------------------------------------------------------
// Interactive Class Matrix Dossier (Chapter 4)
// -------------------------------------------------------------
const CLASS_DOSSIERS = {
  battle_scholar: {
    category: 'Dual Hybrid Archetype',
    title: '⚔️ Battle-Scholar',
    req: 'Prerequisites: INT 50, STR 50',
    desc: 'Master of theoretical intellect and physical power. You excel at complex academic examinations by day while maintaining an elite lifting discipline by night.',
    trait: '✦ <b>Iron Synapse:</b> Completing a workout buffs next study session XP gain by +20%.'
  },
  technomancer: {
    category: 'Dual Hybrid Archetype',
    title: '🔮 Technomancer',
    req: 'Prerequisites: INT 50, DEX 50',
    desc: 'The software & AI architect who transforms complex mathematical equations and computer science theories into live, scalable digital creations.',
    trait: '✦ <b>Binary Surge:</b> Submitting coding project commits awards bonus +50 Intelligence XP.'
  },
  cyber_monk: {
    category: 'Dual Hybrid Archetype',
    title: '🧘 Cyber-Monk',
    req: 'Prerequisites: RES 50, INT 50',
    desc: 'A student who possesses razor-sharp focus and emotional equilibrium. Impervious to burnout and distractions.',
    trait: '✦ <b>Unshakable Mind:</b> Daily habit streaks provide permanent passive +10% XP multiplier on all assignments.'
  },
  shadow_runner: {
    category: 'Dual Hybrid Archetype',
    title: '🌪️ Shadow-Runner',
    req: 'Prerequisites: AGI 50, RES 50',
    desc: 'The unstoppable momentum specialist. Runs half-marathons and breezes through 10-task back-to-back study sprints without slowing down.',
    trait: '✦ <b>Gale Velocity:</b> Task cooldown penalties are halved; morning sprints award 1.5x coins.'
  },
  bio_hacker: {
    category: 'Dual Hybrid Archetype',
    title: '⚡ Bio-Hacker',
    req: 'Prerequisites: STR 50, RES 50',
    desc: 'The master of human performance, sleep tracking, and physical recovery. Optimizes every hour for peak output.',
    trait: '✦ <b>Vital Regeneration:</b> Automatically restores 1 Streak Freeze potion every 14-day unbroken streak.'
  },
  polymath: {
    category: 'Ascended Mythic Archetype',
    title: '👑 Apex Polymath',
    req: 'Prerequisites: 50 IN ALL 5 STATS',
    desc: 'The pinnacle of academic and physical synthesis. Excels in STEM, humanities, athletics, coding, and mindfulness.',
    trait: '✦ <b>Omni-Aura:</b> Golden glowing profile halo in student leaderboard + 2x Gold coin multiplier.'
  },
  scholar: {
    category: 'Primary Awakened Class',
    title: '📘 Pure Scholar',
    req: 'Prerequisites: 20 INT (Base)',
    desc: 'Dedicated to relentless research, textbook deep-dives, and academic excellence.',
    trait: '✦ <b>Arcane Focus:</b> Unlocks custom Pomodoro ambient bell chimes.'
  },
  athlete: {
    category: 'Primary Awakened Class',
    title: '🏋️ Pure Athlete',
    req: 'Prerequisites: 20 STR (Base)',
    desc: 'Dedicated to physical prowess, calisthenics, and gym progression.',
    trait: '✦ <b>Heavy Fortitude:</b> Gym workout logs award double gold coins.'
  },
  novice: {
    category: 'Initiate Starting Class',
    title: '🌱 Unawakened Novice',
    req: 'Prerequisites: 0 Starting Stats',
    desc: 'A clean slate waiting to be forged. Every action you take defines your ultimate character destiny.',
    trait: '✦ <b>Blank Canvas:</b> 1.5x XP acceleration for your first 5 levels.'
  }
};

function selectClassDossier(key, btnEl){
  document.querySelectorAll('.class-node-btn').forEach(b => b.classList.remove('active'));
  if(btnEl) btnEl.classList.add('active');
  const d = CLASS_DOSSIERS[key];
  if(!d) return;
  
  document.getElementById('cd-category').textContent = d.category;
  document.getElementById('cd-title').textContent = d.title;
  document.getElementById('cd-req').textContent = d.req;
  document.getElementById('cd-desc').textContent = d.desc;
  document.getElementById('cd-trait').innerHTML = d.trait;
  playFantasySound('coin');
}

// -------------------------------------------------------------
// Playable Live Boss Battle Simulator (Chapter 5)
// -------------------------------------------------------------
let simBossHP = 1000;
const simBossMaxHP = 1000;
let simPlayerXP = 0;
let simPlayerLevel = 1;
let simDamageBuff = 1;

function performBattleSimAction(type){
  if(simBossHP <= 0){
    triggerToast('🎉 Boss already defeated! Click "Reset Boss" to battle again.');
    return;
  }

  let dmg = 0;
  let xp = 0;
  let text = '';

  if(type === 'study'){
    dmg = 250 * simDamageBuff;
    xp = 120;
    text = `-${dmg} Study DMG!`;
    playFantasySound('complete');
  } else if(type === 'problem'){
    dmg = 350 * simDamageBuff;
    xp = 180;
    text = `-${dmg} Problem Slay!`;
    playFantasySound('complete');
  } else if(type === 'sprint'){
    dmg = 500 * simDamageBuff;
    xp = 250;
    text = `-${dmg} CRITICAL! 💥`;
    playFantasySound('levelup');
  } else if(type === 'potion'){
    simDamageBuff = 2;
    playFantasySound('coin');
    triggerToast('🧪 Focus Elixir consumed! Next attack deals 2x Damage!');
    return;
  }

  simDamageBuff = 1; // Reset buff
  simBossHP = Math.max(0, simBossHP - dmg);
  simPlayerXP += xp;

  // Float text
  spawnBattleFloatText(text);

  // Update Boss HP UI
  const pct = Math.max(0, (simBossHP / simBossMaxHP) * 100);
  document.getElementById('sim-boss-hp-fill').style.width = `${pct}%`;
  document.getElementById('sim-boss-hp-text').textContent = `${simBossHP} / ${simBossMaxHP} HP`;

  // Check Level up
  if(simPlayerXP >= 500){
    simPlayerLevel++;
    simPlayerXP -= 500;
    playFantasySound('levelup');
    triggerToast(`✨ LEVEL UP! You reached Level ${simPlayerLevel} in the Battle Trial!`);
  }
  document.getElementById('sim-player-lvl').textContent = simPlayerLevel;
  document.getElementById('sim-player-xp-text').textContent = `${simPlayerXP} / 500 XP`;

  // Boss defeat
  if(simBossHP === 0){
    playFantasySound('awakening');
    triggerToast('👑 RAID BOSS DEFEATED! Calculus & Chemistry conquered!');
    document.getElementById('sim-boss-name').textContent = '🏆 MIDTERM BOSS CONQUERED!';
  }
}

function spawnBattleFloatText(text){
  const arena = document.getElementById('battle-arena');
  if(!arena) return;
  const floatEl = document.createElement('div');
  floatEl.className = 'battle-float-num';
  floatEl.textContent = text;
  floatEl.style.left = `${35 + Math.random() * 30}%`;
  floatEl.style.top = `${30 + Math.random() * 20}%`;
  arena.appendChild(floatEl);
  setTimeout(() => floatEl.remove(), 1000);
}

function resetBattleSim(){
  simBossHP = 1000;
  simDamageBuff = 1;
  document.getElementById('sim-boss-hp-fill').style.width = '100%';
  document.getElementById('sim-boss-hp-text').textContent = '1000 / 1000 HP';
  document.getElementById('sim-boss-name').textContent = '👹 TITAN OF ORGANIC SYNTHESIS & CALCULUS';
  playFantasySound('coin');
  triggerToast('↺ Midterm Raid Boss reset to full health.');
}

// -------------------------------------------------------------
// 3D Card Hover Tilt Physics
// -------------------------------------------------------------
function init3DCardTilt(){
  const cards = document.querySelectorAll('.card-3d');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = -((y - centerY) / centerY) * 10;
      const rotateY = ((x - centerX) / centerX) * 10;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      card.style.setProperty('--gx', `${((x / rect.width) * 100).toFixed(1)}%`);
      card.style.setProperty('--gy', `${((y / rect.height) * 100).toFixed(1)}%`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
}