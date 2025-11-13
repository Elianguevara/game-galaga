/**
 * AudioManager.js
 *
 * Gestor centralizado de audio del juego.
 * Maneja efectos de sonido y música de fondo usando Web Audio API y Audio HTML5.
 *
 * Patrón: Singleton
 * Responsabilidad: Cargar, reproducir y controlar todo el audio del juego
 */

import CONFIG from '../config.js';

class AudioManager {
    constructor() {
        if (AudioManager.instance) {
            return AudioManager.instance;
        }
        AudioManager.instance = this;

        this.sounds = new Map();
        this.music = null;
        this.muted = false;

        // Volúmenes
        this.masterVolume = CONFIG.AUDIO.MASTER_VOLUME;
        this.sfxVolume = CONFIG.AUDIO.SFX_VOLUME;
        this.musicVolume = CONFIG.AUDIO.MUSIC_VOLUME;

        this.initPlaceholderSounds();
    }

    /**
     * Inicializa sonidos placeholder usando Web Audio API
     * En un proyecto real, aquí se cargarían archivos de audio
     */
    initPlaceholderSounds() {
        // Crear contexto de audio
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // Sonidos placeholder generados proceduralmente
        this.soundGenerators = {
            shoot: () => this.generateShootSound(),
            explosion: () => this.generateExplosionSound(),
            hit: () => this.generateHitSound(),
            powerup: () => this.generatePowerUpSound(),
            levelup: () => this.generateLevelUpSound()
        };
    }

    /**
     * Genera sonido de disparo usando osciladores
     */
    generateShootSound() {
        if (this.muted) return;

        const ctx = this.audioContext;
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.frequency.setValueAtTime(400, ctx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);

        gainNode.gain.setValueAtTime(this.masterVolume * this.sfxVolume * 0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.1);
    }

    /**
     * Genera sonido de explosión
     */
    generateExplosionSound() {
        if (this.muted) return;

        const ctx = this.audioContext;
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(200, ctx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.3);

        gainNode.gain.setValueAtTime(this.masterVolume * this.sfxVolume * 0.4, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.3);
    }

    /**
     * Genera sonido de impacto/daño
     */
    generateHitSound() {
        if (this.muted) return;

        const ctx = this.audioContext;
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(150, ctx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);

        gainNode.gain.setValueAtTime(this.masterVolume * this.sfxVolume * 0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.15);
    }

    /**
     * Genera sonido de power-up
     */
    generatePowerUpSound() {
        if (this.muted) return;

        const ctx = this.audioContext;
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(400, ctx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.2);

        gainNode.gain.setValueAtTime(this.masterVolume * this.sfxVolume * 0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.2);
    }

    /**
     * Genera sonido de nivel completado
     */
    generateLevelUpSound() {
        if (this.muted) return;

        const ctx = this.audioContext;

        // Secuencia de tres tonos
        const notes = [440, 554, 659]; // A4, C#5, E5
        notes.forEach((freq, i) => {
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            oscillator.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
            gainNode.gain.setValueAtTime(this.masterVolume * this.sfxVolume * 0.2, ctx.currentTime + i * 0.15);
            gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + (i + 1) * 0.15);

            oscillator.start(ctx.currentTime + i * 0.15);
            oscillator.stop(ctx.currentTime + (i + 1) * 0.15);
        });
    }

    /**
     * Reproduce un efecto de sonido
     * @param {string} soundName - Nombre del sonido a reproducir
     */
    playSound(soundName) {
        if (this.muted) return;

        const generator = this.soundGenerators[soundName];
        if (generator) {
            try {
                generator();
            } catch (error) {
                console.warn(`Error playing sound ${soundName}:`, error);
            }
        }
    }

    /**
     * Inicia la música de fondo (loop)
     * Implementación placeholder - en producción cargaría un archivo de audio
     */
    playMusic() {
        if (this.muted) return;
        // Placeholder - en un juego real se cargaría un archivo MP3/OGG
        console.log('Background music playing...');
    }

    /**
     * Detiene la música de fondo
     */
    stopMusic() {
        if (this.music) {
            this.music.pause();
            this.music.currentTime = 0;
        }
    }

    /**
     * Alterna el estado de mute
     */
    toggleMute() {
        this.muted = !this.muted;
        if (this.music) {
            this.music.muted = this.muted;
        }
    }

    /**
     * Establece el volumen master
     * @param {number} volume - Volumen de 0 a 1
     */
    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    }
}

// Crear instancia singleton
const audioManager = new AudioManager();
export default audioManager;
