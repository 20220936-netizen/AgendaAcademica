
const formulario = document.getElementById('formulario-tarea');
const mensaje = document.getElementById('mensaje');
const lista = document.getElementById('lista-tareas');
const sinTareas = document.getElementById('sin-tareas');
const buscar = document.getElementById('buscar');
const filtro = document.getElementById('filtro');

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = 'mensaje ' + tipo;
}

async function cargarTareas() {
  const url = '/api/tareas?estado=' + filtro.value + '&texto=' + encodeURIComponent(buscar.value);
  const respuesta = await fetch(url);
  const tareas = await respuesta.json();

  lista.innerHTML = '';
  tareas.forEach(tarea => lista.appendChild(crearElementoTarea(tarea)));
  sinTareas.style.display = tareas.length === 0 ? 'block' : 'none';

  await cargarResumen();
}

function crearElementoTarea(tarea) {
  const li = document.createElement('li');
  li.className = 'tarea prioridad-' + tarea.prioridad;
  if (tarea.completada) li.classList.add('completada');
  if (tarea.vencida) li.classList.add('vencida');

  const info = document.createElement('div');

  const titulo = document.createElement('div');
  titulo.className = 'titulo-tarea';
  titulo.textContent = tarea.titulo;
  info.appendChild(titulo);

  const detalle = document.createElement('div');
  detalle.className = 'detalle';
  detalle.textContent = tarea.materia + ' | Entrega: ' + tarea.fechaEntrega + ' | Prioridad: ' + tarea.prioridad;
  info.appendChild(detalle);

  if (tarea.vencida) {
    const vencida = document.createElement('div');
    vencida.className = 'etiqueta-vencida';
    vencida.textContent = 'VENCIDA';
    info.appendChild(vencida);
  }

  const acciones = document.createElement('div');
  acciones.className = 'acciones';

  const botonCompletar = document.createElement('button');
  botonCompletar.className = 'boton-completar';
  botonCompletar.textContent = tarea.completada ? 'Desmarcar' : 'Completar';
  botonCompletar.addEventListener('click', () => cambiarEstado(tarea.id));

  const botonEliminar = document.createElement('button');
  botonEliminar.className = 'boton-eliminar';
  botonEliminar.textContent = 'Eliminar';
  botonEliminar.addEventListener('click', () => eliminarTarea(tarea.id));

  acciones.appendChild(botonCompletar);
  acciones.appendChild(botonEliminar);

  li.appendChild(info);
  li.appendChild(acciones);
  return li;
}

async function cargarResumen() {
  const respuesta = await fetch('/api/resumen');
  const resumen = await respuesta.json();
  document.getElementById('total').textContent = resumen.total;
  document.getElementById('pendientes').textContent = resumen.pendientes;
  document.getElementById('completadas').textContent = resumen.completadas;
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const datos = {
    titulo: document.getElementById('titulo').value,
    materia: document.getElementById('materia').value,
    fechaEntrega: document.getElementById('fecha').value,
    prioridad: document.getElementById('prioridad').value
  };

  const respuesta = await fetch('/api/tareas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });

  if (respuesta.ok) {
    mostrarMensaje('Tarea agregada correctamente', 'exito');
    formulario.reset();
  } else {
    const error = await respuesta.json();
    mostrarMensaje(error.errores.join('. '), 'error');
  }
  await cargarTareas();
});

async function cambiarEstado(id) {
  await fetch('/api/tareas/' + id, { method: 'PATCH' });
  await cargarTareas();
}

async function eliminarTarea(id) {
  if (!confirm('¿Seguro que deseas eliminar esta tarea?')) {
    return;
  }
  await fetch('/api/tareas/' + id, { method: 'DELETE' });
  mostrarMensaje('Tarea eliminada', 'exito');
  await cargarTareas();
}

buscar.addEventListener('input', cargarTareas);
filtro.addEventListener('change', cargarTareas);

cargarTareas();