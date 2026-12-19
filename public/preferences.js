// Настройки React сохраняются для всех страниц этого же сайта.
try {
  const saved = JSON.parse(localStorage.getItem('psyhelp-pz24-preferences'));
  if (saved?.theme === 'dark') document.documentElement.dataset.theme = 'dark';
  if (saved?.language === 'en') {
    const labels = {
      '/catalog': 'Catalog', '/plan': 'My plan', '/consultations': 'Requests',
      '/tests': 'Tests', '/my': 'My requests', '/add': 'New request',
      '/login': 'Sign in', '/logout': 'Sign out',
    };
    document.addEventListener('DOMContentLoaded', () => {
      for (const link of document.querySelectorAll('.site-header a')) {
        if (labels[link.pathname]) link.textContent = labels[link.pathname];
      }
    });
  }
} catch {
  // При недоступном localStorage используются исходные настройки.
}
