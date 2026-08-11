function serializeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    level: u.level,
    xp: u.xp,
    xpMax: u.xp_max,
    coins: u.coins,
    streak: u.streak,
    potions: u.potions ?? 1,
    lastActiveDate: u.last_active_date,
    className: u.class_name,
    classFocus: u.class_focus,
    familiar: {
      name: u.familiar_name || (u.level >= 5 ? 'Abyssal Hatchling' : 'Dormant Arcane Egg'),
      level: u.familiar_level || 1,
      affinity: u.familiar_affinity ?? 20,
      icon: u.familiar_icon || (u.level >= 5 ? '🐉' : '🥚'),
      hatched: u.level >= 5 || !!u.familiar_hatched,
    },
    equippedSkin: u.equipped_skin || 'default',
    equippedAura: u.equipped_aura || 'none',
    interests: JSON.parse(u.interests || '[]'),
    goals: JSON.parse(u.goals || '[]'),
    onboarded: !!u.onboarded,
    stats: {
      INT: u.stat_int,
      STR: u.stat_str,
      AGI: u.stat_agi,
      RES: u.stat_res,
      DEX: u.stat_dex,
    },
  };
}

function serializeDailyQuest(q) {
  return {
    id: q.id,
    title: q.title,
    stat: q.stat,
    xp: q.xp,
    coins: q.coins,
    done: !!q.done,
    type: q.type || 'check',
    tag: q.tag || 'Habit',
    lastCompletedDate: q.last_completed_date,
    createdAt: q.created_at,
  };
}

function serializeTask(t) {
  return {
    id: t.id,
    title: t.title,
    course: t.course || t.tag || 'General',
    tag: t.tag || t.course || 'General',
    due: t.due || null,
    priority: t.priority,
    cat: t.cat,
    status: t.status,
    isBoss: !!t.is_boss,
    xp: t.xp || 65,
    coins: t.coins || 30,
    createdAt: t.created_at,
    completedAt: t.completed_at,
  };
}

function serializeEvent(e) {
  return {
    id: e.id,
    day: e.day || 'Wed',
    time: e.time || '09:00',
    title: e.title,
    course: e.course || 'General',
    date: e.date || null,
    cat: e.cat || 'int',
    eventType: e.event_type || 'lecture',
    notes: e.notes || '',
    createdAt: e.created_at,
  };
}

function serializeCourse(c) {
  return {
    id: c.id,
    name: c.name,
    grade: c.grade || 'A',
    currentPct: c.current_pct,
    credits: c.credits || 4,
    finalWeight: c.final_weight,
  };
}

function serializeMilestone(m) {
  return {
    id: m.id,
    title: m.title,
    description: m.description,
    icon: m.icon,
    achievedAt: m.achieved_at,
  };
}

function serializeCampaign(c) {
  return {
    id: c.id,
    title: c.title,
    deadline: c.deadline,
    targetPct: c.target_pct,
    progressPct: c.progress_pct,
    completed: !!c.completed,
  };
}

module.exports = {
  serializeUser,
  serializeDailyQuest,
  serializeTask,
  serializeEvent,
  serializeCourse,
  serializeMilestone,
  serializeCampaign,
};
