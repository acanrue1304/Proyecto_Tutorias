/* ==========================================================
   horarios.js — Almacenamiento de los horarios publicados
   ----------------------------------------------------------
   Los horarios se guardan en localStorage, igual que los usuarios,
   así que se mantienen al cerrar o recargar el navegador.

   Cada horario tiene esta forma:
   { id, maestroId, dia, horaInicio, horaFin }
   Ejemplo: { id: 'lx3k9a1b2c', maestroId: 'abc123', dia: 'Lunes',
              horaInicio: '10:00', horaFin: '11:30' }

   Requiere que usuarios.js se cargue antes (usa generarId).
   ========================================================== */

const CLAVE_HORARIOS = 'tutorias.horarios';
// Aviso que el formulario deja para mostrarlo al volver al calendario
const CLAVE_AVISO_TUTORIA = 'tutorias.avisoTutoria';
const DIAS_VALIDOS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

// Franjas permitidas: tutorías de 1 hora entre las 08:30 y las 15:00,
// sin tutorías de 11:30 a 12:00. Son las únicas que se pueden publicar.
const FRANJAS = [
  { inicio: '08:30', fin: '09:30' },
  { inicio: '09:30', fin: '10:30' },
  { inicio: '10:30', fin: '11:30' },
  { inicio: '12:00', fin: '13:00' },
  { inicio: '13:00', fin: '14:00' },
  { inicio: '14:00', fin: '15:00' }
];

// Devuelve la hora de fin que corresponde a una hora de inicio, o '' si no es válida
function calcularHoraFin(horaInicio) {
  const franja = FRANJAS.find(f => f.inicio === horaInicio);
  return franja ? franja.fin : '';
}

/* ---------- Lectura y escritura ---------- */

// Recupera los horarios guardados (o una lista vacía si no hay ninguno)
function obtenerHorarios() {
  try {
    const horarios = JSON.parse(localStorage.getItem(CLAVE_HORARIOS));
    return Array.isArray(horarios) ? horarios : [];
  } catch (error) {
    return [];
  }
}

function guardarHorarios(horarios) {
  localStorage.setItem(CLAVE_HORARIOS, JSON.stringify(horarios));
}

/* ---------- Consulta (para usar en los siguientes pasos) ---------- */

function buscarHorarioPorId(id) {
  return obtenerHorarios().find(h => h.id === id) || null;
}

// Horarios publicados por un maestro concreto
function obtenerHorariosDeMaestro(maestroId) {
  return obtenerHorarios().filter(h => h.maestroId === maestroId);
}

/* ---------- Publicación ---------- */

// Valida los datos. Devuelve { ok: true } o { ok: false, error, campo }
// idIgnorado: al editar, el propio horario no cuenta como repetido
function validarHorario(datos, idIgnorado) {
  const dia = datos.dia || '';
  const horaInicio = datos.horaInicio || '';
  const horaFin = datos.horaFin || '';

  if (!dia || !horaInicio || !horaFin) {
    return { ok: false, error: 'Completa todos los campos: día, hora de inicio y hora de finalización.', campo: 'todos' };
  }
  if (!DIAS_VALIDOS.includes(dia)) {
    return { ok: false, error: 'Elige un día de lunes a viernes.', campo: 'dia' };
  }
  if (!FRANJAS.some(f => f.inicio === horaInicio)) {
    return { ok: false, error: 'La hora de inicio no es válida. Elige una de la lista.', campo: 'horaInicio' };
  }
  if (horaFin <= horaInicio) {
    return { ok: false, error: 'La hora de finalización debe ser posterior a la hora de inicio.', campo: 'horaFin' };
  }
  if (calcularHoraFin(horaInicio) !== horaFin) {
    return { ok: false, error: 'Cada tutoría dura exactamente 1 hora. Elige la hora de finalización que corresponde a la hora de inicio.', campo: 'horaFin' };
  }
  // El mismo maestro no puede publicar dos veces la misma franja
  const repetido = obtenerHorariosDeMaestro(datos.maestroId)
    .some(h => h.id !== idIgnorado && h.dia === dia && h.horaInicio === horaInicio);
  if (repetido) {
    return { ok: false, error: 'Ya tienes una tutoría publicada ese día a esa hora.', campo: 'dia' };
  }
  return { ok: true };
}

// Valida y guarda un nuevo horario.
// Devuelve { ok: true, horario } o { ok: false, error, campo }
function publicarHorario(datos) {
  const validacion = validarHorario(datos);
  if (!validacion.ok) return validacion;

  const horario = {
    id: generarId(),                 // identificador único (viene de usuarios.js)
    maestroId: datos.maestroId || null,
    dia: datos.dia,
    horaInicio: datos.horaInicio,
    horaFin: datos.horaFin
  };

  const horarios = obtenerHorarios();
  horarios.push(horario);
  guardarHorarios(horarios);
  return { ok: true, horario };
}

/* ---------- Actualización ---------- */

// Cambia el día y las horas de un horario ya publicado.
// Devuelve { ok: true, horario } o { ok: false, error, campo }
function actualizarHorario(id, datos) {
  const horarios = obtenerHorarios();
  const horario = horarios.find(h => h.id === id);
  if (!horario) {
    return { ok: false, error: 'Esa tutoría ya no existe.', campo: 'todos' };
  }

  const validacion = validarHorario(datos, id);
  if (!validacion.ok) return validacion;

  horario.dia = datos.dia;
  horario.horaInicio = datos.horaInicio;
  horario.horaFin = datos.horaFin;
  guardarHorarios(horarios);
  return { ok: true, horario };
}

/* ---------- Eliminación (preparada para el siguiente paso) ---------- */

// Devuelve true si se eliminó algún horario
function eliminarHorario(id) {
  const horarios = obtenerHorarios();
  const restantes = horarios.filter(h => h.id !== id);
  guardarHorarios(restantes);
  return restantes.length < horarios.length;
}
