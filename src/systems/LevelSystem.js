/**
 * LevelSystem.js
 *
 * Sistema de niveles del juego.
 * Maneja la progresión de niveles y dificultad.
 *
 * Responsabilidad: Gestionar la progresión y dificultad del juego
 */

import CONFIG from '../config.js';
import audioManager from '../core/AudioManager.js';

export default class LevelSystem {
    constructor() {
        this.currentLevel = 1;
        this.isBossLevel = false;
        this.bossDefeated = false;
        this.levelCompleted = false;
    }

    /**
     * Avanza al siguiente nivel
     */
    nextLevel() {
        this.currentLevel++;
        this.levelCompleted = false;
        this.bossDefeated = false;

        // Verificar si es nivel de boss
        this.isBossLevel = this.currentLevel % CONFIG.LEVEL.BOSS_INTERVAL === 0;

        // Reproducir sonido de nivel completado
        audioManager.playSound('levelup');

        console.log(`Level ${this.currentLevel} started. Boss level: ${this.isBossLevel}`);
    }

    /**
     * Marca el nivel como completado
     */
    completeLevel() {
        this.levelCompleted = true;
    }

    /**
     * Marca el boss como derrotado
     */
    defeatBoss() {
        this.bossDefeated = true;
        this.levelCompleted = true;
    }

    /**
     * Obtiene el nivel actual
     * @returns {number}
     */
    getCurrentLevel() {
        return this.currentLevel;
    }

    /**
     * Verifica si el nivel actual es nivel de boss
     * @returns {boolean}
     */
    isBossLevel() {
        return this.isBossLevel;
    }

    /**
     * Verifica si el boss fue derrotado
     * @returns {boolean}
     */
    isBossDefeated() {
        return this.bossDefeated;
    }

    /**
     * Verifica si el nivel está completado
     * @returns {boolean}
     */
    isLevelCompleted() {
        return this.levelCompleted;
    }

    /**
     * Obtiene el multiplicador de velocidad para el nivel actual
     * @returns {number}
     */
    getSpeedMultiplier() {
        const multiplier = 1 + (this.currentLevel - 1) * CONFIG.LEVEL.SPEED_INCREMENT;
        return Math.min(multiplier, CONFIG.LEVEL.MAX_SPEED_MULTIPLIER);
    }

    /**
     * Obtiene el nombre/título del nivel
     * @returns {string}
     */
    getLevelTitle() {
        if (this.isBossLevel) {
            const bossNumber = this.currentLevel / CONFIG.LEVEL.BOSS_INTERVAL;
            return `BOSS BATTLE ${bossNumber}`;
        }

        if (this.currentLevel <= 5) {
            return 'BEGINNER SECTOR';
        } else if (this.currentLevel <= 10) {
            return 'INTERMEDIATE SECTOR';
        } else if (this.currentLevel <= 15) {
            return 'ADVANCED SECTOR';
        } else {
            return 'EXPERT SECTOR';
        }
    }

    /**
     * Obtiene la dificultad del nivel (1-10)
     * @returns {number}
     */
    getDifficulty() {
        return Math.min(Math.ceil(this.currentLevel / 2), 10);
    }

    /**
     * Reinicia el sistema de niveles
     */
    reset() {
        this.currentLevel = 1;
        this.isBossLevel = false;
        this.bossDefeated = false;
        this.levelCompleted = false;
    }

    /**
     * Obtiene información completa del nivel
     * @returns {Object}
     */
    getLevelInfo() {
        return {
            level: this.currentLevel,
            title: this.getLevelTitle(),
            isBossLevel: this.isBossLevel,
            bossDefeated: this.bossDefeated,
            completed: this.levelCompleted,
            difficulty: this.getDifficulty(),
            speedMultiplier: this.getSpeedMultiplier()
        };
    }
}
