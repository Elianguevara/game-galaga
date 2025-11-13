/**
 * MenuScene.js
 *
 * Escena del menú principal del juego.
 * Muestra el título, instrucciones y permite iniciar el juego.
 *
 * Responsabilidad: Gestionar la pantalla de menú principal
 */

import Scene from './Scene.js';
import CONFIG from '../config.js';
import inputManager from '../core/InputManager.js';
import sceneManager from '../core/SceneManager.js';
import ScoreSystem from '../systems/ScoreSystem.js';

export default class MenuScene extends Scene {
    constructor() {
        super();

        this.title = 'GALAGA';
        this.subtitle = 'SPACE SHOOTER';

        // Animación
        this.animationTimer = 0;
        this.starfield = [];
        this.initStarfield();

        // High score (se actualiza al entrar)
        this.highScore = 0;
    }

    /**
     * Inicializa el campo de estrellas de fondo
     */
    initStarfield() {
        for (let i = 0; i < 100; i++) {
            this.starfield.push({
                x: Math.random() * CONFIG.CANVAS.WIDTH,
                y: Math.random() * CONFIG.CANVAS.HEIGHT,
                size: Math.random() * 2 + 1,
                speed: Math.random() * 2 + 0.5
            });
        }
    }

    /**
     * Entrada a la escena
     */
    enter(data = {}) {
        super.enter(data);

        // Cargar high score
        const scoreSystem = new ScoreSystem();
        this.highScore = scoreSystem.getHighScore();
    }

    /**
     * Actualiza la escena del menú
     * @param {number} deltaTime
     */
    update(deltaTime) {
        if (!this.active) return;

        this.animationTimer += deltaTime;

        // Actualizar estrellas de fondo
        for (const star of this.starfield) {
            star.y += star.speed;

            if (star.y > CONFIG.CANVAS.HEIGHT) {
                star.y = 0;
                star.x = Math.random() * CONFIG.CANVAS.WIDTH;
            }
        }

        // Detectar input para iniciar juego
        if (inputManager.isKeyJustPressed('Space') || inputManager.isKeyJustPressed('Enter')) {
            sceneManager.changeScene('game');
        }
    }

    /**
     * Renderiza la escena del menú
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        // Fondo
        ctx.fillStyle = CONFIG.CANVAS.BACKGROUND_COLOR;
        ctx.fillRect(0, 0, CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.HEIGHT);

        // Estrellas de fondo
        ctx.fillStyle = '#FFFFFF';
        for (const star of this.starfield) {
            ctx.fillRect(star.x, star.y, star.size, star.size);
        }

        // Título principal con efecto de brillo
        const pulse = Math.sin(this.animationTimer / 300) * 0.3 + 0.7;

        ctx.save();

        // Sombra del título
        ctx.shadowColor = '#00FF00';
        ctx.shadowBlur = 20 * pulse;

        ctx.fillStyle = '#00FF00';
        ctx.font = 'bold 80px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.title, CONFIG.CANVAS.WIDTH / 2, 150);

        ctx.shadowBlur = 0;

        // Subtítulo
        ctx.fillStyle = '#00AAAA';
        ctx.font = 'bold 24px monospace';
        ctx.fillText(this.subtitle, CONFIG.CANVAS.WIDTH / 2, 200);

        ctx.restore();

        // High Score
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
            `HIGH SCORE: ${ScoreSystem.formatScore(this.highScore)}`,
            CONFIG.CANVAS.WIDTH / 2,
            260
        );

        // Instrucciones
        const instructionsY = 320;
        const lineHeight = 30;

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '18px monospace';

        const instructions = [
            'HOW TO PLAY:',
            '',
            '← →  Move left/right',
            'SPACE  Shoot',
            'P  Pause',
            'ESC  Return to menu',
            '',
            'DESTROY ENEMIES AND SURVIVE!',
            'COLLECT POWER-UPS FOR ABILITIES'
        ];

        instructions.forEach((line, index) => {
            ctx.fillText(line, CONFIG.CANVAS.WIDTH / 2, instructionsY + index * lineHeight);
        });

        // Power-ups info
        const powerUpY = 540;
        ctx.font = '14px monospace';
        ctx.fillStyle = '#FFD700';
        ctx.fillText('3 = Triple Shot', CONFIG.CANVAS.WIDTH / 2 - 180, powerUpY);
        ctx.fillStyle = '#00FF00';
        ctx.fillText('S = Speed Boost', CONFIG.CANVAS.WIDTH / 2, powerUpY);
        ctx.fillStyle = '#00BFFF';
        ctx.fillText('H = Shield', CONFIG.CANVAS.WIDTH / 2 + 180, powerUpY);

        // Botón de inicio con parpadeo
        const startBlink = Math.floor(this.animationTimer / 500) % 2 === 0;
        if (startBlink) {
            ctx.fillStyle = '#00FF00';
            ctx.font = 'bold 24px monospace';
            ctx.fillText('PRESS SPACE TO START', CONFIG.CANVAS.WIDTH / 2, 575);
        }

        // Créditos
        ctx.fillStyle = '#666666';
        ctx.font = '12px monospace';
        ctx.fillText('Created with ♥ by Claude Code', CONFIG.CANVAS.WIDTH / 2, CONFIG.CANVAS.HEIGHT - 10);
    }
}
