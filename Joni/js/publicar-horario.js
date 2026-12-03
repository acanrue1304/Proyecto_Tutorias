
/* ==========================================================
   publicar-horario.js — Formulario de tutoría (tutoria.html)
   ----------------------------------------------------------
   La página se abre desde el calendario (maestro.html):
   - tutoria.html?dia=Lunes&inicio=08:30 → crear tutoría
   - tutoria.html?id=xxxx                → actualizar tutoría
   Al guardar o eliminar, vuelve al calendario.
   ========================================================== */

const formHorario = document.getElementById('form-horario');
const mensaje = document.getElementById('mensaje');
const tituloFormulario = document.getElementById('titulo-formulario');
const textoFormulario = document.getElementById('texto-formulario');
const campoId = document.getElementById('horario-id');
const botonGuardar = document.getElementById('boton-guardar');
const botonEliminar = document.getElementById('boton-eliminar');

// Solo los maestros con sesión iniciada pueden publicar horarios
const maestro = usuarioActual();

if (!maestro || maestro.rol !== 'maestro') {
  window.location.href = 'index.html';
}

/* ---------- Preparar el formulario ---------- */

function rellenarCampos(dia, horaInicio) {
  const radio = formHorario.querySelector(`input[name="dia"][value="${dia}"]`);

  if (radio) radio.checked = true;

  if (calcularHoraFin(horaInicio)) {
    formHorario.elements.horaInicio.value = horaInicio;
    formHorario.elements.horaFin.value = calcularHoraFin(horaInicio);
  }
}

// Carga una tutoría existente en el formulario para poder cambiarla
function modoEditar(horario) {
  campoId.value = horario.id;

  rellenarCampos(horario.dia, horario.horaInicio);

  document.title = 'Modificar tutoría · Tutorías';
  tituloFormulario.textContent = 'Modificar tutoría';

  textoFormulario.textContent =
    `Tutoría actual: ${horario.dia} de ${horario.horaInicio} a ${horario.horaFin}. Cambia el día o la hora y guarda.`;

  botonGuardar.textContent = 'Guardar cambios';

  // Mostrar el botón de eliminar cuando estamos editando
  botonEliminar.style.display = 'block';
}

/* ---------- Leer parámetros de la URL ---------- */

const parametros = new URLSearchParams(window.location.search);
const idEditar = parametros.get('id');

if (idEditar) {

  // Solo se puede editar una tutoría que exista y sea de este maestro
  const horario = buscarHorarioPorId(idEditar);

  if (horario && maestro && horario.maestroId === maestro.id) {
    modoEditar(horario);
  } else {
    window.location.href = 'maestro.html';
  }

} else {

  // Nueva tutoría: el botón de eliminar permanece oculto
  botonEliminar.style.display = 'none';

  // Día y hora de la casilla pulsada
  rellenarCampos(parametros.get('dia'), parametros.get('inicio'));
}

/* ---------- Errores ---------- */

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = tipo;
}

function limpiarErrores() {
  formHorario.querySelectorAll('.campo-error').forEach(el => {
    el.classList.remove('campo-error');
  });
}

// Marca en rojo el campo que tiene el problema
function marcarError(campo) {
  const campos = formHorario.elements;

  if (campo === 'dia' || campo === 'todos') {
    formHorario.querySelector('fieldset').classList.add('campo-error');
  }

  if (campo === 'horaInicio' || (campo === 'todos' && !campos.horaInicio.value)) {
    campos.horaInicio.classList.add('campo-error');
  }

  if (campo === 'horaFin' || (campo === 'todos' && !campos.horaFin.value)) {
    campos.horaFin.classList.add('campo-error');
  }
}

/* ---------- Guardar ---------- */

formHorario.addEventListener('submit', evento => {
  evento.preventDefault();

  limpiarErrores();

  // Recoger los datos introducidos
  const diaElegido = formHorario.querySelector('input[name="dia"]:checked');

  const datos = {
    maestroId: maestro.id,
    dia: diaElegido ? diaElegido.value : '',
    horaInicio: formHorario.elements.horaInicio.value,
    horaFin: formHorario.elements.horaFin.value
  };

  // Actualizar si estamos editando, publicar si no
  const editando = campoId.value !== '';

  const resultado = editando
    ? actualizarHorario(campoId.value, datos)
    : publicarHorario(datos);

  // Si hay error, se muestra aquí mismo
  if (!resultado.ok) {
    mostrarMensaje(resultado.error, 'error');
    marcarError(resultado.campo);
    return;
  }

  // Si todo va bien, volvemos al calendario
  const h = resultado.horario;

  const accion = editando ? 'Tutoría actualizada' : 'Tutoría publicada';

  sessionStorage.setItem(
    CLAVE_AVISO_TUTORIA,
    `${accion}: ${h.dia} de ${h.horaInicio} a ${h.horaFin}.`
  );

  window.location.href = 'maestro.html';
});

/* ---------- Eliminar tutoría ---------- */

botonEliminar.addEventListener('click', () => {

  // Comprobar que estamos editando una tutoría
  if (!campoId.value) {
    return;
  }

  // Pedir confirmación antes de eliminar
  const confirmar = confirm('¿Estás seguro de que quieres eliminar esta tutoría?');

  if (!confirmar) {
    return;
  }

  // Buscar la tutoría
  const horario = buscarHorarioPorId(campoId.value);

  // Comprobar que existe y pertenece al maestro
  if (!horario || horario.maestroId !== maestro.id) {
    mostrarMensaje('No se ha podido encontrar la tutoría.', 'error');
    return;
  }

  // Eliminar la tutoría
  const resultado = eliminarHorario(campoId.value);

  if (!resultado || !resultado.ok) {
    mostrarMensaje(
      resultado && resultado.error
        ? resultado.error
        : 'No se ha podido eliminar la tutoría.',
      'error'
    );
    return;
  }

  // Avisar y volver al calendario
  sessionStorage.setItem(
    CLAVE_AVISO_TUTORIA,
    `Tutoría eliminada: ${horario.dia} de ${horario.horaInicio} a ${horario.horaFin}.`
  );

  window.location.href = 'maestro.html';
});

/* ---------- Eventos de los campos ---------- */

// Al corregir un campo, quitamos su marca de error
formHorario.addEventListener('input', evento => {
  const objetivo = evento.target;

  if (objetivo.name === 'dia') {
    formHorario.querySelector('fieldset').classList.remove('campo-error');
  } else {
    objetivo.classList.remove('campo-error');
  }
});

// Al elegir la hora de inicio, la de fin se rellena sola
formHorario.elements.horaInicio.addEventListener('change', () => {
  const inicio = formHorario.elements.horaInicio.value;

  formHorario.elements.horaFin.value = inicio
    ? calcularHoraFin(inicio)
    : '';

  formHorario.elements.horaFin.classList.remove('campo-error');
});
