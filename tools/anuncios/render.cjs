// Captura banner.html en PNG para redes.   Uso: node tools/anuncios/render.cjs [carpeta de salida]
// Formatos: horizontal 1200×628 (Facebook/LinkedIn), cuadrado 1080×1080 (feed), vertical 1080×1920 (historias).
const path = require('node:path');
const { chromium } = require('../videos/node_modules/playwright');

const FORMATOS = {
    horizontal: [1200, 628],
    cuadrado: [1080, 1080],
    vertical: [1080, 1920],
};

(async () => {
    const salida =
        process.argv[2] ?? path.join(__dirname, '../../videos/anuncios');
    require('node:fs').mkdirSync(salida, { recursive: true });
    const navegador = await chromium.launch();
    for (const [nombre, [ancho, alto]] of Object.entries(FORMATOS)) {
        const pagina = await navegador.newPage({
            viewport: { width: ancho, height: alto },
        });
        await pagina.goto(
            `file://${path.join(__dirname, 'banner.html')}?formato=${nombre}`,
        );
        await pagina.evaluate(() => document.fonts.ready);
        await pagina.waitForTimeout(400);
        const archivo = path.join(salida, `serialo-excel-${nombre}.png`);
        await pagina.screenshot({ path: archivo });
        console.log(archivo);
        await pagina.close();
    }
    await navegador.close();
})();
