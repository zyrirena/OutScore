const prisma = require('../config/prisma');

async function updateUserPreferences(userId, scores, place) {
  try {
    const alpha = 0.2;
    const current = await prisma.userPreference.findUnique({ where: { userId } });
    if (!current) return;

    const lerp = (old, target) => Math.round((old * (1 - alpha) + target * alpha) * 100) / 100;
    const norm = (v) => (v || 5) / 10;
    const updates = {};

    if (place.type === 'RESTAURANT') {
      if (scores.atmosphere != null) { updates.prefAtmosphere = lerp(current.prefAtmosphere, norm(scores.atmosphere)); updates.prefQuiet = lerp(current.prefQuiet, norm(scores.atmosphere)); }
      if (scores.food != null)       updates.prefFood    = lerp(current.prefFood,    norm(scores.food));
      if (scores.drinks != null)     updates.prefDrinks  = lerp(current.prefDrinks,  norm(scores.drinks));
      if (scores.value != null)      updates.prefBudget  = lerp(current.prefBudget,  norm(scores.value));
    } else {
      if (scores.fun != null)          updates.prefFun             = lerp(current.prefFun,             norm(scores.fun));
      if (scores.costValue != null)    updates.prefBudget          = lerp(current.prefBudget,          norm(scores.costValue));
      if (scores.family != null)       updates.prefFamilyFriendly  = lerp(current.prefFamilyFriendly,  norm(scores.family));
      if (scores.crowd != null)        updates.prefQuiet            = lerp(current.prefQuiet,           1 - norm(scores.crowd));
      if ((place.tags || []).includes('outdoor')) updates.prefOutdoor = lerp(current.prefOutdoor, 0.8);
    }

    const merged = [...new Set([...(current.topTags || []), ...(place.tags || [])])].slice(0, 20);
    updates.topTags = merged;

    await prisma.userPreference.update({ where: { userId }, data: updates });
  } catch (err) {
    console.error('updateUserPreferences error:', err);
  }
}

module.exports = { updateUserPreferences };
