// Everything you might want to change by hand lives here.
export const STORE_KEY = 'kiss.v1';

// The page turns at 4 in the morning, so brushing your teeth at half past
// midnight still counts for the day you're finishing.
export const DAY_STARTS_AT = 4;

export const MAX_TIMES = 12;

// What a new book starts with. `times` is how many boxes it gets a day,
// `note` is the line written underneath.
export const FIRST_HABITS = [
  { name: 'Make my bed' },
  { name: 'Take a shower' },
  { name: 'Brush my teeth', times: 2 },
  { name: 'Eat a proper meal', times: 2 },
  { name: 'Screen time under 6h' },
  { name: 'Read a book' },
  { name: 'Play chess' },
  { name: 'Long-term goal' },
  { name: 'Short-term goal' },
];

// One-tap ideas under "write another". Ones already in the book are hidden.
export const IDEAS = [
  { name: 'Drink water', times: 8 },
  { name: 'Go for a walk' },
  { name: 'Stretch' },
  { name: 'Exercise' },
  { name: 'Tidy my desk' },
  { name: 'Write a few lines' },
  { name: 'Call someone' },
  { name: 'Get some sun' },
];

// `every` is in minutes; 0 means once a day, at `from`.
// `sleep` is hours, and only the bedtime reminder has it.
export const FIRST_REMINDERS = [
  { id: 'page', text: 'Open today’s page', from: '09:00' },
  { id: 'water', text: 'Drink some water', from: '10:00', to: '20:00', every: 120 },
  { id: 'sleep', text: 'Go to sleep', from: '23:00', sleep: 8 },
];
