/**
 * GameScene.js
 *
 * Escena principal del juego donde ocurre toda la acción.
 * Maneja jugador, enemigos, balas, colisiones, puntuación y progresión.
 *
 * Responsabilidad: Orquestar toda la lógica del juego en tiempo real
 */

import Scene from './Scene.js';
import CONFIG from '../config.js';
import inputManager from '../core/InputManager.js';
import audioManager from '../core/AudioManager.js';
import collisionManager from '../core/CollisionManager.js';
import sceneManager from '../core/SceneManager.js';

import Player from '../entities/Player.js';
import Bullet from '../entities/Bullet.js';
import EnemyBullet from '../entities/EnemyBullet.js';
import PowerUp from '../entities/PowerUp.js';

import SpawnSystem from '../systems/SpawnSystem.js';
import ScoreSystem from '../systems/ScoreSystem.js';
import LevelSystem from '../systems/LevelSystem.js';

import HUD from '../ui/HUD.js';
import ParallaxBackground from '../ui/ParallaxBackground.js';

export default class GameScene extends Scene {
    constructor() {
        super();

        // Entidades
        this.player = null;
        this.enemies = [];
        this.playerBullets = [];
        this.enemyBullets = [];
        this.powerUps = [];
        this.particles = []; // Para efectos visuales

        // Sistemas
        this.spawnSystem = new SpawnSystem();
        this.scoreSystem = new ScoreSystem();
        this.levelSystem = new LevelSystem();

        // UI
        this.hud = new HUD();
        this.background = new ParallaxBackground();

        // Estado del juego
        this.paused = false;
        this.gameOver = false;
        this.bossActive = false;

        // Transición de nivel
        this.levelTransition = false;
        this.levelTransitionTimer = 0;
        this.levelTransitionDuration = 3000;
    }

    /**
     * Entrada a la escena
     */
    enter(data = {}) {
        super.enter(data);

        this.reset();
        audioManager.playMusic();
    }

    /**
     * Salida de la escena
     */
    exit() {
        super.exit();
        audioManager.stopMusic();
    }

    /**
     * Reinicia el juego
     */
    reset() {
        // Crear jugador
        this.player = new Player(
            CONFIG.CANVAS.WIDTH / 2 - CONFIG.PLAYER.WIDTH / 2,
            CONFIG.PLAYER.INITIAL_Y
        );

        // Configurar callback de disparo del jugador
        this.player.onShoot = (offsetX) => {
            this.createPlayerBullet(offsetX);
        };

        // Limpiar arrays
        this.enemies = [];
        this.playerBullets = [];
        this.enemyBullets = [];
        this.powerUps = [];
        this.particles = [];

        // Reiniciar sistemas
        this.spawnSystem.reset();
        this.scoreSystem.reset();
        this.levelSystem.reset();

        // Reiniciar estado
        this.paused = false;
        this.gameOver = false;
        this.bossActive = false;
        this.levelTransition = false;
    }

    /**
     * Actualiza la escena del juego
     * @param {number} deltaTime
     */
    update(deltaTime) {
        if (!this.active || this.gameOver) return;

        // Manejar pausa
        if (inputManager.isKeyJustPressed('KeyP')) {
            this.togglePause();
        }

        // Volver al menú
        if (inputManager.isKeyJustPressed('Escape')) {
            sceneManager.changeScene('menu');
            return;
        }

        if (this.paused) return;

        // Actualizar background
        this.background.update(deltaTime);

        // Actualizar transición de nivel
        if (this.levelTransition) {
            this.updateLevelTransition(deltaTime);
            return;
        }

        // Actualizar sistemas
        this.scoreSystem.update(deltaTime);

        // Actualizar jugador
        if (this.player) {
            this.player.update(deltaTime);
        }

        // Actualizar balas del jugador
        this.updatePlayerBullets(deltaTime);

        // Actualizar balas enemigas
        this.updateEnemyBullets(deltaTime);

        // Actualizar enemigos
        this.updateEnemies(deltaTime);

        // Actualizar power-ups
        this.updatePowerUps(deltaTime);

        // Actualizar spawn de enemigos
        this.updateSpawnSystem(deltaTime);

        // Verificar colisiones
        this.checkCollisions();

        // Verificar progresión de nivel
        this.checkLevelProgression();

        // Actualizar HUD
        this.hud.update(this.scoreSystem, this.levelSystem, this.player);
    }

    /**
     * Actualiza las balas del jugador
     * @param {number} deltaTime
     */
    updatePlayerBullets(deltaTime) {
        for (let i = this.playerBullets.length - 1; i >= 0; i--) {
            const bullet = this.playerBullets[i];
            bullet.update(deltaTime);

            if (bullet.markedForDeletion) {
                this.playerBullets.splice(i, 1);
            }
        }
    }

    /**
     * Actualiza las balas enemigas
     * @param {number} deltaTime
     */
    updateEnemyBullets(deltaTime) {
        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
            const bullet = this.enemyBullets[i];
            bullet.update(deltaTime);

            if (bullet.markedForDeletion) {
                this.enemyBullets.splice(i, 1);
            }
        }
    }

    /**
     * Actualiza los enemigos
     * @param {number} deltaTime
     */
    updateEnemies(deltaTime) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(deltaTime);

            if (enemy.markedForDeletion) {
                this.enemies.splice(i, 1);
            }
        }
    }

    /**
     * Actualiza los power-ups
     * @param {number} deltaTime
     */
    updatePowerUps(deltaTime) {
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            powerUp.update(deltaTime);

            if (powerUp.markedForDeletion) {
                this.powerUps.splice(i, 1);
            }
        }
    }

    /**
     * Actualiza el sistema de spawn
     * @param {number} deltaTime
     */
    updateSpawnSystem(deltaTime) {
        // No generar enemigos durante transición de nivel
        if (this.levelTransition) return;

        // Si es nivel de boss y ya hay un boss, no hacer spawn
        if (this.bossActive) return;

        // Si es nivel de boss y no hay boss, crear uno
        if (this.levelSystem.isBossLevel && !this.bossActive) {
            this.spawnBoss();
            return;
        }

        // Spawn normal de enemigos
        const newEnemy = this.spawnSystem.update(deltaTime, this.enemies, this.levelSystem.getCurrentLevel());

        if (newEnemy) {
            this.addEnemy(newEnemy);
        }
    }

    /**
     * Genera un boss
     */
    spawnBoss() {
        const boss = this.spawnSystem.spawnBoss(this.levelSystem.getCurrentLevel());
        this.addEnemy(boss);
        this.bossActive = true;
    }

    /**
     * Añade un enemigo al juego
     * @param {Enemy} enemy
     */
    addEnemy(enemy) {
        // Configurar callbacks
        enemy.onShoot = (enemyRef, x, y, angleOffset = 0) => {
            this.createEnemyBullet(x || enemyRef.x + enemyRef.width / 2, y || enemyRef.y + enemyRef.height);
        };

        enemy.onDeath = (enemyRef) => {
            this.onEnemyKilled(enemyRef);
        };

        this.enemies.push(enemy);
    }

    /**
     * Crea una bala del jugador
     * @param {number} offsetX
     */
    createPlayerBullet(offsetX) {
        const bullet = new Bullet(
            this.player.x + this.player.width / 2 - CONFIG.BULLET.WIDTH / 2,
            this.player.y,
            offsetX
        );

        this.playerBullets.push(bullet);
        this.scoreSystem.addShotFired();
    }

    /**
     * Crea una bala enemiga
     * @param {number} x
     * @param {number} y
     */
    createEnemyBullet(x, y) {
        const bullet = new EnemyBullet(
            x - CONFIG.ENEMY_BULLET.WIDTH / 2,
            y,
            this.player ? this.player.x + this.player.width / 2 : null,
            this.player ? this.player.y + this.player.height / 2 : null
        );

        this.enemyBullets.push(bullet);
    }

    /**
     * Verifica todas las colisiones
     */
    checkCollisions() {
        // Balas del jugador vs enemigos
        for (const bullet of this.playerBullets) {
            if (!bullet.active) continue;

            for (const enemy of this.enemies) {
                if (!enemy.active) continue;

                if (collisionManager.checkCollision(bullet, enemy)) {
                    bullet.destroy();
                    const destroyed = enemy.takeDamage(bullet.getDamage());

                    if (!destroyed) {
                        audioManager.playSound('hit');
                    }

                    break;
                }
            }
        }

        // Balas enemigas vs jugador
        if (this.player && this.player.active) {
            for (const bullet of this.enemyBullets) {
                if (!bullet.active) continue;

                if (collisionManager.checkCollision(bullet, this.player)) {
                    bullet.destroy();
                    this.player.takeDamage(bullet.getDamage());

                    if (!this.player.active) {
                        this.onPlayerDeath();
                    }

                    break;
                }
            }

            // Enemigos vs jugador (colisión directa)
            for (const enemy of this.enemies) {
                if (!enemy.active) continue;

                if (collisionManager.checkCollision(enemy, this.player)) {
                    enemy.destroy();
                    this.player.takeDamage(1);

                    if (!this.player.active) {
                        this.onPlayerDeath();
                    }

                    break;
                }
            }

            // Power-ups vs jugador
            for (const powerUp of this.powerUps) {
                if (!powerUp.active) continue;

                if (collisionManager.checkCollision(powerUp, this.player)) {
                    powerUp.applyEffect(this.player);
                }
            }
        }
    }

    /**
     * Maneja la muerte de un enemigo
     * @param {Enemy} enemy
     */
    onEnemyKilled(enemy) {
        // Añadir puntos
        this.scoreSystem.addKill(enemy.getPoints());

        // Si es un boss
        if (enemy.constructor.name === 'Boss') {
            this.bossActive = false;
            this.levelSystem.defeatBoss();
        }

        // Posibilidad de soltar power-up
        if (Math.random() < CONFIG.POWERUP.SPAWN_CHANCE) {
            const powerUp = PowerUp.createRandom(
                enemy.x + enemy.width / 2 - CONFIG.POWERUP.WIDTH / 2,
                enemy.y
            );
            this.powerUps.push(powerUp);
        }
    }

    /**
     * Maneja la muerte del jugador
     */
    onPlayerDeath() {
        this.gameOver = true;
        audioManager.playSound('explosion');

        // Transición a game over después de un delay
        setTimeout(() => {
            sceneManager.changeScene('gameover', {
                score: this.scoreSystem.getScore(),
                level: this.levelSystem.getCurrentLevel(),
                stats: this.scoreSystem.getStats()
            });
        }, 2000);
    }

    /**
     * Verifica la progresión de nivel
     */
    checkLevelProgression() {
        // Si no hay enemigos y el spawn system no está generando
        if (this.enemies.length === 0 && !this.spawnSystem.isSpawningWave && !this.levelTransition) {
            this.startLevelTransition();
        }
    }

    /**
     * Inicia la transición de nivel
     */
    startLevelTransition() {
        this.levelTransition = true;
        this.levelTransitionTimer = 0;
        this.levelSystem.completeLevel();
    }

    /**
     * Actualiza la transición de nivel
     * @param {number} deltaTime
     */
    updateLevelTransition(deltaTime) {
        this.levelTransitionTimer += deltaTime;

        if (this.levelTransitionTimer >= this.levelTransitionDuration) {
            this.levelTransition = false;
            this.levelSystem.nextLevel();
            this.spawnSystem.reset();
        }
    }

    /**
     * Alterna el estado de pausa
     */
    togglePause() {
        this.paused = !this.paused;
    }

    /**
     * Renderiza la escena del juego
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (!this.active) return;

        // Limpiar canvas
        ctx.fillStyle = CONFIG.CANVAS.BACKGROUND_COLOR;
        ctx.fillRect(0, 0, CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.HEIGHT);

        // Renderizar background
        this.background.render(ctx);

        // Renderizar power-ups
        for (const powerUp of this.powerUps) {
            powerUp.render(ctx);
        }

        // Renderizar enemigos
        for (const enemy of this.enemies) {
            enemy.render(ctx);
        }

        // Renderizar balas enemigas
        for (const bullet of this.enemyBullets) {
            bullet.render(ctx);
        }

        // Renderizar jugador
        if (this.player) {
            this.player.render(ctx);
        }

        // Renderizar balas del jugador
        for (const bullet of this.playerBullets) {
            bullet.render(ctx);
        }

        // Renderizar HUD
        this.hud.renderComplete(ctx, this.scoreSystem, this.levelSystem, this.player);

        // Renderizar transición de nivel
        if (this.levelTransition) {
            this.renderLevelTransition(ctx);
        }

        // Renderizar pausa
        if (this.paused) {
            this.renderPause(ctx);
        }
    }

    /**
     * Renderiza la pantalla de transición de nivel
     * @param {CanvasRenderingContext2D} ctx
     */
    renderLevelTransition(ctx) {
        ctx.save();

        // Overlay semi-transparente
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.HEIGHT);

        // Texto de nivel completado
        ctx.fillStyle = '#00FF00';
        ctx.font = 'bold 48px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('LEVEL COMPLETE!', CONFIG.CANVAS.WIDTH / 2, CONFIG.CANVAS.HEIGHT / 2 - 50);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 32px monospace';
        ctx.fillText(
            `Next: Level ${this.levelSystem.getCurrentLevel() + 1}`,
            CONFIG.CANVAS.WIDTH / 2,
            CONFIG.CANVAS.HEIGHT / 2 + 20
        );

        ctx.restore();
    }

    /**
     * Renderiza la pantalla de pausa
     * @param {CanvasRenderingContext2D} ctx
     */
    renderPause(ctx) {
        ctx.save();

        // Overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.HEIGHT);

        // Texto
        ctx.fillStyle = '#FFFF00';
        ctx.font = 'bold 64px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', CONFIG.CANVAS.WIDTH / 2, CONFIG.CANVAS.HEIGHT / 2);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px monospace';
        ctx.fillText('Press P to resume', CONFIG.CANVAS.WIDTH / 2, CONFIG.CANVAS.HEIGHT / 2 + 50);

        ctx.restore();
    }
}
