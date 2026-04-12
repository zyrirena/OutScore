const prisma = require('../config/prisma');

const getRecommendations = async (req, res) => {
  const userId = req.user.id;
  const { type, limit = 12 } = req.query;
  try {
    const [prefs, user, allPlaces, userReviews] = await Promise.all([
      prisma.userPreference.findUnique({ where: { userId } }),
      prisma.user.findUnique({ where: { id: userId }, select: { mode: true, city: true } }),
      prisma.place.findMany({ where: { reviewCount: { gt: 0 }, ...(type && { type: type.toUpperCase() }) }, take: 200 }),
      prisma.review.findMany({ where: { userId }, select: { placeId: true } }),
    ]);

    const reviewedIds = new Set(userReviews.map(r => r.placeId));
    const candidates = allPlaces.filter(p => !reviewedIds.has(p.id));
    const p = prefs || {};
    const userMode = (user?.mode || 'COUPLE').toUpperCase();

    if (!prefs || userReviews.length < 3) {
      const top = allPlaces.sort((a, b) => b.avgOverall - a.avgOverall).slice(0, parseInt(limit));
      return res.json({ recommendations: top.map(place => ({ place, matchPct: 75, reason: 'Popular with people like you' })), isColdStart: true });
    }

    const scored = candidates.map(place => {
      let score = place.avgOverall * 10;
      if (place.type === 'RESTAURANT') {
        score += (place.avgAtmosphere || 0) * (p.prefAtmosphere || 0.5) * 5;
        score += (place.avgFood || 0) * (p.prefFood || 0.5) * 5;
        score += (place.avgDrinks || 0) * (p.prefDrinks || 0.5) * 3;
        score += (place.avgValue || 0) * (p.prefBudget || 0.5) * 4;
      } else {
        score += (place.avgFun || 0) * (p.prefFun || 0.5) * 5;
        score += (place.avgCostValue || 0) * (p.prefBudget || 0.5) * 4;
        score += (place.avgFamily || 0) * (p.prefFamilyFriendly || 0.5) * 3;
        score -= (place.avgCrowd || 5) * (p.prefQuiet || 0.5) * 2;
      }
      if (userMode === 'FAMILY' && (place.tags || []).includes('family')) score += 10;
      if (userMode === 'COUPLE' && (place.tags || []).includes('romantic')) score += 10;
      if (userMode === 'SINGLE' && (place.tags || []).includes('lively')) score += 8;
      score += Math.min(place.reviewCount * 0.5, 5);

      const matchPct = Math.min(99, Math.max(50, Math.round(score / 1.5)));
      let reason = 'Similar to places you\'ve rated highly';
      if (place.avgOverall >= 8.5) reason = 'Highly rated by the community';
      else if ((p.prefFood || 0) > 0.7 && (place.avgFood || 0) >= 8) reason = 'Matches your love of great food';
      else if ((p.prefAtmosphere || 0) > 0.7 && (place.avgAtmosphere || 0) >= 8) reason = 'The atmosphere fits your vibe';
      else if ((p.prefBudget || 0) > 0.7 && (place.priceLevel || 3) <= 2) reason = 'Great value for your budget';

      return { place, score, matchPct, reason };
    });

    scored.sort((a, b) => b.score - a.score);
    res.json({
      recommendations: scored.slice(0, parseInt(limit)).map(({ place, matchPct, reason }) => ({ place, matchPct, reason })),
      isColdStart: false,
    });
  } catch (err) {
    console.error('getRecommendations:', err);
    res.status(500).json({ error: 'Recommendations failed' });
  }
};

const getTrending = async (req, res) => {
  try {
    const places = await prisma.place.findMany({
      where: { reviewCount: { gte: 1 } },
      orderBy: [{ reviewCount: 'desc' }, { avgOverall: 'desc' }],
      take: 10,
    });
    res.json(places);
  } catch (err) {
    console.error('getTrending:', err);
    res.status(500).json({ error: 'Failed' });
  }
};

const getVibes = (_req, res) => {
  res.json([
    { key: 'romantic', label: 'Romantic',     emoji: '🕯️', bg: '#fce7f3', col: '#9d174d' },
    { key: 'family',   label: 'Family Fun',   emoji: '👨‍👩‍👧', bg: '#d1fae5', col: '#065f46' },
    { key: 'lively',   label: 'Lively',       emoji: '🎉', bg: '#fef3c7', col: '#92400e' },
    { key: 'outdoor',  label: 'Outdoors',     emoji: '🌿', bg: '#e0f2fe', col: '#0c4a6e' },
    { key: 'cozy',     label: 'Cozy & Quiet', emoji: '☕', bg: '#faf5ff', col: '#6b21a8' },
    { key: 'budget',   label: 'Budget Pick',  emoji: '💵', bg: '#f0fdf4', col: '#166534' },
  ]);
};

module.exports = { getRecommendations, getTrending, getVibes };
