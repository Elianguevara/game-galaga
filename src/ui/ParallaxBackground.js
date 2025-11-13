/**
 * ParallaxBackground.js
 *
 * Sistema de fondo con efecto parallax de estrellas.
 * Crea sensación de profundidad con múltiples capas de estrellas moviéndose a diferentes velocidades.
 *
 * Responsabilidad: Renderizar fondo animado con efecto de parallax
 */

import CONFIG from '../config.js';

export default class ParallaxBackground {
    constructor() {
        // Configuración de capas
        this.layers = [];

        // Inicializar capas de estrellas
        this.initLayers();
    }

    /**
     * Inicializa las capas de estrellas con efecto parallax
     */
    initLayers() {
        for (let layerIndex = 0; layerIndex < CONFIG.PARALLAX.LAYERS; layerIndex++) {
            const layer = {
                stars: [],
                speed: CONFIG.PARALLAX.SPEED_MULTIPLIER[layerIndex],
                color: CONFIG.PARALLAX.STAR_COLORS[layerIndex],
                starCount: CONFIG.PARALLAX.STAR_COUNT[layerIndex]
            };

            // Crear estrellas para esta capa
            for (let i = 0; i < layer.starCount; i++) {
                layer.stars.push(this.createStar(layerIndex));
            }

            this.layers.push(layer);
        }
    }

    /**
     * Crea una estrella
     * @param {number} layerIndex - Índice de la capa (afecta el tamaño)
     * @returns {Object}
     */
    createStar(layerIndex) {
        // Las estrellas más cercanas (capa 0) son más grandes
        const sizeMultiplier = (CONFIG.PARALLAX.LAYERS - layerIndex) / CONFIG.PARALLAX.LAYERS;

        return {
            x: Math.random() * CONFIG.CANVAS.WIDTH,
            y: Math.random() * CONFIG.CANVAS.HEIGHT,
            size: Math.random() * 2 * sizeMultiplier + 0.5,
            brightness: Math.random() * 0.5 + 0.5, // 0.5 - 1.0
            twinkleSpeed: Math.random() * 0.02 + 0.01,
            twinklePhase: Math.random() * Math.PI * 2
        };
    }

    /**
     * Actualiza el fondo parallax
     * @param {number} deltaTime
     */
    update(deltaTime) {
        // Actualizar cada capa
        for (const layer of this.layers) {
            for (const star of layer.stars) {
                // Mover estrella hacia abajo
                star.y += layer.speed;

                // Si sale por abajo, reposicionar arriba
                if (star.y > CONFIG.CANVAS.HEIGHT) {
                    star.y = -5;
                    star.x = Math.random() * CONFIG.CANVAS.WIDTH;
                }

                // Actualizar parpadeo
                star.twinklePhase += star.twinkleSpeed;
            }
        }
    }

    /**
     * Renderiza el fondo parallax
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        ctx.save();

        // Renderizar capas desde la más lejana (más lenta) hasta la más cercana
        for (let i = this.layers.length - 1; i >= 0; i--) {
            const layer = this.layers[i];

            for (const star of layer.stars) {
                // Calcular brillo con efecto de parpadeo
                const twinkle = Math.sin(star.twinklePhase) * 0.3 + 0.7;
                const finalBrightness = star.brightness * twinkle;

                // Color con alpha basado en brillo
                const alpha = finalBrightness;
                ctx.fillStyle = this.hexToRGBA(layer.color, alpha);

                // Dibujar estrella
                if (star.size > 1.5) {
                    // Estrellas grandes: dibujar con forma de cruz
                    this.drawStarCross(ctx, star.x, star.y, star.size);
                } else {
                    // Estrellas pequeñas: píxel simple
                    ctx.fillRect(
                        Math.floor(star.x),
                        Math.floor(star.y),
                        Math.ceil(star.size),
                        Math.ceil(star.size)
                    );
                }
            }
        }

        ctx.restore();
    }

    /**
     * Dibuja una estrella en forma de cruz
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} x
     * @param {number} y
     * @param {number} size
     */
    drawStarCross(ctx, x, y, size) {
        const halfSize = size / 2;

        // Horizontal
        ctx.fillRect(x - halfSize, y, size, 1);

        // Vertical
        ctx.fillRect(x, y - halfSize, 1, size);

        // Centro más brillante
        ctx.fillRect(x, y, 1, 1);
    }

    /**
     * Convierte color hex a RGBA
     * @param {string} hex - Color en formato hex (#FFFFFF)
     * @param {number} alpha - Valor alpha (0-1)
     * @returns {string}
     */
    hexToRGBA(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);

        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    /**
     * Añade nebulosas de fondo (opcional, decorativo)
     * @param {CanvasRenderingContext2D} ctx
     */
    renderNebulas(ctx) {
        // Nebulosas de fondo muy sutiles
        const gradient1 = ctx.createRadialGradient(200, 150, 0, 200, 150, 200);
        gradient1.addColorStop(0, 'rgba(50, 0, 100, 0.1)');
        gradient1.addColorStop(1, 'rgba(50, 0, 100, 0)');

        ctx.fillStyle = gradient1;
        ctx.fillRect(0, 0, CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.HEIGHT);

        const gradient2 = ctx.createRadialGradient(600, 400, 0, 600, 400, 250);
        gradient2.addColorStop(0, 'rgba(0, 50, 100, 0.1)');
        gradient2.addColorStop(1, 'rgba(0, 50, 100, 0)');

        ctx.fillStyle = gradient2;
        ctx.fillRect(0, 0, CONFIG.CANVAS.WIDTH, CONFIG.CANVAS.HEIGHT);
    }

    /**
     * Reinicia el fondo
     */
    reset() {
        this.layers = [];
        this.initLayers();
    }
}
