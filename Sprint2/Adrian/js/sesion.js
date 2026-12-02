// Recuperar el usuario que ha iniciado sesión
function comprobarSesion() {
    let usuario = usuarioActual();

    if (!usuario) {
        window.location.href = '../sprint1-login/sprint1-login/index.html';
        return null;
    }
    return usuario;
}

// Mostrar los datos del usuario conectado
function mostrarDatosUsuario() {
    let usuario = comprobarSesion();

    if (!usuario) {
        return;
    }

    let nombreUsuario = document.getElementById('nombre-usuario');
    let rolUsuario = document.getElementById('rol-usuario');

    if (nombreUsuario) {
        nombreUsuario.textContent = usuario.nombre;
    }

    if (rolUsuario) {
        rolUsuario.textContent = usuario.rol === 'maestro' ? 'Profesor' : 'Alumno';
    }
}

// Mostrar las opciones según el rol
function mostrarOpcionesPorRol() {
    let usuario = comprobarSesion();

    if (!usuario) {
        return;
    }

    let opcionesAlumno = document.querySelectorAll('.solo-alumno');
    let opcionesProfesor = document.querySelectorAll('.solo-profesor');

    if (usuario.rol === 'estudiante') {
        opcionesAlumno.forEach(function(opcion) {
            opcion.hidden = false;
        });
        opcionesProfesor.forEach(function(opcion) {
            opcion.hidden = true;
        });

    } else if (usuario.rol === 'maestro') {
        opcionesProfesor.forEach(function(opcion) {
            opcion.hidden = false;
        });
        opcionesAlumno.forEach(function(opcion) {
            opcion.hidden = true;
        });

    }
}

// Gestionar el cierre de sesión
function gestionarCierreSesion() {
    let botonSalir = document.getElementById('boton-salir');

    if (botonSalir) {
        botonSalir.addEventListener('click', function() {
            cerrarSesion();
            window.location.href = '../sprint1-login/sprint1-login/index.html';
        });
    }
}

// Ejecutar las funciones cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    let usuario = comprobarSesion();

    if (usuario) {
        mostrarDatosUsuario();
        mostrarOpcionesPorRol();
        gestionarCierreSesion();
    }
});
