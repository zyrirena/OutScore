export const formatScore = (s) => (s == null ? '—' : parseFloat(s).toFixed(1));

export const scoreColor = (s) => (s >= 8 ? '#10b981' : s >= 6.5 ? '#f59e0b' : '#e11d48');

export const scoreBgClass = (s) => (s >= 8 ? 'score-great' : s >= 6.5 ? 'score-good' : 'score-low');

export const timeAgo = (d) => {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const priceDisplay = (n) => (n ? '$'.repeat(n) : '');

export const RESTAURANT_CATS = [
  { key: 'food',       label: 'Food',        emoji: '🍽️', desc: 'Quality & presentation' },
  { key: 'drinks',     label: 'Drinks',      emoji: '🍸', desc: 'Cocktails, wine, options' },
  { key: 'atmosphere', label: 'Atmosphere',  emoji: '✨', desc: 'Vibe, decor, lighting' },
  { key: 'service',    label: 'Service',     emoji: '👨‍🍳', desc: 'Staff attentiveness' },
  { key: 'value',      label: 'Value',       emoji: '💰', desc: 'Price for quality' },
];

export const ACTIVITY_CATS = [
  { key: 'fun',          label: 'Fun Level',       emoji: '🎉', desc: 'How enjoyable was it?' },
  { key: 'costValue',    label: 'Cost Value',      emoji: '💰', desc: 'Worth the price?' },
  { key: 'accessibility',label: 'Accessibility',   emoji: '♿', desc: 'Easy to get to & use' },
  { key: 'crowd',        label: 'Crowd Level',     emoji: '👥', desc: 'How busy was it?' },
  { key: 'family',       label: 'Family-Friendly', emoji: '👨‍👩‍👧', desc: 'Good for kids?' },
];

export const VIBES = [
  { key: 'romantic', label: 'Romantic',     emoji: '🕯️', bg: '#fce7f3', col: '#9d174d' },
  { key: 'family',   label: 'Family Fun',   emoji: '👨‍👩‍👧', bg: '#d1fae5', col: '#065f46' },
  { key: 'lively',   label: 'Lively',       emoji: '🎉', bg: '#fef3c7', col: '#92400e' },
  { key: 'outdoor',  label: 'Outdoors',     emoji: '🌿', bg: '#e0f2fe', col: '#0c4a6e' },
  { key: 'cozy',     label: 'Cozy & Quiet', emoji: '☕', bg: '#faf5ff', col: '#6b21a8' },
  { key: 'budget',   label: 'Budget Pick',  emoji: '💵', bg: '#f0fdf4', col: '#166534' },
];
