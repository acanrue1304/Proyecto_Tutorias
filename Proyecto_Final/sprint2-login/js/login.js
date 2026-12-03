/* ==========================================================
   login.js — Página de inicio de sesión (index.html)
   ========================================================== */

const formLogin = document.getElementById('form-login');
const mensaje = document.getElementById('mensaje');
const botonSalir = document.getElementById('boton-salir');

// Muestra que hay una sesión abierta.
// En el siguiente sprint, aquí se redirigirá a la página del calendario
// de cada usuario (estudiante o maestro), por ejemplo:
//   window.location.href = usuario.rol === 'maestro' ? 'maestro.html' : 'estudiante.html';
function mostrarSesionIniciada(usuario) {
  // Los maestros van directamente a la página de publicar horarios
  if (usuario.rol === 'maestro') {
    window.location.href = 'maestro.html';
    return;
  }
  mensaje.textContent = `Has iniciado sesión como ${usuario.nombre} (${usuario.rol}).`;
  formLogin.hidden = true;
  botonSalir.hidden = false;
}

// Si ya había una sesión abierta en esta pestaña, la mostramos
const usuarioConectado = usuarioActual();
if (usuarioConectado) mostrarSesionIniciada(usuarioConectado);

// Si venimos de registrarnos, avisamos y dejamos el email ya escrito
const emailRegistrado = sessionStorage.getItem(CLAVE_AVISO_REGISTRO);
if (emailRegistrado && !usuarioConectado) {
  sessionStorage.removeItem(CLAVE_AVISO_REGISTRO);
  formLogin.elements.email.value = emailRegistrado;
  mensaje.textContent = 'Cuenta creada correctamente. Ya puedes iniciar sesión.';
  formLogin.elements.password.focus();
}

formLogin.addEventListener('submit', evento => {
  evento.preventDefault();   // evita que el formulario recargue la página

  const email = formLogin.elements.email.value.trim();
  const password = formLogin.elements.password.value;

  if (!email || !password) {
    mensaje.textContent = 'Introduce tu email y tu contraseña.';
    return;
  }

  const usuario = iniciarSesion(email, password);
  if (!usuario) {
    mensaje.textContent = 'Email o contraseña incorrectos.';
    formLogin.elements.password.value = '';
    return;
  }

  formLogin.reset();
  mostrarSesionIniciada(usuario);
});

botonSalir.addEventListener('click', () => {
  cerrarSesion();
  mensaje.textContent = 'Has cerrado sesión.';
  formLogin.hidden = false;
  botonSalir.hidden = true;
});
