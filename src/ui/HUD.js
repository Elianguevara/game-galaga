/**
 * HUD.js
 *
 * Head-Up Display del juego.
 * Muestra información en tiempo real: score, vidas, nivel, multiplicador, etc.
 *
 * Responsabilidad: Renderizar toda la información de UI durante el juego
 */

import CONFIG from '../config.js';
import ScoreSystem from '../systems/ScoreSystem.js';

export default class HUD {
    constructor() {
        this.padding = 10;
        this.iconSize = 20;

        // Animaciones
        this.multiplierPulse = 0;
        this.multiplierTimer = 0;
    }

    /**
     * Actualiza el HUD
     * @param {ScoreSystem} scoreSystem
     * @param {LevelSystem} levelSystem
     * @param {Player} player
     */
    update(scoreSystem, levelSystem, player) {
        // Actualizar animaciones
        this.multiplierTimer += 16; // Asumiendo ~60fps

        if (scoreSystem.getMultiplier() > 1) {
            this.multiplierPulse = Math.sin(this.multiplierTimer / 100) * 0.3 + 0.7;
        }
    }

    /**
     * Renderiza el HUD
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        ctx.save();

        // Panel superior
        this.renderTopPanel(ctx);

        ctx.restore();
    }

    /**
     * Renderiza el panel superior con score, vidas, nivel
     * @param {CanvasRenderingContext2D} ctx
     */
    renderTopPanel(ctx) {
        const panelHeight = 40;

        // Fondo del panel (semi-transparente)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, CONFIG.CANVAS.WIDTH, panelHeight);

        // Borde inferior
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, panelHeight);
        ctx.lineTo(CONFIG.CANVAS.WIDTH, panelHeight);
        ctx.stroke();

        // Score (izquierda)
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 18px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
            'SCORE',
            this.padding,
            25
        );

        // Nivel (centro izquierda)
        ctx.fillStyle = '#00FFFF';
        ctx.textAlign = 'left';
        ctx.fillText(
            'LEVEL',
            200,
            25
        );

        // Vidas (centro derecha)
        ctx.fillStyle = '#FF6666';
        ctx.textAlign = 'left';
        ctx.fillText(
            'LIVES',
            450,
            25
        );

        // Multiplicador (derecha)
        ctx.fillStyle = '#FF00FF';
        ctx.textAlign = 'left';
        ctx.fillText(
            'MULTI',
            650,
            25
        );
    }

    /**
     * Renderiza el score
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} score
     */
    renderScore(ctx, score) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
            ScoreSystem.formatScore(score, 8),
            this.padding + 70,
            25
        );
    }

    /**
     * Renderiza el nivel actual
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} level
     * @param {string} title
     */
    renderLevel(ctx, level, title) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
            `${level}`,
            270,
            25
        );
    }

    /**
     * Renderiza las vidas del jugador
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} lives
     */
    renderLives(ctx, lives) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'left';

        // Renderizar iconos de vidas (triángulos pequeños)
        for (let i = 0; i < lives; i++) {
            const x = 520 + i * 25;
            const y = 15;

            ctx.fillStyle = '#00FF00';
            ctx.beginPath();
            ctx.moveTo(x + 10, y);
            ctx.lineTo(x, y + 15);
            ctx.lineTo(x + 20, y + 15);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }

    /**
     * Renderiza el multiplicador
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} multiplier
     */
    renderMultiplier(ctx, multiplier) {
        if (multiplier <= 1) {
            ctx.fillStyle = '#666666';
            ctx.font = 'bold 20px monospace';
            ctx.textAlign = 'left';
            ctx.fillText('x1.0', 710, 25);
            return;
        }

        // Con animación si el multiplicador es mayor que 1
        const scale = this.multiplierPulse;

        ctx.save();
        ctx.translate(720, 25);
        ctx.scale(scale, scale);

        ctx.fillStyle = '#FF00FF';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`x${multiplier.toFixed(1)}`, 0, 0);

        ctx.restore();
    }

    /**
     * Renderiza el HUD completo con todos los datos
     * @param {CanvasRenderingContext2D} ctx
     * @param {ScoreSystem} scoreSystem
     * @param {LevelSystem} levelSystem
     * @param {Player} player
     */
    renderComplete(ctx, scoreSystem, levelSystem, player) {
        this.renderTopPanel(ctx);

        if (scoreSystem) {
            this.renderScore(ctx, scoreSystem.getScore());
            this.renderMultiplier(ctx, scoreSystem.getMultiplier());
        }

        if (levelSystem) {
            const levelInfo = levelSystem.getLevelInfo();
            this.renderLevel(ctx, levelInfo.level, levelInfo.title);
        }

        if (player) {
            this.renderLives(ctx, player.lives);
        }
    }

    /**
     * Alias para compatibilidad
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        // El render real se hace llamando a renderComplete desde GameScene
        // Este método existe para mantener consistencia con otras clases
    }
}
