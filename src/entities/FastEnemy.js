/**
 * FastEnemy.js
 *
 * Enemigo rápido que se mueve directamente hacia abajo a alta velocidad.
 * Más pequeño y difícil de alcanzar, pero frágil.
 *
 * Responsabilidad: Implementar el comportamiento del enemigo rápido
 */

import Enemy from './Enemy.js';
import CONFIG from '../config.js';

export default class FastEnemy extends Enemy {
    constructor(x, y) {
        super(
            x,
            y,
            CONFIG.FAST_ENEMY.WIDTH,
            CONFIG.FAST_ENEMY.HEIGHT,
            CONFIG.FAST_ENEMY.HEALTH,
            CONFIG.FAST_ENEMY.SPEED,
            CONFIG.FAST_ENEMY.POINTS
        );

        this.color = CONFIG.FAST_ENEMY.COLOR;

        // Efecto de trail por velocidad
        this.trail = [];
        this.maxTrailLength = 8;
    }

    /**
     * Actualiza el enemigo rápido
     * @param {number} deltaTime
     */
    update(deltaTime) {
        // Guardar posición en trail
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }

        super.update(deltaTime);
    }

    /**
     * Renderiza el enemigo rápido con efecto de velocidad
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        ctx.save();

        // Dibujar trail de velocidad
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = (i + 1) / this.trail.length * 0.4;
            const size = (i + 1) / this.trail.length * this.width;

            ctx.fillStyle = `rgba(255, 165, 0, ${alpha})`;
            const trailPos = this.trail[i];
            ctx.fillRect(
                trailPos.x + (this.width - size) / 2,
                trailPos.y,
                size,
                this.height
            );
        }

        // Dibujar nave principal (forma de flecha)
        ctx.fillStyle = this.color;
        ctx.beginPath();

        const centerX = this.x + this.width / 2;

        ctx.moveTo(centerX, this.y + this.height); // Punta (abajo)
        ctx.lineTo(this.x, this.y); // Esquina superior izquierda
        ctx.lineTo(centerX, this.y + this.height / 3); // Centro
        ctx.lineTo(this.x + this.width, this.y); // Esquina superior derecha
        ctx.closePath();
        ctx.fill();

        // Borde brillante
        ctx.strokeStyle = '#FFFF00';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Efecto de propulsores
        ctx.fillStyle = '#FF6600';
        ctx.beginPath();
        ctx.arc(this.x + 5, this.y + 5, 3, 0, Math.PI * 2);
        ctx.arc(this.x + this.width - 5, this.y + 5, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
