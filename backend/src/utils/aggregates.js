const prisma = require('../config/prisma');

async function updatePlaceAverages(placeId) {
  try {
    const agg = await prisma.review.aggregate({
      where: { placeId },
      _avg: {
        avgScore: true,
        food: true, drinks: true, atmosphere: true, service: true, value: true,
        fun: true, costValue: true, accessibility: true, crowd: true, family: true,
      },
      _count: { id: true },
    });
    const r = (n) => Math.round((n || 0) * 10) / 10;
    await prisma.place.update({
      where: { id: placeId },
      data: {
        avgOverall:       r(agg._avg.avgScore),
        avgFood:          r(agg._avg.food),
        avgDrinks:        r(agg._avg.drinks),
        avgAtmosphere:    r(agg._avg.atmosphere),
        avgService:       r(agg._avg.service),
        avgValue:         r(agg._avg.value),
        avgFun:           r(agg._avg.fun),
        avgCostValue:     r(agg._avg.costValue),
        avgAccessibility: r(agg._avg.accessibility),
        avgCrowd:         r(agg._avg.crowd),
        avgFamily:        r(agg._avg.family),
        reviewCount:      agg._count.id,
      },
    });
  } catch (err) {
    console.error('updatePlaceAverages error:', err);
  }
}

module.exports = { updatePlaceAverages };
