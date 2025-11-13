/**
 * Entity.js
 *
 * Clase base para todas las entidades del juego.
 * Define la interfaz común y comportamientos compartidos.
 *
 * Patrón: Herencia, Template Method
 * Responsabilidad: Proporcionar comportamiento base para todas las entidades del juego
 */

export default class Entity {
    /**
     * Constructor de la entidad base
     * @param {number} x - Posición X inicial
     * @param {number} y - Posición Y inicial
     * @param {number} width - Ancho de la entidad
     * @param {number} height - Alto de la entidad
     */
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        // Propiedades de movimiento
        this.velocityX = 0;
        this.velocityY = 0;

        // Estado
        this.active = true;
        this.markedForDeletion = false;

        // Visual
        this.color = '#FFFFFF';
        this.rotation = 0;

        // Gameplay
        this.health = 1;
        this.maxHealth = 1;
    }

    /**
     * Actualiza la entidad
     * Template method - puede ser sobrescrito por subclases
     * @param {number} deltaTime - Tiempo transcurrido desde el último frame
     */
    update(deltaTime) {
        if (!this.active) return;

        // Aplicar velocidad a la posición
        this.x += this.velocityX;
        this.y += this.velocityY;
    }

    /**
     * Renderiza la entidad
     * Template method - debe ser sobrescrito por subclases
     * @param {CanvasRenderingContext2D} ctx - Contexto del canvas
     */
    render(ctx) {
        if (!this.active) return;

        // Implementación por defecto: rectángulo simple
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.restore();
    }

    /**
     * Maneja el daño recibido
     * @param {number} damage - Cantidad de daño
     * @returns {boolean} - true si la entidad fue destruida
     */
    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.destroy();
            return true;
        }
        return false;
    }

    /**
     * Cura la entidad
     * @param {number} amount - Cantidad de curación
     */
    heal(amount) {
        this.health = Math.min(this.health + amount, this.maxHealth);
    }

    /**
     * Destruye la entidad
     */
    destroy() {
        this.active = false;
        this.markedForDeletion = true;
        this.onDestroy();
    }

    /**
     * Hook llamado cuando la entidad es destruida
     * Puede ser sobrescrito por subclases
     */
    onDestroy() {
        // Implementado por subclases
    }

    /**
     * Obtiene el centro de la entidad
     * @returns {{x: number, y: number}}
     */
    getCenter() {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }

    /**
     * Obtiene los límites de la entidad (AABB)
     * @returns {{left: number, right: number, top: number, bottom: number}}
     */
    getBounds() {
        return {
            left: this.x,
            right: this.x + this.width,
            top: this.y,
            bottom: this.y + this.height
        };
    }

    /**
     * Verifica si la entidad está fuera de los límites del canvas
     * @param {number} canvasWidth - Ancho del canvas
     * @param {number} canvasHeight - Alto del canvas
     * @param {number} margin - Margen adicional (default: 100)
     * @returns {boolean}
     */
    isOutOfBounds(canvasWidth, canvasHeight, margin = 100) {
        return this.x < -margin ||
               this.x > canvasWidth + margin ||
               this.y < -margin ||
               this.y > canvasHeight + margin;
    }

    /**
     * Establece la velocidad de la entidad
     * @param {number} vx - Velocidad X
     * @param {number} vy - Velocidad Y
     */
    setVelocity(vx, vy) {
        this.velocityX = vx;
        this.velocityY = vy;
    }

    /**
     * Establece la posición de la entidad
     * @param {number} x - Posición X
     * @param {number} y - Posición Y
     */
    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }

    /**
     * Mueve la entidad hacia un punto
     * @param {number} targetX - X objetivo
     * @param {number} targetY - Y objetivo
     * @param {number} speed - Velocidad de movimiento
     */
    moveTowards(targetX, targetY, speed) {
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            this.velocityX = (dx / distance) * speed;
            this.velocityY = (dy / distance) * speed;
        }
    }

    /**
     * Calcula la distancia a otra entidad
     * @param {Entity} other - Otra entidad
     * @returns {number}
     */
    distanceTo(other) {
        const dx = this.getCenter().x - other.getCenter().x;
        const dy = this.getCenter().y - other.getCenter().y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}
