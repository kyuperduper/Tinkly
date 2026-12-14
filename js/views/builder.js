/* ============================================================
   Tinkly · 나만의 만들기 (설계 도우미)
   ============================================================ */

import { buildBlueprint, FEATURES, suggestProject } from '../blueprint.js';
import { PROJECTS } from '../data/projects.js';
import { getSettings, getState } from '../store.js';
import { enhanceBlueprint } from '../ai.js';
import { openSettings } from './settings.js';
import { copyText, difficultyBricks, download, el, toast } from '../ui.js';

const PRESETS = [
  '어두워지면 켜지는 책상 조명',
  '누르면 소리가 나는 버튼 장난감',
  '더워지면 알려 주는 책상 온도계',
  '사람이 오면 도는 작은 문',
];

export function renderBuilder() {
  const wrap = el('div', { class: 'wrap' });

  let picked = new Set();
  const pickedDefault = getState().builderPicked;

  const input = el('textarea', { class: 'input', id: 'idea-input', maxlength: '200', placeholder: '예) 어두워지면 스스로 켜지는 책상 조명을 만들고 싶어요' });

  const toggleGrid = el('div', { class: 'part-toggle-grid' });
  FEATURES.forEach((f) => {
    const cb = el('input', { type: 'checkbox', value: f.id, checked: pickedDefault?.includes(f.id) || false });
    if (cb.checked) picked.add(f.id);
    const label = el('label', { class: `part-toggle ${cb.checked ? 'on' : ''}` }, cb, el('span', { text: `${f.emoji} ${f.short || f.name}` }));
    cb.addEventListener('change', () => {
      if (cb.checked) picked.add(f.id);
      else picked.delete(f.id);
      label.classList.toggle('on', cb.checked);
    });
    toggleGrid.append(label);
  });

  const out = el('div', { class: 'stack', style: 'margin-top:18px' });

  const presetRow = el(
    'div',
    { class: 'row', style: 'margin-top:10px' },
    ...PRESETS.map((p) =>
      el('button', {
        class: 'btn btn--ghost btn--sm',
        type: 'button',
        text: p,
        onclick: () => {
          input.value = p;
          run();
        },
      })
    )
  );

  function run() {
    const text = input.value.trim();
    const bp = buildBlueprint({ text, picked: [...picked], title: text || '나만의 만들기' });
    out.innerHTML = '';

    if (bp.empty) {
      out.append(
        el(
          'div',
          { class: 'card card-pad' },
          el('h3', { style: 'font-size:16px', text: '만들고 싶은 것에 맞는 부품을 골라 주세요' }),
          el('p', { class: 'muted', style: 'margin-top:8px;font-size:14px', text: '위에서 부품을 하나 이상 고르거나, “LED로 무드등” 처럼 만들 것을 적어 주세요. 고른 부품으로 부품 목록 · 배선표 · 시작 코드를 만들어 드려요.' }),
          el(
            'div',
            { style: 'margin-top:14px' },
            el(
              'div',
              { class: 'row' },
              ...FEATURES.slice(0, 4).map((f) =>
                el('button', {
                  class: 'btn btn--primary btn--sm',
                  type: 'button',
                  text: `${f.emoji} ${f.short || f.name}로 시작`,
                  onclick: () => {
                    picked.add(f.id);
                    toggleGrid.querySelectorAll('input').forEach((c) => {
                      if (c.value === f.id) {
                        c.checked = true;
                        c.closest('.part-toggle').classList.add('on');
                      }
                    });
                    run();
                  },
                })
              )
            )
          )
        )
      );
      return;
    }

    const suggested = suggestProject(bp.features, PROJECTS);
    const s = getSettings();
    let codeTab = 'arduino';

    const codeHost = el('div', {});
    const paintCode = () => {
      const c = codeTab === 'arduino' ? bp.code.arduino : bp.code.micropython;
      const file = codeTab === 'arduino' ? 'my_idea.ino' : 'my_idea.py';
      codeHost.innerHTML = '';
      const tabs = el(
        'div',
        { class: 'code-tabs' },
        el('button', { type: 'button', class: codeTab === 'arduino' ? 'on' : '', text: 'Arduino (C++)', onclick: () => { codeTab = 'arduino'; paintCode(); } }),
        el('button', { type: 'button', class: codeTab === 'micropython' ? 'on' : '', text: 'MicroPython (ESP32)', onclick: () => { codeTab = 'micropython'; paintCode(); } })
      );
      const pre = el('pre', { class: 'code' });
      pre.textContent = c;
      codeHost.append(
        tabs,
        pre,
        el(
          'div',
          { class: 'code-actions' },
          el('button', {
            class: 'btn btn--primary btn--sm',
            type: 'button',
            text: '📋 복사',
            onclick: async () => toast((await copyText(c)) ? '코드를 복사했어요!' : '복사가 안 됐어요.'),
          }),
          el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: `⬇ ${file}`, onclick: () => { download(file, c); toast(`${file} 저장했어요.`); } })
        )
      );
    };
    paintCode();

    out.append(
      el(
        'div',
        { class: 'card card-pad' },
        el('span', { class: 'eyebrow', text: '설계 초안' }),
        el('h2', { style: 'margin-top:10px;font-size:22px', text: text || '나만의 만들기' }),
        el(
          'div',
          { class: 'row', style: 'margin-top:10px' },
          el('span', { class: 'pill', html: `${difficultyBricks(bp.difficulty)} <span style="margin-left:5px">난이도 ${bp.difficulty}</span>` }),
          el('span', { class: 'pill', text: `⏱ 약 ${bp.minutes}분` }),
          ...bp.featureNames.map((n) => el('span', { class: 'pill pill--blue', text: n }))
        ),
        suggested
          ? el(
              'a',
              { class: 'btn btn--green', style: 'margin-top:14px', href: `#/project/${suggested.id}`, text: `🧱 비슷한 가이드로 연습하기 · ${suggested.title}` }
            )
          : null
      ),
      el(
        'div',
        { class: 'blueprint' },
        el(
          'div',
          { class: 'bp-block' },
          el('h3', { text: '📦 필요한 부품' }),
          el(
            'div',
            { class: 'bp-in' },
            el(
              'ul',
              { class: 'part-list' },
              ...bp.parts.map((p) => el('li', {}, el('span', { class: 'qty', text: `×${p.qty}` }), el('span', {}, el('span', { text: p.name }), p.note ? el('small', { text: p.note }) : null)))
            )
          )
        ),
        el(
          'div',
          { class: 'bp-block' },
          el('h3', { text: '🔌 기본 배선 연결표' }),
          el(
            'div',
            { class: 'bp-in', style: 'padding:0' },
            el(
              'table',
              { class: 'wire-table' },
              el('thead', {}, el('tr', {}, el('th', { text: '여기서' }), el('th', { text: '여기로' }), el('th', { text: '메모' }))),
              el('tbody', {}, ...bp.wiring.map((w) => el('tr', {}, el('td', { text: w.from }), el('td', { text: w.to }), el('td', { class: 'muted', text: w.note }))))
            )
          )
        ),
        el(
          'div',
          { class: 'bp-block' },
          el('h3', { text: '🛡️ 안전 주의사항' }),
          el('div', { class: 'bp-in' }, el('ul', { class: 'plain' }, ...bp.safety.map((s2) => el('li', { text: s2 }))))
        ),
        el(
          'div',
          { class: 'bp-block' },
          el('h3', { text: '💾 시작 코드' }),
          el('div', { class: 'bp-in' }, codeHost)
        )
      )
    );

    // AI 보강
    const aiBox = el('div', { class: 'bp-block' });
    const aiBtn = el('button', {
      class: 'btn btn--ghost btn--sm',
      type: 'button',
      text: s.apiKey ? '🤖 AI에게 한 번 더 물어보기' : '🔑 AI 보강 (키가 필요해요)',
    });
    const aiOut = el('div', { class: 'bp-in', style: 'display:none' });
    aiBtn.addEventListener('click', async () => {
      const cfg = getSettings();
      if (!cfg.apiKey) {
        aiOut.style.display = 'block';
        aiOut.innerHTML = '';
        aiOut.append(
          el('p', { class: 'muted', style: 'font-size:13px', text: 'AI 보강은 내 API 키가 필요해요. 키가 없어도 위 설계 초안은 실제 부품·배선·코드로 바로 쓸 수 있어요.' }),
          el('button', { class: 'btn btn--primary btn--sm', style: 'margin-top:8px', type: 'button', text: '설정에서 키 넣기', onclick: () => openSettings() })
        );
        return;
      }
      aiBtn.disabled = true;
      const old = aiBtn.textContent;
      aiBtn.innerHTML = '<span class="loader"></span> 생각하는 중…';
      aiOut.style.display = 'block';
      aiOut.innerHTML = '';
      aiOut.append(el('p', { class: 'muted', text: 'AI가 초안을 보고 있어요…' }));
      try {
        const bpText = [
          `부품: ${bp.parts.map((p) => p.name).join(', ')}`,
          `배선: ${bp.wiring.map((w) => `${w.from} → ${w.to}`).join(' / ')}`,
          `안전: ${bp.safety.join(' ')}`,
        ].join('\n');
        const res = await enhanceBlueprint({ settings: cfg, request: text || bp.featureNames.join(', '), blueprintText: bpText });
        aiOut.innerHTML = '';
        aiOut.append(
          el('div', { style: 'white-space:pre-wrap;font-size:14px;line-height:1.7', text: res.text }),
          el('p', { class: 'muted', style: 'font-size:11.5px;margin-top:8px', text: `모델: ${res.model} · 참고용이에요. 실제 부품 확인은 직접 해 주세요.` })
        );
      } catch (err) {
        aiOut.innerHTML = '';
        aiOut.append(el('p', { class: 'status-line err', text: `AI 보강이 안 됐어요: ${err.message || err}` }));
      } finally {
        aiBtn.disabled = false;
        aiBtn.textContent = old;
      }
    });
    aiBox.append(el('h3', { text: '🤖 AI 보강 (선택)' }), el('div', { class: 'bp-in' }, aiBtn, aiOut));
    out.append(aiBox);

    // 선택 저장
    try {
      const st = getState();
      st.builderPicked = [...picked];
    } catch {
      /* 무시 */
    }
  }

  wrap.append(
    el(
      'div',
      { class: 'guide-head' },
      el(
        'div',
        {},
        el('span', { class: 'eyebrow', text: '나만의 만들기' }),
        el('h1', { text: '하고 싶은 걸 말해 주세요' }),
        el('p', { class: 'muted', style: 'margin-top:6px', text: '부품 목록, 배선표, 안전 주의, 시작 코드까지 초안을 만들어 드려요. 그대로 따라 하면 바로 만들 수 있어요.' })
      )
    )
  );

  wrap.append(
    el(
      'section',
      { class: 'card card-pad' },
      el('label', { for: 'idea-input', style: 'font-weight:800;font-size:14px;display:block;margin-bottom:7px', text: '① 무엇을 만들고 싶나요?' }),
      input,
      presetRow,
      el('div', { class: 'divider' }),
      el('p', { style: 'font-weight:800;font-size:14px;margin-bottom:8px', text: '② 가지고 있는 부품을 골라 주세요 (선택)' }),
      toggleGrid,
      el(
        'div',
        { class: 'row', style: 'margin-top:16px' },
        el('button', { class: 'btn btn--primary', type: 'button', text: '🧩 설계 만들어 주세요', onclick: run })
      )
    )
  );
  wrap.append(out);

  return wrap;
}
