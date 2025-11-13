/**
 * Enemy.js
 *
 * Clase base para todos los enemigos.
 * Define comportamiento común como movimiento, disparo y puntuación.
 *
 * Patrón: Herencia
 * Responsabilidad: Proporcionar comportamiento base para todos los tipos de enemigos
 */

import Entity from './Entity.js';
import CONFIG from '../config.js';
import audioManager from '../core/AudioManager.js';

export default class Enemy extends Entity {
    /**
     * Constructor del enemigo base
     * @param {number} x - Posición X inicial
     * @param {number} y - Posición Y inicial
     * @param {number} width - Ancho
     * @param {number} height - Alto
     * @param {number} health - Vida inicial
     * @param {number} speed - Velocidad de movimiento
     * @param {number} points - Puntos otorgados al ser destruido
     */
    constructor(x, y, width, height, health, speed, points) {
        super(x, y, width, height);

        this.health = health;
        this.maxHealth = health;
        this.speed = speed;
        this.points = points;

        // Movimiento
        this.baseSpeed = speed;
        this.velocityY = speed;

        // Disparo
        this.canShoot = true;
        this.shootChance = CONFIG.ENEMY.SHOOT_CHANCE;

        // Tiempo de vida
        this.lifetime = 0;
    }

    /**
     * Actualiza el enemigo
     * @param {number} deltaTime
     */
    update(deltaTime) {
        if (!this.active) return;

        this.lifetime += deltaTime;

        // Actualizar posición
        this.updateMovement(deltaTime);

        // Intentar disparar aleatoriamente
        if (this.canShoot && Math.random() < this.shootChance) {
            this.shoot();
        }

        // Destruir si sale de la pantalla por abajo
        if (this.y > CONFIG.CANVAS.HEIGHT + 50) {
            this.destroy();
        }
    }

    /**
     * Actualiza el movimiento del enemigo
     * Debe ser sobrescrito por subclases para patrones específicos
     * @param {number} deltaTime
     */
    updateMovement(deltaTime) {
        // Movimiento básico hacia abajo
        this.y += this.velocityY;
    }

    /**
     * Dispara una bala
     * Será manejado por GameScene mediante callback
     */
    shoot() {
        this.onShoot && this.onShoot(this);
    }

    /**
     * Recibe daño
     * @param {number} damage
     * @returns {boolean} - true si fue destruido
     */
    takeDamage(damage) {
        this.health -= damage;

        if (this.health <= 0) {
            this.onDestroy();
            this.destroy();
            return true;
        }

        return false;
    }

    /**
     * Hook llamado cuando el enemigo es destruido
     */
    onDestroy() {
        audioManager.playSound('explosion');
        // Callback para notificar a GameScene
        this.onDeath && this.onDeath(this);
    }

    /**
     * Renderiza el enemigo
     * Debe ser sobrescrito por subclases
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        // Renderizado por defecto: rectángulo con borde
        ctx.save();

        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        // Barra de vida si tiene más de 1 HP
        if (this.maxHealth > 1) {
            this.renderHealthBar(ctx);
        }

        ctx.restore();
    }

    /**
     * Renderiza la barra de vida del enemigo
     * @param {CanvasRenderingContext2D} ctx
     */
    renderHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 4;
        const barX = this.x;
        const barY = this.y - 8;

        // Fondo de la barra
        ctx.fillStyle = '#333333';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // Barra de vida
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? '#00FF00' : healthPercent > 0.25 ? '#FFFF00' : '#FF0000';
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

        // Borde
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }

    /**
     * Obtiene los puntos otorgados al destruir este enemigo
     * @returns {number}
     */
    getPoints() {
        return this.points;
    }

    /**
     * Establece la velocidad del enemigo (útil para incrementar dificultad)
     * @param {number} speedMultiplier
     */
    setSpeedMultiplier(speedMultiplier) {
        this.speed = this.baseSpeed * speedMultiplier;
        this.velocityY = this.speed;
    }
}
