/**
 * SpawnSystem.js
 *
 * Sistema de generación de enemigos.
 * Maneja la creación de oleadas y la aparición de enemigos en patrones.
 *
 * Responsabilidad: Gestionar el spawn de enemigos y oleadas
 */

import CONFIG from '../config.js';
import BasicEnemy from '../entities/BasicEnemy.js';
import ZigzagEnemy from '../entities/ZigzagEnemy.js';
import FastEnemy from '../entities/FastEnemy.js';
import Boss from '../entities/Boss.js';

export default class SpawnSystem {
    constructor() {
        // Estado del sistema
        this.currentWave = 0;
        this.enemiesInWave = 0;
        this.enemiesSpawned = 0;
        this.spawnTimer = 0;
        this.waveDelay = CONFIG.SPAWN.WAVE_DELAY;
        this.isSpawningWave = false;
        this.waitingForNextWave = false;

        // Configuración
        this.spawnInterval = CONFIG.SPAWN.SPAWN_INTERVAL;
        this.maxEnemiesOnScreen = CONFIG.SPAWN.MAX_ENEMIES_ON_SCREEN;
    }

    /**
     * Actualiza el sistema de spawn
     * @param {number} deltaTime
     * @param {Array} enemies - Array de enemigos activos
     * @param {number} level - Nivel actual del juego
     * @returns {Enemy|null} - Enemigo generado o null
     */
    update(deltaTime, enemies, level) {
        // Si estamos esperando la siguiente oleada
        if (this.waitingForNextWave) {
            this.spawnTimer += deltaTime;

            if (this.spawnTimer >= this.waveDelay) {
                this.spawnTimer = 0;
                this.waitingForNextWave = false;
                this.startNewWave(level);
            }

            return null;
        }

        // Si estamos generando oleada
        if (this.isSpawningWave) {
            this.spawnTimer += deltaTime;

            // Verificar si podemos generar un enemigo
            if (this.spawnTimer >= this.spawnInterval &&
                this.enemiesSpawned < this.enemiesInWave &&
                enemies.length < this.maxEnemiesOnScreen) {

                this.spawnTimer = 0;
                this.enemiesSpawned++;

                return this.spawnEnemy(level);
            }

            // Si ya se generaron todos los enemigos de la oleada
            if (this.enemiesSpawned >= this.enemiesInWave) {
                this.isSpawningWave = false;
            }
        } else {
            // Si no hay enemigos activos y no estamos generando, iniciar nueva oleada
            if (enemies.length === 0) {
                this.waitingForNextWave = true;
                this.spawnTimer = 0;
            }
        }

        return null;
    }

    /**
     * Inicia una nueva oleada de enemigos
     * @param {number} level - Nivel actual
     */
    startNewWave(level) {
        this.currentWave++;
        this.enemiesInWave = this.calculateWaveSize(level);
        this.enemiesSpawned = 0;
        this.isSpawningWave = true;

        console.log(`Starting wave ${this.currentWave} with ${this.enemiesInWave} enemies`);
    }

    /**
     * Calcula el tamaño de la oleada según el nivel
     * @param {number} level
     * @returns {number}
     */
    calculateWaveSize(level) {
        return CONFIG.SPAWN.INITIAL_WAVE_SIZE + (level - 1) * CONFIG.SPAWN.WAVE_INCREMENT;
    }

    /**
     * Genera un enemigo
     * @param {number} level - Nivel actual para ajustar dificultad
     * @returns {Enemy}
     */
    spawnEnemy(level) {
        const x = this.getRandomSpawnX();
        const y = CONFIG.ENEMY.SPAWN_Y;

        // Determinar tipo de enemigo basado en el nivel y probabilidades
        const enemyType = this.determineEnemyType(level);
        let enemy;

        switch (enemyType) {
            case 'fast':
                enemy = new FastEnemy(x, y);
                break;
            case 'zigzag':
                enemy = new ZigzagEnemy(x, y);
                break;
            case 'basic':
            default:
                enemy = new BasicEnemy(x, y);
                break;
        }

        // Aplicar multiplicador de velocidad según el nivel
        const speedMultiplier = this.getSpeedMultiplier(level);
        enemy.setSpeedMultiplier(speedMultiplier);

        return enemy;
    }

    /**
     * Genera un boss
     * @param {number} level
     * @returns {Boss}
     */
    spawnBoss(level) {
        const x = CONFIG.CANVAS.WIDTH / 2 - CONFIG.BOSS.WIDTH / 2;
        const y = CONFIG.ENEMY.SPAWN_Y;

        const boss = new Boss(x, y);

        // El boss se hace más fuerte con los niveles
        boss.health = CONFIG.BOSS.HEALTH + (level - CONFIG.LEVEL.BOSS_INTERVAL) * 20;
        boss.maxHealth = boss.health;

        return boss;
    }

    /**
     * Determina qué tipo de enemigo generar
     * @param {number} level
     * @returns {string}
     */
    determineEnemyType(level) {
        const rand = Math.random();

        // A medida que sube el nivel, más probabilidad de enemigos difíciles
        if (level >= 10) {
            if (rand < 0.3) return 'fast';
            if (rand < 0.6) return 'zigzag';
            return 'basic';
        } else if (level >= 5) {
            if (rand < 0.2) return 'fast';
            if (rand < 0.5) return 'zigzag';
            return 'basic';
        } else if (level >= 3) {
            if (rand < 0.1) return 'fast';
            if (rand < 0.4) return 'zigzag';
            return 'basic';
        } else {
            if (rand < 0.3) return 'zigzag';
            return 'basic';
        }
    }

    /**
     * Obtiene una posición X aleatoria para el spawn
     * @returns {number}
     */
    getRandomSpawnX() {
        const margin = 50;
        const maxX = CONFIG.CANVAS.WIDTH - margin * 2;
        return margin + Math.random() * maxX;
    }

    /**
     * Calcula el multiplicador de velocidad según el nivel
     * @param {number} level
     * @returns {number}
     */
    getSpeedMultiplier(level) {
        const multiplier = 1 + (level - 1) * CONFIG.LEVEL.SPEED_INCREMENT;
        return Math.min(multiplier, CONFIG.LEVEL.MAX_SPEED_MULTIPLIER);
    }

    /**
     * Verifica si debe aparecer un boss en este nivel
     * @param {number} level
     * @returns {boolean}
     */
    shouldSpawnBoss(level) {
        return level > 0 && level % CONFIG.LEVEL.BOSS_INTERVAL === 0;
    }

    /**
     * Reinicia el sistema de spawn
     */
    reset() {
        this.currentWave = 0;
        this.enemiesInWave = 0;
        this.enemiesSpawned = 0;
        this.spawnTimer = 0;
        this.isSpawningWave = false;
        this.waitingForNextWave = false;
    }

    /**
     * Obtiene información de la oleada actual
     * @returns {Object}
     */
    getWaveInfo() {
        return {
            wave: this.currentWave,
            enemiesSpawned: this.enemiesSpawned,
            totalEnemies: this.enemiesInWave,
            isSpawning: this.isSpawningWave
        };
    }
}
