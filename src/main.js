/**
 * main.js
 *
 * Punto de entrada de la aplicación.
 * Crea e inicializa la instancia del juego.
 */

import Game from './game.js';

/**
 * Inicializa y ejecuta el juego cuando el DOM está listo
 */
async function main() {
    console.log('=================================');
    console.log('    GALAGA - Space Shooter       ');
    console.log('=================================');
    console.log('');

    try {
        // Crear instancia del juego
        const game = new Game('gameCanvas');

        // Inicializar
        console.log('Loading game assets...');
        const initialized = await game.init();

        if (!initialized) {
            throw new Error('Failed to initialize game');
        }

        // Iniciar el juego
        game.start();

        // Exponer la instancia del juego globalmente para debug (opcional)
        window.game = game;

        console.log('');
        console.log('Game is running!');
        console.log('Controls:');
        console.log('  ← →  : Move');
        console.log('  SPACE: Shoot');
        console.log('  P    : Pause');
        console.log('  ESC  : Menu');
        console.log('');

    } catch (error) {
        console.error('Fatal error starting game:', error);

        // Mostrar error en la pantalla
        const canvas = document.getElementById('gameCanvas');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = '#FF0000';
            ctx.font = 'bold 24px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('ERROR LOADING GAME', canvas.width / 2, canvas.height / 2 - 20);

            ctx.fillStyle = '#FFFFFF';
            ctx.font = '16px monospace';
            ctx.fillText(error.message, canvas.width / 2, canvas.height / 2 + 20);
            ctx.fillText('Check console for details', canvas.width / 2, canvas.height / 2 + 50);
        }
    }
}

// Ejecutar cuando el DOM esté completamente cargado
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', main);
} else {
    // El DOM ya está cargado
    main();
}

// Manejar eventos de visibilidad de la página (pausar cuando se cambia de pestaña)
document.addEventListener('visibilitychange', () => {
    if (window.game) {
        if (document.hidden) {
            console.log('Page hidden - game paused');
            // El juego puede pausarse automáticamente aquí si se desea
        } else {
            console.log('Page visible - game resumed');
        }
    }
});

// Manejar errores no capturados
window.addEventListener('error', (event) => {
    console.error('Uncaught error:', event.error);
});

// Manejar promesas rechazadas no capturadas
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});
