/* ============================================================
   Tinkly · 부품 도감
   ============================================================ */

import { COMPONENT_DOCS } from '../data/projects.js';
import { addLearned, isLearned, toggleLearned } from '../store.js';
import { el, openModal, toast } from '../ui.js';

const ART = {
  breadboard: `<svg viewBox="0 0 200 110" aria-hidden="true">
    <rect x="10" y="18" width="180" height="74" rx="8" fill="#F1EBE0" stroke="#DCD3C4"/>
    <rect x="10" y="50" width="180" height="8" fill="#E2DACC"/>
    <line x1="18" y1="28" x2="182" y2="28" stroke="#E05252" stroke-width="2" opacity=".4"/>
    <line x1="18" y1="82" x2="182" y2="82" stroke="#3A7BD5" stroke-width="2" opacity=".4"/>
    ${Array.from({ length: 10 }, (_, i) => {
      const x = 26 + i * 16;
      return `<circle cx="${x}" cy="44" r="2.6" fill="#CFC6B6"/><circle cx="${x}" cy="64" r="2.6" fill="#CFC6B6"/>
              <circle cx="${x}" cy="28" r="2" fill="#D8CFC0"/><circle cx="${x}" cy="82" r="2" fill="#D8CFC0"/>`;
    }).join('')}
  </svg>`,

  led: `<svg viewBox="0 0 200 110" aria-hidden="true">
    <circle cx="100" cy="46" r="30" fill="#F2B705" opacity=".2"/>
    <path d="M74 46a26 26 0 0 1 52 0v6H74z" fill="#F2B705" stroke="#00000022"/>
    <path d="M72 46h56" stroke="#00000018" stroke-width="2"/>
    <line x1="88" y1="52" x2="88" y2="94" stroke="#B9B2A4" stroke-width="3" stroke-linecap="round"/>
    <line x1="112" y1="52" x2="112" y2="84" stroke="#B9B2A4" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="90" cy="36" rx="8" ry="6" fill="#fff" opacity=".6"/>
    <text x="78" y="70" font-size="11" font-weight="800" fill="#8A8272" font-family="sans-serif">+</text>
    <text x="118" y="72" font-size="11" font-weight="800" fill="#8A8272" font-family="sans-serif">−</text>
    <path d="M126 26l10-8M132 34l12-3" stroke="#F2B705" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
  </svg>`,

  resistor: `<svg viewBox="0 0 200 110" aria-hidden="true">
    <line x1="14" y1="55" x2="186" y2="55" stroke="#B9B2A4" stroke-width="3" stroke-linecap="round"/>
    <rect x="52" y="34" width="96" height="42" rx="14" fill="#E9D9B8" stroke="#C9B489" stroke-width="1.6"/>
    <rect x="66" y="34" width="9" height="42" fill="#C62B2B"/>
    <rect x="80" y="34" width="9" height="42" fill="#C62B2B"/>
    <rect x="94" y="34" width="9" height="42" fill="#7A4A21"/>
    <rect x="122" y="34" width="9" height="42" fill="#C9A227"/>
    <rect x="52" y="34" width="96" height="42" rx="14" fill="none" stroke="#00000018" stroke-width="1.2"/>
  </svg>`,

  wire: `<svg viewBox="0 0 200 110" aria-hidden="true">
    <path d="M18 34 C60 34 40 70 96 70 C140 70 150 44 182 44" stroke="#E05252" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M18 82 C56 82 60 60 104 60 C146 60 152 76 182 76" stroke="#3A7BD5" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>
    <rect x="10" y="28" width="12" height="12" rx="3" fill="#1F2022"/>
    <rect x="10" y="76" width="12" height="12" rx="3" fill="#1F2022"/>
    <rect x="178" y="38" width="12" height="12" rx="3" fill="#1F2022"/>
    <rect x="178" y="70" width="12" height="12" rx="3" fill="#1F2022"/>
  </svg>`,

  button: `<svg viewBox="0 0 200 110" aria-hidden="true">
    <rect x="58" y="26" width="84" height="58" rx="7" fill="#D8D4CB" stroke="#A9A296" stroke-width="1.4"/>
    <rect x="62" y="30" width="76" height="50" rx="5" fill="#E9E6DF"/>
    <circle cx="100" cy="55" r="17" fill="#9EA3A8" stroke="#787D82" stroke-width="1.4"/>
    <circle cx="100" cy="52" r="11" fill="#B9BEC2"/>
    <line x1="70" y1="84" x2="70" y2="98" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
    <line x1="130" y1="84" x2="130" y2="98" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
    <line x1="70" y1="26" x2="70" y2="16" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
    <line x1="130" y1="26" x2="130" y2="16" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  buzzer: `<svg viewBox="0 0 200 110" aria-hidden="true">
    <circle cx="100" cy="48" r="30" fill="#2B2A28" stroke="#141312" stroke-width="1.4"/>
    <circle cx="100" cy="48" r="23" fill="#3A3836"/>
    <circle cx="100" cy="48" r="6" fill="#151413"/>
    <line x1="88" y1="76" x2="84" y2="98" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
    <line x1="112" y1="76" x2="116" y2="90" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
    <path d="M142 34a26 26 0 0 1 0 28M152 26a38 38 0 0 1 0 44" stroke="#7B61FF" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".55"/>
  </svg>`,

  ldr: `<svg viewBox="0 0 200 110" aria-hidden="true">
    <circle cx="100" cy="52" r="26" fill="#F0D9A8" stroke="#B99C63" stroke-width="1.6"/>
    <path d="M84 46h7v7h7v-7h7v7h7M84 60h7v-7h7v7h7v-7h7" fill="none" stroke="#7A5C2A" stroke-width="2" stroke-linejoin="round"/>
    <line x1="94" y1="76" x2="92" y2="98" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
    <line x1="106" y1="76" x2="108" y2="98" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
    <path d="M136 22l8-6M132 30l10-2" stroke="#F2B705" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`,

  power: `<svg viewBox="0 0 200 110" aria-hidden="true">
    <rect x="30" y="28" width="140" height="16" rx="8" fill="#E05252" opacity=".16"/>
    <rect x="30" y="58" width="140" height="16" rx="8" fill="#3A7BD5" opacity=".16"/>
    <text x="100" y="41" text-anchor="middle" font-size="11" font-weight="800" fill="#C44343" font-family="sans-serif">+ 5V (빨강)</text>
    <text x="100" y="71" text-anchor="middle" font-size="11" font-weight="800" fill="#2A5FA6" font-family="sans-serif">− GND (검정)</text>
    <path d="M100 78v14" stroke="#3A7BD5" stroke-width="2.6"/>
    <circle cx="100" cy="94" r="4" fill="#3A7BD5"/>
  </svg>`,

  temp: `<svg viewBox="0 0 200 110" aria-hidden="true">
    <path d="M74 96V52a26 24 0 0 1 52 0v44z" fill="#2B2A28" stroke="#141312" stroke-width="1.4"/>
    <text x="100" y="52" text-anchor="middle" font-size="10" font-weight="800" fill="#BFBBB2" font-family="monospace">TMP36</text>
    <line x1="84" y1="96" x2="84" y2="104" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
    <line x1="100" y1="96" x2="100" y2="104" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
    <line x1="116" y1="96" x2="116" y2="104" stroke="#9C9484" stroke-width="3" stroke-linecap="round"/>
    <text x="84" y="24" text-anchor="middle" font-size="9" font-weight="800" fill="#8A8272" font-family="sans-serif">5V</text>
    <text x="100" y="24" text-anchor="middle" font-size="9" font-weight="800" fill="#8A8272" font-family="sans-serif">OUT</text>
    <text x="116" y="24" text-anchor="middle" font-size="9" font-weight="800" fill="#8A8272" font-family="sans-serif">GND</text>
  </svg>`,
};

function openDoc(doc) {
  const learnedBtn = el('button', { class: 'btn btn--ghost btn--sm', type: 'button', id: 'learn-toggle' });
  const paint = () => {
    const on = isLearned(doc.id);
    learnedBtn.textContent = on ? '✓ 배운 부품이에요' : '배웠어요 표시하기';
    learnedBtn.classList.toggle('btn--green', on);
    learnedBtn.classList.toggle('btn--ghost', !on);
  };
  learnedBtn.addEventListener('click', () => {
    toggleLearned(doc.id);
    paint();
    toast(isLearned(doc.id) ? '배운 부품으로 기록했어요!' : '표시를 지웠어요.');
  });
  paint();

  const body = el(
    'div',
    {},
    el('div', { class: 'dict-art', style: 'border:1px solid var(--line);border-radius:14px;margin-bottom:14px', html: ART[doc.id] || '' }),
    el('p', { style: 'font-size:15px;line-height:1.7', text: doc.body }),
    el('div', { class: 'divider' }),
    el(
      'ul',
      { class: 'plain' },
      ...doc.facts.map((f) => el('li', { text: f }))
    ),
    el('div', { class: 'res-tip', style: 'margin-top:14px', text: `💡 ${doc.tip}` }),
    el('div', { class: 'row', style: 'margin-top:16px' }, learnedBtn)
  );

  openModal({ title: `${doc.emoji} ${doc.name}`, sub: doc.tagline, body, actions: [{ label: '닫기', variant: 'btn--primary', grow: true }] });
}

export function renderDictionary() {
  const wrap = el('div', { class: 'wrap' });
  wrap.append(
    el(
      'div',
      { class: 'guide-head' },
      el(
        'div',
        {},
        el('span', { class: 'eyebrow', text: '부품 도감' }),
        el('h1', { text: '부품 9종 한눈에 보기' }),
        el('p', { class: 'muted', style: 'margin-top:6px', text: '카드를 누르면 다리 방향과 쓰임새를 자세히 볼 수 있어요. “배웠어요”를 누르면 내 공방에 기록돼요.' })
      )
    )
  );

  const grid = el('div', { class: 'dict-grid' });
  Object.values(COMPONENT_DOCS).forEach((doc) => {
    const card = el('button', { class: 'dict-card', type: 'button', 'aria-label': `${doc.name} 자세히 보기` });
    card.append(
      el('div', { class: 'dict-art', html: ART[doc.id] || '' }),
      el('div', { class: 'dict-body' }, el('h3', { text: `${doc.emoji} ${doc.name}` }), el('p', { text: doc.short }),
        isLearned(doc.id) ? el('span', { class: 'pill pill--green', style: 'align-self:flex-start', text: '✓ 배움' }) : null)
    );
    card.addEventListener('click', () => openDoc(doc));
    grid.append(card);
  });
  wrap.append(grid);
  return wrap;
}

export { addLearned };
