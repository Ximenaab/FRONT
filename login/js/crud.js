// Obtener referencia al formulario del DOM
const formularioRegistro = document.getElementById('signupForm');

// Cuando el documento haya cargado completamente, se mostrará la tabla de usuarios almacenados
document.addEventListener('DOMContentLoaded', mostrarTabla);


// ------------------------------------------------------
// EVENTO SUBMIT DEL FORMULARIO DE REGISTRO
// ------------------------------------------------------
formularioRegistro.addEventListener('submit', (e) => {
    // Evita que el formulario recargue la página al enviarse
    e.preventDefault();

    // Captura los valores ingresados en los inputs
    const nombre = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const rol = document.getElementById('rol').value;

    // Obtiene los usuarios existentes del localStorage (si no hay, devuelve un array vacío)
    const Usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    // Verifica si el correo ya está registrado
    const validarMail = Usuarios.find(usuario => usuario.email === email);
    console.log('Consultando el mail en la BD');

    if (validarMail) {
        // Si ya existe un usuario con ese email, se alerta al usuario
        alert('Este usuario ya se encuentra registrado');
    } else {
        // Si no existe, se agrega el nuevo usuario al arreglo
        Usuarios.push({ nombre: nombre, email: email, password: password, rol: rol });

        // Se guarda nuevamente el arreglo actualizado en localStorage
        localStorage.setItem('usuarios', JSON.stringify(Usuarios));

        alert('Usuario registrado con éxito');

        // Limpia los campos del formulario
        document.getElementById('name').value = "";
        document.getElementById('email').value = "";
        document.getElementById('password').value = "";
        document.getElementById('rol').value = "";

        // Refresca la tabla de usuarios
        mostrarTabla();
    }
});


// ------------------------------------------------------
// FUNCIÓN PARA MOSTRAR LOS USUARIOS EN UNA TABLA
// ------------------------------------------------------
function mostrarTabla() {
    const Usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    let html = "";

    // Recorre cada usuario y construye una fila HTML
    Usuarios.forEach(function (usuario, index) {
        html += `
            <tr>
                <th scope="row">${index + 1}</th>
                <td>${usuario.nombre}</td>
                <td>${usuario.email}</td>
                <td>${usuario.password}</td>
                <td>${usuario.rol}</td>
                <td><button class="btnActualizar" onclick="actualizarUsuario(${index})">Actualizar</button></td>
                <td><button onclick="eliminarUsuario(${index})" class="btnEliminar">Eliminar</button></td>
            </tr>`;
    });

    // Inserta las filas en el tbody de la tabla
    document.getElementById('tbody').innerHTML = html;
    console.log("Se generó la tabla");
}


// ------------------------------------------------------
// FUNCIÓN PARA ACTUALIZAR UN USUARIO
// ------------------------------------------------------
function actualizarUsuario(index) {
    const btnActualizar = document.getElementById('btnActualizar');
    const btnGuardar = document.getElementById('btnGuardar');

    // Mostrar botón de actualizar y ocultar el de guardar
    btnActualizar.style.display = 'block';
    btnGuardar.style.display = 'none';

    const Usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    // Precarga los datos del usuario seleccionado en los inputs
    document.getElementById('name').value = Usuarios[index].nombre;
    document.getElementById('email').value = Usuarios[index].email;
    document.getElementById('password').value = Usuarios[index].password; // <--- se corrigió "passdword"
    document.getElementById('rol').value = Usuarios[index].rol;

    // Cuando se hace clic en "Actualizar", se guardan los cambios
    btnActualizar.onclick = function () {
        Usuarios[index].nombre = document.getElementById('name').value;
        Usuarios[index].email = document.getElementById('email').value;
        Usuarios[index].password = document.getElementById('password').value;
        Usuarios[index].rol = document.getElementById('rol').value;

        // Se actualiza la información en localStorage
        localStorage.setItem('usuarios', JSON.stringify(Usuarios));

        // Se limpian los campos
        document.getElementById('name').value = "";
        document.getElementById('email').value = "";
        document.getElementById('password').value = "";
        document.getElementById('rol').value = "";

        // Se restauran los botones
        btnActualizar.style.display = 'none';
        btnGuardar.style.display = 'block';

        // Se vuelve a mostrar la tabla actualizada
        mostrarTabla();
    };
}


// ------------------------------------------------------
// FUNCIÓN PARA ELIMINAR UN USUARIO
// ------------------------------------------------------
function eliminarUsuario(index) {
    const Usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    // Elimina el elemento en la posición indicada
    Usuarios.splice(index, 1);

    // Actualiza el localStorage
    localStorage.setItem('usuarios', JSON.stringify(Usuarios));

    // Refresca la tabla
    mostrarTabla();
}