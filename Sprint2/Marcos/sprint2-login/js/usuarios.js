/* ==========================================================
   usuarios.js — Gestión de usuarios y de la sesión
   ----------------------------------------------------------
   Como solo podemos usar HTML, CSS y JavaScript, los usuarios se
   guardan en localStorage (el almacenamiento del navegador).

   Cada usuario tiene esta forma:
   { id, nombre, email, password, rol }   rol: 'estudiante' | 'maestro'

   La sesión (quién ha iniciado sesión) se guarda en sessionStorage,
   que es independiente para cada pestaña del navegador.
   ========================================================== */

const CLAVE_USUARIOS = 'tutorias.usuarios';
const CLAVE_SESION = 'tutorias.sesion';
const CLAVE_AVISO_REGISTRO = 'tutorias.avisoRegistro';

/* ---------- Lectura y escritura ---------- */

function obtenerUsuarios() {
  try {
    const usuarios = JSON.parse(localStorage.getItem(CLAVE_USUARIOS));
    return Array.isArray(usuarios) ? usuarios : [];
  } catch (error) {
    return [];
  }
}

function guardarUsuarios(usuarios) {
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuarios));
}

function generarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function buscarUsuarioPorEmail(email) {
  const emailNormalizado = email.trim().toLowerCase();
  return obtenerUsuarios().find(u => u.email === emailNormalizado) || null;
}

function buscarUsuarioPorId(id) {
  return obtenerUsuarios().find(u => u.id === id) || null;
}

/* ---------- Registro ---------- */

// Devuelve { ok: true, usuario } o { ok: false, error: 'texto del error' }
function registrarUsuario(datos) {
  const nombre = (datos.nombre || '').trim();
  const email = (datos.email || '').trim().toLowerCase();
  const password = datos.password || '';

  if (!nombre || !email || !password) {
    return { ok: false, error: 'Rellena todos los campos.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'El email no tiene un formato válido.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
  }
  if (datos.rol !== 'estudiante' && datos.rol !== 'maestro') {
    return { ok: false, error: 'Elige si eres estudiante o maestro.' };
  }
  if (buscarUsuarioPorEmail(email)) {
    return { ok: false, error: 'Ya existe una cuenta con ese email.' };
  }

  const usuario = { id: generarId(), nombre, email, password, rol: datos.rol };
  const usuarios = obtenerUsuarios();
  usuarios.push(usuario);
  guardarUsuarios(usuarios);
  return { ok: true, usuario };
}

/* ---------- Sesión ---------- */

// Devuelve el usuario si el email y la contraseña son correctos, o null
function iniciarSesion(email, password) {
  const usuario = buscarUsuarioPorEmail(email);
  if (!usuario || usuario.password !== password) return null;
  sessionStorage.setItem(CLAVE_SESION, usuario.id);
  return usuario;
}

function cerrarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
}

// Devuelve el usuario que ha iniciado sesión en esta pestaña, o null
function usuarioActual() {
  const id = sessionStorage.getItem(CLAVE_SESION);
  return id ? buscarUsuarioPorId(id) : null;
}
