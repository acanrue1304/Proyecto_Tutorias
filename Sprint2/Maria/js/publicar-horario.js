/* ==========================================================
   publicar-horario.js — Formulario para publicar horarios (maestro.html)
   ========================================================== */

const formHorario = document.getElementById('form-horario');
const mensaje = document.getElementById('mensaje');

// Solo los maestros con sesión iniciada pueden publicar horarios
const maestro = usuarioActual();
if (!maestro || maestro.rol !== 'maestro') {
  window.location.href = 'index.html';
}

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

  // 2. Validar y guardar (horarios.js)
  const resultado = publicarHorario(datos);

  // 3. Mostrar el error o la confirmación
  if (!resultado.ok) {
    mostrarMensaje(resultado.error, 'error');
    marcarError(resultado.campo);
    return;
  }

  const h = resultado.horario;
  mostrarMensaje(`Horario publicado: ${h.dia} de ${h.horaInicio} a ${h.horaFin}.`, 'exito');
  formHorario.reset();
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

// Cerrar sesión y volver al inicio de sesión
document.getElementById('boton-salir').addEventListener('click', () => {
  cerrarSesion();
  window.location.href = 'index.html';
});

// Al elegir la hora de inicio, la de fin se rellena sola (inicio + 1 hora)
formHorario.elements.horaInicio.addEventListener('change', () => {
  const inicio = formHorario.elements.horaInicio.value;
  formHorario.elements.horaFin.value = inicio ? calcularHoraFin(inicio) : '';
  formHorario.elements.horaFin.classList.remove('campo-error');
});
