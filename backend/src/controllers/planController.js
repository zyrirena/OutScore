const prisma = require('../config/prisma');

const generatePlan = async (req, res) => {
  const { mood, budget, duration, city } = req.body;
  if (!mood) return res.status(400).json({ error: 'mood required' });
  try {
    const priceMap = { free: 1, cheap: 2, mid: 3, splash: 4 };
    const maxPrice = priceMap[budget] || 3;
    const tagMap = { romantic: ['romantic', 'quiet'], family: ['family'], social: ['lively'], solo: [] };
    const tags = tagMap[mood] || [];
    const where = { reviewCount: { gt: 0 }, ...(city && { city: { contains: city, mode: 'insensitive' } }), ...(maxPrice < 4 && { priceLevel: { lte: maxPrice } }) };
    const [restaurants, activities] = await Promise.all([
      prisma.place.findMany({ where: { ...where, type: 'RESTAURANT', ...(tags.length && { tags: { hasSome: tags } }) }, orderBy: { avgOverall: 'desc' }, take: 5 }),
      prisma.place.findMany({ where: { ...where, type: 'ACTIVITY' }, orderBy: { avgOverall: 'desc' }, take: 5 }),
    ]);
    const timeMap = { quick: ['7:00 PM'], evening: ['7:00 PM', '9:30 PM'], full: ['12:00 PM', '3:00 PM', '7:00 PM', '9:30 PM'] };
    const slots = timeMap[duration] || timeMap.evening;
    const stops = [];
    if (restaurants[0]) stops.push({ place: restaurants[0], time: slots[0], type: 'Dinner' });
    if (activities[0] && slots[1]) stops.push({ place: activities[0], time: slots[1], type: 'Activity' });
    if (restaurants[1] && slots[2]) stops.push({ place: restaurants[1], time: slots[2], type: 'Drinks' });
    if (activities[1] && slots[3]) stops.push({ place: activities[1], time: slots[3], type: 'Late Night' });
    const moodLabels = { romantic: '💑 Date Night', family: '👨‍👩‍👧 Family Day', social: '🎉 Social Night', solo: '🧘 Me Time' };
    res.json({ title: moodLabels[mood] || 'Your Plan', mood, budget, duration, stops, estimatedCost: maxPrice <= 2 ? 'Under $40' : maxPrice === 3 ? '$40–$80' : '$80+' });
  } catch (err) {
    console.error('generatePlan:', err);
    res.status(500).json({ error: 'Plan generation failed' });
  }
};

const savePlan = async (req, res) => {
  const { title, mood, budget, duration, stops } = req.body;
  try {
    const plan = await prisma.plan.create({ data: { userId: req.user.id, title, mood, budget, duration, stops } });
    res.status(201).json(plan);
  } catch (err) {
    console.error('savePlan:', err);
    res.status(500).json({ error: 'Save failed' });
  }
};

const getMyPlans = async (req, res) => {
  try {
    const plans = await prisma.plan.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' } });
    res.json(plans);
  } catch (err) {
    console.error('getMyPlans:', err);
    res.status(500).json({ error: 'Failed' });
  }
};

module.exports = { generatePlan, savePlan, getMyPlans };
