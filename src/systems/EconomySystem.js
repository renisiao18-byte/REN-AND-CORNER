import { ECONOMY } from '../config/constants.js';
import { EVENTS } from '../config/events.js';

export default class EconomySystem {
  constructor(game) {
    this.game = game;
    this.money = ECONOMY.START_MONEY;
  }

  add(amount) {
    this.money += amount;
    this.game.events.emit(EVENTS.MONEY_CHANGED, { amount: this.money });
  }

  /** Возвращает true, если денег хватило. */
  spend(amount) {
    if (amount > this.money) return false;
    this.add(-amount);
    return true;
  }
}
