// ------------------------------------------------------
// CAPTURA DEL FORMULARIO DE REGISTRO
// ------------------------------------------------------

// Se obtiene el formulario con el id 'signupForm' desde el documento HTML
const formularioRegistro = document.getElementById('signupForm');


// ------------------------------------------------------
// EVENTO SUBMIT DEL FORMULARIO
// ------------------------------------------------------
formularioRegistro.addEventListener('submit', (e) => {
    // Evita que el formulario recargue la página al enviarse
    e.preventDefault();  
    
    // Captura los valores ingresados por el usuario en los campos del formulario
    const nombre = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // ------------------------------------------------------
    // ALMACENAMIENTO LOCAL DE USUARIOS
    // ------------------------------------------------------

    // Se obtiene del localStorage la lista de usuarios previamente registrados
    // Si no existe la clave 'usuarios', devuelve un arreglo vacío
    const Usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    // Verifica si el email ingresado ya existe en la lista de usuarios
    const validarMail = Usuarios.find(usuario => usuario.email === email);

    // ------------------------------------------------------
    // VALIDACIÓN Y REGISTRO DE NUEVO USUARIO
    // ------------------------------------------------------

    if (validarMail) {
        // Si el email ya está registrado, muestra una alerta
        alert('Este usuario ya se encuentra registrado');
    } else {
        // Si no existe, se crea un nuevo objeto usuario y se agrega al arreglo
        // Por defecto, el rol del usuario se establece como "cliente"
        Usuarios.push({ nombre: nombre, email: email, password: password, rol: "cliente" });

        // Se guarda el arreglo actualizado en localStorage en formato JSON
        localStorage.setItem('usuarios', JSON.stringify(Usuarios));

        // Mensaje de confirmación
        alert('Usuario registrado con éxito');

        // Redirige al usuario a la página de inicio de sesión
        window.location.href = 'login.html';
    }
});