/**
 * InputManager.js
 *
 * Gestor centralizado de input del juego.
 * Maneja teclado y proporciona una interfaz simple para consultar el estado de las teclas.
 *
 * Patrón: Singleton
 * Responsabilidad: Capturar y mantener el estado de todas las entradas del usuario
 */

class InputManager {
    constructor() {
        if (InputManager.instance) {
            return InputManager.instance;
        }
        InputManager.instance = this;

        // Mapa de teclas presionadas actualmente
        this.keys = new Map();

        // Mapa de teclas presionadas en el frame anterior (para detectar "just pressed")
        this.prevKeys = new Map();

        this.setupEventListeners();
    }

    /**
     * Configura los event listeners del teclado
     */
    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys.set(e.code, true);
            // Prevenir scroll con flechas
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys.set(e.code, false);
        });

        // Limpiar estado cuando la ventana pierde foco
        window.addEventListener('blur', () => {
            this.keys.clear();
        });
    }

    /**
     * Verifica si una tecla está presionada actualmente
     * @param {string} keyCode - Código de la tecla (ej: 'ArrowLeft', 'Space')
     * @returns {boolean}
     */
    isKeyDown(keyCode) {
        return this.keys.get(keyCode) === true;
    }

    /**
     * Verifica si una tecla fue presionada en este frame (no en el anterior)
     * @param {string} keyCode - Código de la tecla
     * @returns {boolean}
     */
    isKeyJustPressed(keyCode) {
        return this.keys.get(keyCode) === true && this.prevKeys.get(keyCode) !== true;
    }

    /**
     * Actualiza el estado de las teclas del frame anterior
     * Debe llamarse al final de cada frame del game loop
     */
    update() {
        this.prevKeys = new Map(this.keys);
    }

    /**
     * Limpia todos los estados de teclas
     */
    reset() {
        this.keys.clear();
        this.prevKeys.clear();
    }
}

// Crear instancia singleton
const inputManager = new InputManager();
export default inputManager;
