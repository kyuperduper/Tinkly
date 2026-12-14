/* ============================================================
   Tinkly · 앱 시작점 (라우터 · 설정 · PWA)
   ============================================================ */

import { PROJECTS } from './data/projects.js';
import { renderHome, renderProjectList } from './views/home.js';
import { renderGuide } from './views/guide.js';
import { renderHelper } from './views/helper.js';
import { renderDictionary } from './views/dictionary.js';
import { renderBuilder } from './views/builder.js';
import { openSettings, bindGlobal } from './views/settings.js';
import { bumpVisit } from './store.js';
import { el } from './ui.js';

const view = document.getElementById('view');

const routes = [
  { re: /^\/home\/?$/, nav: 'home', run: () => renderHome(PROJECTS) },
  { re: /^\/projects\/?$/, nav: 'projects', run: () => renderProjectList(PROJECTS) },
  { re: /^\/project\/([\w-]+)\/?$/, nav: 'projects', run: (m) => renderGuide(m[1]) },
  { re: /^\/helper\/?$/, nav: 'helper', run: () => renderHelper() },
  { re: /^\/dictionary\/?$/, nav: 'dictionary', run: () => renderDictionary() },
  { re: /^\/builder\/?$/, nav: 'builder', run: () => renderBuilder() },
];

function currentPath() {
  const h = location.hash.replace(/^#/, '');
  return h || '/home';
}

function setNav(name) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const on = a.getAttribute('data-nav') === name;
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function notFound() {
  return el(
    'div',
    { class: 'wrap wrap--narrow' },
    el(
      'div',
      { class: 'empty' },
      el('h2', { text: '이 페이지는 없어요' }),
      el('p', { text: '주소를 다시 확인하거나 내 공방으로 돌아가 주세요.' }),
      el('p', {}, el('a', { class: 'btn btn--primary', href: '#/home', text: '내 공방으로' }))
    )
  );
}

export function navigate(path) {
  if (location.hash === `#${path}`) render();
  else location.hash = `#${path}`;
}

let renderToken = 0;

async function render() {
  const path = currentPath();
  const token = ++renderToken;
  let matched = null;
  let params = null;
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      matched = r;
      params = m;
      break;
    }
  }
  hideTooltip();
  let node;
  try {
    node = matched ? await matched.run(params) : notFound();
  } catch (err) {
    console.error(err);
    node = el(
      'div',
      { class: 'wrap wrap--narrow' },
      el('div', { class: 'empty' }, el('h2', { text: '화면을 그리다가 문제가 생겼어요' }), el('p', { text: String(err?.message || err) }))
    );
  }
  if (token !== renderToken) return;
  view.innerHTML = '';
  view.append(node);
  setNav(matched?.nav || '');
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

function hideTooltip() {
  const t = document.getElementById('tooltip');
  if (t) t.classList.remove('on');
}

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', () => {});

bumpVisit();
bindGlobal();
document.getElementById('btn-settings')?.addEventListener('click', () => openSettings());
render();

/* ---------- PWA ---------- */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* 오프라인 저장은 지원되지 않아도 앱은 그대로 동작해요 */
    });
  });
}
