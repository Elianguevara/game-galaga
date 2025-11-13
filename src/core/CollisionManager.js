/**
 * CollisionManager.js
 *
 * Gestor de colisiones del juego usando AABB (Axis-Aligned Bounding Box).
 * Proporciona métodos eficientes para detectar colisiones entre entidades.
 *
 * Patrón: Singleton
 * Responsabilidad: Detectar y reportar colisiones entre entidades del juego
 */

class CollisionManager {
    constructor() {
        if (CollisionManager.instance) {
            return CollisionManager.instance;
        }
        CollisionManager.instance = this;
    }

    /**
     * Verifica colisión AABB entre dos entidades
     * @param {Entity} entity1 - Primera entidad
     * @param {Entity} entity2 - Segunda entidad
     * @returns {boolean} - true si hay colisión
     */
    checkCollision(entity1, entity2) {
        return entity1.x < entity2.x + entity2.width &&
               entity1.x + entity1.width > entity2.x &&
               entity1.y < entity2.y + entity2.height &&
               entity1.y + entity1.height > entity2.y;
    }

    /**
     * Verifica si un punto está dentro de una entidad
     * @param {number} x - Coordenada X del punto
     * @param {number} y - Coordenada Y del punto
     * @param {Entity} entity - Entidad a verificar
     * @returns {boolean}
     */
    pointInEntity(x, y, entity) {
        return x >= entity.x &&
               x <= entity.x + entity.width &&
               y >= entity.y &&
               y <= entity.y + entity.height;
    }

    /**
     * Encuentra todas las colisiones entre una entidad y un array de entidades
     * @param {Entity} entity - Entidad a verificar
     * @param {Array<Entity>} entities - Array de entidades
     * @returns {Array<Entity>} - Array de entidades que colisionan
     */
    getCollisions(entity, entities) {
        const collisions = [];
        for (const other of entities) {
            if (entity !== other && this.checkCollision(entity, other)) {
                collisions.push(other);
            }
        }
        return collisions;
    }

    /**
     * Verifica colisión circular (más precisa para ciertos casos)
     * @param {Entity} entity1 - Primera entidad
     * @param {Entity} entity2 - Segunda entidad
     * @returns {boolean}
     */
    checkCircularCollision(entity1, entity2) {
        const centerX1 = entity1.x + entity1.width / 2;
        const centerY1 = entity1.y + entity1.height / 2;
        const centerX2 = entity2.x + entity2.width / 2;
        const centerY2 = entity2.y + entity2.height / 2;

        const radius1 = Math.min(entity1.width, entity1.height) / 2;
        const radius2 = Math.min(entity2.width, entity2.height) / 2;

        const dx = centerX1 - centerX2;
        const dy = centerY1 - centerY2;
        const distance = Math.sqrt(dx * dx + dy * dy);

        return distance < radius1 + radius2;
    }

    /**
     * Verifica si una entidad está dentro de los límites del canvas
     * @param {Entity} entity - Entidad a verificar
     * @param {number} width - Ancho del canvas
     * @param {number} height - Alto del canvas
     * @returns {boolean}
     */
    isInBounds(entity, width, height) {
        return entity.x + entity.width > 0 &&
               entity.x < width &&
               entity.y + entity.height > 0 &&
               entity.y < height;
    }

    /**
     * Mantiene una entidad dentro de los límites del canvas
     * @param {Entity} entity - Entidad a mantener dentro
     * @param {number} width - Ancho del canvas
     * @param {number} height - Alto del canvas
     */
    clampToBounds(entity, width, height) {
        if (entity.x < 0) entity.x = 0;
        if (entity.x + entity.width > width) entity.x = width - entity.width;
        if (entity.y < 0) entity.y = 0;
        if (entity.y + entity.height > height) entity.y = height - entity.height;
    }
}

// Crear instancia singleton
const collisionManager = new CollisionManager();
export default collisionManager;
