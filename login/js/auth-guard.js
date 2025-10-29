// PWM/login/js/auth-guard.js
const user = JSON.parse(localStorage.getItem('usuarioLogueado'));
const here = (location.pathname || '').toLowerCase();

// Si no hay sesión, al login
if (!user) {
  // desde /admin/ o cualquier protegido → al login
  location.href = '../login/html/login.html';
} else {
  const isAdminArea = here.includes('/admin/');
  const isAdmin = (user.rol || '').toLowerCase() === 'admin';
  if (isAdminArea && !isAdmin) {
    alert('No tienes permisos para acceder al panel de administrador.');
    location.href = '../index.html';
  }
}



