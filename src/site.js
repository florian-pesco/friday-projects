// Small conveniences. The site works without any of this.
(() => {
  const lang = document.documentElement.lang || 'en';

  // R opens a random project, L switches language.
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    const key = e.key.toLowerCase();
    if (key === 'r') {
      let urls = [];
      try { urls = JSON.parse(document.body.dataset.random || '[]'); } catch { /* ignore */ }
      const here = new URL(location.href).pathname;
      const others = urls.filter((u) => new URL(u, location.href).pathname !== here);
      const pick = (others.length ? others : urls)[Math.floor(Math.random() * (others.length || urls.length))];
      if (pick) location.href = pick;
    } else if (key === 'l') {
      document.querySelector('[data-lang-switch]')?.click();
    }
  });

  // The build only knows the day it ran, so work out the coming Friday here.
  const next = document.querySelector('[data-next-friday]');
  if (next) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = (5 - today.getDay() + 7) % 7;
    const friday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
    const date = `${String(friday.getDate()).padStart(2, '0')}.${String(friday.getMonth() + 1).padStart(2, '0')}.${friday.getFullYear()}`;
    const words = lang === 'de'
      ? [`${date}, heute`, `${date}, morgen`, `${date}, in ${days} Tagen`]
      : [`${date}, today`, `${date}, tomorrow`, `${date}, in ${days} days`];
    next.textContent = words[Math.min(days, 2)];
    next.dateTime = `${friday.getFullYear()}-${String(friday.getMonth() + 1).padStart(2, '0')}-${String(friday.getDate()).padStart(2, '0')}`;
  }

  // Idea box: send in the background so the visitor stays on the page.
  const form = document.querySelector('.ideabox');
  if (form) {
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'form-status';
      if (!form.getAttribute('action')) { status.textContent = form.dataset.offline; return; }
      button.disabled = true;
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        status.textContent = form.dataset.thanks;
        status.classList.add('ok');
      } catch {
        status.textContent = form.dataset.error;
      } finally {
        button.disabled = false;
      }
    });
  }
})();
