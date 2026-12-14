/* ============================================================
   Tinkly · 실시간 도우미 / 사진 체크 / 저항 계산기
   ============================================================ */

import { SYMPTOMS } from '../data/troubleshooting.js';
import { PROJECTS } from '../data/projects.js';
import { getSettings } from '../store.js';
import { visionCheck } from '../ai.js';
import { openSettings } from './settings.js';
import { compute, DIGITS, MULTIPLIERS, TOLERANCES } from '../resistor.js';
import { el, toast } from '../ui.js';

/* ---------------- 사진 준비 (큰 사진은 줄여서 보내기) ---------------- */
function loadImage(file, maxSide = 1200) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('사진 파일만 올릴 수 있어요.'));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.85), width: w, height: h });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('사진을 읽을 수 없어요. 다른 사진으로 해 보세요.'));
    };
    img.src = url;
  });
}

/* ---------------- 사진 체크 카드 ---------------- */
function photoCard() {
  let photo = null;
  let busy = false;

  const preview = el('div', { class: 'photo-drop' });
  const fileCam = el('input', { type: 'file', accept: 'image/*', capture: 'environment', style: 'display:none' });
  const fileLib = el('input', { type: 'file', accept: 'image/*', style: 'display:none' });

  const drawEmpty = () => {
    preview.className = 'photo-drop';
    preview.innerHTML = '';
    preview.append(
      el('div', { style: 'font-size:34px', text: '📷' }),
      el('p', { style: 'font-weight:800;margin-top:6px', text: '회로 사진을 찍거나 올려 주세요' }),
      el('p', { class: 'muted', style: 'font-size:12.5px;margin-top:4px', text: '브레드보드 전체가 화면에 들어오게 위에서 찍으면 잘 보여요.' })
    );
  };
  drawEmpty();

  const setPhoto = async (file) => {
    try {
      const img = await loadImage(file);
      photo = img;
      preview.className = 'photo-drop has';
      preview.innerHTML = '';
      preview.append(el('img', { src: img.dataUrl, alt: '올린 회로 사진' }));
      preview.append(
        el(
          'div',
          { class: 'row', style: 'padding:10px 12px;background:#fff;border-top:1px solid var(--line)' },
          el('span', { class: 'pill pill--green', text: `사진 준비 완료 · ${img.width}×${img.height}` }),
          el('span', { class: 'spacer' }),
          el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: '다시 고르기', onclick: () => fileLib.click() })
        )
      );
      status('', '');
    } catch (err) {
      status(String(err.message || err), 'err');
    }
  };

  fileCam.addEventListener('change', () => fileCam.files?.[0] && setPhoto(fileCam.files[0]));
  fileLib.addEventListener('change', () => fileLib.files?.[0] && setPhoto(fileLib.files[0]));

  preview.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    fileLib.click();
  });

  const ctxSelect = el('select', { class: 'input', style: 'padding:10px 12px' });
  ctxSelect.append(el('option', { value: '', text: '지금 만드는 프로젝트 (선택)' }));
  for (const p of PROJECTS) {
    const og = el('optgroup', { label: `${p.emoji} ${p.title}` });
    p.steps.forEach((s, i) => {
      og.append(el('option', { value: `${p.title} · ${i + 1}단계 ${s.title}`, text: `${i + 1}. ${s.title}` }));
    });
    ctxSelect.append(og);
  }

  const question = el('input', { class: 'input', type: 'text', placeholder: '예) 초록 LED만 안 켜져요', maxlength: '120' });

  const statusBox = el('div', { class: 'status-line', style: 'display:none' });
  const status = (msg, kind = 'wait') => {
    statusBox.style.display = msg ? 'block' : 'none';
    statusBox.className = `status-line ${kind}`;
    statusBox.textContent = msg;
  };

  const result = el('div', { style: 'display:none;margin-top:14px' });
  const runBtn = el('button', { class: 'btn btn--primary', type: 'button', text: '🔍 사진 AI 점검' });

  runBtn.addEventListener('click', async () => {
    if (busy) return;
    const s = getSettings();
    if (!s.apiKey) {
      result.style.display = 'none';
      status('사진 AI 점검은 내 API 키가 필요해요. 설정에서 키를 넣으면 사진을 실제로 보내 점검해요. 키가 없어도 아래 “증상별 점검표”와 “저항 계산기”는 바로 쓸 수 있어요.', 'wait');
      statusBox.append(
        ' ',
        el('button', {
          class: 'btn btn--ghost btn--sm',
          type: 'button',
          style: 'margin-left:8px',
          text: '설정 열기',
          onclick: (e) => {
            e.stopPropagation();
            openSettings();
          },
        })
      );
      return;
    }
    if (!photo) {
      status('먼저 회로 사진을 찍거나 올려 주세요.', 'err');
      return;
    }
    busy = true;
    runBtn.disabled = true;
    const old = runBtn.textContent;
    runBtn.innerHTML = '<span class="loader"></span> 사진을 보고 있어요…';
    status('', '');
    result.style.display = 'none';
    try {
      const out = await visionCheck({
        settings: s,
        imageDataUrl: photo.dataUrl,
        mimeType: 'image/jpeg',
        context: ctxSelect.value || '브레드보드 조립 중',
        question: question.value.trim(),
      });
      result.style.display = 'block';
      result.innerHTML = '';
      result.append(
        el(
          'div',
          { class: 'bp-block' },
          el('h3', { text: `🤖 AI 점검 결과 · ${out.model}` }),
          el('div', { class: 'bp-in' }, el('div', { style: 'white-space:pre-wrap;font-size:14.5px;line-height:1.7', text: out.text }))
        ),
        el('p', { class: 'muted', style: 'font-size:11.5px;margin-top:8px', text: 'AI가 사진을 보고 한 이야기예요. 위험해 보이면 먼저 전원을 빼세요. 참고만 하고 직접 확인해 주세요.' })
      );
    } catch (err) {
      status(`점검이 안 됐어요: ${err.message || err}`, 'err');
    } finally {
      busy = false;
      runBtn.disabled = false;
      runBtn.textContent = old;
    }
  });

  return el(
    'section',
    { class: 'card card-pad' },
    el(
      'div',
      { class: 'section-head', style: 'margin-bottom:12px' },
      el(
        'div',
        {},
        el('h2', { style: 'font-size:18px', text: '📷 사진으로 점검받기' }),
        el('p', { text: '찍어서 올리면 어디가 이상한지 봐 드려요. (AI 점검은 내 API 키 필요)' })
      )
    ),
    preview,
    el(
      'div',
      { class: 'row', style: 'margin-top:12px' },
      el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: '📸 카메라로 찍기', onclick: () => fileCam.click() }),
      el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: '🖼️ 앨범에서 고르기', onclick: () => fileLib.click() }),
      fileCam,
      fileLib
    ),
    el('div', { class: 'field', style: 'margin-top:14px' }, el('label', { text: '지금 단계' }), ctxSelect),
    el('div', { class: 'field' }, el('label', { text: '궁금한 점 (선택)' }), question),
    el('div', { class: 'row' }, runBtn),
    statusBox,
    result
  );
}

/* ---------------- 증상별 점검표 ---------------- */
function symptomCard() {
  const card = el(
    'section',
    { class: 'card card-pad' },
    el(
      'div',
      { class: 'section-head', style: 'margin-bottom:12px' },
      el('div', {}, el('h2', { style: 'font-size:18px', text: '🩺 증상별 점검표' }), el('p', { text: '인터넷 없이도 동작해요. 하나씩 눌러서 확인하세요.' }))
    )
  );
  for (const sym of SYMPTOMS) {
    const d = el('details', { class: 'symptom' });
    const cells = [];
    const ol = el('ol', {});
    sym.steps.forEach((text) => {
      const li = el('li', {}, el('span', { class: 'tick', text: '✓' }), el('span', { text }));
      li.addEventListener('click', () => {
        li.classList.toggle('done');
        const all = cells.every((c) => c.classList.contains('done'));
        d.classList.toggle('all-done', all);
      });
      cells.push(li);
      ol.append(li);
    });
    d.append(
      el('summary', {}, el('span', { text: sym.icon }), el('span', { text: sym.title }), el('span', { class: 'chev', text: '›' })),
      el('div', { class: 'body' }, el('p', { class: 'muted', style: 'font-size:12.5px;margin-bottom:10px', text: sym.lead }), ol, el('div', { class: 'fix', text: sym.fix }))
    );
    card.append(d);
  }
  return card;
}

/* ---------------- 저항 계산기 ---------------- */
function resistorSVG(colors) {
  const bands = colors
    .map((c, i) => `<rect x="${86 + i * 21}" y="26" width="13" height="48" fill="${c}"/>`)
    .join('');
  return `<svg viewBox="0 0 330 100" role="img" aria-label="저항 색띠 미리보기">
    <line x1="6" y1="50" x2="330" y2="50" stroke="#B9B2A4" stroke-width="3" stroke-linecap="round"/>
    <rect x="70" y="18" width="190" height="64" rx="20" fill="#E9D9B8" stroke="#C9B489" stroke-width="1.6"/>
    ${bands}
    <rect x="70" y="18" width="190" height="64" rx="20" fill="none" stroke="#00000018" stroke-width="1.4"/>
    <rect x="70" y="18" width="190" height="64" rx="20" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="1"/>
  </svg>`;
}

function resistorCard() {
  const mk = (label, list, def, key) => {
    const sel = el('select', { id: `band-${key}`, 'aria-label': label });
    list.forEach((c) => sel.append(el('option', { value: c.id, text: c.name, selected: c.id === def })));
    return { sel, node: el('div', { class: 'band' }, el('label', { for: `band-${key}`, text: label }), sel) };
  };

  const b1 = mk('1번 띠', DIGITS, 'red', '1');
  const b2 = mk('2번 띠', DIGITS, 'red', '2');
  const b3 = mk('3번 띠', MULTIPLIERS, 'brown', '3');
  const b4 = mk('4번 띠', TOLERANCES, 'gold', '4');

  const visual = el('div', { class: 'res-visual' });
  const value = el('div', { class: 'res-value' });
  const sub = el('div', { class: 'res-sub' });
  const tip = el('div', { class: 'res-tip' });

  const update = () => {
    const c1 = DIGITS.find((d) => d.id === b1.sel.value);
    const c2 = DIGITS.find((d) => d.id === b2.sel.value);
    const c3 = MULTIPLIERS.find((d) => d.id === b3.sel.value);
    const c4 = TOLERANCES.find((d) => d.id === b4.sel.value);
    const r = compute(c1, c2, c3, c4);
    visual.innerHTML = resistorSVG([c1.hex, c2.hex, c3.hex, c4.hex]);
    value.textContent = r.label;
    sub.textContent = `±${r.tol}%  ·  ${r.range}  ·  색띠 ${r.bands}`;
    tip.textContent = r.tip;
  };

  [b1, b2, b3, b4].forEach((b) => b.sel.addEventListener('change', update));
  update();

  return el(
    'section',
    { class: 'card card-pad' },
    el(
      'div',
      { class: 'section-head', style: 'margin-bottom:12px' },
      el('div', {}, el('h2', { style: 'font-size:18px', text: '🎗️ 4색 저항 계산기' }), el('p', { text: '색띠를 고르면 값이 바로 나와요.' }))
    ),
    el(
      'div',
      { class: 'resistor-calc' },
      el('div', { class: 'band-picker' }, b1.node, b2.node, b3.node, b4.node),
      visual,
      el('div', { class: 'res-out' }, value, sub, tip)
    )
  );
}

export function renderHelper() {
  const s = getSettings();
  const wrap = el('div', { class: 'wrap' });
  wrap.append(
    el(
      'div',
      { class: 'guide-head' },
      el(
        'div',
        {},
        el('span', { class: 'eyebrow', text: '실시간 도우미' }),
        el('h1', { text: '막혔을 때 여기로' }),
        el('p', {
          class: 'muted',
          style: 'margin-top:6px',
          text: '불이 안 켜지거나 소리가 안 날 때, 원인을 하나씩 짚어 봐요. 사진 점검은 선택이에요.',
        })
      )
    )
  );

  const keyNotice = s.apiKey
    ? el('div', { class: 'status-line ok', text: '🔑 API 키가 저장돼 있어요. 사진을 올리고 “사진 AI 점검”을 누르면 실제로 점검해요.' })
    : el('div', {
        class: 'status-line wait',
        html: '🔒 지금은 <b>사진 AI 점검만</b> 키가 필요해요. 키 없이도 증상별 점검표·저항 계산기는 모두 바로 동작해요.',
      });

  wrap.append(el('div', { class: 'stack' }, keyNotice, photoCard(), el('div', { class: 'tool-grid' }, symptomCard(), resistorCard())));
  return wrap;
}
