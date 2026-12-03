/* ==========================================================
   publicar-horario.js — Formulario de tutoría (tutoria.html)
   ----------------------------------------------------------
   La página se abre desde el calendario (maestro.html):
   - tutoria.html?dia=Lunes&inicio=08:30 → crear tutoría (campos ya rellenos)
   - tutoria.html?id=xxxx                → actualizar esa tutoría
   Al guardar, vuelve al calendario.
   ========================================================== */

const formHorario = document.getElementById('form-horario');
const mensaje = document.getElementById('mensaje');
const tituloFormulario = document.getElementById('titulo-formulario');
const textoFormulario = document.getElementById('texto-formulario');
const campoId = document.getElementById('horario-id');
const botonGuardar = document.getElementById('boton-guardar');

// Solo los maestros con sesión iniciada pueden publicar horarios
const maestro = usuarioActual();
if (!maestro || maestro.rol !== 'maestro') {
  window.location.href = 'index.html';
}

/* ---------- Preparar el formulario según la casilla pulsada ---------- */

function rellenarCampos(dia, horaInicio) {
  const radio = formHorario.querySelector(`input[name="dia"][value="${dia}"]`);
  if (radio) radio.checked = true;
  // Solo se acepta una hora de inicio que exista en la lista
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
}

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
  // Nueva tutoría: día y hora de la casilla pulsada
  rellenarCampos(parametros.get('dia'), parametros.get('inicio'));
}

/* ---------- Errores ---------- */

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = tipo;   // 'error' o 'exito' (estilos en horarios.css)
}

function limpiarErrores() {
  formHorario.querySelectorAll('.campo-error').forEach(el => el.classList.remove('campo-error'));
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
  evento.preventDefault();   // evita que el formulario recargue la página
  limpiarErrores();

  // 1. Recoger los datos introducidos
  const diaElegido = formHorario.querySelector('input[name="dia"]:checked');
  const datos = {
    maestroId: maestro.id,
    dia: diaElegido ? diaElegido.value : '',
    horaInicio: formHorario.elements.horaInicio.value,
    horaFin: formHorario.elements.horaFin.value
  };

  // 2. Validar y guardar (horarios.js): actualizar si estamos editando, publicar si no
  const editando = campoId.value !== '';
  const resultado = editando
    ? actualizarHorario(campoId.value, datos)
    : publicarHorario(datos);

  // 3. Si hay error, se muestra aquí mismo
  if (!resultado.ok) {
    mostrarMensaje(resultado.error, 'error');
    marcarError(resultado.campo);
    return;
  }

  // 4. Si todo va bien, volvemos al calendario con un aviso
  const h = resultado.horario;
  const accion = editando ? 'Tutoría actualizada' : 'Tutoría publicada';
  sessionStorage.setItem(CLAVE_AVISO_TUTORIA, `${accion}: ${h.dia} de ${h.horaInicio} a ${h.horaFin}.`);
  window.location.href = 'maestro.html';
});

// Al corregir un campo, quitamos su marca de error
formHorario.addEventListener('input', evento => {
  const objetivo = evento.target;
  if (objetivo.name === 'dia') {
    formHorario.querySelector('fieldset').classList.remove('campo-error');
  } else {
    objetivo.classList.remove('campo-error');
  }
});

// Al elegir la hora de inicio, la de fin se rellena sola (inicio + 1 hora)
formHorario.elements.horaInicio.addEventListener('change', () => {
  const inicio = formHorario.elements.horaInicio.value;
  formHorario.elements.horaFin.value = inicio ? calcularHoraFin(inicio) : '';
  formHorario.elements.horaFin.classList.remove('campo-error');
});
