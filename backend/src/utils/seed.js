require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding OutScore database...');
  const hash = await bcrypt.hash('password123', 12);

  const users = await Promise.all([
    prisma.user.upsert({ where: { email: 'alice@example.com' }, update: {}, create: { email: 'alice@example.com', username: 'alice_dates',  passwordHash: hash, bio: 'NYC food lover 💕', city: 'New York', mode: 'COUPLE', streak: 7 } }),
    prisma.user.upsert({ where: { email: 'bob@example.com' },   update: {}, create: { email: 'bob@example.com',   username: 'family_bob',   passwordHash: hash, bio: 'Family adventures!', city: 'New York', mode: 'FAMILY', streak: 3 } }),
    prisma.user.upsert({ where: { email: 'cara@example.com' },  update: {}, create: { email: 'cara@example.com',  username: 'solo_cara',    passwordHash: hash, bio: 'Solo explorer 🧘',  city: 'New York', mode: 'SINGLE', streak: 5 } }),
  ]);
  const [alice, bob, cara] = users;

  for (const u of users) {
    await prisma.userPreference.upsert({ where: { userId: u.id }, update: {}, create: { userId: u.id, prefAtmosphere: 0.8, prefFood: 0.9, prefQuiet: 0.7, prefBudget: 0.6 } });
  }

  const placeDefs = [
    { type: 'RESTAURANT', name: 'The Romantic Bistro',      city: 'New York', address: '123 Love Lane',         category: 'French',   priceLevel: 3, tags: ['romantic','quiet','date-night'], googlePlaceId: 'seed_r1' },
    { type: 'RESTAURANT', name: 'Sakura Garden',            city: 'New York', address: '22 Cherry Blossom Way', category: 'Japanese', priceLevel: 2, tags: ['family','cozy'],               googlePlaceId: 'seed_r2' },
    { type: 'RESTAURANT', name: 'Midnight Cocktail Bar',    city: 'New York', address: '456 Velvet Ave',        category: 'Bar',      priceLevel: 2, tags: ['lively','singles','social'],    googlePlaceId: 'seed_r3' },
    { type: 'RESTAURANT', name: 'La Petite Flamme',         city: 'Brooklyn', address: '88 Cobble Hill St',     category: 'French',   priceLevel: 4, tags: ['romantic','fine-dining'],       googlePlaceId: 'seed_r4' },
    { type: 'ACTIVITY',   name: 'Sunset Kayaking Tour',     city: 'New York', address: 'Pier 40',              category: 'Outdoor',  priceLevel: 2, tags: ['active','scenic','couples'],    googlePlaceId: 'seed_a1' },
    { type: 'ACTIVITY',   name: 'Central Park Picnic Kit',  city: 'New York', address: 'Central Park South',   category: 'Outdoors', priceLevel: 1, tags: ['family','relaxed'],             googlePlaceId: 'seed_a2' },
    { type: 'ACTIVITY',   name: 'NYC Escape Room',          city: 'New York', address: '301 W 39th St',        category: 'Indoor',   priceLevel: 2, tags: ['fun','couples','groups'],       googlePlaceId: 'seed_a3' },
    { type: 'ACTIVITY',   name: 'Brooklyn Art Museum Tour', city: 'Brooklyn', address: '200 Eastern Pkwy',     category: 'Culture',  priceLevel: 1, tags: ['family','culture'],             googlePlaceId: 'seed_a4' },
  ];

  const places = {};
  for (const def of placeDefs) {
    const p = await prisma.place.upsert({ where: { googlePlaceId: def.googlePlaceId }, update: {}, create: { ...def, latitude: 40.75 + Math.random() * 0.1, longitude: -73.98 + Math.random() * 0.1 } });
    places[def.googlePlaceId] = p;
  }

  const reviewDefs = [
    { userId: alice.id, placeId: places['seed_r1'].id, userMode: 'COUPLE', food:9,drinks:8,atmosphere:9,service:8,value:7,  avgScore:8.2, reviewText: 'Magical evening! The candle lighting was perfect and the pasta was divine.' },
    { userId: bob.id,   placeId: places['seed_a2'].id, userMode: 'FAMILY', fun:8,costValue:10,accessibility:9,crowd:5,family:10,avgScore:8.4, reviewText: 'Kids absolutely loved it. We spent 3 hours in the park. Will rent again!' },
    { userId: cara.id,  placeId: places['seed_r3'].id, userMode: 'SINGLE', food:6,drinks:10,atmosphere:9,service:8,value:7,  avgScore:8.0, reviewText: 'The Thursday jazz night is incredible solo. Met so many interesting people.' },
    { userId: alice.id, placeId: places['seed_a1'].id, userMode: 'COUPLE', fun:9,costValue:8,accessibility:7,crowd:6,family:7,  avgScore:7.4, reviewText: 'Magical sunset views. Booked the private kayak — worth every penny!' },
    { userId: bob.id,   placeId: places['seed_r2'].id, userMode: 'FAMILY', food:9,drinks:7,atmosphere:8,service:9,value:8,  avgScore:8.2, reviewText: 'Great family restaurant. Staff were incredibly patient with the kids.' },
    { userId: cara.id,  placeId: places['seed_a3'].id, userMode: 'SINGLE', fun:9,costValue:7,accessibility:9,crowd:8,family:6, avgScore:7.8, reviewText: 'Went with friends and had a blast. The hard mode is genuinely challenging.' },
  ];

  for (const def of reviewDefs) {
    await prisma.review.create({ data: def });
  }

  // Update aggregated scores
  const aggMap = {
    'seed_r1': { avgFood:9,avgDrinks:8,avgAtmosphere:9,avgService:8,avgValue:7,avgOverall:8.2,reviewCount:1 },
    'seed_r2': { avgFood:9,avgDrinks:7,avgAtmosphere:8,avgService:9,avgValue:8,avgOverall:8.2,reviewCount:1 },
    'seed_r3': { avgFood:6,avgDrinks:10,avgAtmosphere:9,avgService:8,avgValue:7,avgOverall:8.0,reviewCount:1 },
    'seed_a1': { avgFun:9,avgCostValue:8,avgAccessibility:7,avgCrowd:6,avgFamily:7,avgOverall:7.4,reviewCount:1 },
    'seed_a2': { avgFun:8,avgCostValue:10,avgAccessibility:9,avgCrowd:5,avgFamily:10,avgOverall:8.4,reviewCount:1 },
    'seed_a3': { avgFun:9,avgCostValue:7,avgAccessibility:9,avgCrowd:8,avgFamily:6,avgOverall:7.8,reviewCount:1 },
  };
  for (const [key, data] of Object.entries(aggMap)) {
    await prisma.place.update({ where: { id: places[key].id }, data });
  }

  await prisma.couple.upsert({ where: { user1Id: alice.id }, update: {}, create: { user1Id: alice.id, user2Id: bob.id, status: 'ACTIVE' } }).catch(() => {});

  console.log('✅ Seed complete!');
  console.log('   alice@example.com / password123  (Couple)');
  console.log('   bob@example.com   / password123  (Family)');
  console.log('   cara@example.com  / password123  (Solo)');
}

main().catch(console.error).finally(() => prisma.$disconnect());
