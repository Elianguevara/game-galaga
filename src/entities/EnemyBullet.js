/**
 * EnemyBullet.js
 *
 * Clase para las balas enemigas.
 * Maneja el movimiento y renderizado de proyectiles disparados por enemigos.
 *
 * Responsabilidad: Gestionar el comportamiento de las balas enemigas
 */

import Entity from './Entity.js';
import CONFIG from '../config.js';

export default class EnemyBullet extends Entity {
    /**
     * Constructor de la bala enemiga
     * @param {number} x - Posición X inicial
     * @param {number} y - Posición Y inicial
     * @param {number} targetX - X del jugador (opcional, para balas dirigidas)
     * @param {number} targetY - Y del jugador (opcional, para balas dirigidas)
     */
    constructor(x, y, targetX = null, targetY = null) {
        super(
            x,
            y,
            CONFIG.ENEMY_BULLET.WIDTH,
            CONFIG.ENEMY_BULLET.HEIGHT
        );

        this.color = CONFIG.ENEMY_BULLET.COLOR;
        this.damage = CONFIG.ENEMY_BULLET.DAMAGE;

        // Si hay objetivo, calcular velocidad dirigida
        if (targetX !== null && targetY !== null) {
            const dx = targetX - x;
            const dy = targetY - y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 0) {
                this.velocityX = (dx / distance) * CONFIG.ENEMY_BULLET.SPEED;
                this.velocityY = (dy / distance) * CONFIG.ENEMY_BULLET.SPEED;
            } else {
                this.velocityY = CONFIG.ENEMY_BULLET.SPEED;
            }
        } else {
            // Movimiento recto hacia abajo
            this.velocityY = CONFIG.ENEMY_BULLET.SPEED;
        }

        // Rotación basada en dirección
        this.rotation = Math.atan2(this.velocityY, this.velocityX) + Math.PI / 2;
    }

    /**
     * Actualiza la bala enemiga
     * @param {number} deltaTime
     */
    update(deltaTime) {
        if (!this.active) return;

        // Mover la bala
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Destruir si sale de la pantalla
        if (this.isOutOfBounds(CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.HEIGHT, 50)) {
            this.destroy();
        }
    }

    /**
     * Renderiza la bala enemiga
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        ctx.save();

        // Trasladar al centro de la bala
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        // Dibujar forma de diamante
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(this.width / 2, 0);
        ctx.lineTo(0, this.height / 2);
        ctx.lineTo(-this.width / 2, 0);
        ctx.closePath();
        ctx.fill();

        // Borde brillante
        ctx.strokeStyle = '#FF6666';
        ctx.lineWidth = 1;
        ctx.stroke();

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
