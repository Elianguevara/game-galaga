/**
 * ScoreSystem.js
 *
 * Sistema de puntuación del juego.
 * Maneja el score, multiplicadores, high score y estadísticas.
 *
 * Responsabilidad: Gestionar todo lo relacionado con la puntuación
 */

import CONFIG from '../config.js';

export default class ScoreSystem {
    constructor() {
        // Puntuación
        this.score = 0;
        this.highScore = this.loadHighScore();

        // Multiplicador
        this.multiplier = 1;
        this.maxMultiplier = CONFIG.SCORE.MAX_MULTIPLIER;
        this.multiplierTimer = 0;
        this.multiplierTimeout = CONFIG.SCORE.MULTIPLIER_TIMEOUT;

        // Estadísticas
        this.kills = 0;
        this.consecutiveKills = 0;
        this.shotsfired = 0;
        this.shotsHit = 0;
    }

    /**
     * Actualiza el sistema de puntuación
     * @param {number} deltaTime
     */
    update(deltaTime) {
        // Actualizar timer del multiplicador
        if (this.multiplier > 1) {
            this.multiplierTimer += deltaTime;

            if (this.multiplierTimer >= this.multiplierTimeout) {
                this.resetMultiplier();
            }
        }
    }

    /**
     * Añade puntos al score
     * @param {number} points - Puntos base
     * @param {boolean} useMultiplier - Si debe aplicar el multiplicador
     */
    addPoints(points, useMultiplier = true) {
        const finalPoints = useMultiplier ? Math.floor(points * this.multiplier) : points;
        this.score += finalPoints;

        // Actualizar high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
        }
    }

    /**
     * Registra un kill de enemigo
     * @param {number} points - Puntos otorgados por el enemigo
     */
    addKill(points) {
        this.kills++;
        this.consecutiveKills++;
        this.shotsHit++;

        // Incrementar multiplicador
        this.incrementMultiplier();

        // Añadir puntos
        this.addPoints(points, true);

        // Resetear timer del multiplicador
        this.multiplierTimer = 0;
    }

    /**
     * Incrementa el multiplicador de kills consecutivos
     */
    incrementMultiplier() {
        if (this.multiplier < this.maxMultiplier) {
            this.multiplier = Math.min(
                this.multiplier + CONFIG.SCORE.KILL_MULTIPLIER - 1,
                this.maxMultiplier
            );
        }
    }

    /**
     * Resetea el multiplicador
     */
    resetMultiplier() {
        this.multiplier = 1;
        this.consecutiveKills = 0;
        this.multiplierTimer = 0;
    }

    /**
     * Registra un disparo realizado
     */
    addShotFired() {
        this.shotsfired++;
    }

    /**
     * Calcula la precisión de disparos
     * @returns {number} - Porcentaje de precisión (0-100)
     */
    getAccuracy() {
        if (this.shotsRealized === 0) return 0;
        return Math.floor((this.shotsHit / this.shotsRealized) * 100);
    }

    /**
     * Obtiene el score actual
     * @returns {number}
     */
    getScore() {
        return this.score;
    }

    /**
     * Obtiene el high score
     * @returns {number}
     */
    getHighScore() {
        return this.highScore;
    }

    /**
     * Obtiene el multiplicador actual
     * @returns {number}
     */
    getMultiplier() {
        return this.multiplier;
    }

    /**
     * Obtiene todas las estadísticas
     * @returns {Object}
     */
    getStats() {
        return {
            score: this.score,
            highScore: this.highScore,
            kills: this.kills,
            consecutiveKills: this.consecutiveKills,
            multiplier: this.multiplier,
            accuracy: this.getAccuracy()
        };
    }

    /**
     * Carga el high score desde localStorage
     * @returns {number}
     */
    loadHighScore() {
        try {
            const saved = localStorage.getItem('galaga_highscore');
            return saved ? parseInt(saved, 10) : 0;
        } catch (e) {
            return 0;
        }
    }

    /**
     * Guarda el high score en localStorage
     */
    saveHighScore() {
        try {
            localStorage.setItem('galaga_highscore', this.highScore.toString());
        } catch (e) {
            console.warn('Could not save high score:', e);
        }
    }

    /**
     * Reinicia el score (mantiene high score)
     */
    reset() {
        this.score = 0;
        this.multiplier = 1;
        this.multiplierTimer = 0;
        this.kills = 0;
        this.consecutiveKills = 0;
        this.shotsRealized = 0;
        this.shotsHit = 0;
    }

    /**
     * Formatea el score para mostrar (con ceros a la izquierda)
     * @param {number} score
     * @param {number} digits - Número de dígitos
     * @returns {string}
     */
    static formatScore(score, digits = 8) {
        return score.toString().padStart(digits, '0');
    }
}
