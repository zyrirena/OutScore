const prisma = require('../config/prisma');

// ── USERS ──────────────────────────────────────────────────────

const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { username: req.params.username },
      select: {
        id: true, username: true, avatarUrl: true, bio: true, city: true,
        mode: true, streak: true, createdAt: true,
        _count: { select: { reviews: true, saves: true } },
        badges: { include: { badge: true }, orderBy: { earnedAt: 'desc' } },
        reviews: {
          where: { isPublic: true },
          include: {
            place: { select: { id: true, name: true, city: true, type: true } },
            photos: { take: 1, orderBy: { order: 'asc' } },
            _count: { select: { likes: true, comments: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 12,
        },
      },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('getProfile:', err);
    res.status(500).json({ error: 'Failed' });
  }
};

const updateProfile = async (req, res) => {
  const { bio, city, mode } = req.body;
  try {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(bio !== undefined && { bio }),
        ...(city !== undefined && { city }),
        ...(mode && { mode }),
        ...(req.file && { avatarUrl: req.file.path }),
      },
      select: { id: true, username: true, avatarUrl: true, bio: true, city: true, mode: true },
    });
    res.json(user);
  } catch (err) {
    console.error('updateProfile:', err);
    res.status(500).json({ error: 'Update failed' });
  }
};

const getSaved = async (req, res) => {
  try {
    const saves = await prisma.savedPlace.findMany({
      where: { userId: req.user.id },
      include: { place: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(saves.map(s => s.place));
  } catch (err) {
    console.error('getSaved:', err);
    res.status(500).json({ error: 'Failed' });
  }
};

const getTasteProfile = async (req, res) => {
  try {
    const prefs = await prisma.userPreference.findUnique({ where: { userId: req.user.id } });
    if (!prefs) return res.json({ traits: [], topTags: [] });
    const traits = [
      { key: 'atmosphere', label: 'Atmosphere lover', emoji: '✨', desc: 'You consistently rate atmosphere 8+', weight: prefs.prefAtmosphere },
      { key: 'food',       label: 'Food snob',         emoji: '🍽️', desc: 'Food is your top priority',           weight: prefs.prefFood },
      { key: 'quiet',      label: 'Quiet spaces',       emoji: '🕯️', desc: 'You prefer low-crowd environments',   weight: prefs.prefQuiet },
      { key: 'budget',     label: 'Value-conscious',    emoji: '💰', desc: 'Price/quality ratio matters',         weight: prefs.prefBudget },
      { key: 'fun',        label: 'Activity seeker',    emoji: '🎯', desc: 'You love high-energy experiences',    weight: prefs.prefFun },
      { key: 'family',     label: 'Family planner',     emoji: '👨‍👩‍👧', desc: 'Kid-friendly venues are a priority', weight: prefs.prefFamilyFriendly },
    ]
      .filter(t => t.weight > 0.4)
      .sort((a, b) => b.weight - a.weight)
      .map(t => ({ ...t, pct: Math.round(t.weight * 100) }));
    res.json({ traits, topTags: prefs.topTags });
  } catch (err) {
    console.error('getTasteProfile:', err);
    res.status(500).json({ error: 'Failed' });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, username: true, avatarUrl: true, mode: true, streak: true, _count: { select: { reviews: true } } },
      orderBy: { reviews: { _count: 'desc' } },
      take: 20,
    });
    res.json(users.map((u, i) => ({ ...u, rank: i + 1 })));
  } catch (err) {
    console.error('getLeaderboard:', err);
    res.status(500).json({ error: 'Failed' });
  }
};

// ── COUPLES ────────────────────────────────────────────────────

const invitePartner = async (req, res) => {
  const { partnerUsername } = req.body;
  if (!partnerUsername) return res.status(400).json({ error: 'partnerUsername required' });
  try {
    const existing = await prisma.couple.findFirst({
      where: { status: 'ACTIVE', OR: [{ user1Id: req.user.id }, { user2Id: req.user.id }] },
    });
    if (existing) return res.status(409).json({ error: 'Already in a couple' });

    const partner = await prisma.user.findUnique({ where: { username: partnerUsername } });
    if (!partner) return res.status(404).json({ error: 'User not found' });
    if (partner.id === req.user.id) return res.status(400).json({ error: 'Cannot couple with yourself' });

    const couple = await prisma.couple.create({
      data: { user1Id: req.user.id, user2Id: partner.id },
      include: {
        user1: { select: { id: true, username: true } },
        user2: { select: { id: true, username: true } },
      },
    });
    res.status(201).json(couple);
  } catch (err) {
    console.error('invitePartner:', err);
    res.status(500).json({ error: 'Invite failed' });
  }
};

const acceptInvite = async (req, res) => {
  try {
    const couple = await prisma.couple.findUnique({ where: { id: req.params.id } });
    if (!couple) return res.status(404).json({ error: 'Not found' });
    if (couple.user2Id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    const updated = await prisma.couple.update({
      where: { id: req.params.id },
      data: { status: 'ACTIVE' },
      include: {
        user1: { select: { id: true, username: true, avatarUrl: true } },
        user2: { select: { id: true, username: true, avatarUrl: true } },
      },
    });
    res.json(updated);
  } catch (err) {
    console.error('acceptInvite:', err);
    res.status(500).json({ error: 'Accept failed' });
  }
};

const getMyCouple = async (req, res) => {
  try {
    const couple = await prisma.couple.findFirst({
      where: { status: 'ACTIVE', OR: [{ user1Id: req.user.id }, { user2Id: req.user.id }] },
      include: {
        user1: { select: { id: true, username: true, avatarUrl: true, mode: true } },
        user2: { select: { id: true, username: true, avatarUrl: true, mode: true } },
      },
    });
    if (!couple) return res.json({ couple: null });

    const [u1, u2] = await Promise.all([
      prisma.review.findMany({ where: { userId: couple.user1Id }, select: { placeId: true, avgScore: true } }),
      prisma.review.findMany({ where: { userId: couple.user2Id }, select: { placeId: true, avgScore: true } }),
    ]);
    const shared = u1.filter(r => u2.some(r2 => r2.placeId === r.placeId));
    let compat = null;
    if (shared.length > 0) {
      const diffs = shared.map(r1 => { const r2 = u2.find(r => r.placeId === r1.placeId); return Math.abs(r1.avgScore - (r2?.avgScore || 5)); });
      compat = Math.max(0, Math.round((1 - diffs.reduce((a, b) => a + b, 0) / diffs.length / 5) * 100));
    }
    res.json({ couple, compatibilityScore: compat, sharedReviewCount: shared.length });
  } catch (err) {
    console.error('getMyCouple:', err);
    res.status(500).json({ error: 'Failed' });
  }
};

const unlinkCouple = async (req, res) => {
  try {
    const couple = await prisma.couple.findFirst({
      where: { OR: [{ user1Id: req.user.id }, { user2Id: req.user.id }] },
    });
    if (!couple) return res.status(404).json({ error: 'No couple found' });
    await prisma.couple.delete({ where: { id: couple.id } });
    res.json({ message: 'Unlinked' });
  } catch (err) {
    console.error('unlinkCouple:', err);
    res.status(500).json({ error: 'Failed' });
  }
};

module.exports = {
  getProfile, updateProfile, getSaved, getTasteProfile, getLeaderboard,
  invitePartner, acceptInvite, getMyCouple, unlinkCouple,
};
