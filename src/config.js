/**
 * config.js
 *
 * Archivo central de configuración del juego.
 * Contiene todas las constantes y parámetros del juego para facilitar
 * el balanceo y ajustes sin modificar código lógico.
 */

export const CONFIG = {
    // Configuración del Canvas
    CANVAS: {
        WIDTH: 800,
        HEIGHT: 600,
        BACKGROUND_COLOR: '#000011'
    },

    // Configuración del jugador
    PLAYER: {
        WIDTH: 40,
        HEIGHT: 40,
        SPEED: 5,
        INITIAL_LIVES: 3,
        MAX_LIVES: 5,
        SHOOT_COOLDOWN: 250, // milisegundos
        INVULNERABILITY_TIME: 2000, // milisegundos después de recibir daño
        COLOR: '#00FF00',
        INITIAL_Y: 520
    },

    // Configuración de balas del jugador
    BULLET: {
        WIDTH: 4,
        HEIGHT: 15,
        SPEED: 8,
        COLOR: '#FFFF00',
        DAMAGE: 1
    },

    // Configuración de balas enemigas
    ENEMY_BULLET: {
        WIDTH: 4,
        HEIGHT: 12,
        SPEED: 4,
        COLOR: '#FF0000',
        DAMAGE: 1
    },

    // Configuración de enemigos base
    ENEMY: {
        BASE_SPEED: 1,
        SHOOT_CHANCE: 0.001, // Probabilidad por frame de disparar
        SPAWN_Y: -50
    },

    // Configuración de enemigo básico
    BASIC_ENEMY: {
        WIDTH: 35,
        HEIGHT: 35,
        HEALTH: 1,
        SPEED: 1.5,
        POINTS: 100,
        COLOR: '#FF00FF'
    },

    // Configuración de enemigo zigzag
    ZIGZAG_ENEMY: {
        WIDTH: 35,
        HEIGHT: 35,
        HEALTH: 2,
        SPEED: 2,
        POINTS: 150,
        COLOR: '#00FFFF',
        AMPLITUDE: 50, // Amplitud del zigzag
        FREQUENCY: 0.05 // Frecuencia del zigzag
    },

    // Configuración de enemigo rápido
    FAST_ENEMY: {
        WIDTH: 30,
        HEIGHT: 30,
        HEALTH: 1,
        SPEED: 4,
        POINTS: 200,
        COLOR: '#FFA500'
    },

    // Configuración de Boss
    BOSS: {
        WIDTH: 80,
        HEIGHT: 80,
        HEALTH: 50,
        SPEED: 2,
        POINTS: 5000,
        COLOR: '#FF0000',
        SHOOT_COOLDOWN: 1000,
        PATTERN_CHANGE_TIME: 3000 // Cambia patrón cada 3 segundos
    },

    // Configuración de Power-ups
    POWERUP: {
        WIDTH: 25,
        HEIGHT: 25,
        SPEED: 2,
        SPAWN_CHANCE: 0.15, // 15% de probabilidad al matar un enemigo
        DURATION: 10000, // Duración del efecto en milisegundos
        TYPES: {
            TRIPLE_SHOT: {
                COLOR: '#FFD700',
                SYMBOL: '3'
            },
            SPEED_UP: {
                COLOR: '#00FF00',
                SYMBOL: 'S'
            },
            SHIELD: {
                COLOR: '#00BFFF',
                SYMBOL: 'H'
            }
        }
    },

    // Configuración del sistema de oleadas
    SPAWN: {
        INITIAL_WAVE_SIZE: 8,
        WAVE_INCREMENT: 2,
        WAVE_DELAY: 3000, // Tiempo entre oleadas
        SPAWN_INTERVAL: 500, // Tiempo entre spawns de enemigos
        MAX_ENEMIES_ON_SCREEN: 15
    },

    // Configuración del sistema de niveles
    LEVEL: {
        BOSS_INTERVAL: 5, // Boss cada 5 niveles
        SPEED_INCREMENT: 0.2, // Incremento de velocidad por nivel
        MAX_SPEED_MULTIPLIER: 3 // Máximo multiplicador de velocidad
    },

    // Configuración del sistema de puntuación
    SCORE: {
        KILL_MULTIPLIER: 1.1, // Multiplicador por kills consecutivos
        MAX_MULTIPLIER: 5,
        MULTIPLIER_TIMEOUT: 3000 // Tiempo sin kills para resetear multiplicador
    },

    // Configuración de audio
    AUDIO: {
        MASTER_VOLUME: 0.5,
        SFX_VOLUME: 0.7,
        MUSIC_VOLUME: 0.4
    },

    // Configuración de parallax background
    PARALLAX: {
        LAYERS: 3,
        SPEED_MULTIPLIER: [0.2, 0.5, 0.8],
        STAR_COUNT: [50, 30, 20],
        STAR_COLORS: ['#FFFFFF', '#AAAAFF', '#FFAAAA']
    },

    // Configuración de FPS
    FPS: {
        TARGET: 60,
        DELTA_TIME_MAX: 100 // Máximo delta time para evitar grandes saltos
    }
};

export default CONFIG;
