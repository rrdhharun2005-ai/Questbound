/* ================================================================
   1. SOUND SYNTHESIZER
   ================================================================ */
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
function playFantasySound(type){
  try{
    if(!audioCtx) audioCtx = new AudioCtx();
    if(audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    
    if(type === 'complete'){
      [440, 554.37, 659.25, 880].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i*0.06);
        gain.gain.setValueAtTime(0.12, now + i*0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i*0.06 + 0.6);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i*0.06);
        osc.stop(now + i*0.06 + 0.65);
      });
    } else if(type === 'levelup' || type === 'awakening'){
      [330, 440, 550, 660, 880, 1100].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i*0.08);
        gain.gain.setValueAtTime(0.15, now + i*0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i*0.08 + 0.8);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i*0.08);
        osc.stop(now + i*0.08 + 0.85);
      });
    } else if(type === 'coin'){
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now);
      osc.frequency.exponentialRampToValueAtTime(1318.51, now + 0.1);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    }
  }catch(e){
    console.log('Audio muted or not supported');
  }
}

/* ================================================================
   2. ATMOSPHERIC PARTICLE DUST BACKGROUND CANVAS
   ================================================================ */
const canvas = document.getElementById('ambient-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
function resizeCanvas(){ canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

for(let i=0; i<45; i++){
  particles.push({
    x: Math.random()*canvas.width,
    y: Math.random()*canvas.height,
    r: Math.random()*1.8 + 0.5,
    speedY: -Math.random()*0.4 - 0.1,
    speedX: (Math.random()-0.5)*0.3,
    alpha: Math.random()*0.7 + 0.2,
    color: Math.random() > 0.6 ? '#e2aa46' : Math.random() > 0.5 ? '#a855f7' : '#4f8bf9'
  });
}
function animateDust(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  particles.forEach(p => {
    p.y += p.speedY; p.x += p.speedX;
    if(p.y < 0) p.y = canvas.height;
    if(p.x < 0) p.x = canvas.width;
    if(p.x > canvas.width) p.x = 0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.alpha;
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(animateDust);
}
animateDust();

/* ================================================================
   3. SIGIL SVG GENERATOR
   ================================================================ */
const STAT_COLORS = { INT:'var(--int)', STR:'var(--str)', AGI:'var(--agi)', RES:'var(--res)', DEX:'var(--dex)' };
const STAT_COLORS_HEX = { INT:'#4f8bf9', STR:'#f04848', AGI:'#10b981', RES:'#a855f7', DEX:'#f59e0b' };
const STAT_ORDER = ['INT','STR','AGI','RES','DEX'];

function pentagonPoints(cx, cy, r, startDeg=-90){
  const pts = [];
  for(let i=0; i<5; i++){
    const a = (startDeg + i*72) * Math.PI/180;
    pts.push([cx + r*Math.cos(a), cy + r*Math.sin(a)]);
  }
  return pts;
}

function makeSigilSVG(size=64){
  const cx = size/2, cy = size/2, r = size*0.43;
  const outer = pentagonPoints(cx, cy, r);
  const inner = pentagonPoints(cx, cy, r*0.55, -90 + 36);
  const colors = STAT_ORDER.map(s => STAT_COLORS_HEX[s]);
  
  let starLines = '';
  [0, 2, 4, 1, 3, 0].forEach((idx, i, arr) => {
    if(i < arr.length-1){
      const p1 = outer[idx], p2 = outer[arr[i+1]];
      starLines += `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#e2aa46" stroke-width="1.2" opacity="0.85"/>`;
    }
  });

  const polyOuter = outer.map(p=>p.join(',')).join(' ');
  const polyInner = inner.map(p=>p.join(',')).join(' ');
  
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <circle cx="${cx}" cy="${cy}" r="${r+2}" fill="none" stroke="#856226" stroke-width="1" stroke-dasharray="3 2" opacity="0.6"/>
    <polygon points="${polyOuter}" fill="none" stroke="#e2aa46" stroke-width="1.8"/>
    <polygon points="${polyInner}" fill="rgba(226,170,70,0.06)" stroke="#856226" stroke-width="1"/>
    ${starLines}
    ${outer.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${colors[i]}" stroke="#140f21" stroke-width="1"/>`).join('')}
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="#fce082"/>
  </svg>`;
}

document.getElementById('sigil-login').innerHTML = makeSigilSVG(64);
document.getElementById('sigil-signup').innerHTML = makeSigilSVG(64);
document.getElementById('sigil-side').innerHTML = makeSigilSVG(38);
const onboardSigil = document.getElementById('sigil-onboard');
if (onboardSigil) onboardSigil.innerHTML = makeSigilSVG(56);
const awakSigil = document.getElementById('sigil-awakening');
if (awakSigil) awakSigil.innerHTML = makeSigilSVG(60);
const navSigil = document.getElementById('sigil-nav');
if (navSigil) navSigil.innerHTML = makeSigilSVG(28);
const portalSigil = document.getElementById('sigil-portal');
if (portalSigil) portalSigil.innerHTML = makeSigilSVG(70);

/* ================================================================
   4. BACKEND API CLIENT & STATE MANAGEMENT
   ================================================================ */
const API_BASE = window.location.origin.includes(':4000') || window.location.origin.includes(':3000') 
  ? '/api' 
  : 'http://localhost:4000/api';

async function apiFetch(path, options = {}) {
  try {
    const token = localStorage.getItem('codex_token');
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || 'Request failed');
    }
    return await res.json();
  } catch (e) {
    console.warn(`[Codex API Fallback] ${path}:`, e.message);
    return null;
  }
}

// Clean Default State (100% Clean slate for new users)
let state = {
  name: 'Alex Rivera',
  level: 1,
  xp: 0,
  xpMax: 500,
  coins: 50,
  streak: 1,
  potions: 1,
  className: 'Unawakened Novice',
  classFocus: 'Skill Focus Undecided',
  stats: { INT: 0, STR: 0, AGI: 0, RES: 0, DEX: 0 },
  interests: [],
  goals: [],
  dailyQuests: [],
  scheduledBounties: [],
  calendarEvents: [],
  courses: [],
  milestones: [],
  bazaarItems: [
    { id:'b1', name:'Streak Freeze Potion', icon:'🧪', price:250, desc:'Shields your daily habit streak from resetting if you miss a day.', type:'potion' },
    { id:'b2', name:'XP Knowledge Book', icon:'📜', price:400, desc:'Instantly grants +300 Experience XP and +2 Intelligence points.', type:'xp' },
    { id:'b3', name:'Coffee Elixir (Focus Boost)', icon:'☕', price:300, desc:'Boosts study timer XP rewards by +50% for your next 3 sessions.', type:'buff' },
    { id:'b4', name:'Golden Solar Profile Badge', icon:'✨', price:600, desc:'Gives your profile avatar a glowing solar border.', type:'aura' },
  ]
};

// Demo Aria Seed (Loaded ONLY if demo user logs in with hero@codex.app)
function loadDemoAriaState(){
  state = {
    name: 'Aria Whitfield',
    level: 12,
    xp: 2140,
    xpMax: 3000,
    coins: 1280,
    streak: 18,
    potions: 2,
    className: 'Battlemage',
    classFocus: 'INT + STR (Academic & Gym Focus)',
    stats: { INT: 58, STR: 52, AGI: 24, RES: 33, DEX: 19 },
    interests: [],
    goals: [],
    dailyQuests: [
      { id:'dq1', title:'Solve 1 Medium LeetCode Coding Problem', stat:'INT', xp:45, coins:20, done:true, type:'timer', tag:'Coding' },
      { id:'dq2', title:'Gym Workout (Chest & Triceps Push Split)', stat:'STR', xp:50, coins:25, done:true, type:'log', tag:'Fitness' },
      { id:'dq3', title:'15m Stoic Meditation & Evening Journaling', stat:'RES', xp:35, coins:15, done:true, type:'check', tag:'Habits' },
      { id:'dq4', title:'Review Organic Chemistry Reaction Mechanisms', stat:'INT', xp:40, coins:20, done:false, type:'timer', tag:'Academics' },
      { id:'dq5', title:'2km Evening Cadence Cardio Run', stat:'AGI', xp:40, coins:15, done:false, type:'check', tag:'Athletics' },
    ],
    scheduledBounties: [
      { id:101, title:'Calculus II Homework Problem Set 4', course:'Calculus II', due:'2026-08-18T23:59', priority:'high', cat:'int', status:'todo', isBoss:false, xp:85, coins:45 },
      { id:102, title:'Thermodynamics Physics Lab Report', course:'Physics', due:'2026-08-25T17:00', priority:'high', cat:'dex', status:'progress', isBoss:true, xp:160, coins:80 },
      { id:103, title:'DSA Practice: Graph Dijkstra Analysis', course:'DSA Practice', due:'2026-09-12T14:00', priority:'med', cat:'int', status:'progress', isBoss:false, xp:65, coins:30 },
      { id:104, title:'Titration Acid-Base Lab Synthesis', course:'Chemistry', due:'2026-10-15T18:00', priority:'med', cat:'dex', status:'todo', isBoss:false, xp:70, coins:35 },
      { id:105, title:'HCI Capstone Final Prototype Submission', course:'Project Lab', due:'2026-11-20T18:00', priority:'high', cat:'dex', status:'submitted', isBoss:true, xp:250, coins:120 },
    ],
    calendarEvents: [
      { id:'ce1', title:'Organic Chemistry II Mid-Quiz', course:'Organic Chemistry II', date:'2026-08-19', day:'Wed', time:'14:00', cat:'int', eventType:'quiz', notes:'Chapters 6-8 Mechanisms & Reactions', priority:'high' },
      { id:'ce2', title:'Data Structures Lab Exam', course:'Data Structures', date:'2026-09-25', day:'Fri', time:'10:00', cat:'int', eventType:'quiz', notes:'Graph Traversals & Binary Heaps', priority:'high' },
      { id:'ce3', title:'Data Structures Lecture', course:'Data Structures', date:'2026-08-17', day:'Mon', time:'09:00', cat:'int', eventType:'lecture', notes:'Lecture Hall B' },
      { id:'ce4', title:'Gym — Push Hypertrophy Workout', course:'Fitness', date:'2026-08-17', day:'Mon', time:'17:00', cat:'str', eventType:'gym', notes:'Campus Gym' },
      { id:'ce5', title:'Organic Chem Titration Lab', course:'Chemistry', date:'2026-08-18', day:'Tue', time:'11:00', cat:'dex', eventType:'lab', notes:'Lab 402' },
    ],
    courses: [
      { id:1, name:'Data Structures & Algorithms', grade:'A', currentPct:94, credits:4 },
      { id:2, name:'Organic Chemistry II', grade:'B+', currentPct:88, credits:4 },
      { id:3, name:'Linear Algebra & Matrix Theory', grade:'A', currentPct:95, credits:3 },
      { id:4, name:'World History: Modern Civilizations', grade:'B', currentPct:84, credits:3 },
      { id:5, name:'Ethics in Artificial Intelligence', grade:'A-', currentPct:90, credits:3 },
    ],
    milestones: [
      { title:"Dean's List of High Academic Honours", description:'Achieved 3.7+ CGPA in semester', icon:'trophy' },
      { title:'Major Capstone Project Submitted', description:'Verified submission with bonus +250 XP', icon:'star' },
      { title:'50-Day Unbroken Daily Habit Streak', description:'Unlocked the Sage Class Path', icon:'flame' },
      { title:'100 LeetCode Problems Solved', description:'Coding mastery milestone', icon:'code' },
    ],
    bazaarItems: state.bazaarItems
  };
}

const CAT_COLOR = { int:'var(--int)', str:'var(--str)', agi:'var(--agi)', res:'var(--res)', dex:'var(--dex)' };
const CAT_LABEL = { int:'Academics', str:'Gym / Fitness', agi:'Cardio / Running', res:'Habits / Routine', dex:'Projects / Labs' };
const PRIORITY_COLOR = { high:'var(--str)', med:'var(--dex)', low:'var(--agi)' };

/* ================================================================
   5. CLASS LIBRARY
   ================================================================ */
const CLASSES = [
  { name:'Scholar / Wizard', pair:['INT'], desc:'Devoted to academic mastery, studying, and LeetCode coding.', bonus:'+15% Study XP' },
  { name:'Athlete / Barbarian', pair:['STR'], desc:'Built for the gym — weightlifting, hypertrophy, and physical power.', bonus:'+15% Gym Workout XP' },
  { name:'Runner / Ranger', pair:['AGI'], desc:'Endurance running, athletics, and field sports define your speed.', bonus:'Bonus Cardio XP' },
  { name:'Monk of Routine', pair:['RES'], desc:'Master of daily consistency — habit check-ins and meditation never break.', bonus:'Streak Freeze Boosts' },
  { name:'Builder / Artisan', pair:['DEX'], desc:'Hands-on projects — software apps, lab experiments, design, and music.', bonus:'+20% Gold from Projects' },
  
  // Dual-Stat Hybrids (50+ in both stats)
  { name:'Battlemage / Spellblade', pair:['INT','STR'], desc:'Scholar and gym athlete — sharp mind backed by physical strength.', bonus:'Dual INT+STR Bonus' },
  { name:'Arcane Tracker / Chrono-Runner', pair:['INT','AGI'], desc:'Scholar and runner — calculates swiftly and runs with high endurance.', bonus:'Dual INT+AGI Bonus' },
  { name:'Sage / High Priest', pair:['INT','RES'], desc:'Scholar and disciplined monk — high intellect held with serene routine.', bonus:'Dual INT+RES Bonus' },
  { name:'Grand Strategist / Alchemist', pair:['INT','DEX'], desc:'The coder and builder — academic theory turned into shipped software.', bonus:'Dual INT+DEX Bonus' },
  { name:'Warlord / Juggernaut', pair:['STR','AGI'], desc:'Gym strength fused with athletic sprint speed.', bonus:'Dual STR+AGI Bonus' },
  { name:'Guardian / Iron Paladin', pair:['STR','RES'], desc:'Gym discipline fortified by unbroken daily habit routines.', bonus:'Dual STR+RES Bonus' },
  { name:'Weaponsmith / Gladiator', pair:['STR','DEX'], desc:'Strength applied with precision — physical might honed into practical craft.', bonus:'Dual STR+DEX Bonus' },
  { name:'Shadow Monk / Ninja', pair:['AGI','RES'], desc:'Endurance runner and consistent meditator.', bonus:'Dual AGI+RES Bonus' },
  { name:'Acrobat / Windwalker', pair:['AGI','DEX'], desc:'Athletic sport and creative design skills.', bonus:'Dual AGI+DEX Bonus' },
  { name:'Enchanter / Mystic', pair:['RES','DEX'], desc:'Daily consistency and creative project masteries.', bonus:'Dual RES+DEX Bonus' },
  
  // Prestige Class (30+ in all 5)
  { name:'Paladin Champion', pair:['INT','STR','AGI','RES','DEX'], prestige:true, desc:'Balanced across all 5 skills — the legendary all-rounded master student.', bonus:'+12% XP to ALL Activities' },
];

/* ================================================================
   6. DATE & TIME PICKER UTILITIES (DROPDOWN SELECTORS)
   ================================================================ */
function populateDayOptions(prefix, selectedDay = null){
  const daySelect = document.getElementById(`${prefix}-day`);
  const monthSelect = document.getElementById(`${prefix}-month`);
  const yearSelect = document.getElementById(`${prefix}-year`);
  if (!daySelect || !monthSelect || !yearSelect) return;
  
  const month = parseInt(monthSelect.value, 10) || 1;
  const year = parseInt(yearSelect.value, 10) || 2026;
  
  const daysInMonth = new Date(year, month, 0).getDate();
  const currentVal = selectedDay !== null ? selectedDay : (parseInt(daySelect.value, 10) || 1);
  
  daySelect.innerHTML = '';
  for(let d = 1; d <= daysInMonth; d++){
    const opt = document.createElement('option');
    opt.value = d;
    opt.textContent = `Day ${d}`;
    if (d === currentVal || (d === daysInMonth && currentVal > daysInMonth)) {
      opt.selected = true;
    }
    daySelect.appendChild(opt);
  }
}

function initDatePicker(prefix, defaultDate = new Date()){
  const d = new Date(defaultDate);
  const yearSelect = document.getElementById(`${prefix}-year`);
  const monthSelect = document.getElementById(`${prefix}-month`);
  const timeSelect = document.getElementById(`${prefix}-time`);
  
  if (yearSelect) yearSelect.value = String(d.getFullYear());
  if (monthSelect) monthSelect.value = String(d.getMonth() + 1);
  
  populateDayOptions(prefix, d.getDate());
  
  if (timeSelect) {
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    const timeMatch = `${hours}:${mins}`;
    if ([...timeSelect.options].some(o => o.value === timeMatch)) {
      timeSelect.value = timeMatch;
    }
  }
  
  updateDatePicker(prefix);
}

function setPresetDate(prefix, daysOffset){
  const target = new Date();
  target.setDate(target.getDate() + daysOffset);
  
  const yearSelect = document.getElementById(`${prefix}-year`);
  const monthSelect = document.getElementById(`${prefix}-month`);
  
  if (yearSelect) yearSelect.value = String(target.getFullYear());
  if (monthSelect) monthSelect.value = String(target.getMonth() + 1);
  
  populateDayOptions(prefix, target.getDate());
  updateDatePicker(prefix);
}

function updateDatePicker(prefix){
  populateDayOptions(prefix);
  const iso = getSelectedPickerDate(prefix);
  const previewEl = document.getElementById(`${prefix}-selected-preview`);
  if (previewEl) {
    const cd = getCountdownInfo(iso);
    previewEl.textContent = `🗓️ ${iso.slice(0, 10)} (${cd.text})`;
  }
}

function getSelectedPickerDate(prefix){
  const y = document.getElementById(`${prefix}-year`) ? document.getElementById(`${prefix}-year`).value : '2026';
  const m = document.getElementById(`${prefix}-month`) ? String(document.getElementById(`${prefix}-month`).value).padStart(2, '0') : '08';
  const d = document.getElementById(`${prefix}-day`) ? String(document.getElementById(`${prefix}-day`).value).padStart(2, '0') : '15';
  const t = document.getElementById(`${prefix}-time`) ? document.getElementById(`${prefix}-time`).value : '23:59';
  return `${y}-${m}-${d}T${t}`;
}

/* ================================================================
   7. NAVIGATION ROUTER
   ================================================================ */
const AUTH_VIEWS = ['landing', 'login', 'signup', 'onboard-novice'];

function showView(name){
  const landingCanvas = document.getElementById('landing-3d-canvas');
  const bgCanvas = document.getElementById('bg-sequence-canvas');
  if(AUTH_VIEWS.includes(name)){
    document.querySelectorAll('.auth-view, #view-onboard-novice, #view-landing').forEach(v=>v.classList.remove('active'));
    const el = document.getElementById('view-'+name);
    if(el) el.classList.add('active');
    document.getElementById('app-shell').classList.remove('active');
    window.scrollTo(0,0);
    if(landingCanvas) {
      landingCanvas.style.display = (name === 'landing') ? 'block' : 'none';
    }
    if(bgCanvas) {
      bgCanvas.style.display = (name === 'landing') ? 'block' : 'none';
    }
    return;
  }
  
  if(landingCanvas) {
    landingCanvas.style.display = 'none';
  }
  if(bgCanvas) {
    bgCanvas.style.display = 'none';
  }
  
  let pageKey = name;
  let navKey = name;
  if(name === 'daily-quests' || name === 'scheduled-tasks' || name === 'tasks'){
    pageKey = 'tasks';
    navKey = 'tasks';
  }

  document.querySelectorAll('.auth-view, #view-onboard-novice, #view-landing').forEach(v=>v.classList.remove('active'));
  document.getElementById('app-shell').classList.add('active');
  document.querySelectorAll('main.content .page').forEach(p=>p.style.display='none');
  const target = document.getElementById('page-'+pageKey);
  if(target) target.style.display='block';
  
  document.querySelectorAll('.navbtn[data-nav]').forEach(b=>b.classList.toggle('active', b.dataset.nav===navKey));
  window.scrollTo(0,0);
  
  if(pageKey==='dashboard') renderDashboard();
  if(pageKey==='tasks'){ renderDailyQuests(); renderBounties(); renderQuizzes(); }
  if(pageKey==='calendar') renderCalendar();
  if(pageKey==='records') renderRecords();
  if(pageKey==='character') renderCharacter();
  if(pageKey==='bazaar') renderBazaar();
}

async function submitLogin(){
  const email = document.getElementById('li-email').value.trim();
  const password = document.getElementById('li-pass').value.trim();
  
  if(email.toLowerCase() === 'hero@codex.app'){
    loadDemoAriaState();
  }

  const res = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });

  if (res && res.token) {
    localStorage.setItem('codex_token', res.token);
    if (res.user) applyUserData(res.user);
    triggerToast(`✦ Logged in successfully. Welcome, ${state.name}!`);
  }
  goApp();
}

function applyUserData(u){
  if (!u) return;
  state.name = u.name || state.name;
  state.level = u.level || state.level;
  state.xp = u.xp ?? state.xp;
  state.xpMax = u.xpMax ?? state.xpMax;
  state.coins = u.coins ?? state.coins;
  state.streak = u.streak ?? state.streak;
  state.potions = u.potions ?? state.potions;
  state.className = u.className || state.className;
  state.classFocus = u.classFocus || state.classFocus;
  if (u.stats) state.stats = u.stats;
  renderTopbar();
}

async function goApp(){
  renderTopbar();
  showView('dashboard');
  
  const dashData = await apiFetch('/dashboard');
  if (dashData) {
    if (dashData.user) applyUserData(dashData.user);
    if (dashData.dailyQuests) state.dailyQuests = dashData.dailyQuests;
    if (dashData.dueTasks) state.scheduledBounties = dashData.dueTasks;
    renderDashboard();
    renderTopbar();
  }
}

async function finishNoviceInitiation(){
  const nm = document.getElementById('su-name').value.trim() || 'Alex Rivera';
  const em = document.getElementById('su-email').value.trim() || `novice_${Date.now()}@university.edu`;
  const pw = document.getElementById('su-pass').value.trim() || 'novice123';

  state.name = nm;
  state.level = 1;
  state.xp = 0;
  state.xpMax = 500;
  state.coins = 50;
  state.streak = 1;
  state.potions = 1;
  state.className = 'Unawakened Novice';
  state.classFocus = 'Skill Focus Undecided';
  state.stats = { INT: 0, STR: 0, AGI: 0, RES: 0, DEX: 0 };
  state.dailyQuests = [];
  state.scheduledBounties = [];
  state.calendarEvents = [];
  state.courses = [];
  state.milestones = [];

  const regRes = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: nm, email: em, password: pw })
  });
  if (regRes && regRes.token) {
    localStorage.setItem('codex_token', regRes.token);
  }

  renderTopbar();
  showView('dashboard');
  playFantasySound('levelup');
  triggerToast(`⚔️ Welcome, ${state.name}! Complete tasks to build your skills and level up!`);
}

/* ================================================================
   8. TOAST NOTIFICATION UTILITY
   ================================================================ */
function triggerToast(msg){
  const container = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span>✦</span> <div>${msg}</div>`;
  container.appendChild(t);
  setTimeout(()=>{
    t.style.opacity = '0';
    t.style.transform = 'translateY(20px)';
    t.style.transition = 'all 0.3s';
    setTimeout(()=> t.remove(), 300);
  }, 3500);
}

/* ================================================================
   9. DYNAMIC STAT REWARD & CLASS UNLOCK ENGINE
   ================================================================ */
function addXP(amount, goldAmount=0, statBonus=null){
  state.xp += amount;
  if(goldAmount) state.coins += goldAmount;
  
  if(statBonus && state.stats[statBonus]!==undefined){
    const oldVal = state.stats[statBonus];
    state.stats[statBonus] = Math.min(100, state.stats[statBonus]+1);
    const newVal = state.stats[statBonus];

    if(state.className === 'Unawakened Novice' && oldVal < 20 && newVal >= 20){
      triggerClassAwakening(statBonus);
    }
  }

  if(state.xp >= state.xpMax){
    state.level++;
    state.xp -= state.xpMax;
    state.xpMax = Math.floor(state.xpMax * 1.25);
    playFantasySound('levelup');
    triggerToast(`🌟 LEVEL UP! You reached Level ${state.level}!`);
  } else {
    playFantasySound(goldAmount ? 'coin' : 'complete');
  }

  renderTopbar();
}

function deductXP(amount, goldAmount=0, statBonus=null){
  state.xp = Math.max(0, state.xp - amount);
  if(goldAmount) state.coins = Math.max(0, state.coins - goldAmount);
  
  if(statBonus && state.stats[statBonus]!==undefined){
    state.stats[statBonus] = Math.max(0, state.stats[statBonus] - 1);
  }

  while(state.xp < 0 && state.level > 1){
    state.level--;
    state.xpMax = Math.floor(state.xpMax / 1.25);
    state.xp += state.xpMax;
  }
  if(state.xp < 0) state.xp = 0;

  renderTopbar();
}

function triggerClassAwakening(stat){
  const match = {
    INT: { name:'Scholar / Wizard', focus:'Academics & Coding (INT)', bonus:'+15% Study XP', desc:'Devoted to studying, deep academic focus, and LeetCode coding masteries.' },
    STR: { name:'Athlete / Barbarian', focus:'Gym & Weightlifting (STR)', bonus:'+15% Gym Workout XP', desc:'Strength and iron training. Dedicated gym discipline compounds into physical dominance.' },
    AGI: { name:'Runner / Ranger', focus:'Cardio & Running (AGI)', bonus:'Bonus Cardio XP', desc:'Built for boundless motion — endurance running, athletics, and field sports define your edge.' },
    RES: { name:'Monk of Routine', focus:'Habits & Consistency (RES)', bonus:'Streak Freeze Boosts', desc:'Consistency fortress. Daily habit routines and meditation never break under academic stress.' },
    DEX: { name:'Builder / Artisan', focus:'Projects & Practical Labs (DEX)', bonus:'+20% Gold from Projects', desc:'Craft and builder skills — coding projects, laboratory rubrics, art, and music.' }
  }[stat] || { name:'Scholar / Wizard', focus:'Academics & Coding (INT)', bonus:'+15% Study XP', desc:'Devoted to academic mastery.' };

  state.className = match.name.split(' / ')[0];
  state.classFocus = match.focus;

  document.getElementById('awakening-class-name').textContent = `${match.name} Unlocked!`;
  document.getElementById('awakening-desc').textContent = match.desc;
  document.getElementById('awakening-bonus').textContent = `✦ Active Class Perk: ${match.bonus}`;
  document.getElementById('class-awakening-modal').classList.add('active');
  playFantasySound('awakening');
}

function closeAwakeningModal(){
  document.getElementById('class-awakening-modal').classList.remove('active');
  renderTopbar();
  renderCharacter();
}

/* ================================================================
   10. TOPBAR RENDERING
   ================================================================ */
function renderTopbar(){
  document.getElementById('tb-name').textContent = state.name;
  document.getElementById('tb-class-title').textContent = state.className.toUpperCase();
  document.getElementById('tb-hybrid').textContent = state.classFocus;
  document.getElementById('tb-level').textContent = state.level;
  document.getElementById('tb-xp-text').textContent = `${state.xp.toLocaleString()} / ${state.xpMax.toLocaleString()}`;
  document.getElementById('tb-xp-fill').style.width = Math.min(100, (state.xp/state.xpMax*100)) + '%';
  document.getElementById('tb-coins').textContent = `${state.coins.toLocaleString()} Gold`;
  document.getElementById('tb-streak').textContent = `${state.streak} d Streak`;
  document.getElementById('tb-potions').textContent = `${state.potions} Freeze${state.potions!==1?'s':''}`;
  document.getElementById('tb-avatar').textContent = state.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();

  const hasUrgent = state.scheduledBounties.some(b => b.status !== 'submitted' && getCountdownInfo(b.due).cls === 'urgent') || state.calendarEvents.some(e => e.eventType === 'quiz');
  document.getElementById('tb-bell-dot').style.display = hasUrgent ? 'block' : 'none';
}

/* ================================================================
   11. DASHBOARD (HOME)
   ================================================================ */
function renderDashboard(){
  document.getElementById('dash-greeting').textContent = `Welcome, ${state.name.split(' ')[0]}`;
  const incompleteHabits = state.dailyQuests.filter(q=>!q.done).length;
  document.getElementById('dash-sub').textContent = `Level ${state.level} ${state.className} · ${incompleteHabits} Habits remaining today · Streak Day ${state.streak}`;
  
  const upcomingQuiz = state.calendarEvents.find(e => e.eventType === 'quiz' || e.eventType === 'exam');
  const quizBanner = document.getElementById('dash-quiz-banner');
  if(upcomingQuiz){
    quizBanner.style.display = 'flex';
    document.getElementById('dash-quiz-title').textContent = upcomingQuiz.title;
    const cd = getCountdownInfo(`${upcomingQuiz.date}T${upcomingQuiz.time || '12:00'}`);
    document.getElementById('dash-quiz-meta').textContent = `Course: ${upcomingQuiz.course} · Scheduled: ${upcomingQuiz.date} (${cd.text})`;
  } else {
    quizBanner.style.display = 'none';
  }

  const dailyEl = document.getElementById('dash-daily-quests');
  if(state.dailyQuests.length === 0){
    dailyEl.innerHTML = `
      <div class="hint" style="padding:16px 0; text-align:center;">
        ✦ No daily habits added yet.<br>
        <button class="btn btn-gold btn-sm" style="margin-top:8px;" onclick="showView('tasks')">+ Add Your First Habit</button>
      </div>`;
  } else {
    dailyEl.innerHTML = state.dailyQuests.slice(0,4).map(q=>`
      <div class="quest-row">
        <div class="quest-check ${q.done?'done':''}" onclick="toggleDailyQuest('${q.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div class="quest-txt ${q.done?'completed':''}">
          <b>${q.title}</b>
          <span>
            <span style="color:${STAT_COLORS[q.stat]}">✦ ${q.stat} +1</span>
            <span>· ${q.tag}</span>
          </span>
        </div>
        <div class="quest-xp">+${q.xp} XP</div>
      </div>
    `).join('');
  }

  const deadEl = document.getElementById('dash-deadlines-list');
  const activeBounties = state.scheduledBounties.filter(b=>b.status!=='submitted').sort((a,b)=>new Date(a.due)-new Date(b.due)).slice(0,4);
  
  if(activeBounties.length === 0){
    deadEl.innerHTML = `
      <div class="hint" style="padding:16px 0; text-align:center;">
        📜 No upcoming assignments recorded.<br>
        <button class="btn btn-gold btn-sm" style="margin-top:8px;" onclick="showView('tasks')">+ Add Assignment</button>
      </div>`;
  } else {
    deadEl.innerHTML = activeBounties.map(b=>{
      const countdown = getCountdownInfo(b.due);
      return `
        <div class="quest-row">
          <div style="width:10px; height:10px; border-radius:2px; background:${CAT_COLOR[b.cat]}; flex-shrink:0;"></div>
          <div class="quest-txt">
            <b>${b.title}</b>
            <span>
              <span>${b.course}</span>
              <span class="countdown-pill ${countdown.cls}">⏳ ${countdown.text}</span>
            </span>
          </div>
          <div class="quest-xp">+${b.xp} XP</div>
        </div>
      `;
    }).join('');
  }
}

/* Smart Short & Long-Term Countdown Formatter (Days, Weeks, Months, Years) */
function getCountdownInfo(dueStr){
  if (!dueStr) return { text: 'No Due Date', cls: 'ontrack', days: 9999 };
  const now = new Date();
  const due = new Date(dueStr);
  const diffMs = due - now;
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = Math.ceil(diffHours / 24);

  const isCurrentYear = due.getFullYear() === now.getFullYear();
  const dateFormatted = due.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: isCurrentYear ? undefined : 'numeric'
  });

  if (diffHours < 0) {
    return { text: `OVERDUE (${dateFormatted})`, cls: 'urgent', days: diffDays };
  }
  if (diffHours <= 24) {
    return { text: `Due in ${Math.ceil(diffHours)}h (Today · ${dateFormatted})`, cls: 'urgent', days: diffDays };
  }
  if (diffDays <= 3) {
    return { text: `Due in ${diffDays} days (${dateFormatted})`, cls: 'urgent', days: diffDays };
  }
  if (diffDays <= 7) {
    return { text: `Due in ${diffDays} days (${dateFormatted})`, cls: 'impending', days: diffDays };
  }
  if (diffDays < 30) {
    const weeks = Math.round(diffDays / 7);
    return { text: `Due in ${weeks} ${weeks === 1 ? 'week' : 'weeks'} (${dateFormatted})`, cls: 'ontrack', days: diffDays };
  }
  if (diffDays < 365) {
    const months = Math.round(diffDays / 30);
    return { text: `Due in ${months} ${months === 1 ? 'month' : 'months'} (${dateFormatted})`, cls: 'ontrack', days: diffDays };
  }
  const years = (diffDays / 365).toFixed(1).replace('.0', '');
  return { text: `Due in ${years} ${years === '1' ? 'year' : 'years'} (${dateFormatted})`, cls: 'ontrack', days: diffDays };
}

/* ================================================================
   12. UNIFIED TASKS & QUESTS HUB (DAILY HABITS + DEADLINES + EXAMS)
   ================================================================ */
function switchTaskHubTab(tab){
  document.getElementById('btn-hub-all').classList.toggle('active', tab==='all');
  document.getElementById('btn-hub-habits').classList.toggle('active', tab==='habits');
  document.getElementById('btn-hub-deadlines').classList.toggle('active', tab==='deadlines');
  document.getElementById('btn-hub-quizzes').classList.toggle('active', tab==='quizzes');

  const colHabits = document.getElementById('hub-col-habits');
  const colDeadlines = document.getElementById('hub-col-deadlines');
  const colQuizzes = document.getElementById('hub-col-quizzes');
  const mainGrid = document.getElementById('tasks-hub-main-grid');
  const deadlineControls = document.getElementById('hub-deadline-controls');

  if(tab === 'all'){
    colHabits.style.display = 'block';
    colDeadlines.style.display = 'block';
    colQuizzes.style.display = 'block';
    colQuizzes.style.gridColumn = '1/-1';
    mainGrid.style.gridTemplateColumns = window.innerWidth > 1040 ? '1fr 1.35fr' : '1fr';
    deadlineControls.style.display = 'flex';
  } else if(tab === 'habits'){
    colHabits.style.display = 'block';
    colDeadlines.style.display = 'none';
    colQuizzes.style.display = 'none';
    mainGrid.style.gridTemplateColumns = '1fr';
    deadlineControls.style.display = 'none';
  } else if(tab === 'deadlines'){
    colHabits.style.display = 'none';
    colDeadlines.style.display = 'block';
    colQuizzes.style.display = 'none';
    mainGrid.style.gridTemplateColumns = '1fr';
    deadlineControls.style.display = 'flex';
  } else if(tab === 'quizzes'){
    colHabits.style.display = 'none';
    colDeadlines.style.display = 'none';
    colQuizzes.style.display = 'block';
    colQuizzes.style.gridColumn = '1/-1';
    mainGrid.style.gridTemplateColumns = '1fr';
    deadlineControls.style.display = 'none';
  }
}

function renderDailyQuests(){
  const fullEl = document.getElementById('full-daily-quests-list');
  const doneCount = state.dailyQuests.filter(q=>q.done).length;
  const total = state.dailyQuests.length;

  document.getElementById('habit-progress-text').textContent = total > 0 ? `${doneCount} / ${total} Completed Today` : `0 Habits Active`;
  const pct = total > 0 ? Math.round((doneCount / total)*100) : 0;
  document.getElementById('habit-progress-bar').style.width = pct + '%';

  if(state.dailyQuests.length === 0){
    fullEl.innerHTML = `
      <div class="hint" style="padding:24px 0; text-align:center; font-size:13.5px;">
        ✦ No daily habits added yet. Inscribe your daily habits below (LeetCode, Gym, Reading, Meditation) to build consistency!
      </div>`;
    return;
  }

  fullEl.innerHTML = state.dailyQuests.map(q=>`
    <div class="quest-row" style="padding:14px 10px;">
      <div class="quest-check ${q.done?'done':''}" onclick="toggleDailyQuest('${q.id}')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <div class="quest-txt ${q.done?'completed':''}">
        <b style="font-size:14.5px;">${q.title}</b>
        <span>
          <span style="color:${STAT_COLORS[q.stat]}">✦ ${q.stat} +1</span>
          <span>· +${q.coins} Gold</span>
          <span>· ${q.type==='timer'?'⚡ Study Timer':q.type==='log'?'🏋️ Workout':'Check'}</span>
        </span>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <div class="quest-xp">+${q.xp} XP</div>
        ${q.type==='timer' ? `<button class="btn btn-ghost btn-sm" style="padding:4px 8px; font-size:11.5px;" onclick="openFocusTimer('${q.title}')">Timer</button>`:''}
        <button class="icon-btn" title="Delete Habit" onclick="removeDailyQuest('${q.id}')" style="background:none; border:none; color:var(--muted); cursor:pointer; font-size:13px;">
          ✕
        </button>
      </div>
    </div>
  `).join('');
}

async function toggleDailyQuest(id){
  const q = state.dailyQuests.find(x=>x.id==id || x.id==='dq'+id);
  if(!q) return;
  
  const wasDone = Boolean(q.done);
  const willBeDone = !wasDone;
  q.done = willBeDone;
  
  if(willBeDone){
    addXP(q.xp, q.coins, q.stat);
    triggerToast(`✨ Habit Completed! +${q.xp} XP, +${q.coins} Gold, +1 ${q.stat}!`);
  } else if(wasDone){
    deductXP(q.xp, q.coins, q.stat);
    triggerToast(`↩ Habit unchecked: -${q.xp} XP, -${q.coins} Gold, -1 ${q.stat}.`);
  }

  renderDailyQuests();
  renderDashboard();

  const res = await apiFetch(`/daily-quests/${id}/toggle`, { method: 'POST' });
  if (res && res.user) applyUserData(res.user);
}

async function removeDailyQuest(id){
  state.dailyQuests = state.dailyQuests.filter(q=>q.id!==id);
  renderDailyQuests();
  renderDashboard();
  await apiFetch(`/daily-quests/${id}`, { method: 'DELETE' });
}

async function addDailyHabit(){
  const title = document.getElementById('nh-title').value.trim();
  if(!title){ alert('Please enter a habit name first.'); return; }
  const stat = document.getElementById('nh-stat').value;
  const type = document.getElementById('nh-type').value;

  const newQuest = {
    id:'dq_'+Date.now(),
    title,
    stat,
    xp:40,
    coins:20,
    done:false,
    type,
    tag: stat==='INT'?'Academics':stat==='STR'?'Fitness':stat==='AGI'?'Athletics':'Mindfulness'
  };

  state.dailyQuests.push(newQuest);
  document.getElementById('nh-title').value = '';
  renderDailyQuests();
  renderDashboard();
  triggerToast(`📜 New Daily Habit added: "${title}"!`);

  await apiFetch('/daily-quests', {
    method: 'POST',
    body: JSON.stringify(newQuest)
  });
}

/* ================================================================
   13. ASSIGNMENTS & DEADLINES (SHORT & LONG-TERM)
   ================================================================ */
let bountyViewMode = 'grid';

function switchBountyView(mode){
  bountyViewMode = mode;
  document.getElementById('btn-tab-grid').classList.toggle('active', mode==='grid');
  document.getElementById('btn-tab-kanban').classList.toggle('active', mode==='kanban');
  document.getElementById('bounty-view-grid').style.display = mode==='grid' ? 'grid' : 'none';
  document.getElementById('bounty-view-kanban').style.display = mode==='kanban' ? 'grid' : 'none';
  renderBounties();
}

function renderBounties(){
  const urgencyFilter = document.getElementById('filter-urgency').value;

  let list = [...state.scheduledBounties];
  const pendingCount = list.filter(b=>b.status!=='submitted').length;
  const pendingCounterEl = document.getElementById('tasks-pending-count');
  if(pendingCounterEl) pendingCounterEl.textContent = `${pendingCount} Pending`;

  if(urgencyFilter === 'urgent'){
    list = list.filter(b => getCountdownInfo(b.due).days <= 3);
  } else if(urgencyFilter === 'week'){
    list = list.filter(b => getCountdownInfo(b.due).days <= 7);
  } else if(urgencyFilter === 'month'){
    list = list.filter(b => getCountdownInfo(b.due).days <= 30);
  } else if(urgencyFilter === 'longterm'){
    list = list.filter(b => getCountdownInfo(b.due).days > 30);
  }

  if(bountyViewMode === 'grid'){
    const grid = document.getElementById('bounty-view-grid');
    if(list.length === 0){
      grid.innerHTML = '<div class="hint" style="grid-column:1/-1; text-align:center; padding:24px 0;">No assignments found for this timeline filter. Inscribe one below!</div>';
      return;
    }
    grid.innerHTML = list.map(b=>{
      const cd = getCountdownInfo(b.due);
      const isDone = b.status === 'submitted';
      return `
        <div class="bounty-card frame ${b.isBoss?'boss-quest':''}" style="border-left-color:${CAT_COLOR[b.cat]}; opacity:${isDone?0.6:1};">
          <div class="bounty-head">
            <div>
              <span class="bounty-course">${b.course}</span>
              <div class="bounty-title">${b.title}</div>
            </div>
            ${b.isBoss ? `<span class="badge badge-gold">Major</span>` : `<span class="badge" style="background:${PRIORITY_COLOR[b.priority]}22; color:${PRIORITY_COLOR[b.priority]}; border:1px solid ${PRIORITY_COLOR[b.priority]}44;">${b.priority.toUpperCase()}</span>`}
          </div>

          <div style="font-size:12px; color:var(--muted); margin:6px 0;">
            Status: <b style="color:var(--parchment); text-transform:uppercase;">${b.status==='progress'?'In Progress':b.status==='submitted'?'Done':'To-Do'}</b> · <b style="color:var(--gold-bright)">+${b.xp} XP / +${b.coins} Gold</b>
          </div>

          <div class="bounty-meta">
            <div class="countdown-pill ${cd.cls}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>${cd.text}</span>
            </div>
            <div style="display:flex; gap:5px;">
              ${b.status !== 'todo' ? `<button class="btn btn-ghost btn-sm" style="padding:4px 8px; font-size:11.5px;" onclick="moveBounty(${b.id}, -1)">←</button>` : ''}
              ${b.status !== 'submitted' ? `<button class="btn btn-gold btn-sm" style="padding:4px 10px; font-size:11.5px;" onclick="moveBounty(${b.id}, 1)">${b.status==='progress'?'Done ✓':'Start →'}</button>` : '<span style="color:var(--ontrack); font-weight:700; font-size:11.5px;">Completed ✓</span>'}
            </div>
          </div>
        </div>
      `;
    }).join('');
  } else {
    const kanban = document.getElementById('bounty-view-kanban');
    const cols = [
      { k:'todo', label:'To-Do' },
      { k:'progress', label:'In Progress' },
      { k:'submitted', label:'Completed' }
    ];

    kanban.innerHTML = cols.map(col=>{
      const items = list.filter(b=>b.status===col.k);
      return `
        <div>
          <div class="kcol-head">
            <b>${col.label}</b>
            <span class="kcol-count">${items.length}</span>
          </div>
          <div class="kcol-body">
            ${items.map(b=>{
              const cd = getCountdownInfo(b.due);
              return `
                <div class="bounty-card frame" style="border-left-color:${CAT_COLOR[b.cat]}; padding:12px;">
                  <div style="font-size:10.5px; font-family:var(--mono); color:var(--gold);">${b.course}</div>
                  <b style="font-size:14px; display:block; margin:3px 0 6px; font-family:var(--disp); text-shadow:1px 1px 0 #000;">${b.title}</b>
                  <div class="countdown-pill ${cd.cls}" style="font-size:10.5px; margin-bottom:8px;">⏳ ${cd.text}</div>
                  <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--hairline); padding-top:6px;">
                    <span style="font-family:var(--mono); font-size:10.5px; color:var(--gold-bright);">+${b.xp} XP</span>
                    <div style="display:flex; gap:4px;">
                      ${col.k!=='todo' ? `<button class="btn btn-ghost btn-sm" style="padding:3px 6px; font-size:11px;" onclick="moveBounty(${b.id},-1)">←</button>` : ''}
                      ${col.k!=='submitted' ? `<button class="btn btn-gold btn-sm" style="padding:3px 8px; font-size:11px;" onclick="moveBounty(${b.id},1)">→</button>` : ''}
                    </div>
                  </div>
                </div>
              `;
            }).join('') || '<div class="hint" style="padding:8px 0; font-size:11.5px;">No items.</div>'}
          </div>
        </div>
      `;
    }).join('');
  }
}

async function moveBounty(id, dir){
  const b = state.scheduledBounties.find(x=>x.id==id);
  if(!b) return;
  const cols = ['todo', 'progress', 'submitted'];
  const curIdx = cols.indexOf(b.status);
  const nextIdx = curIdx + dir;
  if(nextIdx >= 0 && nextIdx < cols.length){
    const wasSubmitted = b.status === 'submitted';
    b.status = cols[nextIdx];
    
    if(!wasSubmitted && b.status === 'submitted'){
      addXP(b.xp, b.coins, b.cat.toUpperCase());
      triggerToast(`🏆 Assignment Done: "${b.title}"! +${b.xp} XP and +${b.coins} Gold claimed.`);
    } else if(wasSubmitted && b.status !== 'submitted'){
      deductXP(b.xp, b.coins, b.cat.toUpperCase());
      triggerToast(`↩ Assignment moved back: -${b.xp} XP, -${b.coins} Gold, -1 ${b.cat.toUpperCase()}.`);
    }

    renderBounties();
    renderDashboard();

    const res = await apiFetch(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: b.status })
    });
    if (res && res.user) applyUserData(res.user);
  }
}

let bountyIdCounter = 500;
async function addScheduledBounty(){
  const title = document.getElementById('nb-title').value.trim();
  if(!title){ alert('Please enter an assignment title.'); return; }
  const course = document.getElementById('nb-tag').value.trim() || 'General Academics';
  const due = getSelectedPickerDate('nb');
  const cat = document.getElementById('nb-cat').value;
  const priority = document.getElementById('nb-priority').value;

  const xp = priority==='high'?90 : priority==='med'?65 : 45;
  const coins = priority==='high'?45 : priority==='med'?30 : 20;

  const newBounty = {
    id: ++bountyIdCounter,
    title,
    course,
    due,
    priority,
    cat,
    status:'todo',
    isBoss: false,
    xp,
    coins
  };

  state.scheduledBounties.push(newBounty);
  document.getElementById('nb-title').value = '';
  document.getElementById('nb-tag').value = '';
  renderBounties();
  renderCalendar();
  renderDashboard();
  triggerToast(`⚔️ Assignment saved for ${due.slice(0,10)}!`);

  const res = await apiFetch('/tasks', {
    method: 'POST',
    body: JSON.stringify(newBounty)
  });
  if (res && res.task) {
    newBounty.id = res.task.id;
  }
}

/* ================================================================
   14. QUIZZES & EXAMS RADAR (DEDICATED SECTION)
   ================================================================ */
function renderQuizzes(){
  const quizList = state.calendarEvents.filter(e => e.eventType === 'quiz' || e.eventType === 'exam');
  const quizListEl = document.getElementById('quiz-radar-list');
  const quizCounterEl = document.getElementById('tasks-quiz-count');
  if(quizCounterEl) quizCounterEl.textContent = `${quizList.length} Quizzes`;

  if(!quizListEl) return;

  if(quizList.length === 0){
    quizListEl.innerHTML = `
      <div class="hint" style="grid-column:1/-1; text-align:center; padding:24px 0;">
        ⚔️ No quizzes or exams marked yet. Inscribe upcoming test dates below to stay prepared!
      </div>`;
    return;
  }

  quizListEl.innerHTML = quizList.map(q => {
    const cd = getCountdownInfo(`${q.date}T${q.time || '12:00'}`);
    return `
      <div class="bounty-card frame quiz-card">
        <div class="bounty-head">
          <div>
            <span class="bounty-course" style="color:#fda4af;">${q.course}</span>
            <div class="bounty-title">${q.title}</div>
          </div>
          <span class="badge badge-quiz">${q.priority === 'high' ? 'Major Exam' : 'Quiz'}</span>
        </div>

        <div style="font-size:12px; color:var(--parchment-dim); margin:6px 0;">
          📅 Date: <b style="color:#fff;">${q.date} at ${q.time || '12:00'}</b> · Notes: <i>${q.notes || 'No topics attached'}</i>
        </div>

        <div class="bounty-meta">
          <div class="countdown-pill quiz">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>${cd.text}</span>
          </div>
          <div style="display:flex; gap:6px;">
            <button class="btn btn-quiz btn-sm" style="padding:4px 10px; font-size:11.5px;" onclick="completeQuizEvent('${q.id}')">Complete ⚔️</button>
            <button class="icon-btn" title="Remove Quiz" onclick="removeCalendarEvent('${q.id}')" style="background:none; border:none; color:var(--muted); cursor:pointer; font-size:13px;">✕</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function completeQuizEvent(id){
  const q = state.calendarEvents.find(e => e.id == id);
  if(!q) return;

  addXP(120, 60, 'INT');
  triggerToast(`⚔️ Exam / Quiz Completed: "${q.title}"! +120 XP, +60 Gold, +2 INT!`);
  state.calendarEvents = state.calendarEvents.filter(e => e.id != id);
  renderQuizzes();
  renderCalendar();
  renderDashboard();

  await apiFetch(`/calendar/${id}`, { method: 'DELETE' });
}

async function removeCalendarEvent(id){
  state.calendarEvents = state.calendarEvents.filter(e => e.id != id);
  renderQuizzes();
  renderCalendar();
  renderDashboard();
  triggerToast(`Removed from schedule.`);
  await apiFetch(`/calendar/${id}`, { method: 'DELETE' });
}

/* ================================================================
   15. FULL MULTI-VIEW CALENDAR & EXAMS
   ================================================================ */
let currentCalView = 'month';
let calViewingDate = new Date();

function switchCalView(view){
  currentCalView = view;
  document.getElementById('vbtn-month').classList.toggle('active', view==='month');
  document.getElementById('vbtn-week').classList.toggle('active', view==='week');
  document.getElementById('vbtn-year').classList.toggle('active', view==='year');

  document.getElementById('cal-view-month-container').style.display = view==='month' ? 'block' : 'none';
  document.getElementById('cal-view-week-container').style.display = view==='week' ? 'grid' : 'none';
  document.getElementById('cal-view-year-container').style.display = view==='year' ? 'grid' : 'none';

  renderCalendar();
}

function changeCalDate(delta){
  if(currentCalView === 'month'){
    calViewingDate.setMonth(calViewingDate.getMonth() + delta);
  } else if(currentCalView === 'week'){
    calViewingDate.setDate(calViewingDate.getDate() + delta * 7);
  } else if(currentCalView === 'year'){
    calViewingDate.setFullYear(calViewingDate.getFullYear() + delta);
  }
  renderCalendar();
}

function jumpCalToday(){
  calViewingDate = new Date();
  renderCalendar();
}

function renderCalendar(){
  const year = calViewingDate.getFullYear();
  const month = calViewingDate.getMonth();
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  if(currentCalView === 'year'){
    document.getElementById('cal-current-label').textContent = `Year ${year}`;
  } else if(currentCalView === 'month'){
    document.getElementById('cal-current-label').textContent = `${monthNames[month]} ${year}`;
  } else {
    document.getElementById('cal-current-label').textContent = `Week of ${monthNames[month]} ${calViewingDate.getDate()}, ${year}`;
  }

  const taskEvents = state.scheduledBounties.filter(b=>b.due).map(b=>({
    id: 'task_'+b.id,
    title: `[Due] ${b.title}`,
    course: b.course,
    date: b.due.slice(0,10),
    time: b.due.includes('T') ? b.due.slice(11,16) : '23:59',
    cat: b.cat,
    eventType: 'deadline',
    priority: b.priority,
  }));

  const allItems = [...state.calendarEvents, ...taskEvents];

  if(currentCalView === 'month'){
    renderMonthView(year, month, allItems);
  } else if(currentCalView === 'week'){
    renderWeekView(calViewingDate, allItems);
  } else if(currentCalView === 'year'){
    renderYearView(year, allItems);
  }
}

function renderMonthView(year, month, items){
  const grid = document.getElementById('cal-month-grid');
  grid.innerHTML = '';

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  for(let i = firstDayIndex - 1; i >= 0; i--){
    const dayNum = daysInPrevMonth - i;
    const cell = document.createElement('div');
    cell.className = 'cal-mcell other-month';
    cell.innerHTML = `<span class="cal-mcell-num">${dayNum}</span>`;
    grid.appendChild(cell);
  }

  for(let day = 1; day <= daysInMonth; day++){
    const dStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const cell = document.createElement('div');
    cell.className = `cal-mcell ${dStr === todayStr ? 'today' : ''}`;
    
    let html = `<span class="cal-mcell-num">${day}</span>`;
    
    const dayItems = items.filter(e => e.date === dStr);
    dayItems.forEach(item => {
      const isQuiz = item.eventType === 'quiz' || item.eventType === 'exam';
      const isDeadline = item.eventType === 'deadline' || item.eventType === 'boss_deadline';
      const pillClass = isQuiz ? 'quiz-pill' : isDeadline ? 'deadline-pill' : item.eventType === 'gym' ? 'gym-pill' : item.eventType === 'study' ? 'study-pill' : 'lecture-pill';
      
      html += `
        <div class="cal-item-pill ${pillClass}" onclick="openItemDetails('${item.title}', '${item.course}', '${item.date || ''}', '${item.time || ''}', '${item.notes || ''}')" title="${item.title} (${item.course})">
          ${isQuiz ? '⚔️ ' : ''}${item.title}
        </div>
      `;
    });

    cell.innerHTML = html;
    grid.appendChild(cell);
  }

  const totalRendered = firstDayIndex + daysInMonth;
  const nextMonthDays = totalRendered > 35 ? (42 - totalRendered) : (35 - totalRendered);
  for(let day = 1; day <= nextMonthDays; day++){
    const cell = document.createElement('div');
    cell.className = 'cal-mcell other-month';
    cell.innerHTML = `<span class="cal-mcell-num">${day}</span>`;
    grid.appendChild(cell);
  }
}

function renderWeekView(baseDate, items){
  const grid = document.getElementById('cal-view-week-container');
  const DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const HOURS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];
  
  const start = new Date(baseDate);
  start.setDate(baseDate.getDate() - baseDate.getDay());

  const weekDates = [];
  for(let i=0; i<7; i++){
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    weekDates.push(d.toISOString().slice(0,10));
  }

  const todayStr = new Date().toISOString().slice(0, 10);

  let html = `<div class="cal-timecol"></div>`;
  weekDates.forEach((dStr, idx) => {
    html += `<div class="cal-head ${dStr===todayStr?'today':''}">${DAYS_SHORT[idx]} ${dStr.slice(8,10)}</div>`;
  });

  HOURS.forEach(h => {
    html += `<div class="cal-time">${h}</div>`;
    weekDates.forEach(dStr => {
      const match = items.find(e => e.date === dStr && (e.time && e.time.startsWith(h.slice(0,2))));
      const isQuiz = match && (match.eventType === 'quiz' || match.eventType === 'exam');
      html += `<div class="cal-cell">${match ? `
        <div class="cal-item-pill ${isQuiz?'quiz-pill':'lecture-pill'}" style="margin:4px;" onclick="openItemDetails('${match.title}', '${match.course}', '${match.date}', '${match.time}', '${match.notes||''}')">
          <b>${isQuiz?'⚔️ ':''}${match.title}</b>
          <span style="font-size:9px; opacity:0.85;">${match.course}</span>
        </div>
      ` : ''}</div>`;
    });
  });

  grid.innerHTML = html;
}

function renderYearView(year, items){
  const grid = document.getElementById('cal-view-year-container');
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  grid.innerHTML = '';

  for(let m=0; m<12; m++){
    const card = document.createElement('div');
    card.className = 'year-month-card frame';
    card.onclick = () => {
      calViewingDate = new Date(year, m, 1);
      switchCalView('month');
    };

    const daysInM = new Date(year, m + 1, 0).getDate();
    const firstDay = new Date(year, m, 1).getDay();

    let gridHtml = '';
    ['S','M','T','W','T','F','S'].forEach(d => gridHtml += `<div class="ym-day" style="font-weight:700;">${d}</div>`);
    for(let b=0; b<firstDay; b++) gridHtml += `<div class="ym-day"></div>`;

    for(let d=1; d<=daysInM; d++){
      const dStr = `${year}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const dayItems = items.filter(e => e.date === dStr);
      const hasQuiz = dayItems.some(e => e.eventType === 'quiz' || e.eventType === 'exam');
      const hasEvent = dayItems.length > 0;

      gridHtml += `<div class="ym-day ${hasQuiz?'has-quiz':hasEvent?'has-event':''}">${d}</div>`;
    }

    card.innerHTML = `
      <div class="year-month-title"><span>${monthNames[m]}</span> <span>→</span></div>
      <div class="year-mini-grid">${gridHtml}</div>
    `;
    grid.appendChild(card);
  }
}

function openItemDetails(title, course, date, time, notes){
  triggerToast(`📅 ${title} (${course}) · ${date} at ${time} ${notes ? '· Notes: ' + notes : ''}`);
}

async function addCalendarEvent(){
  const title = document.getElementById('cal-title').value.trim();
  if(!title){ alert('Please enter an event or class title.'); return; }
  const course = document.getElementById('cal-course').value.trim() || 'General';
  const due = getSelectedPickerDate('cal');
  const date = due.slice(0, 10);
  const time = due.slice(11, 16);
  const eventType = document.getElementById('cal-event-type').value;
  const cat = document.getElementById('cal-cat').value;

  const newEvent = {
    id: 'ce_'+Date.now(),
    title,
    course,
    date,
    time,
    eventType,
    cat,
    notes: 'Added to Calendar Schedule'
  };

  state.calendarEvents.push(newEvent);
  document.getElementById('cal-title').value = '';
  document.getElementById('cal-course').value = '';
  renderCalendar();
  renderDashboard();
  renderQuizzes();
  triggerToast(`📅 Event saved for ${date} at ${time}!`);

  await apiFetch('/calendar', {
    method: 'POST',
    body: JSON.stringify(newEvent)
  });
}

function openMarkQuizModal(){
  document.getElementById('mark-quiz-modal').classList.add('active');
  initDatePicker('mq', new Date(Date.now() + 14*24*60*60*1000));
}

function closeMarkQuizModal(){
  document.getElementById('mark-quiz-modal').classList.remove('active');
}

async function submitMarkQuiz(){
  const title = document.getElementById('mq-title').value.trim();
  if(!title){ alert('Please enter a quiz or exam title.'); return; }
  const course = document.getElementById('mq-course').value.trim() || 'Academic Exam';
  const due = getSelectedPickerDate('mq');
  const date = due.slice(0, 10);
  const time = due.slice(11, 16);
  const priority = document.getElementById('mq-priority').value;
  const notes = document.getElementById('mq-notes').value.trim() || 'Major Academic Exam';

  const quizEvent = {
    id: 'quiz_'+Date.now(),
    title: `⚔️ ${title}`,
    course,
    date,
    time,
    eventType: 'quiz',
    cat: 'int',
    notes,
    priority,
  };

  state.calendarEvents.push(quizEvent);
  closeMarkQuizModal();
  renderQuizzes();
  renderCalendar();
  renderDashboard();
  playFantasySound('levelup');
  triggerToast(`⚔️ Quiz / Exam Saved for ${date}!`);

  await apiFetch('/calendar', {
    method: 'POST',
    body: JSON.stringify(quizEvent)
  });
}

/* ================================================================
   16. CUSTOMIZABLE FOCUS STUDY TIMER
   ================================================================ */
let selectedTimerMinutes = 25;
let timerRemaining = 25 * 60;
let timerInterval = null;
let timerRunning = false;

function openFocusTimer(subject='Deep Study Session'){
  if(subject) document.getElementById('timer-subject-input').value = subject;
  document.getElementById('focus-timer-modal').classList.add('active');
  setTimerDuration(selectedTimerMinutes);
}

function closeFocusTimer(){
  document.getElementById('focus-timer-modal').classList.remove('active');
}

function setTimerDuration(mins){
  mins = Math.max(1, parseInt(mins, 10) || 25);
  selectedTimerMinutes = mins;
  
  if(!timerRunning){
    timerRemaining = mins * 60;
    updateTimerDisplay();
  }

  document.querySelectorAll('.timer-chip').forEach(c => {
    c.classList.toggle('active', c.textContent.startsWith(`${mins}m`));
  });

  const customInput = document.getElementById('timer-custom-minutes');
  if(customInput) customInput.value = mins;

  const estXP = Math.round(mins * 2.5);
  const estGold = Math.round(mins * 0.8);
  const statPts = mins >= 45 ? 2 : 1;
  document.getElementById('timer-yield-text').innerHTML = `
    Estimated Reward: <b style="color:var(--gold-bright)">+${estXP} INT XP</b>, <b style="color:var(--gold-bright)">+${estGold} Gold</b> &amp; <b style="color:var(--int)">+${statPts} INT (Study)</b>.
  `;
}

function updateTimerDisplay(){
  const m = Math.floor(timerRemaining / 60);
  const s = timerRemaining % 60;
  document.getElementById('timer-clock-text').textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function toggleTimer(){
  if(timerRunning){
    clearInterval(timerInterval);
    timerRunning = false;
    document.getElementById('btn-timer-toggle').textContent = 'Resume Session';
  } else {
    timerRunning = true;
    document.getElementById('btn-timer-toggle').textContent = 'Pause Focus';
    timerInterval = setInterval(async ()=>{
      if(timerRemaining > 0){
        timerRemaining--;
        updateTimerDisplay();
      } else {
        clearInterval(timerInterval);
        timerRunning = false;
        playFantasySound('complete');

        const earnedXP = Math.round(selectedTimerMinutes * 2.5);
        const earnedGold = Math.round(selectedTimerMinutes * 0.8);
        const statPts = selectedTimerMinutes >= 45 ? 2 : 1;

        addXP(earnedXP, earnedGold, 'INT');
        if(statPts > 1) state.stats.INT = Math.min(100, (state.stats.INT || 0) + 1);

        const subj = document.getElementById('timer-subject-input').value.trim() || 'Deep Study Session';
        triggerToast(`🔮 Focus Session Completed! +${earnedXP} INT XP and +${earnedGold} Gold awarded.`);
        resetTimer();
        closeFocusTimer();

        const res = await apiFetch('/timer/complete', {
          method: 'POST',
          body: JSON.stringify({ subject: subj, minutes: selectedTimerMinutes })
        });
        if (res && res.user) applyUserData(res.user);
      }
    }, 1000);
  }
}

function resetTimer(){
  clearInterval(timerInterval);
  timerRunning = false;
  timerRemaining = selectedTimerMinutes * 60;
  document.getElementById('btn-timer-toggle').textContent = 'Start Session';
  updateTimerDisplay();
}

/* ================================================================
   17. GRADES & GPA CALCULATOR (CLEAN SLATE & USER-ENTERED)
   ================================================================ */
function pctToGpa(pct){
  if (pct >= 93) return 4.0;
  if (pct >= 90) return 3.7;
  if (pct >= 87) return 3.3;
  if (pct >= 83) return 3.0;
  if (pct >= 80) return 2.7;
  if (pct >= 77) return 2.3;
  if (pct >= 73) return 2.0;
  if (pct >= 70) return 1.7;
  if (pct >= 65) return 1.3;
  if (pct >= 60) return 1.0;
  return 0.0;
}

function pctToLetter(pct){
  if (pct >= 93) return 'A';
  if (pct >= 90) return 'A-';
  if (pct >= 87) return 'B+';
  if (pct >= 83) return 'B';
  if (pct >= 80) return 'B-';
  if (pct >= 77) return 'C+';
  if (pct >= 70) return 'C';
  if (pct >= 60) return 'D';
  return 'F';
}

function gradeColor(g){
  if(g.startsWith('A')) return 'var(--agi)';
  if(g.startsWith('B')) return 'var(--dex)';
  return 'var(--str)';
}

function calculateCurrentCGPA(){
  if(!state.courses || state.courses.length === 0) return { gpa: null, credits: 0, standing: 'No courses added yet. Inscribe your courses below to calculate your CGPA.' };
  
  let totalQualityPoints = 0;
  let totalCredits = 0;
  
  state.courses.forEach(c => {
    const credits = parseFloat(c.credits) || 3;
    const gpaPoints = pctToGpa(c.currentPct);
    totalQualityPoints += gpaPoints * credits;
    totalCredits += credits;
  });

  const gpa = totalCredits > 0 ? (totalQualityPoints / totalCredits).toFixed(2) : null;
  const standing = gpa ? (parseFloat(gpa) >= 3.7 ? "High Honours · Dean's List Tier" : parseFloat(gpa) >= 3.0 ? "Good Academic Standing" : "Academic Probation Warning") : 'No courses added yet.';
  
  return { gpa: gpa ? parseFloat(gpa) : null, credits: totalCredits, standing };
}

function renderRecords(){
  const tbl = document.getElementById('grades-table');
  const gpaData = calculateCurrentCGPA();

  if(!state.courses || state.courses.length === 0){
    tbl.innerHTML = `<tr><td colspan="5" class="hint" style="text-align:center; padding:24px 0;">No courses added yet. Inscribe your courses and scores below!</td></tr>`;
    document.getElementById('record-gpa').textContent = '—';
    document.getElementById('record-standing').textContent = 'No courses added yet. Inscribe your courses below to calculate your CGPA.';
    document.getElementById('record-credits').textContent = '0 Credits';
    document.getElementById('record-gpa-bar').style.width = '0%';
  } else {
    tbl.innerHTML = `<tr><th>Course Name</th><th>Credits</th><th>Score</th><th>Grade</th><th>Action</th></tr>` +
      state.courses.map(c=>`
        <tr>
          <td><b>${c.name}</b></td>
          <td style="font-family:var(--mono)">${c.credits} cr</td>
          <td style="font-family:var(--mono)">${c.currentPct}%</td>
          <td><span class="grade-pill" style="background:${gradeColor(c.grade || pctToLetter(c.currentPct))}22; color:${gradeColor(c.grade || pctToLetter(c.currentPct))}; border-color:${gradeColor(c.grade || pctToLetter(c.currentPct))}44;">${c.grade || pctToLetter(c.currentPct)}</span></td>
          <td><button class="icon-btn" title="Remove Course" onclick="removeCourse(${c.id})" style="background:none; border:none; color:var(--muted); cursor:pointer; font-size:13px;">✕</button></td>
        </tr>
      `).join('');

    document.getElementById('record-gpa').textContent = gpaData.gpa !== null ? gpaData.gpa.toFixed(2) : '—';
    document.getElementById('record-standing').textContent = gpaData.standing;
    document.getElementById('record-credits').textContent = `${gpaData.credits} Credits`;
    document.getElementById('record-gpa-bar').style.width = gpaData.gpa !== null ? `${(gpaData.gpa / 4.0) * 100}%` : '0%';
  }

  const wiSelect = document.getElementById('wi-course');
  if(state.courses && state.courses.length > 0){
    wiSelect.innerHTML = state.courses.map(c => `<option value="${c.currentPct}">${c.name}</option>`).join('');
    document.getElementById('wi-current').value = state.courses[0].currentPct;
  } else {
    wiSelect.innerHTML = `<option value="90">General Academic Course</option>`;
    document.getElementById('wi-current').value = 90;
  }

  const msEl = document.getElementById('milestone-list');
  if(state.milestones && state.milestones.length > 0){
    msEl.innerHTML = state.milestones.map(m=>`
      <div class="milestone">
        <div class="milestone-icon">${milestoneIcon(m.icon)}</div>
        <div><b>${m.title}</b><span>${m.description}</span></div>
      </div>
    `).join('');
  } else {
    msEl.innerHTML = `<div class="hint" style="padding:10px 0;">Milestones will be recorded here as you complete study sessions and achieve high marks!</div>`;
  }
}

async function addUserCourse(){
  const name = document.getElementById('nc-name').value.trim();
  if(!name){ alert('Please enter a course name.'); return; }
  const credits = parseFloat(document.getElementById('nc-credits').value) || 3;
  const currentPct = parseFloat(document.getElementById('nc-pct').value);
  if(isNaN(currentPct) || currentPct < 0 || currentPct > 100){
    alert('Please enter a valid percentage score between 0 and 100.');
    return;
  }

  const newCourse = {
    id: Date.now(),
    name,
    credits,
    currentPct,
    grade: pctToLetter(currentPct)
  };

  state.courses.push(newCourse);
  document.getElementById('nc-name').value = '';
  document.getElementById('nc-pct').value = '';
  renderRecords();
  playFantasySound('coin');
  triggerToast(`📚 Course saved: "${name}" (${currentPct}%)!`);

  await apiFetch('/records/courses', {
    method: 'POST',
    body: JSON.stringify(newCourse)
  });
}

async function removeCourse(id){
  state.courses = state.courses.filter(c => c.id !== id);
  renderRecords();
  triggerToast(`Course removed.`);
  await apiFetch(`/records/courses/${id}`, { method: 'DELETE' });
}

function milestoneIcon(k){
  const icons = {
    trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16M12 15v7M18 4H6v6a6 6 0 0 0 12 0V4Z"/></svg>',
    star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    flame:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2c1 3-2 4.5-2 7.5A4 4 0 0 0 14 14c1.8 0 3-1 3.4-2.3.9 1 1.6 2.4 1.6 4A7 7 0 0 1 5 16c0-4 3-5 3-8 1 1 1.5 2 1.5 3C10.5 7 12 5 12 2Z"/></svg>',
    code:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  };
  return icons[k] || '✦';
}

function updateWhatIfCurrent(){
  const val = document.getElementById('wi-course').value;
  document.getElementById('wi-current').value = val;
}

async function calcWhatIf(){
  const current = parseFloat(document.getElementById('wi-current').value);
  const target = parseFloat(document.getElementById('wi-target').value);
  const res = document.getElementById('wi-result');

  if(isNaN(target)){
    res.textContent = 'Please enter a target final exam percentage score.';
    return;
  }

  const projected = (current * 0.7 + target * 0.3).toFixed(1);
  let letter = pctToLetter(parseFloat(projected));

  res.innerHTML = `🔮 Scoring <b style="color:var(--gold-bright)">${target}%</b> on the final exam yields a predicted course grade of <b style="color:var(--gold-bright)">${projected}% (${letter})</b>.`;
  playFantasySound('coin');

  await apiFetch('/records/whatif', {
    method: 'POST',
    body: JSON.stringify({ currentPct: current, targetFinalPct: target })
  });
}

/* ================================================================
   18. HERO SHEET & CLASS RADAR MATRIX
   ================================================================ */
function renderRadarSVG(stats, size=280){
  const cx = size/2, cy = size/2, R = size*0.38;
  const maxVal = 100;
  let rings = '';
  [0.33, 0.66, 1].forEach(f=>{
    const pts = pentagonPoints(cx,cy,R*f).map(p=>p.join(',')).join(' ');
    rings += `<polygon points="${pts}" fill="none" stroke="#3d325a" stroke-width="1" stroke-dasharray="${f===1?'none':'2 2'}"/>`;
  });

  const outer = pentagonPoints(cx,cy,R);
  let axes = '';
  let labels = '';
  outer.forEach((p,i)=>{
    axes += `<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="#3d325a" stroke-width="1"/>`;
    const lp = pentagonPoints(cx,cy,R+24)[i];
    const s = STAT_ORDER[i];
    labels += `<text x="${lp[0]}" y="${lp[1]}" fill="${STAT_COLORS_HEX[s]}" font-family="JetBrains Mono" font-size="12" font-weight="800" text-anchor="middle" dominant-baseline="middle">${s}</text>`;
  });

  const statPts = STAT_ORDER.map((s,i)=>{
    const v = Math.max(0.06, Math.min(stats[s] || 0, maxVal)/maxVal);
    const a = (-90 + i*72) * Math.PI/180;
    return [cx + R*v*Math.cos(a), cy + R*v*Math.sin(a)];
  });
  const statPoly = statPts.map(p=>p.join(',')).join(' ');
  const dots = statPts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${STAT_COLORS_HEX[STAT_ORDER[i]]}" stroke="#140f21" stroke-width="1.5"/>`).join('');

  return `<svg viewBox="0 0 ${size} ${size+20}" width="${size}" height="${size+20}">
    ${rings}${axes}
    <polygon points="${statPoly}" fill="rgba(226,170,70,0.18)" stroke="#e2aa46" stroke-width="2"/>
    ${dots}
    ${labels}
  </svg>`;
}

function renderCharacter(){
  document.getElementById('char-hero-name').textContent = state.name;
  document.getElementById('char-hero-sub').textContent = `Level ${state.level} · ${state.className} (${state.classFocus}) · ${state.coins.toLocaleString()} Gold Coins`;
  document.getElementById('radar-container').innerHTML = renderRadarSVG(state.stats, 280);

  document.getElementById('char-stat-detail').innerHTML = STAT_ORDER.map(s=>`
    <div class="stat-detail-row">
      <div class="stat-swatch" style="background:${STAT_COLORS[s]}; color:${STAT_COLORS[s]};"></div>
      <div class="stat-detail-name">${statFullName(s)}</div>
      <div class="stat-detail-track"><div class="stat-detail-fill" style="width:${Math.min(state.stats[s]||0,100)}%; background:${STAT_COLORS[s]};"></div></div>
      <div class="stat-detail-val">${state.stats[s]||0}</div>
    </div>
  `).join('');

  const lib = document.getElementById('class-lib');
  let unlockedCount = 0;
  lib.innerHTML = CLASSES.map(c=>{
    const unlocked = c.prestige
      ? STAT_ORDER.every(s=>(state.stats[s]||0)>=30)
      : (c.pair.length===1 ? (state.stats[c.pair[0]]||0)>=20 : c.pair.every(s=>(state.stats[s]||0)>=50));
    if(unlocked) unlockedCount++;
    const isCurrent = state.className === c.name.split(' / ')[0];

    return `
      <div class="lib-card frame ${unlocked?'unlocked':''} ${isCurrent?'current':''}" onclick="${unlocked ? `adoptClass('${c.name.split(' / ')[0]}','${c.pair.join(' + ')}')` : `triggerToast('🔒 Requires ${c.pair.join('+')} skill at ${c.pair.length===1?'20+':'50+'} to unlock')`}">
        <div class="lc-icon" style="background:${statBg(c.pair)}22; color:${statBg(c.pair)}; border-color:${statBg(c.pair)}66;">${initialsFor(c.pair)}</div>
        <b>${c.name.split(' / ')[0]}</b>
        <span>${isCurrent ? '✦ Equipped' : unlocked ? 'Unlocked (Equip)' : 'Locked'}</span>
      </div>
    `;
  }).join('');
  document.getElementById('class-lib-count').textContent = `${unlockedCount} / ${CLASSES.length} Classes Unlocked`;
}

async function adoptClass(name, focus){
  state.className = name;
  state.classFocus = focus;
  renderTopbar();
  renderCharacter();
  playFantasySound('complete');
  triggerToast(`⚔️ Class equipped: ${name}! Active class perks enabled.`);

  const res = await apiFetch('/character/adopt', {
    method: 'POST',
    body: JSON.stringify({ className: name, classFocus: focus })
  });
  if (res && res.user) applyUserData(res.user);
}

function statFullName(s){
  return { INT:'Intelligence (Study & Code)', STR:'Strength (Gym & Workouts)', AGI:'Agility (Running & Speed)', RES:'Consistency (Daily Habits)', DEX:'Practical Skill (Projects & Labs)' }[s];
}

function initialsFor(pair){ return pair.length>1 ? pair.map(p=>p[0]).join('') : pair[0].slice(0,2); }
function statBg(pair){ return STAT_COLORS_HEX[pair[0]] || '#e2aa46'; }

/* ================================================================
   19. REWARDS SHOP
   ================================================================ */
function renderBazaar(){
  document.getElementById('store-gold').textContent = `${state.coins.toLocaleString()} Gold`;
  const grid = document.getElementById('bazaar-store-grid');
  grid.innerHTML = state.bazaarItems.map(item=>`
    <div class="bazaar-card frame">
      <div class="bazaar-icon">${item.icon}</div>
      <div class="bazaar-title">${item.name}</div>
      <div class="bazaar-desc">${item.desc}</div>
      <div class="bazaar-price">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="2"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 9.7c0-1.2 1.1-2.2 2.5-2.2s2.5.9 2.5 2c0 2.3-5 1.7-5 4 0 1.1 1.1 2 2.5 2s2.5-.9 2.5-2"/></svg>
        <span>${item.price} Gold</span>
      </div>
      <button class="btn btn-gold btn-block btn-sm" onclick="buyBazaarItem('${item.id}')">Purchase Item</button>
    </div>
  `).join('');
}

async function buyBazaarItem(id){
  const item = state.bazaarItems.find(x=>x.id===id);
  if(!item) return;
  if(state.coins < item.price){
    triggerToast(`🪙 Insufficient gold! You need ${item.price - state.coins} more gold.`);
    return;
  }
  state.coins -= item.price;
  playFantasySound('coin');

  if(item.type === 'potion'){
    state.potions++;
    triggerToast(`🧪 Streak Freeze acquired! You now have ${state.potions} freeze shield${state.potions!==1?'s':''}.`);
  } else if(item.type === 'xp'){
    addXP(300, 0, 'INT');
    triggerToast(`📜 Knowledge Book read! +300 XP and +2 Intelligence awarded.`);
  } else {
    triggerToast(`✨ Purchased ${item.name}! Added to your inventory.`);
  }

  renderTopbar();
  renderBazaar();

  const res = await apiFetch('/bazaar/buy', {
    method: 'POST',
    body: JSON.stringify({ itemId: id })
  });
  if (res && res.user) applyUserData(res.user);
}

/* ================================================================
   INIT & DAILY MIDNIGHT REFRESH CHECK
   ================================================================ */
renderTopbar();

// Initialize all dropdown date pickers with smart defaults
initDatePicker('nb', new Date(Date.now() + 7*24*60*60*1000)); // Default +1 week for assignments
initDatePicker('cal', new Date()); // Default today for calendar events
initDatePicker('mq', new Date(Date.now() + 14*24*60*60*1000)); // Default +2 weeks for exams

let lastActiveCalendarDay = new Date().toISOString().slice(0, 10);
function checkMidnightRollover(){
  const today = new Date().toISOString().slice(0, 10);
  if(today !== lastActiveCalendarDay){
    lastActiveCalendarDay = today;
    state.dailyQuests.forEach(q => { q.done = false; });
    renderDailyQuests();
    renderDashboard();
    triggerToast(`🌅 A new day has dawned! Daily habit rituals are refreshed.`);
  }
}
setInterval(checkMidnightRollover, 30000);