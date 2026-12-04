export const STORAGE_KEY = 'bebo-data';
export const OLD_KEY = 'bebo-period-days';
export const NOTIF_KEY = 'bebo-last-notif';
export const SCHEMA_VERSION = 3;
export const MONTH_LIMIT = 12;
export const LIMITS = { period: { min: 1, max: 10 }, cycle: { min: 20, max: 45 } };
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const MAILBOX_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const KEY_RE = /^[0-9a-f]{64}$/; // aes-256 key as hex
export const SYNC_SERVER = 'https://bebo-sync.shvpnd0.workers.dev';
export const DESTROYED = 'DESTROYED';
export const SAME_PERIOD_GAP = 5;
export const FERTILE_BEFORE = 5;
export const FERTILE_AFTER = 1;
export const PHASES = {
  'menstruation': { message: 'taking it easy right now.', color: '#f49eab', image: 'cat/men.png', phrase: 'during your period' },
  'follicular phase': { message: 'your body is building\ntowards ovulation.', color: '#a3c9a8', image: 'cat/fol.png', phrase: 'in the follicular phase' },
  'fertile window': { message: 'fertility is building up.', color: '#6a9cd2', image: 'cat/ovu.png', phrase: 'in your fertile window' },
  'ovulation': { message: 'ovulation is likely today.\nfertility is high.', color: '#6a9cd2', image: 'cat/ovu.png', phrase: 'around ovulation' },
  'luteal phase': { message: 'winding down and\npreparing to reset.', color: '#b5a6d9', image: 'cat/lut.png', phrase: 'in the luteal phase' },
  'late': { message: 'taking a little longer\nthis month.', color: '#f2b28c', image: 'cat/lat.png', phrase: 'when your period is late' }
};
export const WELCOME = { color: '#6a9cd2', image: 'cat/lut.png' };
export const MOODS = ['happy', 'calm', 'energetic', 'focused', 'sensitive', 'sad', 'anxious', 'irritable', 'stressed', 'tired'];
export const SYMPTOMS = ['cramps', 'headache', 'bloating', 'back pain', 'tender breasts', 'acne', 'nausea', 'fatigue', 'cravings', 'insomnia', 'spotting', 'dizziness'];
export const FLOWS = ['light', 'medium', 'heavy'];
export const PAINS = ['mild', 'moderate', 'severe'];
export const NOTE_MAX = 200;
export const ANALYSIS = {
  recentCycles: 12,
  minCycles: 3,
  trendCycles: 6,
  regularSpread: 7,
  variableSpread: 13,
  trendGap: 2,
  typicalCycle: [21, 35],
  typicalPeriod: [2, 7],
  minCount: 3,
  minPatternCycles: 2,
  minPhaseDays: 3,
  minRate: 0.4,
  minLift: 1.5
};