# Agenda Académica

Sistema web para que los estudiantes organicen sus tareas, trabajos y exámenes.
Proyecto Final de Programación III, desarrollado con la metodología Agile-Scrum.

## Tecnologías

- Node.js y Express (servidor y API)
- HTML, CSS y JavaScript (página web)
- Jest y Supertest (pruebas unitarias y de API)
- Playwright (pruebas automatizadas de navegador)
- GitHub Actions (ejecución automática de las pruebas)

## Cómo ejecutar el proyecto

```bash
npm install
npm start
```

La página queda en el puerto 3000.

## Cómo ejecutar las pruebas

```bash
npm test
npx playwright install --with-deps chromium
npm run test:e2e
```