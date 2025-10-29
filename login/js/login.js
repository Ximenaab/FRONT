// PWM/login/js/login.js

const formularioLogin = document.getElementById('loginForm');
const adminQuickBtn   = document.getElementById('adminQuick');

const ATTEMPTS_KEY = 'loginAttempts';
const LOCK_MINUTES = 15;

// ---------- Crear usuario administrador por defecto ----------
function createDefaultAdmin() {
  const defaultAdmin = {
    nombre: 'Administrador',
    email: 'admin@mozzafiato.local',
    password: 'Admin123*',
    rol: 'admin'
  };

  let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
  const existe = usuarios.some(
    (u) => (u.email || '').toLowerCase() === defaultAdmin.email.toLowerCase()
  );

  if (!existe) {
    usuarios.push(defaultAdmin);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    console.log('✅ Usuario administrador creado por defecto.');
  }
}
createDefaultAdmin();

// ---------- Control de intentos ----------
function isLocked(email) {
  const store = JSON.parse(localStorage.getItem(ATTEMPTS_KEY)) || {};
  const rec = store[email];
  if (!rec) return false;
  if (rec.count < 3) return false;
  const elapsed = Date.now() - rec.lastFail;
  const msLock = LOCK_MINUTES * 60 * 1000;
  if (elapsed >= msLock) {
    delete store[email];
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(store));
    return false;
  }
  return true;
}
function registerFail(email) {
  const store = JSON.parse(localStorage.getItem(ATTEMPTS_KEY)) || {};
  const rec = store[email] || { count: 0, lastFail: 0 };
  rec.count += 1;
  rec.lastFail = Date.now();
  store[email] = rec;
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(store));
}
function resetAttempts(email) {
  const store = JSON.parse(localStorage.getItem(ATTEMPTS_KEY)) || {};
  if (store[email]) {
    delete store[email];
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(store));
  }
}

// ---------- Acceso rápido como administrador ----------
if (adminQuickBtn) {
  adminQuickBtn.addEventListener('click', () => {
    const adminUser = {
      nombre: 'Administrador',
      email: 'admin@mozzafiato.local',
      password: 'Admin123*',
      rol: 'admin'
    };
    localStorage.setItem('usuarioLogueado', JSON.stringify(adminUser));
    alert('Ingresando como Administrador...');
    window.location.href = '../../admin/admin.html';
  });
}

// ---------- Login normal ----------
if (formularioLogin) {
  formularioLogin.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;

    if (isLocked(email)) {
      alert(`Tu cuenta está bloqueada por ${LOCK_MINUTES} minutos tras varios intentos fallidos. Intenta más tarde.`);
      return;
    }

    const Usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const user = Usuarios.find(u => (u.email || '').toLowerCase() === email && u.password === password);

    if (!user) {
      registerFail(email);
      const store = JSON.parse(localStorage.getItem(ATTEMPTS_KEY)) || {};
      const left = 3 - (store[email]?.count || 0);
      alert(left > 0
        ? `Usuario y/o contraseña inválida. Intentos restantes: ${left}`
        : `Se alcanzó el máximo de intentos. Bloqueo por ${LOCK_MINUTES} minutos.`);
      return;
    }

    resetAttempts(email);
    localStorage.setItem('usuarioLogueado', JSON.stringify(user));

    if ((user.rol || '').toLowerCase() === 'admin') {
        window.location.href = '../../admin/admin.html';
    }   else {
    // Si es usuario normal → perfil / tienda
        window.location.href = '../../user/user.html';
}

  });
}
