/**
 * GameOverScene.js
 *
 * Escena de Game Over.
 * Muestra estadísticas finales y permite reiniciar o volver al menú.
 *
 * Responsabilidad: Gestionar la pantalla de fin de juego
 */

import Scene from './Scene.js';
import CONFIG from '../config.js';
import inputManager from '../core/InputManager.js';
import sceneManager from '../core/SceneManager.js';
import ScoreSystem from '../systems/ScoreSystem.js';

export default class GameOverScene extends Scene {
    constructor() {
        super();

        // Datos del juego terminado
        this.finalScore = 0;
        this.finalLevel = 0;
        this.stats = {};
        this.isNewHighScore = false;

        // Animación
        this.animationTimer = 0;
    }

    /**
     * Entrada a la escena
     * @param {Object} data - Datos del juego terminado
     */
    enter(data = {}) {
        super.enter(data);

        this.finalScore = data.score || 0;
        this.finalLevel = data.level || 0;
        this.stats = data.stats || {};

        // Verificar si es nuevo high score
        this.isNewHighScore = this.finalScore === this.stats.highScore && this.finalScore > 0;

        this.animationTimer = 0;
    }

    /**
     * Actualiza la escena
     * @param {number} deltaTime
     */
    update(deltaTime) {
        if (!this.active) return;

        this.animationTimer += deltaTime;

        // Detectar input para reiniciar o volver al menú
        if (inputManager.isKeyJustPressed('Space')) {
            sceneManager.changeScene('game');
        }

        if (inputManager.isKeyJustPressed('Escape')) {
            sceneManager.changeScene('menu');
        }
    }

    /**
     * Renderiza la escena de game over
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        // Fondo
        ctx.fillStyle = CONFIG.CANVAS.BACKGROUND_COLOR;
        ctx.fillRect(0, 0, CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.HEIGHT);

        ctx.save();

        // Título "GAME OVER"
        const pulse = Math.sin(this.animationTimer / 300) * 0.2 + 0.8;

        ctx.fillStyle = '#FF0000';
        ctx.shadowColor = '#FF0000';
        ctx.shadowBlur = 20 * pulse;
        ctx.font = 'bold 72px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', CONFIG.CANVAS.WIDTH / 2, 120);

        ctx.shadowBlur = 0;

        // Si es nuevo high score, mostrar mensaje especial
        if (this.isNewHighScore) {
            const blink = Math.floor(this.animationTimer / 400) % 2 === 0;

            if (blink) {
                ctx.fillStyle = '#FFD700';
                ctx.font = 'bold 32px monospace';
                ctx.fillText('★ NEW HIGH SCORE! ★', CONFIG.CANVAS.WIDTH / 2, 170);
            }
        }

        ctx.restore();

        // Estadísticas
        const statsY = 220;
        const lineHeight = 40;

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px monospace';
        ctx.textAlign = 'center';

        // Score final
        ctx.fillStyle = '#FFD700';
        ctx.fillText(
            `FINAL SCORE: ${ScoreSystem.formatScore(this.finalScore)}`,
            CONFIG.CANVAS.WIDTH / 2,
            statsY
        );

        // Level alcanzado
        ctx.fillStyle = '#00FF00';
        ctx.fillText(
            `LEVEL REACHED: ${this.finalLevel}`,
            CONFIG.CANVAS.WIDTH / 2,
            statsY + lineHeight
        );

        // Estadísticas adicionales
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px monospace';

        const stats = [
            `Enemies Killed: ${this.stats.kills || 0}`,
            `Accuracy: ${this.stats.accuracy || 0}%`,
            `Max Multiplier: x${this.stats.multiplier?.toFixed(1) || 1}`,
        ];

        stats.forEach((stat, index) => {
            ctx.fillText(
                stat,
                CONFIG.CANVAS.WIDTH / 2,
                statsY + lineHeight * 2 + 40 + index * 30
            );
        });

        // High Score
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 20px monospace';
        ctx.fillText(
            `HIGH SCORE: ${ScoreSystem.formatScore(this.stats.highScore || 0)}`,
            CONFIG.CANVAS.WIDTH / 2,
            statsY + lineHeight * 2 + 160
        );

        // Separador
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(CONFIG.CANVAS.WIDTH / 2 - 200, 480);
        ctx.lineTo(CONFIG.CANVAS.WIDTH / 2 + 200, 480);
        ctx.stroke();

        // Opciones
        const optionsY = 520;
        const optionsBlink = Math.floor(this.animationTimer / 500) % 2 === 0;

        if (optionsBlink) {
            ctx.fillStyle = '#00FF00';
        } else {
            ctx.fillStyle = '#008800';
        }

        ctx.font = 'bold 24px monospace';
        ctx.fillText('PRESS SPACE TO PLAY AGAIN', CONFIG.CANVAS.WIDTH / 2, optionsY);

        ctx.fillStyle = '#AAAAAA';
        ctx.font = '18px monospace';
        ctx.fillText('Press ESC to return to menu', CONFIG.CANVAS.WIDTH / 2, optionsY + 35);

        // Mensaje motivacional basado en el desempeño
        ctx.fillStyle = '#00AAAA';
        ctx.font = 'italic 16px monospace';

        let message = '';
        if (this.finalLevel >= 20) {
            message = 'LEGENDARY PILOT!';
        } else if (this.finalLevel >= 15) {
            message = 'EXPERT COMMANDER!';
        } else if (this.finalLevel >= 10) {
            message = 'SKILLED WARRIOR!';
        } else if (this.finalLevel >= 5) {
            message = 'GOOD EFFORT!';
        } else {
            message = 'KEEP TRYING!';
        }

        ctx.fillText(message, CONFIG.CANVAS.WIDTH / 2, CONFIG.CANVAS.HEIGHT - 20);
    }
}
