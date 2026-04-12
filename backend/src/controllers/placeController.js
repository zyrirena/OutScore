const prisma = require('../config/prisma');

// ── PLACES ────────────────────────────────────────────────────

const upsertPlace = async (req, res) => {
  const { googlePlaceId, type, name, address, city, latitude, longitude, category, priceLevel, photoUrl, tags, website, phone } = req.body;
  if (!type || !name || !city) return res.status(400).json({ error: 'type, name, city required' });
  try {
    const data = { type, name, address, city, latitude: latitude ? parseFloat(latitude) : null, longitude: longitude ? parseFloat(longitude) : null, category, priceLevel: priceLevel ? parseInt(priceLevel) : null, photoUrl, tags: tags || [], website, phone };
    const place = googlePlaceId
      ? await prisma.place.upsert({ where: { googlePlaceId }, create: { ...data, googlePlaceId }, update: { name, address } })
      : await prisma.place.create({ data });
    res.json(place);
  } catch (err) {
    console.error('upsertPlace:', err);
    res.status(500).json({ error: 'Failed to save place' });
  }
};

const getPlace = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  try {
    const [place, reviews, total] = await Promise.all([
      prisma.place.findUnique({ where: { id: req.params.id } }),
      prisma.review.findMany({
        where: { placeId: req.params.id, isPublic: true },
        include: {
          user: { select: { id: true, username: true, avatarUrl: true, mode: true } },
          photos: { orderBy: { order: 'asc' }, take: 1 },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip, take: parseInt(limit),
      }),
      prisma.review.count({ where: { placeId: req.params.id, isPublic: true } }),
    ]);
    if (!place) return res.status(404).json({ error: 'Place not found' });
    const isSaved = req.user
      ? !!(await prisma.savedPlace.findUnique({ where: { userId_placeId: { userId: req.user.id, placeId: place.id } } }))
      : false;
    res.json({ place: { ...place, isSaved }, reviews, pagination: { page: parseInt(page), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) {
    console.error('getPlace:', err);
    res.status(500).json({ error: 'Failed to fetch place' });
  }
};

const searchPlaces = async (req, res) => {
  const { query, city, type, category, minScore, maxPrice, limit = 20, page = 1 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = {
    ...(query && { name: { contains: query, mode: 'insensitive' } }),
    ...(city && { city: { contains: city, mode: 'insensitive' } }),
    ...(type && { type: type.toUpperCase() }),
    ...(category && { category: { contains: category, mode: 'insensitive' } }),
    ...(minScore && { avgOverall: { gte: parseFloat(minScore) } }),
    ...(maxPrice && { priceLevel: { lte: parseInt(maxPrice) } }),
  };
  try {
    const [places, total] = await Promise.all([
      prisma.place.findMany({ where, orderBy: { avgOverall: 'desc' }, skip, take: parseInt(limit) }),
      prisma.place.count({ where }),
    ]);
    res.json({ places, pagination: { page: parseInt(page), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) {
    console.error('searchPlaces:', err);
    res.status(500).json({ error: 'Search failed' });
  }
};

const toggleSave = async (req, res) => {
  const userId = req.user.id;
  const placeId = req.params.id;
  try {
    const existing = await prisma.savedPlace.findUnique({ where: { userId_placeId: { userId, placeId } } });
    if (existing) {
      await prisma.savedPlace.delete({ where: { userId_placeId: { userId, placeId } } });
      await prisma.place.update({ where: { id: placeId }, data: { saveCount: { decrement: 1 } } });
      res.json({ saved: false });
    } else {
      await prisma.savedPlace.create({ data: { userId, placeId } });
      await prisma.place.update({ where: { id: placeId }, data: { saveCount: { increment: 1 } } });
      res.json({ saved: true });
    }
  } catch (err) {
    console.error('toggleSave:', err);
    res.status(500).json({ error: 'Toggle save failed' });
  }
};

module.exports = { upsertPlace, getPlace, searchPlaces, toggleSave };
