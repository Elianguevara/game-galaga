/**
 * AssetManager.js
 *
 * Gestor de recursos del juego (sprites, imágenes, etc).
 * Maneja la carga y cache de assets.
 *
 * Patrón: Singleton
 * Responsabilidad: Cargar y proporcionar acceso a todos los recursos visuales
 */

class AssetManager {
    constructor() {
        if (AssetManager.instance) {
            return AssetManager.instance;
        }
        AssetManager.instance = this;

        this.images = new Map();
        this.loaded = false;
        this.loadingProgress = 0;
    }

    /**
     * Carga todos los assets del juego
     * @returns {Promise} - Promesa que se resuelve cuando todos los assets están cargados
     */
    async loadAssets() {
        // En este proyecto usamos formas geométricas procedurales
        // En un proyecto real, aquí se cargarían imágenes/sprites

        // Simular carga
        return new Promise((resolve) => {
            setTimeout(() => {
                this.loaded = true;
                this.loadingProgress = 100;
                console.log('Assets loaded (using procedural graphics)');
                resolve();
            }, 100);
        });
    }

    /**
     * Carga una imagen individual
     * @param {string} key - Identificador de la imagen
     * @param {string} path - Ruta de la imagen
     * @returns {Promise}
     */
    loadImage(key, path) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.images.set(key, img);
                resolve(img);
            };
            img.onerror = reject;
            img.src = path;
        });
    }

    /**
     * Obtiene una imagen cargada
     * @param {string} key - Identificador de la imagen
     * @returns {Image|null}
     */
    getImage(key) {
        return this.images.get(key) || null;
    }

    /**
     * Verifica si todos los assets están cargados
     * @returns {boolean}
     */
    isLoaded() {
        return this.loaded;
    }

    /**
     * Obtiene el progreso de carga (0-100)
     * @returns {number}
     */
    getLoadingProgress() {
        return this.loadingProgress;
    }
}

// Crear instancia singleton
const assetManager = new AssetManager();
export default assetManager;
