/**
 * PowerUp.js
 *
 * Clase para power-ups que caen del cielo cuando se destruyen enemigos.
 * Tipos: Triple Shot, Speed Up, Shield
 *
 * Responsabilidad: Gestionar el comportamiento y renderizado de power-ups
 */

import Entity from './Entity.js';
import CONFIG from '../config.js';
import audioManager from '../core/AudioManager.js';

export default class PowerUp extends Entity {
    /**
     * Constructor del power-up
     * @param {number} x - Posición X inicial
     * @param {number} y - Posición Y inicial
     * @param {string} type - Tipo de power-up ('tripleShot', 'speedUp', 'shield')
     */
    constructor(x, y, type) {
        super(
            x,
            y,
            CONFIG.POWERUP.WIDTH,
            CONFIG.POWERUP.HEIGHT
        );

        this.type = type;
        this.velocityY = CONFIG.POWERUP.SPEED;

        // Configuración visual según el tipo
        const typeConfig = CONFIG.POWERUP.TYPES[type.toUpperCase()];
        this.color = typeConfig.COLOR;
        this.symbol = typeConfig.SYMBOL;

        // Animación
        this.animationTimer = 0;
        this.rotation = 0;
        this.pulseScale = 1;
    }

    /**
     * Actualiza el power-up
     * @param {number} deltaTime
     */
    update(deltaTime) {
        if (!this.active) return;

        // Movimiento hacia abajo
        this.y += this.velocityY;

        // Animación de rotación y pulsación
        this.animationTimer += deltaTime;
        this.rotation += 0.05;
        this.pulseScale = 1 + Math.sin(this.animationTimer / 200) * 0.2;

        // Destruir si sale de la pantalla
        if (this.y > CONFIG.CANVAS.HEIGHT + 50) {
            this.destroy();
        }
    }

    /**
     * Renderiza el power-up
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        ctx.save();

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        // Aura brillante
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, this.width * this.pulseScale);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(0.5, this.color + '88'); // Semi-transparente
        gradient.addColorStop(1, this.color + '00'); // Transparente

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.width * this.pulseScale, 0, Math.PI * 2);
        ctx.fill();

        // Rotar para el efecto visual
        ctx.translate(centerX, centerY);
        ctx.rotate(this.rotation);
        ctx.translate(-centerX, -centerY);

        // Dibujar cuerpo del power-up (estrella)
        this.drawStar(ctx, centerX, centerY, this.width / 2, this.width / 4, 5);

        // Dibujar símbolo del tipo de power-up
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, centerX, centerY);

        ctx.restore();

        // Dibujar borde alrededor del símbolo (sin rotación)
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x + 5, this.y + 5, this.width - 10, this.height - 10);
    }

    /**
     * Dibuja una estrella
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} cx - Centro X
     * @param {number} cy - Centro Y
     * @param {number} outerRadius - Radio exterior
     * @param {number} innerRadius - Radio interior
     * @param {number} points - Número de puntas
     */
    drawStar(ctx, cx, cy, outerRadius, innerRadius, points) {
        ctx.beginPath();
        ctx.fillStyle = this.color;

        for (let i = 0; i < points * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (Math.PI / points) * i - Math.PI / 2;
            const x = cx + Math.cos(angle) * radius;
            const y = cy + Math.sin(angle) * radius;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();
        ctx.fill();

        // Borde de la estrella
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    /**
     * Aplica el efecto del power-up al jugador
     * @param {Player} player - Instancia del jugador
     */
    applyEffect(player) {
        player.activatePowerUp(this.type);
        audioManager.playSound('powerup');
        this.destroy();
    }

    /**
     * Obtiene el tipo de power-up
     * @returns {string}
     */
    getType() {
        return this.type;
    }

    /**
     * Crea un power-up aleatorio en una posición
     * @param {number} x
     * @param {number} y
     * @returns {PowerUp}
     */
    static createRandom(x, y) {
        const types = ['tripleShot', 'speedUp', 'shield'];
        const randomType = types[Math.floor(Math.random() * types.length)];
        return new PowerUp(x, y, randomType);
    }
}
