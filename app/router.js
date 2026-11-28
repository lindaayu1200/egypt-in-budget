const routes = [];
export function route(path, render) { routes.push({path, render}); }
export function getHash() { return location.hash.replace(/^#/, '') || '/'; }
export function navigate(path) { location.hash = path; }
export function start(mount) {
  async function render() {
    window.__shotReady = false;
    const hash = getHash();
    const match = routes.find(r => r.path === hash) || routes.find(r => r.path === '*');
    mount.innerHTML = '';
    mount.classList.remove('page-in');
    const node = await match.render(hash);
    mount.append(node);
    requestAnimationFrame(()=>mount.classList.add('page-in'));
    setTimeout(()=>{ window.__shotReady = true; }, 900);
  }
  window.addEventListener('hashchange', render);
  render();
}
export function navLink(path, label, sub='') {
  const a = document.createElement('a');
  a.href = '#' + path;
  a.className = 'nav-link';
  a.dataset.path = path;
  a.innerHTML = `<span class="nav-label">${label}</span>${sub?`<span class="nav-sub">${sub}</span>`:''}`;
  return a;
}
export function syncNav() {
  const h = getHash();
  document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.path === h));
}
window.addEventListener('hashchange', syncNav);
