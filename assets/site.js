(() => {
  'use strict';
  const menu = document.querySelector('.mobile-nav');
  if (menu) {
    document.addEventListener('click', event => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
  }
  const article = document.querySelector('.reading');
  if (!article) return;
  const nav = [...document.querySelectorAll('.rail nav a')].map(anchor => ({
    anchor, section: document.getElementById(anchor.hash.slice(1))
  })).filter(item => item.section);
  const meter = document.querySelector('.meter span');
  const indicator = document.getElementById('progress-text');
  const language = document.documentElement.lang;
  document.querySelector('.reading-progress').hidden = false;
  let scheduled = false;
  function update() {
    scheduled = false;
    const box = article.getBoundingClientRect();
    const distance = Math.max(1, box.height - window.innerHeight * .7);
    const ratio = Math.max(0, Math.min(1, (window.innerHeight * .14 - box.top) / distance));
    const percentage = Math.round(ratio * 100);
    meter.style.width = percentage + '%';
    indicator.textContent = language.startsWith('zh') ? '阅读进度 ' + percentage + '%' : percentage + '% read';
    let active = null;
    for (const item of nav) if (item.section.getBoundingClientRect().top < window.innerHeight * .33) active = item;
    for (const item of nav) {
      if (item === active) item.anchor.setAttribute('aria-current','location');
      else item.anchor.removeAttribute('aria-current');
    }
  }
  function schedule() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  document.addEventListener('toggle', schedule, true);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(schedule).observe(article);
  update();
})();
