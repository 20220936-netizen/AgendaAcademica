
const PRIORIDADES = ['Alta', 'Media', 'Baja'];

let tareas = [];
let siguienteId = 1;

function fechaDeHoy() {
  return new Date().toISOString().slice(0, 10);
}

function validarTarea(datos) {
  const errores = [];
  const titulo = (datos.titulo || '').trim();

  if (titulo === '') {
    errores.push('El título es obligatorio');
  } else if (titulo.length > 60) {
    errores.push('El título no puede tener más de 60 caracteres');
  }
  if (!datos.fechaEntrega) {
    errores.push('La fecha de entrega es obligatoria');
  } else if (isNaN(Date.parse(datos.fechaEntrega))) {
    errores.push('La fecha de entrega no es válida');
  }
  if (datos.prioridad && !PRIORIDADES.includes(datos.prioridad)) {
    errores.push('La prioridad debe ser Alta, Media o Baja');
  }
  return errores;
}

function crearTarea(datos) {
  const errores = validarTarea(datos);
  if (errores.length > 0) {
    return { ok: false, errores: errores };
  }
  const tarea = {
    id: siguienteId,
    titulo: datos.titulo.trim(),
    materia: (datos.materia || 'General').trim() || 'General',
    fechaEntrega: datos.fechaEntrega,
    prioridad: datos.prioridad || 'Media',
    completada: false
  };
  siguienteId++;
  tareas.push(tarea);
  return { ok: true, tarea: tarea };
}

function estaVencida(tarea, hoy) {
  const fechaHoy = hoy || fechaDeHoy();
  return !tarea.completada && tarea.fechaEntrega < fechaHoy;
}

function listarTareas(estado, texto) {
  let resultado = tareas.slice();

  if (estado === 'pendientes') {
    resultado = resultado.filter(t => !t.completada);
  } else if (estado === 'completadas') {
    resultado = resultado.filter(t => t.completada);
  }

  if (texto) {
    const buscar = texto.toLowerCase();
    resultado = resultado.filter(t =>
      t.titulo.toLowerCase().includes(buscar) ||
      t.materia.toLowerCase().includes(buscar)
    );
  }

  resultado.sort((a, b) => a.fechaEntrega.localeCompare(b.fechaEntrega));

  return resultado.map(t => ({ ...t, vencida: estaVencida(t) }));
}

function cambiarEstado(id) {
  const tarea = tareas.find(t => t.id === Number(id));
  if (!tarea) {
    return null;
  }
  tarea.completada = !tarea.completada;
  return tarea;
}

function eliminarTarea(id) {
  const cantidadAntes = tareas.length;
  tareas = tareas.filter(t => t.id !== Number(id));
  return tareas.length < cantidadAntes;
}

function obtenerResumen() {
  const completadas = tareas.filter(t => t.completada).length;
  return {
    total: tareas.length,
    pendientes: tareas.length - completadas,
    completadas: completadas
  };
}

function reiniciar() {
  tareas = [];
  siguienteId = 1;
}

module.exports = {
  validarTarea,
  crearTarea,
  estaVencida,
  listarTareas,
  cambiarEstado,
  eliminarTarea,
  obtenerResumen,
  reiniciar
};