/**
 * Scene.js
 *
 * Clase base para todas las escenas del juego.
 * Define la interfaz común que deben implementar todas las escenas.
 *
 * Patrón: Template Method, State Pattern
 * Responsabilidad: Proporcionar estructura común para todas las escenas
 */

export default class Scene {
    constructor() {
        this.active = false;
    }

    /**
     * Llamado cuando se entra a la escena
     * @param {Object} data - Datos pasados a la escena
     */
    enter(data = {}) {
        this.active = true;
        console.log(`Entering scene: ${this.constructor.name}`);
    }

    /**
     * Llamado cuando se sale de la escena
     */
    exit() {
        this.active = false;
        console.log(`Exiting scene: ${this.constructor.name}`);
    }

    /**
     * Actualiza la escena
     * @param {number} deltaTime - Tiempo desde el último frame
     */
    update(deltaTime) {
        // Implementado por subclases
    }

    /**
     * Renderiza la escena
     * @param {CanvasRenderingContext2D} ctx - Contexto del canvas
     */
    render(ctx) {
        // Implementado por subclases
    }

    /**
     * Maneja eventos de teclado específicos de la escena
     * @param {KeyboardEvent} event
     */
    handleKeyPress(event) {
        // Implementado por subclases si es necesario
    }

    /**
     * Limpia recursos de la escena
     */
    cleanup() {
        // Implementado por subclases si es necesario
    }
}
