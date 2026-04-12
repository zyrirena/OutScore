const prisma = require('../config/prisma');

const BADGE_RULES = [
  { slug: 'first-review',    name: 'First Step',      emoji: '🥇', description: 'Posted your first review',          requirement: '1 review',      check: s => s.total >= 1 },
  { slug: 'foodie',          name: 'Foodie',           emoji: '🍽️', description: 'Left 5 restaurant reviews',          requirement: '5 restaurants', check: s => s.restaurants >= 5 },
  { slug: 'explorer',        name: 'Explorer',         emoji: '🗺️', description: 'Reviewed places in 3+ cities',       requirement: '3 cities',      check: s => s.cities >= 3 },
  { slug: 'activity-seeker', name: 'Activity Seeker',  emoji: '🎯', description: 'Left 5 activity reviews',           requirement: '5 activities',  check: s => s.activities >= 5 },
  { slug: 'night-owl',       name: 'Night Owl',        emoji: '🌙', description: 'Left 10 reviews total',             requirement: '10 reviews',    check: s => s.total >= 10 },
  { slug: 'family-planner',  name: 'Family Planner',   emoji: '👨‍👩‍👧', description: 'Left 3 family-mode reviews',      requirement: '3 family',      check: s => s.familyMode >= 3 },
  { slug: 'streak-7',        name: 'On Fire',          emoji: '🔥', description: '7-day rating streak',               requirement: '7-day streak',  check: s => s.streak >= 7 },
  { slug: 'budget-master',   name: 'Budget Master',    emoji: '💰', description: 'Reviewed 5 budget-friendly spots',  requirement: '5 cheap spots', check: s => s.cheapPlaces >= 5 },
  { slug: 'super-reviewer',  name: 'Super Reviewer',   emoji: '⭐', description: 'Left 25 reviews total',            requirement: '25 reviews',    check: s => s.total >= 25 },
];

async function checkAndAwardBadges(userId) {
  try {
    const [reviews, user] = await Promise.all([
      prisma.review.findMany({ where: { userId }, include: { place: { select: { type: true, city: true, priceLevel: true } } } }),
      prisma.user.findUnique({ where: { id: userId }, select: { streak: true } }),
    ]);

    const stats = {
      total:       reviews.length,
      restaurants: reviews.filter(r => r.place?.type === 'RESTAURANT').length,
      activities:  reviews.filter(r => r.place?.type === 'ACTIVITY').length,
      cities:      new Set(reviews.map(r => r.place?.city).filter(Boolean)).size,
      familyMode:  reviews.filter(r => r.userMode === 'FAMILY').length,
      cheapPlaces: reviews.filter(r => (r.place?.priceLevel || 3) <= 2).length,
      streak:      user?.streak || 0,
    };

    const existing = await prisma.userBadge.findMany({ where: { userId }, select: { badge: { select: { slug: true } } } });
    const earned = new Set(existing.map(b => b.badge.slug));

    for (const rule of BADGE_RULES) {
      if (!earned.has(rule.slug) && rule.check(stats)) {
        const badge = await prisma.badge.upsert({
          where: { slug: rule.slug },
          create: { slug: rule.slug, name: rule.name, emoji: rule.emoji, description: rule.description, requirement: rule.requirement },
          update: {},
        });
        await prisma.userBadge.create({ data: { userId, badgeId: badge.id } }).catch(() => {});
      }
    }
  } catch (err) {
    console.error('checkAndAwardBadges error:', err);
  }
}

module.exports = { checkAndAwardBadges };
