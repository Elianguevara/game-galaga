/**
 * game.js
 *
 * Clase principal del juego.
 * Maneja el game loop, inicialización y coordinación de todos los sistemas.
 *
 * Patrón: Singleton, Game Loop
 * Responsabilidad: Coordinar el ciclo de vida completo del juego
 */

import CONFIG from './config.js';
import inputManager from './core/InputManager.js';
import audioManager from './core/AudioManager.js';
import assetManager from './core/AssetManager.js';
import sceneManager from './core/SceneManager.js';

import MenuScene from './scenes/MenuScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';

export default class Game {
    constructor(canvasId) {
        // Canvas y contexto
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Verificar que el canvas existe
        if (!this.canvas) {
            throw new Error(`Canvas with id "${canvasId}" not found`);
        }

        // Configurar tamaño del canvas
        this.canvas.width = CONFIG.CANVAS.WIDTH;
        this.canvas.height = CONFIG.CANVAS.HEIGHT;

        // Game loop
        this.lastFrameTime = 0;
        this.running = false;
        this.frameId = null;

        // FPS
        this.fps = 0;
        this.frameCount = 0;
        this.fpsTimer = 0;

        // Estado
        this.initialized = false;
    }

    /**
     * Inicializa el juego
     */
    async init() {
        console.log('Initializing Galaga...');

        try {
            // Cargar assets
            await assetManager.loadAssets();

            // Registrar escenas
            sceneManager.registerScene('menu', new MenuScene());
            sceneManager.registerScene('game', new GameScene());
            sceneManager.registerScene('gameover', new GameOverScene());

            // Iniciar en el menú
            sceneManager.changeScene('menu');

            this.initialized = true;
            console.log('Game initialized successfully!');

            return true;
        } catch (error) {
            console.error('Failed to initialize game:', error);
            return false;
        }
    }

    /**
     * Inicia el game loop
     */
    start() {
        if (!this.initialized) {
            console.error('Game not initialized! Call init() first.');
            return;
        }

        if (this.running) {
            console.warn('Game is already running');
            return;
        }

        this.running = true;
        this.lastFrameTime = performance.now();

        console.log('Game started!');

        // Iniciar el loop
        this.loop();
    }

    /**
     * Detiene el game loop
     */
    stop() {
        this.running = false;

        if (this.frameId) {
            cancelAnimationFrame(this.frameId);
            this.frameId = null;
        }

        console.log('Game stopped');
    }

    /**
     * Game loop principal
     * @param {number} currentTime - Timestamp actual
     */
    loop(currentTime = 0) {
        if (!this.running) return;

        // Calcular delta time
        const deltaTime = Math.min(currentTime - this.lastFrameTime, CONFIG.FPS.DELTA_TIME_MAX);
        this.lastFrameTime = currentTime;

        // Actualizar FPS
        this.updateFPS(deltaTime);

        // Actualizar juego
        this.update(deltaTime);

        // Renderizar
        this.render();

        // Actualizar input manager (al final del frame)
        inputManager.update();

        // Siguiente frame
        this.frameId = requestAnimationFrame((time) => this.loop(time));
    }

    /**
     * Actualiza el estado del juego
     * @param {number} deltaTime
     */
    update(deltaTime) {
        // Actualizar la escena actual
        sceneManager.update(deltaTime);
    }

    /**
     * Renderiza el juego
     */
    render() {
        // Limpiar canvas
        this.ctx.fillStyle = CONFIG.CANVAS.BACKGROUND_COLOR;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Renderizar la escena actual
        sceneManager.render(this.ctx);

        // Renderizar FPS (opcional, solo para debug)
        // this.renderFPS();
    }

    /**
     * Actualiza el contador de FPS
     * @param {number} deltaTime
     */
    updateFPS(deltaTime) {
        this.frameCount++;
        this.fpsTimer += deltaTime;

        if (this.fpsTimer >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsTimer = 0;
        }
    }

    /**
     * Renderiza el contador de FPS (debug)
     */
    renderFPS() {
        this.ctx.save();

        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(CONFIG.CANVAS.WIDTH - 80, 0, 80, 30);

        this.ctx.fillStyle = this.fps >= 55 ? '#00FF00' : this.fps >= 30 ? '#FFFF00' : '#FF0000';
        this.ctx.font = 'bold 16px monospace';
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`FPS: ${this.fps}`, CONFIG.CANVAS.WIDTH - 10, 20);

        this.ctx.restore();
    }

    /**
     * Obtiene el canvas del juego
     * @returns {HTMLCanvasElement}
     */
    getCanvas() {
        return this.canvas;
    }

    /**
     * Obtiene el contexto del canvas
     * @returns {CanvasRenderingContext2D}
     */
    getContext() {
        return this.ctx;
    }

    /**
     * Verifica si el juego está corriendo
     * @returns {boolean}
     */
    isRunning() {
        return this.running;
    }

    /**
     * Obtiene el FPS actual
     * @returns {number}
     */
    getFPS() {
        return this.fps;
    }
}
