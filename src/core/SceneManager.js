/**
 * SceneManager.js
 *
 * Gestor de escenas del juego.
 * Maneja la transición entre diferentes escenas (Menú, Juego, Game Over, etc).
 *
 * Patrón: Singleton, State Pattern
 * Responsabilidad: Gestionar el ciclo de vida de las escenas y sus transiciones
 */

class SceneManager {
    constructor() {
        if (SceneManager.instance) {
            return SceneManager.instance;
        }
        SceneManager.instance = this;

        this.scenes = new Map();
        this.currentScene = null;
        this.nextScene = null;
        this.transitioning = false;
    }

    /**
     * Registra una nueva escena
     * @param {string} name - Nombre identificador de la escena
     * @param {Scene} scene - Instancia de la escena
     */
    registerScene(name, scene) {
        this.scenes.set(name, scene);
    }

    /**
     * Cambia a una escena específica
     * @param {string} name - Nombre de la escena
     * @param {Object} data - Datos opcionales para pasar a la escena
     */
    changeScene(name, data = {}) {
        const scene = this.scenes.get(name);

        if (!scene) {
            console.error(`Scene "${name}" not found`);
            return;
        }

        // Si hay una escena actual, llamar a su método exit
        if (this.currentScene) {
            this.currentScene.exit();
        }

        // Cambiar a la nueva escena
        this.currentScene = scene;
        this.currentScene.enter(data);

        console.log(`Changed to scene: ${name}`);
    }

    /**
     * Obtiene la escena actual
     * @returns {Scene|null}
     */
    getCurrentScene() {
        return this.currentScene;
    }

    /**
     * Actualiza la escena actual
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame
     */
    update(deltaTime) {
        if (this.currentScene) {
            this.currentScene.update(deltaTime);
        }
    }

    /**
     * Renderiza la escena actual
     * @param {CanvasRenderingContext2D} ctx - Contexto del canvas
     */
    render(ctx) {
        if (this.currentScene) {
            this.currentScene.render(ctx);
        }
    }

    /**
     * Limpia todos los recursos de la escena actual
     */
    cleanup() {
        if (this.currentScene) {
            this.currentScene.exit();
        }
        this.currentScene = null;
    }

    /**
     * Reinicia la escena actual
     */
    restartCurrentScene() {
        if (this.currentScene) {
            this.currentScene.exit();
            this.currentScene.enter({});
        }
    }
}

// Crear instancia singleton
const sceneManager = new SceneManager();
export default sceneManager;
