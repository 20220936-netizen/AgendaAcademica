// Pruebas unitarias de la lógica de tareas (Jest)
const tareas = require('../../app/src/tareas');

beforeEach(() => {
  tareas.reiniciar();
});

describe('Crear tareas', () => {
  test('CP-U01: crea una tarea con datos válidos', () => {
    const resultado = tareas.crearTarea({
      titulo: 'Informe de laboratorio',
      materia: 'Física',
      fechaEntrega: '2026-12-20',
      prioridad: 'Alta'
    });
    expect(resultado.ok).toBe(true);
    expect(resultado.tarea.id).toBe(1);
    expect(resultado.tarea.completada).toBe(false);
  });

  test('CP-U02: no permite crear una tarea sin título', () => {
    const resultado = tareas.crearTarea({ titulo: '   ', fechaEntrega: '2026-12-20' });
    expect(resultado.ok).toBe(false);
    expect(resultado.errores).toContain('El título es obligatorio');
  });

  test('CP-U03: no permite crear una tarea sin fecha de entrega', () => {
    const resultado = tareas.crearTarea({ titulo: 'Ensayo' });
    expect(resultado.ok).toBe(false);
    expect(resultado.errores).toContain('La fecha de entrega es obligatoria');
  });

  test('CP-U04: no permite un título de más de 60 caracteres', () => {
    const resultado = tareas.crearTarea({ titulo: 'a'.repeat(61), fechaEntrega: '2026-12-20' });
    expect(resultado.ok).toBe(false);
  });

  test('CP-U05: usa materia General y prioridad Media por defecto', () => {
    const resultado = tareas.crearTarea({ titulo: 'Leer capítulo 3', fechaEntrega: '2026-12-20' });
    expect(resultado.tarea.materia).toBe('General');
    expect(resultado.tarea.prioridad).toBe('Media');
  });

  test('CP-U06: rechaza una prioridad que no existe', () => {
    const resultado = tareas.crearTarea({ titulo: 'Tarea', fechaEntrega: '2026-12-20', prioridad: 'Urgente' });
    expect(resultado.ok).toBe(false);
  });
});

describe('Listar, filtrar y buscar', () => {
  beforeEach(() => {
    tareas.crearTarea({ titulo: 'Examen parcial', materia: 'Cálculo', fechaEntrega: '2026-12-15' });
    tareas.crearTarea({ titulo: 'Proyecto final', materia: 'Programación III', fechaEntrega: '2026-12-10' });
    tareas.crearTarea({ titulo: 'Resumen', materia: 'Historia', fechaEntrega: '2026-12-30' });
  });

  test('CP-U07: ordena las tareas por fecha de entrega', () => {
    const lista = tareas.listarTareas();
    expect(lista.map(t => t.titulo)).toEqual(['Proyecto final', 'Examen parcial', 'Resumen']);
  });

  test('CP-U08: busca por título o materia sin importar mayúsculas', () => {
    expect(tareas.listarTareas('todas', 'EXAMEN')).toHaveLength(1);
    expect(tareas.listarTareas('todas', 'programación')).toHaveLength(1);
  });

  test('CP-U09: filtra pendientes y completadas', () => {
    tareas.cambiarEstado(1);
    expect(tareas.listarTareas('completadas')).toHaveLength(1);
    expect(tareas.listarTareas('pendientes')).toHaveLength(2);
  });
});

describe('Completar, eliminar y resumen', () => {
  test('CP-U10: marca y desmarca una tarea como completada', () => {
    tareas.crearTarea({ titulo: 'Tarea 1', fechaEntrega: '2026-12-20' });
    expect(tareas.cambiarEstado(1).completada).toBe(true);
    expect(tareas.cambiarEstado(1).completada).toBe(false);
  });

  test('CP-U11: elimina una tarea existente', () => {
    tareas.crearTarea({ titulo: 'Tarea 1', fechaEntrega: '2026-12-20' });
    expect(tareas.eliminarTarea(1)).toBe(true);
    expect(tareas.listarTareas()).toHaveLength(0);
  });

  test('CP-U12: no falla al eliminar una tarea que no existe', () => {
    expect(tareas.eliminarTarea(99)).toBe(false);
  });

  test('CP-U13: el resumen cuenta pendientes y completadas', () => {
    tareas.crearTarea({ titulo: 'Tarea 1', fechaEntrega: '2026-12-20' });
    tareas.crearTarea({ titulo: 'Tarea 2', fechaEntrega: '2026-12-21' });
    tareas.cambiarEstado(2);
    expect(tareas.obtenerResumen()).toEqual({ total: 2, pendientes: 1, completadas: 1 });
  });
});

describe('Tareas vencidas', () => {
  test('CP-U14: una tarea pendiente con fecha pasada está vencida', () => {
    const tarea = { fechaEntrega: '2026-01-01', completada: false };
    expect(tareas.estaVencida(tarea, '2026-06-01')).toBe(true);
  });

  test('CP-U15: una tarea completada nunca está vencida', () => {
    const tarea = { fechaEntrega: '2026-01-01', completada: true };
    expect(tareas.estaVencida(tarea, '2026-06-01')).toBe(false);
  });
});