const prisma = require('../config/prisma');
const { cloudinary } = require('../config/cloudinary');
const { updatePlaceAverages } = require('../utils/aggregates');
const { checkAndAwardBadges } = require('../utils/badges');
const { updateUserPreferences } = require('../utils/preferences');

const calcAvg = (scores) => {
  const vals = Object.values(scores).filter(v => v != null && !isNaN(v));
  return vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0;
};

const createReview = async (req, res) => {
  const { placeId, userMode, reviewText, visitDate, isPublic = true, ...raw } = req.body;
  if (!placeId) return res.status(400).json({ error: 'placeId required' });

  try {
    const place = await prisma.place.findUnique({ where: { id: placeId } });
    if (!place) return res.status(404).json({ error: 'Place not found' });

    const isRest = place.type === 'RESTAURANT';
    const scoreKeys = isRest
      ? ['food', 'drinks', 'atmosphere', 'service', 'value']
      : ['fun', 'costValue', 'accessibility', 'crowd', 'family'];

    const scores = {};
    for (const k of scoreKeys) {
      const v = parseInt(raw[k]);
      if (isNaN(v) || v < 1 || v > 10) return res.status(400).json({ error: `${k} must be 1–10` });
      scores[k] = v;
    }

    const avgScore = calcAvg(scores);
    const review = await prisma.review.create({
      data: {
        userId: req.user.id,
        placeId,
        userMode: userMode || 'COUPLE',
        ...scores,
        avgScore,
        reviewText: reviewText || null,
        visitDate: visitDate ? new Date(visitDate) : null,
        isPublic: isPublic === 'false' || isPublic === false ? false : true,
        photos: req.files?.length
          ? { create: req.files.map((f, i) => ({ url: f.path, publicId: f.filename, order: i })) }
          : undefined,
      },
      include: {
        user: { select: { id: true, username: true, avatarUrl: true, mode: true } },
        place: true,
        photos: { orderBy: { order: 'asc' } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    // Update streak
    await prisma.user.update({
      where: { id: req.user.id },
      data: { streak: { increment: 1 }, lastRatedAt: new Date() },
    });

    // Non-blocking background updates
    updatePlaceAverages(placeId).catch(console.error);
    updateUserPreferences(req.user.id, scores, place).catch(console.error);
    checkAndAwardBadges(req.user.id).catch(console.error);

    res.status(201).json(review);
  } catch (err) {
    console.error('createReview error:', err);
    if (req.files) {
      for (const f of req.files) cloudinary.uploader.destroy(f.filename).catch(() => {});
    }
    res.status(500).json({ error: 'Failed to create review' });
  }
};

const getReview = async (req, res) => {
  try {
    const review = await prisma.review.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, username: true, avatarUrl: true, mode: true } },
        place: true,
        photos: { orderBy: { order: 'asc' } },
        likes: { select: { userId: true } },
        comments: {
          include: { user: { select: { id: true, username: true, avatarUrl: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!review) return res.status(404).json({ error: 'Review not found' });
    if (!review.isPublic && review.userId !== req.user?.id) {
      return res.status(403).json({ error: 'Private review' });
    }
    const isLiked = req.user ? review.likes.some(l => l.userId === req.user.id) : false;
    res.json({ ...review, isLiked, likeCount: review.likes.length });
  } catch (err) {
    console.error('getReview error:', err);
    res.status(500).json({ error: 'Failed to fetch review' });
  }
};

const deleteReview = async (req, res) => {
  try {
    const review = await prisma.review.findUnique({
      where: { id: req.params.id },
      include: { photos: true },
    });
    if (!review) return res.status(404).json({ error: 'Not found' });
    if (review.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    for (const p of review.photos) cloudinary.uploader.destroy(p.publicId).catch(() => {});
    await prisma.review.delete({ where: { id: req.params.id } });
    updatePlaceAverages(review.placeId).catch(console.error);
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('deleteReview error:', err);
    res.status(500).json({ error: 'Delete failed' });
  }
};

const toggleLike = async (req, res) => {
  const { id: reviewId } = req.params;
  const userId = req.user.id;
  try {
    const existing = await prisma.like.findUnique({
      where: { userId_reviewId: { userId, reviewId } },
    });
    if (existing) {
      await prisma.like.delete({ where: { userId_reviewId: { userId, reviewId } } });
      res.json({ liked: false });
    } else {
      await prisma.like.create({ data: { userId, reviewId } });
      res.json({ liked: true });
    }
  } catch (err) {
    console.error('toggleLike error:', err);
    res.status(500).json({ error: 'Failed' });
  }
};

const addComment = async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Text required' });
  try {
    const comment = await prisma.comment.create({
      data: { userId: req.user.id, reviewId: req.params.id, text: text.trim() },
      include: { user: { select: { id: true, username: true, avatarUrl: true } } },
    });
    res.status(201).json(comment);
  } catch (err) {
    console.error('addComment error:', err);
    res.status(500).json({ error: 'Comment failed' });
  }
};

module.exports = { createReview, getReview, deleteReview, toggleLike, addComment };
