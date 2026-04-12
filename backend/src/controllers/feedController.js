const prisma = require('../config/prisma');

const getFeed = async (req, res) => {
  const { page = 1, limit = 15, type, mode } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = {
    isPublic: true,
    ...(type && { place: { type: type.toUpperCase() } }),
    ...(mode && { userMode: mode.toUpperCase() }),
  };
  try {
    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          user: { select: { id: true, username: true, avatarUrl: true, mode: true } },
          place: { select: { id: true, name: true, city: true, type: true, category: true, priceLevel: true } },
          photos: { orderBy: { order: 'asc' } },
          likes: { select: { userId: true } },
          _count: { select: { comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip, take: parseInt(limit),
      }),
      prisma.review.count({ where }),
    ]);
    const enriched = reviews.map(r => ({
      ...r,
      isLiked: req.user ? r.likes.some(l => l.userId === req.user.id) : false,
      likeCount: r.likes.length,
      likes: undefined,
    }));
    res.json({
      reviews: enriched,
      pagination: { page: parseInt(page), total, pages: Math.ceil(total / parseInt(limit)), hasMore: skip + reviews.length < total },
    });
  } catch (err) {
    console.error('getFeed:', err);
    res.status(500).json({ error: 'Feed failed' });
  }
};

module.exports = { getFeed };
