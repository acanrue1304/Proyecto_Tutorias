/* ==========================================================
   registro.js — Página de registro de nuevos usuarios
   ========================================================== */

const formRegistro = document.getElementById('form-registro');
const mensaje = document.getElementById('mensaje');

formRegistro.addEventListener('submit', evento => {
  evento.preventDefault();   // evita que el formulario recargue la página
  const campos = formRegistro.elements;

  if (campos.password.value !== campos.confirmar.value) {
    mensaje.textContent = 'Las contraseñas no coinciden.';
    return;
  }

  const rolElegido = formRegistro.querySelector('input[name="rol"]:checked');

  const resultado = registrarUsuario({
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
