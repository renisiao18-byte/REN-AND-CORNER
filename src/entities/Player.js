import Phaser from 'phaser';
import { ANIMS, PLAYER, TEXTURES } from '../config/constants.js';

const CONTENT_BOTTOM = PLAYER.FRAME_H - 1; // нижняя строка контента (под ней — поле контура)

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, TEXTURES.REN, `${PLAYER.START_FACING}-0`);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Точка привязки — под ногами
    this.setOrigin(0.5, CONTENT_BOTTOM / PLAYER.FRAME_H);

    // Физическое тело — маленький прямоугольник у ног
    this.body.setSize(PLAYER.BODY_W, PLAYER.BODY_H);
    this.body.setOffset((PLAYER.FRAME_W - PLAYER.BODY_W) / 2, CONTENT_BOTTOM - PLAYER.BODY_H);
    this.setCollideWorldBounds(true);

    this.facing = PLAYER.START_FACING;
    this.shadow = scene.add.image(x, y, TEXTURES.SHADOW);

    const kb = scene.input.keyboard;
    this.keys = {
      ...kb.addKeys({ w: 'W', a: 'A', s: 'S', d: 'D' }),
      ...kb.createCursorKeys(),
    };

    this._target = new Phaser.Math.Vector2();
    this._vel = new Phaser.Math.Vector2();
    this._diff = new Phaser.Math.Vector2();
    this._lastX = x;
    this._lastY = y;
  }

  /** Вызывать из Scene.update. dt — секунды. */
  update(dt) {
    const k = this.keys;
    const ix = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0);
    const iy = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0);
    // Реальная скорость по смещению с прошлого кадра: у стены она ~0, и Рен не «шагает на месте»
    const moved = dt > 0 ? Math.hypot(this.x - this._lastX, this.y - this._lastY) / dt : 0;
    this._lastX = this.x;
    this._lastY = this.y;
    this._move(ix, iy, dt);
    this._animate(ix, iy, moved);
    this.setDepth(this.y);
    this.shadow.setPosition(this.x, this.y - 1).setDepth(this.y - 0.5);
  }

  _move(ix, iy, dt) {
    const target = this._target.set(ix, iy);
    const moving = target.lengthSq() > 0;
    if (moving) target.normalize().scale(PLAYER.SPEED); // диагональ не быстрее

    // Плавный разгон/торможение. Скорость читаем из тела: после удара о стену она уже обнулена.
    const vel = this._vel.set(this.body.velocity.x, this.body.velocity.y);
    const diff = this._diff.copy(target).subtract(vel);
    const dist = diff.length();
    const step = (moving ? PLAYER.ACCEL : PLAYER.FRICTION) * dt;
    if (dist <= step) vel.copy(target);
    else vel.add(diff.scale(step / dist));
    this.body.setVelocity(vel.x, vel.y);
  }

  _animate(ix, iy, moved) {
    // Направление взгляда: приоритет у оси, по которой только что начали идти
    if (ix !== 0 || iy !== 0) {
      if (ix !== 0 && iy === 0) this.facing = ix > 0 ? 'right' : 'left';
      else if (iy !== 0 && ix === 0) this.facing = iy > 0 ? 'down' : 'up';
      else if (this.facing === 'left' || this.facing === 'right') this.facing = ix > 0 ? 'right' : 'left';
      else this.facing = iy > 0 ? 'down' : 'up';
    }

    const speed = moved;
    if (speed > PLAYER.STOP_THRESHOLD) {
      this.anims.timeScale = Phaser.Math.Clamp(speed / PLAYER.SPEED, 0.6, 1);
      this.anims.play(ANIMS.walk(this.facing), true);
    } else {
      this.anims.stop();
      this.setFrame(`${this.facing}-0`);
    }
  }

  getFacing() {
    return this.facing;
  }
}

