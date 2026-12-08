import { TIME } from '../config/constants.js';
import { EVENTS } from '../config/events.js';

const pad2 = (n) => String(n).padStart(2, '0');

export default class TimeSystem {
  constructor(game) {
    this.game = game;
    this.day = TIME.START_DAY;
    this.minutes = TIME.START_MINUTES;
    this.accumMs = 0;
    this.paused = false;
  }

  snapshot() {
    const hour = Math.floor(this.minutes / 60);
    const minute = this.minutes % 60;
    const weekday = TIME.WEEKDAYS[(this.day - 1) % TIME.WEEKDAYS.length];
    return { day: this.day, weekday, hour, minute, label: `${weekday}. ${this.day}`, clock: `${pad2(hour)}:${pad2(minute)}` };
  }

  update(deltaMs) {
    if (this.paused) return;
    this.accumMs += deltaMs;
    let changed = false;
    while (this.accumMs >= TIME.REAL_MS_PER_GAME_MINUTE) {
      this.accumMs -= TIME.REAL_MS_PER_GAME_MINUTE;
      this.minutes += 1;
      if (this.minutes >= 24 * 60) {
        this.minutes = 0;
        this.day += 1;
      }
      changed = true;
    }
    if (changed) this.game.events.emit(EVENTS.TIME_CHANGED, this.snapshot());
  }
}
