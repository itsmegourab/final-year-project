function ringMarkSVG() {
  return `<svg class="ring-mark" viewBox="0 0 26 26" xmlns="http://www.w3.org/2000/svg">
    <circle cx="13" cy="13" r="3" fill="#C4612F"/>
    <circle cx="13" cy="13" r="7" fill="none" stroke="#C4612F" stroke-width="1.4" opacity="0.6"/>
    <circle cx="13" cy="13" r="11.5" fill="none" stroke="#C4612F" stroke-width="1.2" opacity="0.3"/>
  </svg>`;
}

function renderHeader(activePath) {
  const user = getUser();
  const links = [
    { href: 'index.html', label: 'Find services' },
  ];

  let rightLinks = '';
  if (user) {
    rightLinks = `
      <a href="dashboard.html">Dashboard</a>
      <span class="muted">${escapeHtml(user.name)}</span>
      <button class="btn btn-ghost btn-sm" id="logoutBtn">Log out</button>
    `;
  } else {
    rightLinks = `
      <a href="login.html">Log in</a>
      <a href="register.html" class="btn btn-primary btn-sm">Get started</a>
    `;
  }

  document.getElementById('site-header').innerHTML = `
    <div class="wrap bar">
      <a href="index.html" class="brand">${ringMarkSVG()} Nearbi</a>
      <nav class="nav-links">
        ${links.map(l => `<a href="${l.href}">${l.label}</a>`).join('')}
        ${rightLinks}
      </nav>
    </div>
  `;

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearSession();
      window.location.href = 'index.html';
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function starString(rating) {
  if (!rating) return 'No reviews yet';
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full) + `  ${rating.toFixed(1)}`;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

document.addEventListener('DOMContentLoaded', () => renderHeader());
