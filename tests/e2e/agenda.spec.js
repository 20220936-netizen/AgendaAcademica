const { test, expect } = require('@playwright/test');

async function agregarTarea(page, titulo, materia, fecha, prioridad) {
  await page.fill('#titulo', titulo);
  await page.fill('#materia', materia);
  await page.fill('#fecha', fecha);
  await page.selectOption('#prioridad', prioridad);
  await page.click('#boton-agregar');
  await expect(page.locator('#titulo')).toHaveValue('');
}

test.beforeEach(async ({ page, request }) => {
  await request.post('/api/reiniciar');
  await page.goto('/');
});

test('CP-E01: la página principal carga correctamente', async ({ page }) => {
  await expect(page).toHaveTitle('Agenda Académica');
  await expect(page.locator('h1')).toHaveText('Agenda Académica');
  await expect(page.locator('#sin-tareas')).toBeVisible();
  await page.screenshot({ path: 'evidencias/CP-E01-pagina-principal.png', fullPage: true });
});

test('CP-E02: agregar una tarea nueva', async ({ page }) => {
  await agregarTarea(page, 'Informe de laboratorio', 'Física', '2030-05-20', 'Alta');

  await expect(page.locator('#mensaje')).toHaveText('Tarea agregada correctamente');
  await expect(page.locator('.tarea')).toHaveCount(1);
  await expect(page.locator('.titulo-tarea')).toHaveText('Informe de laboratorio');
  await expect(page.locator('#total')).toHaveText('1');
  await page.screenshot({ path: 'evidencias/CP-E02-agregar-tarea.png', fullPage: true });
});

test('CP-E03: no permite agregar una tarea sin datos obligatorios', async ({ page }) => {
  await page.click('#boton-agregar');

  await expect(page.locator('#mensaje')).toContainText('El título es obligatorio');
  await expect(page.locator('#mensaje')).toContainText('La fecha de entrega es obligatoria');
  await expect(page.locator('.tarea')).toHaveCount(0);
  await page.screenshot({ path: 'evidencias/CP-E03-validacion.png', fullPage: true });
});

test('CP-E04: marcar una tarea como completada', async ({ page }) => {
  await agregarTarea(page, 'Ensayo de ética', 'Ética', '2030-06-01', 'Media');
  await page.click('.boton-completar');

  await expect(page.locator('.tarea')).toHaveClass(/completada/);
  await expect(page.locator('#completadas')).toHaveText('1');
  await expect(page.locator('#pendientes')).toHaveText('0');
  await page.screenshot({ path: 'evidencias/CP-E04-completar-tarea.png', fullPage: true });
});

test('CP-E05: eliminar una tarea', async ({ page }) => {
  await agregarTarea(page, 'Tarea para borrar', 'General', '2030-06-01', 'Baja');
  await expect(page.locator('.tarea')).toHaveCount(1);

  page.once('dialog', dialogo => dialogo.accept());
  await page.click('.boton-eliminar');

  await expect(page.locator('.tarea')).toHaveCount(0);
  await expect(page.locator('#mensaje')).toHaveText('Tarea eliminada');
  await page.screenshot({ path: 'evidencias/CP-E05-eliminar-tarea.png', fullPage: true });
});

test('CP-E06: buscar tareas por texto', async ({ page }) => {
  await agregarTarea(page, 'Examen parcial', 'Cálculo', '2030-05-10', 'Alta');
  await agregarTarea(page, 'Proyecto final', 'Programación III', '2030-05-30', 'Alta');
  await expect(page.locator('.tarea')).toHaveCount(2);

  await page.fill('#buscar', 'programación');

  await expect(page.locator('.tarea')).toHaveCount(1);
  await expect(page.locator('.titulo-tarea')).toHaveText('Proyecto final');
  await page.screenshot({ path: 'evidencias/CP-E06-buscar.png', fullPage: true });
});

test('CP-E07: filtrar tareas pendientes y completadas', async ({ page }) => {
  await agregarTarea(page, 'Tarea A', 'General', '2030-05-10', 'Media');
  await agregarTarea(page, 'Tarea B', 'General', '2030-05-11', 'Media');
  await page.locator('.boton-completar').first().click();
  await expect(page.locator('#completadas')).toHaveText('1');

  await page.selectOption('#filtro', 'completadas');
  await expect(page.locator('.tarea')).toHaveCount(1);
  await expect(page.locator('.titulo-tarea')).toHaveText('Tarea A');

  await page.selectOption('#filtro', 'pendientes');
  await expect(page.locator('.tarea')).toHaveCount(1);
  await expect(page.locator('.titulo-tarea')).toHaveText('Tarea B');
  await page.screenshot({ path: 'evidencias/CP-E07-filtrar.png', fullPage: true });
});

test('CP-E08: las tareas se ordenan por fecha y se marcan las vencidas', async ({ page }) => {
  await agregarTarea(page, 'Tarea futura', 'General', '2030-05-10', 'Baja');
  await agregarTarea(page, 'Tarea atrasada', 'General', '2020-01-15', 'Alta');

  await expect(page.locator('.titulo-tarea').first()).toHaveText('Tarea atrasada');
  await expect(page.locator('.tarea').first()).toHaveClass(/vencida/);
  await expect(page.locator('.etiqueta-vencida')).toHaveCount(1);
  await page.screenshot({ path: 'evidencias/CP-E08-ordenar-vencidas.png', fullPage: true });
});