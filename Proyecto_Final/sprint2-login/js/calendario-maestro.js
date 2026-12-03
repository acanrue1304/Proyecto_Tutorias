/* ==========================================================
   calendario-maestro.js — Calendario semanal del maestro (maestro.html)
   ----------------------------------------------------------
   Al pulsar una casilla se abre el formulario (tutoria.html):
   - Casilla vacía       → tutoria.html?dia=Lunes&inicio=08:30  (crear)
   - Casilla con tutoría → tutoria.html?id=xxxx                  (actualizar)
   ========================================================== */

const mensaje = document.getElementById('mensaje');

// Solo los maestros con sesión iniciada pueden ver esta página
const maestro = usuarioActual();
if (!maestro || maestro.rol !== 'maestro') {
  window.location.href = 'index.html';
}

// Saludo con el nombre del maestro
if (maestro) {
  document.getElementById('saludo').textContent =
    `Hola, ${maestro.nombre}. Este es tu horario semanal de tutorías.`;
}

// Si venimos del formulario, mostramos el aviso que dejó (y lo borramos)
const aviso = sessionStorage.getItem(CLAVE_AVISO_TUTORIA);
if (aviso) {
  sessionStorage.removeItem(CLAVE_AVISO_TUTORIA);
  mensaje.textContent = aviso;
  mensaje.className = 'exito';
}

/* ---------- Pintar el calendario ---------- */

const celdas = document.querySelectorAll('.tabla-horario td');

// Destaca las casillas donde el maestro tiene tutoría
function pintarCalendario() {
  // 1. Dejar todas las casillas vacías
  celdas.forEach(celda => {
    celda.textContent = '';
    celda.classList.remove('con-horario');
    delete celda.dataset.id;
    celda.setAttribute('aria-label', `${celda.dataset.dia} ${celda.dataset.inicio}: añadir tutoría`);
  });

  if (!maestro) return;

  // 2. Recuperar de localStorage los horarios de este maestro
  //    (solo los que tienen un día y una hora de inicio válidos)
  const horarios = obtenerHorariosDeMaestro(maestro.id)
    .filter(h => DIAS_VALIDOS.includes(h.dia) && calcularHoraFin(h.horaInicio));

  // 3. Si todavía no hay ninguno, se muestra el aviso
  document.getElementById('sin-tutorias').hidden = horarios.length > 0;

  // 4. Marcar cada horario en la casilla de su día y su hora
  horarios.forEach(horario => {
    const celda = document.querySelector(
      `td[data-dia="${horario.dia}"][data-inicio="${horario.horaInicio}"]`
    );
    if (!celda) return;   // horario con un día u hora que no está en la tabla

    // Contenido de la casilla: "Tutoría" y sus horas de inicio y fin
    const texto = document.createElement('span');
    texto.textContent = 'Tutoría';
    const horas = document.createElement('span');
    horas.className = 'horas-tutoria';
    horas.textContent = `${horario.horaInicio} - ${horario.horaFin}`;
    celda.append(texto, horas);
    celda.classList.add('con-horario');
    celda.dataset.id = horario.id;   // así sabemos qué tutoría editar
    celda.setAttribute('aria-label', `${horario.dia} ${horario.horaInicio}: modificar tutoría`);
  });
}

pintarCalendario();

/* ---------- Mantener el calendario actualizado ---------- */

// Si los horarios guardados cambian en otra pestaña, se vuelve a pintar
window.addEventListener('storage', evento => {
  if (evento.key === CLAVE_HORARIOS) pintarCalendario();
});

// Si se vuelve a esta página con el botón "Atrás" del navegador,
// la página puede venir de la caché: la pintamos de nuevo con los datos actuales
window.addEventListener('pageshow', evento => {
  if (evento.persisted) pintarCalendario();
});

/* ---------- Ir al formulario al pulsar una casilla ---------- */

function irAlFormulario(celda) {
  const parametros = new URLSearchParams();
  if (celda.dataset.id) {
    parametros.set('id', celda.dataset.id);            // editar la tutoría
  } else {
    parametros.set('dia', celda.dataset.dia);          // nueva tutoría en esa casilla
    parametros.set('inicio', celda.dataset.inicio);
  }
  window.location.href = `tutoria.html?${parametros.toString()}`;
}

// Las casillas se pueden pulsar con el ratón y con el teclado (Tab + Enter)
celdas.forEach(celda => {
  celda.tabIndex = 0;
  celda.setAttribute('role', 'link');

  celda.addEventListener('click', () => irAlFormulario(celda));
  celda.addEventListener('keydown', evento => {
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault();
      irAlFormulario(celda);
    }
  });
});

/* ---------- Cerrar sesión ---------- */

document.getElementById('boton-salir').addEventListener('click', () => {
  cerrarSesion();
  window.location.href = 'index.html';
});
