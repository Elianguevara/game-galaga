/**
 * ZigzagEnemy.js
 *
 * Enemigo que se mueve en patrón zigzag mientras desciende.
 * Más difícil de predecir y esquivar.
 *
 * Responsabilidad: Implementar el comportamiento del enemigo zigzag
 */

import Enemy from './Enemy.js';
import CONFIG from '../config.js';

export default class ZigzagEnemy extends Enemy {
    constructor(x, y) {
        super(
            x,
            y,
            CONFIG.ZIGZAG_ENEMY.WIDTH,
            CONFIG.ZIGZAG_ENEMY.HEIGHT,
            CONFIG.ZIGZAG_ENEMY.HEALTH,
            CONFIG.ZIGZAG_ENEMY.SPEED,
            CONFIG.ZIGZAG_ENEMY.POINTS
        );

        this.color = CONFIG.ZIGZAG_ENEMY.COLOR;

        // Parámetros de zigzag
        this.amplitude = CONFIG.ZIGZAG_ENEMY.AMPLITUDE;
        this.frequency = CONFIG.ZIGZAG_ENEMY.FREQUENCY;
        this.initialX = x;
        this.phase = 0;
    }

    /**
     * Actualiza el movimiento zigzag
     * @param {number} deltaTime
     */
    updateMovement(deltaTime) {
        // Movimiento vertical
        this.y += this.velocityY;

        // Movimiento horizontal en zigzag
        this.phase += this.frequency;
        this.x = this.initialX + Math.sin(this.phase) * this.amplitude;
    }

    /**
     * Renderiza el enemigo zigzag con forma de rombo
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        ctx.save();

        // Dibujar rombo
        ctx.fillStyle = this.color;
        ctx.beginPath();

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        ctx.moveTo(centerX, this.y); // Top
        ctx.lineTo(this.x + this.width, centerY); // Right
        ctx.lineTo(centerX, this.y + this.height); // Bottom
        ctx.lineTo(this.x, centerY); // Left
        ctx.closePath();
        ctx.fill();

        // Borde con efecto de brillo
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Líneas internas decorativas
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.x, centerY);
        ctx.lineTo(this.x + this.width, centerY);
        ctx.moveTo(centerX, this.y);
        ctx.lineTo(centerX, this.y + this.height);
        ctx.stroke();

        // Barra de vida
        this.renderHealthBar(ctx);

        ctx.restore();
    }
}
