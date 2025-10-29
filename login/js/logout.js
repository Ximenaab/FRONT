// ------------------------------------------------------
// VALIDACIÓN DE SESIÓN ACTIVA
// ------------------------------------------------------

// Se obtiene del localStorage el usuario que inició sesión
// Si no existe, devuelve "false"
const validarUsuarioLogueado = JSON.parse(localStorage.getItem('usuarioLogueado')) || false;

// Si no hay un usuario logueado (es decir, la sesión no existe o fue cerrada)
if (!validarUsuarioLogueado) {
    // Se redirige automáticamente al formulario de inicio de sesión
    window.location.href = 'login.html';
}

// ------------------------------------------------------
// FUNCIÓN DE CIERRE DE SESIÓN (LOGOUT)
// ------------------------------------------------------

// Se obtiene el botón con id="logout" del DOM
const btnLogout = document.getElementById('logout');

// Se agrega un evento al botón para detectar el clic
btnLogout.addEventListener('click', () => {
    // Mostrar un mensaje informando que el usuario está saliendo
    alert('Saliendo del sistema');

    // Eliminar los datos del usuario logueado del localStorage
    // (opcional, pero recomendado para cerrar correctamente la sesión)
    localStorage.removeItem('usuarioLogueado');

    // Redirigir nuevamente al login
    window.location.href = 'login.html';
});