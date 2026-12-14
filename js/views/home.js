/* ============================================================
   Tinkly · 내 공방 (홈) & 프로젝트 목록
   ============================================================ */

import { BADGES, earnedBadges, getState, stats } from '../store.js';
import { el, difficultyBricks, fmtMinutes } from '../ui.js';

function heroArt() {
  const cols = Array.from({ length: 11 }, (_, i) => 44 + i * 24);
  const holes = [];
  for (const x of cols) {
    for (const y of [130, 144, 158, 192, 206]) {
      holes.push(`<circle cx="${x}" cy="${y}" r="3.2" fill="#C6BAA4"/><circle cx="${x}" cy="${y}" r="1.4" fill="#7B7263" opacity=".6"/>`);
    }
  }
  return `<svg viewBox="0 0 320 264" width="100%" aria-hidden="true">
    <defs>
      <linearGradient id="hbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EFE6D6"/><stop offset="1" stop-color="#DFD3BE"/></linearGradient>
      <radialGradient id="hglow"><stop offset="0" stop-color="#F2B705" stop-opacity=".55"/><stop offset="1" stop-color="#F2B705" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="24" y="90" width="272" height="126" rx="14" fill="url(#hbg)" stroke="#D3C8B5" stroke-width="1.6"/>
    <rect x="30" y="96" width="260" height="114" rx="10" fill="none" stroke="#ffffff" stroke-opacity=".55"/>
    <rect x="32" y="164" width="256" height="18" rx="4" fill="#DCD1BD"/>
    ${holes.join('')}
    <circle cx="140" cy="170" r="46" fill="url(#hglow)"/>
    <rect x="88" y="136" width="52" height="16" rx="7" fill="#EAD9B6" stroke="#C7B187"/>
    <rect x="96" y="136" width="5.6" height="16" fill="#C62B2B"/>
    <rect x="106" y="136" width="5.6" height="16" fill="#C62B2B"/>
    <rect x="116" y="136" width="5.6" height="16" fill="#7A4A21"/>
    <rect x="126" y="136" width="5.6" height="16" fill="#C9A227"/>
    <line x1="140" y1="158" x2="140" y2="164" stroke="#9C9484" stroke-width="2.6"/>
    <line x1="140" y1="182" x2="140" y2="192" stroke="#9C9484" stroke-width="2.6"/>
    <path d="M126 166 a14 14 0 0 1 28 0 z" fill="#F2B705" stroke="#0000002a" stroke-width="1"/>
    <ellipse cx="140" cy="166" rx="14" ry="3.6" fill="#F2B705" opacity=".9"/>
    <ellipse cx="135" cy="160" rx="4.6" ry="3.4" fill="#ffffff" opacity=".6"/>
    <path d="M88 144 C 74 144 66 136 66 122 L66 58" stroke="#E05252" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="66" cy="54" r="4.6" fill="#E05252"/>
    <path d="M140 206 C 140 226 154 234 176 234 L 250 234" stroke="#3A7BD5" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="254" cy="234" r="4.6" fill="#3A7BD5"/>
    <text x="66" y="40" text-anchor="middle" font-size="11" font-weight="800" fill="#C44343" font-family="sans-serif">5V</text>
    <text x="254" y="256" text-anchor="middle" font-size="11" font-weight="800" fill="#2A5FA6" font-family="sans-serif">GND</text>
  </svg>`;
}

function projectCard(p) {
  const st = getState();
  const prog = st.progress[p.id];
  const card = el('a', { class: 'project-card', href: `#/project/${p.id}`, style: `--stripe:${p.stripe}` });
  if (prog?.done) card.append(el('span', { class: 'done-flag', text: '완성' }));
  card.append(
    el('span', { class: 'emoji', text: p.emoji }),
    el('h3', { text: p.title }),
    el('p', { class: 'sub', text: p.subtitle }),
    el(
      'div',
      { class: 'meta-row' },
      el('span', { class: 'pill', html: `${difficultyBricks(p.difficulty)} <span style="margin-left:5px">난이도 ${p.difficulty}</span>` }),
      el('span', { class: 'pill', text: `⏱ ${fmtMinutes(p.minutes)}` }),
      el('span', { class: 'pill pill--blue', text: `${p.steps.length}단계` }),
      el('span', { class: 'pill pill--purple', text: `부품 ${p.parts.length}종` })
    )
  );
  return card;
}

export function renderHome(projects) {
  const st = getState();
  const s = stats(projects);
  const badges = earnedBadges(projects);
  const wrap = el('div', { class: 'wrap' });

  const last = st.lastProject ? projects.find((p) => p.id === st.lastProject) : null;

  wrap.append(
    el(
      'section',
      { class: 'hero' },
      el(
        'div',
        {},
        el('span', { class: 'eyebrow', text: '🧱 Tinkly 공방' }),
        el('h1', { html: '오늘은 무엇을<br>만들어 볼까요?' }),
        el('p', {
          class: 'lead',
          text: '전자 부품을 처음 만지는 사람도 괜찮아요. 그림을 보면서 한 단계씩 따라 하면 20분 뒤엔 내 손으로 만든 불빛이 켜져요.',
        }),
        el(
          'div',
          { class: 'hero-cta' },
          el('a', {
            class: 'btn btn--primary',
            href: last ? `#/project/${last.id}` : '#/project/rainbow-light',
            text: last ? `이어서 만들기 · ${last.title}` : '첫 프로젝트 시작하기',
          }),
          el('a', { class: 'btn btn--ghost', href: '#/helper', text: '🔧 도우미 먼저 보기' })
        )
      ),
      el('div', { class: 'hero-art', html: heroArt() })
    )
  );

  // 진행 요약
  wrap.append(
    el(
      'section',
      { class: 'section' },
      el(
        'div',
        { class: 'stats' },
        el(
          'div',
          { class: 'stat' },
          el('b', { text: `${s.done} / ${s.total}` }),
          el('span', { text: '완성한 프로젝트' }),
          el('div', { class: 'bricks' }, ...Array.from({ length: s.total }, (_, i) => el('i', { class: i < s.done ? 'on' : '' })))
        ),
        el(
          'div',
          { class: 'stat' },
          el('b', { text: String(s.learned) }),
          el('span', { text: '배운 부품' }),
          el('div', { class: 'bricks' }, ...Array.from({ length: 6 }, (_, i) => el('i', { class: i < s.learned ? 'on' : '' })))
        ),
        el(
          'div',
          { class: 'stat' },
          el('b', { text: `${badges.length} / ${BADGES.length}` }),
          el('span', { text: '모은 배지' }),
          el('div', { class: 'bricks' }, ...Array.from({ length: BADGES.length }, (_, i) => el('i', { class: i < badges.length ? 'on' : '' })))
        )
      )
    )
  );

  // 프로젝트
  wrap.append(
    el(
      'section',
      { class: 'section' },
      el(
        'div',
        { class: 'section-head' },
        el('div', {}, el('h2', { text: '🧱 따라 만들기' }), el('p', { text: '부품이 5개 안팎인 것부터 시작해 보세요.' })),
        el('a', { class: 'btn btn--ghost btn--sm', href: '#/projects', text: '전체 보기' })
      ),
      el('div', { class: 'project-grid' }, ...projects.map(projectCard))
    )
  );

  // 배지
  wrap.append(
    el(
      'section',
      { class: 'section' },
      el('div', { class: 'section-head' }, el('div', {}, el('h2', { text: '🎖️ 내 배지' }), el('p', { text: '하나씩 모으면 공방 장인이 돼요.' }))),
      el(
        'div',
        { class: 'badge-grid' },
        ...BADGES.map((b) => {
          const on = badges.includes(b.id);
          return el(
            'div',
            { class: `badge ${on ? 'on' : ''}` },
            el('span', { class: 'b-ico', text: b.icon }),
            el('span', {}, el('b', { text: b.name }), el('small', { text: on ? '획득!' : b.desc }))
          );
        })
      )
    )
  );

  // 도구
  wrap.append(
    el(
      'section',
      { class: 'section' },
      el('div', { class: 'section-head' }, el('div', {}, el('h2', { text: '🧰 바로 쓰는 도구' }), el('p', { text: '막혔을 때, 새로 만들고 싶을 때.' }))),
      el(
        'div',
        { class: 'project-grid' },
        el(
          'a',
          { class: 'project-card', href: '#/helper', style: '--stripe:#F2B705' },
          el('span', { class: 'emoji', text: '🔧' }),
          el('h3', { text: '실시간 도우미' }),
          el('p', { class: 'sub', text: '불이 안 켜질 때 원인을 하나씩 짚어 봐요. 사진으로 점검도 할 수 있어요.' })
        ),
        el(
          'a',
          { class: 'project-card', href: '#/builder', style: '--stripe:#7B61FF' },
          el('span', { class: 'emoji', text: '💡' }),
          el('h3', { text: '나만의 만들기' }),
          el('p', { class: 'sub', text: '“자동으로 물 주는 화분” 같은 아이디어를 부품 목록과 배선표로 바꿔 줘요.' })
        ),
        el(
          'a',
          { class: 'project-card', href: '#/dictionary', style: '--stripe:#3A7BD5' },
          el('span', { class: 'emoji', text: '📚' }),
          el('h3', { text: '부품 도감' }),
          el('p', { class: 'sub', text: '부품 9종을 그림으로 익혀요. 다리 방향, 쓰임새를 한눈에.' })
        )
      )
    )
  );

  return wrap;
}

export function renderProjectList(projects) {
  const wrap = el('div', { class: 'wrap' });
  wrap.append(
    el(
      'div',
      { class: 'guide-head' },
      el(
        'div',
        {},
        el('span', { class: 'eyebrow', text: '조립 가이드' }),
        el('h1', { text: '따라 만들기 프로젝트' }),
        el('p', { class: 'muted', style: 'margin-top:6px', text: '각 프로젝트는 그림 가이드 · 안전 체크 · Arduino/MicroPython 코드를 모두 담고 있어요.' })
      )
    )
  );
  wrap.append(el('div', { class: 'project-grid' }, ...projects.map(projectCard)));
  return wrap;
}
