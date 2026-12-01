/* ==========================================================
   registro.js — Página de registro de nuevos usuarios
   ========================================================== */

let formRegistro = document.getElementById('form-registro');
let mensaje = document.getElementById('mensaje');

formRegistro.addEventListener('submit', evento => {
  evento.preventDefault();   // evita que el formulario recargue la página
  let campos = formRegistro.elements;

  if (campos.password.value !== campos.confirmar.value) {
    mensaje.textContent = 'Las contraseñas no coinciden.';
    return;
  }

  let rolElegido = formRegistro.querySelector('input[name="rol"]:checked');

  let resultado = registrarUsuario({
    nombre: campos.nombre.value,
    email: campos.email.value,
    password: campos.password.value,
    rol: rolElegido ? rolElegido.value : ''
  });

  if (!resultado.ok) {
    mensaje.textContent = resultado.error;
    return;
  }

  // Volvemos al inicio de sesión con el email ya escrito
  sessionStorage.setItem(CLAVE_AVISO_REGISTRO, resultado.usuario.email);
  window.location.href = 'index.html';
});
