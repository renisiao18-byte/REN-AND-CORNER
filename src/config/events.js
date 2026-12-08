// Имена событий (шина: game.events). Контракты — в docs/ARCHITECTURE.md.
export const EVENTS = {
  MONEY_CHANGED: 'money-changed',     // { amount }
  TIME_CHANGED: 'time-changed',       // { day, weekday, hour, minute, label, clock }
  HEALTH_CHANGED: 'health-changed',   // { hearts, max }
  INTERACT: 'interact',               // { id }
  TOAST: 'toast',                     // { text }
};
