/**
 * Bullet.js
 *
 * Clase para las balas del jugador.
 * Maneja el movimiento y renderizado de proyectiles disparados por el jugador.
 *
 * Responsabilidad: Gestionar el comportamiento de las balas del jugador
 */

import Entity from './Entity.js';
import CONFIG from '../config.js';

export default class Bullet extends Entity {
    /**
     * Constructor de la bala
     * @param {number} x - Posición X inicial
     * @param {number} y - Posición Y inicial
     * @param {number} offsetX - Offset horizontal (para disparo triple)
     */
    constructor(x, y, offsetX = 0) {
        super(
            x + offsetX,
            y,
            CONFIG.BULLET.WIDTH,
            CONFIG.BULLET.HEIGHT
        );

        this.color = CONFIG.BULLET.COLOR;
        this.damage = CONFIG.BULLET.DAMAGE;
        this.velocityY = -CONFIG.BULLET.SPEED;

        // Para efectos visuales
        this.trail = [];
        this.maxTrailLength = 5;
    }

    /**
     * Actualiza la bala
     * @param {number} deltaTime
     */
    update(deltaTime) {
        if (!this.active) return;

        // Guardar posición actual en el trail
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }

        // Mover hacia arriba
        this.y += this.velocityY;

        // Destruir si sale de la pantalla
        if (this.y + this.height < 0) {
            this.destroy();
        }
    }

    /**
     * Renderiza la bala con efecto de trail
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        ctx.save();

        // Dibujar trail
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = (i + 1) / this.trail.length * 0.5;
            ctx.fillStyle = `rgba(255, 255, 0, ${alpha})`;
            const trailPos = this.trail[i];
            ctx.fillRect(trailPos.x, trailPos.y, this.width, this.height);
        }

        // Dibujar bala principal
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Efecto de brillo
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(this.x + 1, this.y, this.width - 2, this.height / 3);

        ctx.restore();
    }

    /**
     * Obtiene el daño de la bala
     * @returns {number}
     */
    getDamage() {
        return this.damage;
    }
}
