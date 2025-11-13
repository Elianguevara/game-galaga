/**
 * Boss.js
 *
 * Enemigo jefe que aparece cada 5 niveles.
 * Tiene múltiples patrones de ataque, mucha vida y otorga puntos bonus.
 *
 * Responsabilidad: Implementar el comportamiento del enemigo jefe
 */

import Enemy from './Enemy.js';
import CONFIG from '../config.js';

export default class Boss extends Enemy {
    constructor(x, y) {
        super(
            x,
            y,
            CONFIG.BOSS.WIDTH,
            CONFIG.BOSS.HEIGHT,
            CONFIG.BOSS.HEALTH,
            CONFIG.BOSS.SPEED,
            CONFIG.BOSS.POINTS
        );

        this.color = CONFIG.BOSS.COLOR;

        // Estado del boss
        this.phase = 1; // Fase de combate (cambia según la vida)
        this.attackPattern = 0;
        this.patternTimer = 0;
        this.patternChangeTime = CONFIG.BOSS.PATTERN_CHANGE_TIME;

        // Movimiento
        this.direction = 1; // 1 = derecha, -1 = izquierda
        this.targetY = 100; // Posición Y objetivo
        this.hasReachedPosition = false;

        // Disparo
        this.shootCooldown = 0;
        this.shootCooldownMax = CONFIG.BOSS.SHOOT_COOLDOWN;

        // Efectos visuales
        this.animationTimer = 0;
        this.pulseScale = 1;
    }

    /**
     * Actualiza el boss
     * @param {number} deltaTime
     */
    update(deltaTime) {
        if (!this.active) return;

        this.lifetime += deltaTime;
        this.animationTimer += deltaTime;
        this.patternTimer += deltaTime;

        // Actualizar fase basada en la vida
        this.updatePhase();

        // Actualizar patrón de ataque
        if (this.patternTimer >= this.patternChangeTime) {
            this.patternTimer = 0;
            this.attackPattern = (this.attackPattern + 1) % 3;
        }

        // Actualizar movimiento
        this.updateMovement(deltaTime);

        // Actualizar disparo
        this.updateShooting(deltaTime);

        // Efecto de pulsación
        this.pulseScale = 1 + Math.sin(this.animationTimer / 200) * 0.1;
    }

    /**
     * Actualiza la fase del boss según su vida
     */
    updatePhase() {
        const healthPercent = this.health / this.maxHealth;

        if (healthPercent > 0.66) {
            this.phase = 1;
        } else if (healthPercent > 0.33) {
            this.phase = 2;
            this.shootCooldownMax = CONFIG.BOSS.SHOOT_COOLDOWN * 0.7; // Dispara más rápido
        } else {
            this.phase = 3;
            this.shootCooldownMax = CONFIG.BOSS.SHOOT_COOLDOWN * 0.5; // Dispara mucho más rápido
        }
    }

    /**
     * Actualiza el movimiento del boss
     * @param {number} deltaTime
     */
    updateMovement(deltaTime) {
        // Primero descender a la posición objetivo
        if (!this.hasReachedPosition) {
            if (this.y < this.targetY) {
                this.y += this.speed;
            } else {
                this.hasReachedPosition = true;
            }
            return;
        }

        // Patrones de movimiento según el patrón de ataque
        switch (this.attackPattern) {
            case 0: // Movimiento horizontal
                this.x += this.direction * this.speed;
                if (this.x <= 0 || this.x + this.width >= CONFIG.CANVAS.WIDTH) {
                    this.direction *= -1;
                }
                break;

            case 1: // Movimiento circular
                const radius = 30;
                const angle = this.lifetime / 500;
                this.x = CONFIG.CANVAS.WIDTH / 2 + Math.cos(angle) * radius - this.width / 2;
                this.y = this.targetY + Math.sin(angle) * radius;
                break;

            case 2: // Movimiento agresivo (arriba y abajo)
                this.x += this.direction * this.speed;
                this.y = this.targetY + Math.sin(this.lifetime / 300) * 40;
                if (this.x <= 0 || this.x + this.width >= CONFIG.CANVAS.WIDTH) {
                    this.direction *= -1;
                }
                break;
        }
    }

    /**
     * Actualiza el sistema de disparo del boss
     * @param {number} deltaTime
     */
    updateShooting(deltaTime) {
        if (!this.hasReachedPosition) return;

        this.shootCooldown -= deltaTime;

        if (this.shootCooldown <= 0) {
            this.shootCooldown = this.shootCooldownMax;
            this.executeAttackPattern();
        }
    }

    /**
     * Ejecuta el patrón de ataque del boss
     */
    executeAttackPattern() {
        if (!this.onShoot) return;

        const centerX = this.x + this.width / 2;
        const bottomY = this.y + this.height;

        switch (this.phase) {
            case 1:
                // Fase 1: Disparo simple central
                this.onShoot(this, centerX, bottomY);
                break;

            case 2:
                // Fase 2: Disparo triple
                this.onShoot(this, centerX, bottomY);
                this.onShoot(this, centerX - 20, bottomY);
                this.onShoot(this, centerX + 20, bottomY);
                break;

            case 3:
                // Fase 3: Disparo en abanico (5 balas)
                for (let i = -2; i <= 2; i++) {
                    this.onShoot(this, centerX, bottomY, i * 0.3); // El tercer parámetro es el ángulo offset
                }
                break;
        }
    }

    /**
     * Renderiza el boss con efectos especiales
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        ctx.save();

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        // Efecto de aura según la fase
        const auraColor = this.phase === 1 ? 'rgba(255, 0, 0, 0.3)' :
                         this.phase === 2 ? 'rgba(255, 100, 0, 0.4)' :
                         'rgba(255, 0, 100, 0.5)';

        ctx.fillStyle = auraColor;
        ctx.beginPath();
        ctx.arc(centerX, centerY, (this.width / 2 + 10) * this.pulseScale, 0, Math.PI * 2);
        ctx.fill();

        // Cuerpo principal del boss (forma de cruz)
        ctx.fillStyle = this.color;
        ctx.fillRect(
            this.x + this.width * 0.3,
            this.y,
            this.width * 0.4,
            this.height
        );
        ctx.fillRect(
            this.x,
            this.y + this.height * 0.3,
            this.width,
            this.height * 0.4
        );

        // Detalles
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 10, 0, Math.PI * 2);
        ctx.fill();

        // Ojos/sensores
        ctx.fillStyle = '#FFFF00';
        ctx.beginPath();
        ctx.arc(centerX - 15, centerY - 10, 5, 0, Math.PI * 2);
        ctx.arc(centerX + 15, centerY - 10, 5, 0, Math.PI * 2);
        ctx.fill();

        // Borde exterior
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.strokeRect(
            this.x + this.width * 0.3,
            this.y,
            this.width * 0.4,
            this.height
        );
        ctx.strokeRect(
            this.x,
            this.y + this.height * 0.3,
            this.width,
            this.height * 0.4
        );

        // Barra de vida grande
        this.renderBossHealthBar(ctx);

        ctx.restore();
    }

    /**
     * Renderiza la barra de vida especial del boss
     * @param {CanvasRenderingContext2D} ctx
     */
    renderBossHealthBar(ctx) {
        const barWidth = CONFIG.CANVAS.WIDTH * 0.6;
        const barHeight = 20;
        const barX = (CONFIG.CANVAS.WIDTH - barWidth) / 2;
        const barY = 30;

        // Fondo
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(barX - 5, barY - 5, barWidth + 10, barHeight + 10);

        // Barra de fondo
        ctx.fillStyle = '#333333';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // Barra de vida con gradiente
        const healthPercent = this.health / this.maxHealth;
        const gradient = ctx.createLinearGradient(barX, 0, barX + barWidth * healthPercent, 0);

        if (healthPercent > 0.66) {
            gradient.addColorStop(0, '#00FF00');
            gradient.addColorStop(1, '#00AA00');
        } else if (healthPercent > 0.33) {
            gradient.addColorStop(0, '#FFFF00');
            gradient.addColorStop(1, '#FF8800');
        } else {
            gradient.addColorStop(0, '#FF0000');
            gradient.addColorStop(1, '#AA0000');
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

        // Borde
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        // Texto de vida
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
            `BOSS: ${Math.ceil(this.health)} / ${this.maxHealth}`,
            CONFIG.CANVAS.WIDTH / 2,
            barY + barHeight / 2 + 4
        );
    }

    /**
     * Override del método onDestroy para efectos especiales
     */
    onDestroy() {
        super.onDestroy();
        // El GameScene manejará efectos especiales de explosión del boss
        audioManager.playSound('levelup'); // Sonido especial
    }
}
