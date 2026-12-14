/* ============================================================
   Tinkly · 공용 UI 도구 (토스트 · 툴팁 · 모달)
   ============================================================ */

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function $(sel, root = document) {
  return root.querySelector(sel);
}

export function $$(sel, root = document) {
  return [...root.querySelectorAll(sel)];
}

let toastTimer = null;
export function toast(msg, ms = 2400) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), ms);
}

/* ---------- 툴팁 ---------- */
let tipEl = null;
let tipTimer = null;

function ensureTip() {
  if (!tipEl) tipEl = document.getElementById('tooltip');
  return tipEl;
}

let tipShownAt = 0;

export function showTip(html, x, y) {
  const t = ensureTip();
  if (!t) return;
  tipShownAt = Date.now();
  t.innerHTML = html;
  t.classList.add('on');
  t.setAttribute('aria-hidden', 'false');
  const rect = t.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = x;
  let top = y - rect.height - 12;
  let flip = false;
  if (left + rect.width / 2 > vw - 10) {
    left = vw - 12;
    flip = true;
  }
  if (left - rect.width / 2 < 10) {
    left = 12;
    flip = false;
  }
  if (top < 8) top = y + 18;
  t.classList.toggle('flip', flip);
  t.style.left = `${Math.max(8, flip ? left : left)}px`;
  t.style.top = `${Math.max(8, top)}px`;
}

export function hideTip() {
  clearTimeout(tipTimer);
  const t = ensureTip();
  if (!t) return;
  t.classList.remove('on');
  t.setAttribute('aria-hidden', 'true');
}

/* SVG 안의 data-tip 요소에 마우스/터치 툴팁 붙이기 */
export function bindTips(root) {
  const onMove = (e) => {
    const target = e.target.closest?.('[data-tip]');
    if (!target) {
      hideTip();
      return;
    }
    const tip = target.getAttribute('data-tip');
    if (!tip) return;
    showTip(tip, e.clientX, e.clientY);
  };
  root.addEventListener('mousemove', onMove);
  root.addEventListener('mouseleave', hideTip);
  root.addEventListener('click', (e) => {
    const target = e.target.closest?.('[data-tip]');
    if (!target) {
      hideTip();
      return;
    }
    const r = target.getBoundingClientRect();
    showTip(target.getAttribute('data-tip'), r.left + r.width / 2, r.top);
    clearTimeout(tipTimer);
    tipTimer = setTimeout(hideTip, 2600);
  });
  window.addEventListener('scroll', () => {
    // 방금 띄운 툴팁은 스크롤 직후에도 잠시 유지해요 (hover 시 자동 스크롤 때문에 사라지지 않게)
    if (Date.now() - tipShownAt > 600) hideTip();
  }, { passive: true });
}

/* ---------- 모달 ---------- */
export function openModal({ title, sub, body, actions = [], onClose }) {
  const root = document.getElementById('modal-root');
  root.innerHTML = '';
  const close = () => {
    root.innerHTML = '';
    document.removeEventListener('keydown', onKey);
    onClose?.();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };
  const box = el('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || '설정' });
  if (title) box.append(el('h2', { text: title }));
  if (sub) box.append(el('p', { class: 'sub', text: sub }));
  box.append(body);
  if (actions.length) {
    const row = el('div', { class: 'modal-actions' });
    actions.forEach((a) => {
      row.append(
        el('button', {
          class: `btn ${a.variant || 'btn--ghost'} ${a.grow ? 'grow' : ''} ${a.small ? 'btn--sm' : ''}`,
          type: 'button',
          onclick: async (ev) => {
            const keep = a.onClick?.(ev);
            const result = keep instanceof Promise ? await keep : keep;
            if (result !== false) close();
          },
          text: a.label,
        })
      );
    });
    box.append(row);
  }
  const backdrop = el('div', { class: 'modal-backdrop' }, box);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  root.append(backdrop);
  document.addEventListener('keydown', onKey);
  return { close, box };
}

/* ---------- 기타 ---------- */
export function fmtMinutes(m) {
  if (m < 60) return `약 ${m}분`;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `약 ${h}시간 ${mm ? `${mm}분` : ''}`.trim();
}

export function difficultyBricks(level, max = 3) {
  return `<span class="diff" aria-label="난이도 ${level}/${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < level ? 'on' : ''}"></i>`).join('')}</span>`;
}

export function download(filename, text, mime = 'text/plain') {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}
