/**
 * BasicEnemy.js
 *
 * Enemigo básico que se mueve en línea recta hacia abajo.
 * Es el tipo más simple y común de enemigo.
 *
 * Responsabilidad: Implementar el comportamiento del enemigo básico
 */

import Enemy from './Enemy.js';
import CONFIG from '../config.js';

export default class BasicEnemy extends Enemy {
    constructor(x, y) {
        super(
            x,
            y,
            CONFIG.BASIC_ENEMY.WIDTH,
            CONFIG.BASIC_ENEMY.HEIGHT,
            CONFIG.BASIC_ENEMY.HEALTH,
            CONFIG.BASIC_ENEMY.SPEED,
            CONFIG.BASIC_ENEMY.POINTS
        );

        this.color = CONFIG.BASIC_ENEMY.COLOR;
        this.animationTimer = 0;
        this.animationFrame = 0;
    }

    /**
     * Actualiza el enemigo básico
     * @param {number} deltaTime
     */
    update(deltaTime) {
        super.update(deltaTime);

        // Animación simple
        this.animationTimer += deltaTime;
        if (this.animationTimer > 200) {
            this.animationFrame = (this.animationFrame + 1) % 2;
            this.animationTimer = 0;
        }
    }

    /**
     * Renderiza el enemigo básico con forma de nave
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        ctx.save();

        // Dibujar nave enemiga (forma hexagonal)
        ctx.fillStyle = this.color;
        ctx.beginPath();

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        const size = this.width / 2;

        // Hexágono
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            const x = centerX + size * Math.cos(angle);
            const y = centerY + size * Math.sin(angle);

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();
        ctx.fill();

        // Borde
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Detalle central (animado)
        const detailSize = this.animationFrame === 0 ? 5 : 7;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(centerX, centerY, detailSize, 0, Math.PI * 2);
        ctx.fill();

        // Barra de vida si es necesario
        if (this.maxHealth > 1) {
            this.renderHealthBar(ctx);
        }

        ctx.restore();
    }
}
