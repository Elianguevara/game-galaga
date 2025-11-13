/**
 * Player.js
 *
 * Clase del jugador.
 * Maneja el movimiento, disparo, vidas y power-ups del jugador.
 *
 * Responsabilidad: Gestionar todas las mecánicas del jugador
 */

import Entity from './Entity.js';
import CONFIG from '../config.js';
import inputManager from '../core/InputManager.js';
import audioManager from '../core/AudioManager.js';

export default class Player extends Entity {
    constructor(x, y) {
        super(
            x,
            y,
            CONFIG.PLAYER.WIDTH,
            CONFIG.PLAYER.HEIGHT
        );

        // Configuración inicial
        this.color = CONFIG.PLAYER.COLOR;
        this.speed = CONFIG.PLAYER.SPEED;
        this.lives = CONFIG.PLAYER.INITIAL_LIVES;
        this.maxHealth = 1;
        this.health = 1;

        // Sistema de disparo
        this.canShoot = true;
        this.shootCooldown = 0;
        this.bullets = [];

        // Estado de invulnerabilidad
        this.invulnerable = false;
        this.invulnerabilityTimer = 0;
        this.flashTimer = 0;

        // Power-ups activos
        this.powerUps = {
            tripleShot: false,
            speedUp: false,
            shield: false
        };

        this.powerUpTimers = {
            tripleShot: 0,
            speedUp: 0,
            shield: 0
        };
    }

    /**
     * Actualiza el jugador
     * @param {number} deltaTime - Tiempo en milisegundos desde el último frame
     */
    update(deltaTime) {
        if (!this.active) return;

        // Actualizar cooldown de disparo
        if (this.shootCooldown > 0) {
            this.shootCooldown -= deltaTime;
            if (this.shootCooldown <= 0) {
                this.canShoot = true;
            }
        }

        // Actualizar invulnerabilidad
        if (this.invulnerable) {
            this.invulnerabilityTimer -= deltaTime;
            this.flashTimer += deltaTime;

            if (this.invulnerabilityTimer <= 0) {
                this.invulnerable = false;
            }
        }

        // Actualizar timers de power-ups
        this.updatePowerUps(deltaTime);

        // Manejar input
        this.handleInput();

        // Aplicar movimiento
        this.x += this.velocityX;

        // Mantener dentro de los límites del canvas
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > CONFIG.CANVAS.WIDTH) {
            this.x = CONFIG.CANVAS.WIDTH - this.width;
        }

        // Resetear velocidad (se establece cada frame por input)
        this.velocityX = 0;
    }

    /**
     * Maneja el input del jugador
     */
    handleInput() {
        const currentSpeed = this.powerUps.speedUp ? this.speed * 1.5 : this.speed;

        // Movimiento horizontal
        if (inputManager.isKeyDown('ArrowLeft')) {
            this.velocityX = -currentSpeed;
        } else if (inputManager.isKeyDown('ArrowRight')) {
            this.velocityX = currentSpeed;
        }

        // Disparo
        if (inputManager.isKeyDown('Space') && this.canShoot) {
            this.shoot();
        }
    }

    /**
     * Dispara una bala (o múltiples si tiene triple shot)
     */
    shoot() {
        this.canShoot = false;
        this.shootCooldown = CONFIG.PLAYER.SHOOT_COOLDOWN;

        audioManager.playSound('shoot');

        if (this.powerUps.tripleShot) {
            // Disparo triple
            this.createBullet(0);     // Centro
            this.createBullet(-15);   // Izquierda
            this.createBullet(15);    // Derecha
        } else {
            // Disparo simple
            this.createBullet(0);
        }
    }

    /**
     * Crea una bala
     * @param {number} offsetX - Offset horizontal desde el centro
     */
    createBullet(offsetX) {
        // Este método será llamado por GameScene que maneja el array de balas
        // Se expone a través de un evento o callback
        this.onShoot && this.onShoot(offsetX);
    }

    /**
     * Recibe daño
     * @param {number} damage - Cantidad de daño
     */
    takeDamage(damage) {
        if (this.invulnerable) return false;

        // Si tiene escudo, el escudo absorbe el daño
        if (this.powerUps.shield) {
            this.powerUps.shield = false;
            this.powerUpTimers.shield = 0;
            audioManager.playSound('hit');
            return false;
        }

        // Perder una vida
        this.lives -= damage;
        audioManager.playSound('hit');

        if (this.lives <= 0) {
            this.destroy();
            return true;
        }

        // Activar invulnerabilidad temporal
        this.invulnerable = true;
        this.invulnerabilityTimer = CONFIG.PLAYER.INVULNERABILITY_TIME;

        return false;
    }

    /**
     * Activa un power-up
     * @param {string} type - Tipo de power-up ('tripleShot', 'speedUp', 'shield')
     */
    activatePowerUp(type) {
        if (this.powerUps.hasOwnProperty(type)) {
            this.powerUps[type] = true;
            this.powerUpTimers[type] = CONFIG.POWERUP.DURATION;
            audioManager.playSound('powerup');
        }
    }

    /**
     * Actualiza los timers de power-ups
     * @param {number} deltaTime
     */
    updatePowerUps(deltaTime) {
        for (const type in this.powerUpTimers) {
            if (this.powerUps[type]) {
                this.powerUpTimers[type] -= deltaTime;

                if (this.powerUpTimers[type] <= 0) {
                    this.powerUps[type] = false;
                    this.powerUpTimers[type] = 0;
                }
            }
        }
    }

    /**
     * Añade una vida extra
     */
    addLife() {
        if (this.lives < CONFIG.PLAYER.MAX_LIVES) {
            this.lives++;
        }
    }

    /**
     * Renderiza el jugador
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        // Efecto de parpadeo cuando es invulnerable
        if (this.invulnerable && Math.floor(this.flashTimer / 100) % 2 === 0) {
            return;
        }

        ctx.save();

        // Dibujar escudo si está activo
        if (this.powerUps.shield) {
            ctx.strokeStyle = '#00BFFF';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(
                this.x + this.width / 2,
                this.y + this.height / 2,
                this.width / 2 + 5,
                0,
                Math.PI * 2
            );
            ctx.stroke();
        }

        // Dibujar nave del jugador (forma de triángulo)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y); // Punta superior
        ctx.lineTo(this.x, this.y + this.height); // Esquina inferior izquierda
        ctx.lineTo(this.x + this.width, this.y + this.height); // Esquina inferior derecha
        ctx.closePath();
        ctx.fill();

        // Borde
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Indicador de power-up triple shot
        if (this.powerUps.tripleShot) {
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(this.x - 5, this.y + this.height / 2, 3, 10);
            ctx.fillRect(this.x + this.width + 2, this.y + this.height / 2, 3, 10);
        }

        // Indicador de speed up
        if (this.powerUps.speedUp) {
            ctx.strokeStyle = '#00FF00';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y + this.height + 3);
            ctx.lineTo(this.x - 5, this.y + this.height + 8);
            ctx.moveTo(this.x + this.width, this.y + this.height + 3);
            ctx.lineTo(this.x + this.width + 5, this.y + this.height + 8);
            ctx.stroke();
        }

        ctx.restore();
    }

    /**
     * Reinicia el jugador a su estado inicial
     */
    reset() {
        this.x = CONFIG.CANVAS.WIDTH / 2 - this.width / 2;
        this.y = CONFIG.PLAYER.INITIAL_Y;
        this.lives = CONFIG.PLAYER.INITIAL_LIVES;
        this.active = true;
        this.markedForDeletion = false;
        this.invulnerable = false;
        this.invulnerabilityTimer = 0;

        // Resetear power-ups
        for (const type in this.powerUps) {
            this.powerUps[type] = false;
            this.powerUpTimers[type] = 0;
        }
    }
}
