// Pruebas de la API del servidor (Jest + Supertest)
const request = require('supertest');
const app = require('../../app/server');

beforeEach(async () => {
  await request(app).post('/api/reiniciar');
});

test('CP-A01: GET /api/tareas responde 200 con una lista', async () => {
  const respuesta = await request(app).get('/api/tareas');
  expect(respuesta.status).toBe(200);
  expect(Array.isArray(respuesta.body)).toBe(true);
});

test('CP-A02: POST /api/tareas crea una tarea y responde 201', async () => {
  const respuesta = await request(app)
    .post('/api/tareas')
    .send({ titulo: 'Exposición', materia: 'Redes', fechaEntrega: '2026-12-18', prioridad: 'Alta' });
  expect(respuesta.status).toBe(201);
  expect(respuesta.body.titulo).toBe('Exposición');
});

test('CP-A03: POST /api/tareas con datos vacíos responde 400', async () => {
  const respuesta = await request(app).post('/api/tareas').send({});
  expect(respuesta.status).toBe(400);
  expect(respuesta.body.errores.length).toBeGreaterThan(0);
});

test('CP-A04: PATCH /api/tareas/:id marca la tarea como completada', async () => {
  await request(app).post('/api/tareas').send({ titulo: 'Tarea', fechaEntrega: '2026-12-18' });
  const respuesta = await request(app).patch('/api/tareas/1');
  expect(respuesta.status).toBe(200);
  expect(respuesta.body.completada).toBe(true);
});

test('CP-A05: DELETE /api/tareas/:id elimina y responde 204', async () => {
  await request(app).post('/api/tareas').send({ titulo: 'Tarea', fechaEntrega: '2026-12-18' });
  const respuesta = await request(app).delete('/api/tareas/1');
  expect(respuesta.status).toBe(204);
});

test('CP-A06: DELETE de una tarea inexistente responde 404', async () => {
  const respuesta = await request(app).delete('/api/tareas/999');
  expect(respuesta.status).toBe(404);
});

test('CP-A07: GET /api/resumen devuelve los contadores', async () => {
  await request(app).post('/api/tareas').send({ titulo: 'Tarea', fechaEntrega: '2026-12-18' });
  const respuesta = await request(app).get('/api/resumen');
  expect(respuesta.body).toEqual({ total: 1, pendientes: 1, completadas: 0 });
});