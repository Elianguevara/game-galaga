# 🏗️ Arquitectura del Proyecto Galaga

Este documento describe en detalle la arquitectura, patrones de diseño y decisiones técnicas del proyecto.

## 📋 Tabla de Contenidos

- [Visión General](#visión-general)
- [Patrones de Diseño](#patrones-de-diseño)
- [Sistemas Core](#sistemas-core)
- [Entidades](#entidades)
- [Sistemas de Juego](#sistemas-de-juego)
- [Escenas](#escenas)
- [Flujo de Datos](#flujo-de-datos)
- [Game Loop](#game-loop)
- [Gestión de Estado](#gestión-de-estado)

## Visión General

### Arquitectura General

El proyecto sigue una arquitectura **modular basada en componentes** inspirada en el patrón ECS (Entity Component System), adaptado para JavaScript orientado a objetos.

```
┌─────────────────────────────────────────────┐
│              Game Loop (game.js)            │
│  ┌─────────────────────────────────────┐   │
│  │      Scene Manager                  │   │
│  │  ┌──────────────────────────────┐   │   │
│  │  │    Current Scene             │   │   │
│  │  │  ┌────────┐  ┌────────┐      │   │   │
│  │  │  │Entities│  │Systems │      │   │   │
│  │  │  └────────┘  └────────┘      │   │   │
│  │  └──────────────────────────────┘   │   │
│  └─────────────────────────────────────┘   │
│                    │                        │
│  ┌─────────────────┴─────────────────┐     │
│  │         Core Managers             │     │
│  │  Input │ Audio │ Assets │ etc.    │     │
│  └───────────────────────────────────┘     │
└─────────────────────────────────────────────┘
```

### Principios Fundamentales

1. **Separación de Responsabilidades**: Cada módulo tiene una única responsabilidad bien definida
2. **Bajo Acoplamiento**: Los módulos dependen de abstracciones, no de implementaciones
3. **Alta Cohesión**: Código relacionado está agrupado en el mismo módulo
4. **Reutilización**: Herencia y composición para evitar duplicación
5. **Extensibilidad**: Fácil añadir nuevas características sin modificar código existente

## Patrones de Diseño

### 1. Singleton Pattern

**Usado en**: Managers (InputManager, AudioManager, etc.)

**Razón**: Estos sistemas deben tener una única instancia global.

```javascript
class InputManager {
    constructor() {
        if (InputManager.instance) {
            return InputManager.instance;
        }
        InputManager.instance = this;
        // ...
    }
}

const inputManager = new InputManager();
export default inputManager;
```

**Ventajas**:
- Punto de acceso global consistente
- Control de instanciación
- Lazy initialization

### 2. State Pattern

**Usado en**: SceneManager, GameScene

**Razón**: El juego tiene múltiples estados (menú, jugando, game over).

```javascript
class SceneManager {
    changeScene(name, data) {
        if (this.currentScene) {
            this.currentScene.exit();
        }
        this.currentScene = this.scenes.get(name);
        this.currentScene.enter(data);
    }
}
```

**Ventajas**:
- Transiciones de estado claras
- Encapsulación de comportamiento por estado
- Facilita agregar nuevos estados

### 3. Observer Pattern (Event-Driven)

**Usado en**: Callbacks de entidades (onShoot, onDeath, etc.)

**Razón**: Desacoplar emisores de eventos de sus receptores.

```javascript
// Player.js
this.onShoot = null; // Callback

// GameScene.js
player.onShoot = (offsetX) => {
    this.createPlayerBullet(offsetX);
};
```

**Ventajas**:
- Bajo acoplamiento
- Fácil testeo
- Extensibilidad

### 4. Template Method Pattern

**Usado en**: Clases base (Entity, Enemy, Scene)

**Razón**: Definir estructura común pero permitir personalización.

```javascript
class Entity {
    update(deltaTime) {
        // Algoritmo común
        this.x += this.velocityX;
        this.y += this.velocityY;
    }
}

class Player extends Entity {
    update(deltaTime) {
        super.update(deltaTime);
        // Comportamiento específico del jugador
        this.handleInput();
    }
}
```

**Ventajas**:
- Reutilización de código
- Estructura consistente
- Fácil override de comportamiento

### 5. Factory Pattern (implícito)

**Usado en**: SpawnSystem

**Razón**: Crear diferentes tipos de entidades dinámicamente.

```javascript
class SpawnSystem {
    spawnEnemy(level) {
        const type = this.determineEnemyType(level);
        switch (type) {
            case 'fast': return new FastEnemy(x, y);
            case 'zigzag': return new ZigzagEnemy(x, y);
            default: return new BasicEnemy(x, y);
        }
    }
}
```

**Ventajas**:
- Centralización de creación
- Fácil agregar nuevos tipos
- Lógica de creación encapsulada

## Sistemas Core

### InputManager

**Responsabilidad**: Capturar y gestionar todo el input del usuario.

**Funcionalidades**:
- Tracking de teclas presionadas
- Detección de "just pressed" (primera vez en frame)
- Limpieza de estado al perder foco

**Patrón**: Singleton

```javascript
// Uso
if (inputManager.isKeyDown('ArrowLeft')) {
    player.moveLeft();
}

if (inputManager.isKeyJustPressed('Space')) {
    player.shoot();
}
```

### AudioManager

**Responsabilidad**: Gestionar todo el audio del juego.

**Funcionalidades**:
- Generación de sonidos procedurales (Web Audio API)
- Control de volumen master/SFX/música
- Sistema de mute

**Implementación**: Usa osciladores para generar sonidos retro.

```javascript
generateShootSound() {
    const oscillator = ctx.createOscillator();
    oscillator.frequency.setValueAtTime(400, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);
    // ...
}
```

### CollisionManager

**Responsabilidad**: Detectar colisiones entre entidades.

**Algoritmo**: AABB (Axis-Aligned Bounding Box)

```javascript
checkCollision(entity1, entity2) {
    return entity1.x < entity2.x + entity2.width &&
           entity1.x + entity1.width > entity2.x &&
           entity1.y < entity2.y + entity2.height &&
           entity1.y + entity1.height > entity2.y;
}
```

**Optimizaciones posibles**:
- Spatial hashing
- Quad-tree
- Broad phase / narrow phase

### SceneManager

**Responsabilidad**: Gestionar transiciones entre escenas.

**Funcionalidades**:
- Registro de escenas
- Cambio de escena con datos
- Delegación de update/render

**Flujo**:
```
Menu → Game → GameOver → Menu
  ↑                        ↓
  └────────────────────────┘
```

## Entidades

### Jerarquía de Clases

```
Entity (base)
├── Player
├── Bullet
├── EnemyBullet
├── PowerUp
└── Enemy (base)
    ├── BasicEnemy
    ├── ZigzagEnemy
    ├── FastEnemy
    └── Boss
```

### Entity (Clase Base)

Proporciona funcionalidad común:

```javascript
class Entity {
    // Propiedades
    x, y, width, height
    velocityX, velocityY
    active, markedForDeletion
    health, maxHealth

    // Métodos comunes
    update(deltaTime)
    render(ctx)
    takeDamage(damage)
    destroy()
    getCenter()
    getBounds()
    isOutOfBounds()
}
```

**Ventajas**:
- Reduce duplicación
- Interfaz consistente
- Facilita polimorfismo

### Especialización

Cada subclase extiende y especializa:

```javascript
class ZigzagEnemy extends Enemy {
    constructor(x, y) {
        super(x, y, ...config);
        this.phase = 0;
        this.amplitude = 50;
    }

    updateMovement(deltaTime) {
        this.y += this.velocityY;
        this.phase += this.frequency;
        this.x = this.initialX + Math.sin(this.phase) * this.amplitude;
    }
}
```

## Sistemas de Juego

### SpawnSystem

**Responsabilidad**: Generar enemigos en oleadas.

**Estados**:
1. `isSpawningWave`: Generando enemigos de oleada actual
2. `waitingForNextWave`: Esperando entre oleadas

**Lógica**:
```
Oleada terminada → Esperar 3s → Nueva oleada → Spawn enemigos
                                      ↑              ↓
                                      └──────────────┘
```

**Escalado de dificultad**:
- Más enemigos por nivel
- Mayor velocidad
- Más variedad de tipos

### ScoreSystem

**Responsabilidad**: Gestionar puntuación y estadísticas.

**Características**:
- Multiplicador por kills consecutivos
- High score persistente (localStorage)
- Estadísticas (precisión, kills, etc.)

**Multiplicador**:
```
Kill → Incrementa x1.1
Sin kills por 3s → Reset a x1.0
Max: x5.0
```

### LevelSystem

**Responsabilidad**: Gestionar progresión de niveles.

**Funcionalidades**:
- Tracking de nivel actual
- Detección de niveles de boss
- Cálculo de dificultad
- Títulos de sectores

**Boss Levels**: Cada 5 niveles (5, 10, 15, ...)

## Escenas

### Arquitectura de Escenas

Todas las escenas implementan la interfaz `Scene`:

```javascript
class Scene {
    enter(data)    // Inicialización
    exit()         // Limpieza
    update(dt)     // Lógica
    render(ctx)    // Renderizado
}
```

### MenuScene

**Responsabilidad**: Pantalla de inicio.

**Contenido**:
- Título animado
- Instrucciones
- High score
- Starfield animado

### GameScene

**Responsabilidad**: Juego principal.

**Componentes**:
- Arrays de entidades (enemies, bullets, powerUps)
- Sistemas (spawn, score, level)
- Background parallax
- HUD

**Ciclo de actualización**:
```
Input → Update Player → Update Bullets → Update Enemies
  → Check Collisions → Update Systems → Render All
```

### GameOverScene

**Responsabilidad**: Pantalla de fin de juego.

**Datos mostrados**:
- Puntuación final
- Nivel alcanzado
- Estadísticas
- Nuevo high score (si aplica)

## Flujo de Datos

### Update Flow

```
Game.update()
    ↓
SceneManager.update()
    ↓
CurrentScene.update()
    ↓
[Player, Enemies, Bullets, PowerUps].update()
    ↓
Systems.update()
    ↓
Check Collisions
```

### Render Flow

```
Game.render()
    ↓
SceneManager.render()
    ↓
CurrentScene.render()
    ↓
Background → Entities → UI → Overlays
```

### Event Flow (Ejemplo: Disparo del jugador)

```
1. Input detectado (Space)
2. Player.handleInput() llama shoot()
3. shoot() invoca callback onShoot(offsetX)
4. GameScene.createPlayerBullet() crea Bullet
5. Bullet añadido a array playerBullets
6. En próximo update, bullet se mueve
7. CollisionManager verifica vs enemigos
8. Si colisión: enemy.takeDamage()
9. Si destruido: ScoreSystem.addKill()
```

## Game Loop

### Arquitectura del Loop

```javascript
loop(currentTime) {
    // Calcular delta time
    const deltaTime = currentTime - lastFrameTime;

    // Update
    sceneManager.update(deltaTime);

    // Render
    sceneManager.render(ctx);

    // Input cleanup
    inputManager.update();

    // Siguiente frame
    requestAnimationFrame(loop);
}
```

### Delta Time

Todos los movimientos usan delta time para **frame rate independence**:

```javascript
// Mal (dependiente de FPS)
this.x += this.speed;

// Bien (independiente de FPS)
this.x += this.speed * (deltaTime / 16.67); // 16.67ms = 60fps
```

### Optimizaciones

1. **requestAnimationFrame**: Sincronización con vsync
2. **Delta time clamping**: Evita saltos grandes si hay lag
3. **Object reuse**: Evitar crear objetos en loop
4. **Early exit**: Si entidad inactiva, no procesar

## Gestión de Estado

### Estados del Juego

```
MENU → PLAYING ⇄ PAUSED → GAME_OVER → MENU
```

### Estados de Entidad

```javascript
{
    active: boolean,           // Está activa
    markedForDeletion: boolean, // Debe eliminarse
    health: number,            // Vida actual
    invulnerable: boolean      // (solo Player)
}
```

### Cleanup

Las entidades se eliminan en dos fases:

1. **Marcar**: `entity.destroy()` → `markedForDeletion = true`
2. **Eliminar**: Loop elimina entidades marcadas

```javascript
for (let i = bullets.length - 1; i >= 0; i--) {
    if (bullets[i].markedForDeletion) {
        bullets.splice(i, 1);
    }
}
```

## Configuración Centralizada

Todo en `config.js`:

```javascript
export const CONFIG = {
    CANVAS: { WIDTH, HEIGHT },
    PLAYER: { SPEED, LIVES, ... },
    ENEMY: { ... },
    POWERUP: { ... },
    // etc.
}
```

**Ventajas**:
- Fácil balanceo
- Sin magic numbers
- Documentación implícita

## Extensibilidad

### Añadir Nueva Entidad

1. Crear clase extendiendo `Entity` o subclase
2. Implementar `update()` y `render()`
3. Añadir config en `config.js`
4. Usar en escena correspondiente

### Añadir Nuevo Sistema

1. Crear clase en `src/systems/`
2. Implementar métodos necesarios
3. Instanciar en escena que lo usa
4. Llamar `update()` en game loop

### Añadir Nueva Escena

1. Crear clase extendiendo `Scene`
2. Implementar enter/exit/update/render
3. Registrar en `game.js`
4. Navegar con `sceneManager.changeScene()`

## Testing y Debug

### Debug Mode

Habilitar en consola:

```javascript
window.DEBUG = true;

// En código
if (window.DEBUG) {
    console.log('Debug info');
    this.renderDebugInfo(ctx);
}
```

### Inspección

```javascript
// Acceder a juego
window.game

// Ver escena actual
window.game.sceneManager.currentScene

// Ver entidades
window.game.sceneManager.currentScene.enemies
```

## Performance

### Optimizaciones Actuales

- Delta time para frame independence
- Early returns para entidades inactivas
- Spatial bounds checking antes de colisiones
- Canvas save/restore solo cuando necesario

### Optimizaciones Futuras

1. **Object Pooling**: Reusar objetos de bullets/particles
2. **Spatial Hashing**: Optimizar colisiones
3. **Dirty Rectangles**: Renderizar solo áreas modificadas
4. **Web Workers**: Cálculos pesados en background

## Conclusión

Esta arquitectura proporciona:

✅ **Modularidad**: Fácil entender y modificar componentes individuales
✅ **Escalabilidad**: Fácil añadir nuevas características
✅ **Mantenibilidad**: Código limpio y bien organizado
✅ **Testabilidad**: Componentes desacoplados
✅ **Performance**: Optimizado para 60 FPS constantes

---

**Desarrollado con atención al detalle y buenas prácticas de ingeniería de software.**
