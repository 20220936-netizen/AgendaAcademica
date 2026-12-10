const express = require('express');
const path = require('path');
const tareas = require('./src/tareas');

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/tareas', (req, res) => {
  res.json(tareas.listarTareas(req.query.estado, req.query.texto));
});

app.get('/api/resumen', (req, res) => {
  res.json(tareas.obtenerResumen());
});

app.post('/api/tareas', (req, res) => {
  const resultado = tareas.crearTarea(req.body);
  if (!resultado.ok) {
    return res.status(400).json({ errores: resultado.errores });
  }
  res.status(201).json(resultado.tarea);
});

app.patch('/api/tareas/:id', (req, res) => {
  const tarea = tareas.cambiarEstado(req.params.id);
  if (!tarea) {
    return res.status(404).json({ errores: ['La tarea no existe'] });
  }
  res.json(tarea);
});

app.delete('/api/tareas/:id', (req, res) => {
  if (!tareas.eliminarTarea(req.params.id)) {
    return res.status(404).json({ errores: ['La tarea no existe'] });
  }
  res.status(204).end();
});

app.post('/api/reiniciar', (req, res) => {
  tareas.reiniciar();
  res.status(204).end();
});

if (require.main === module) {
  app.listen(PUERTO, () => {
    console.log('Agenda Académica funcionando en el puerto ' + PUERTO);
  });
}

module.exports = app;