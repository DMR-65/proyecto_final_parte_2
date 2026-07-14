const API_URL = '/api';

// Lee el token CSRF de la cookie para el patrón double-submit
function getCsrfToken() {
  const match = document.cookie.match(/(?:^|;\s*)csrfToken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

// Función para sanitizar texto (previene XSS)
function sanitize(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  // Sanitizar inputs
  const name = sanitize(document.getElementById('name').value.trim());
  const email = sanitize(document.getElementById('email').value.trim().toLowerCase());
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const errorDiv = document.getElementById('error');
  const successDiv = document.getElementById('success');

  // Limpiar mensajes
  errorDiv.textContent = '';
  successDiv.textContent = '';

  // Validaciones del lado del cliente
  if (!name || name.length < 2) {
    errorDiv.textContent = 'El nombre debe tener al menos 2 caracteres';
    return;
  }

  if (name.length > 100) {
    errorDiv.textContent = 'El nombre no puede exceder 100 caracteres';
    return;
  }

  if (password.length < 8) {
    errorDiv.textContent = 'El password debe tener al menos 8 caracteres';
    return;
  }

  // Verificar que el password tenga letras y números
  const hasLetters = /[a-zA-Z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  if (!hasLetters || !hasNumbers) {
    errorDiv.textContent = 'El password debe contener letras y números';
    return;
  }

  if (password !== confirmPassword) {
    errorDiv.textContent = 'Los passwords no coinciden';
    return;
  }

  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errorDiv.textContent = 'El email no es válido';
    return;
  }

  try {
    const response = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': getCsrfToken()
      },
      credentials: 'include',
      body: JSON.stringify({
        name,
        email,
        password
      })
    });

    const data = await response.json();

    if (response.ok) {
      successDiv.textContent = '¡Cuenta creada! Redirigiendo al login...';
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    } else {
      errorDiv.textContent = data.error || 'Error al crear la cuenta';
    }
  } catch (error) {
    errorDiv.textContent = 'Error de conexión';
  }
});
