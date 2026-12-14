/* ============================================================
   Tinkly · 조립 가이드
   ============================================================ */

import { getProject, PROJECTS } from '../data/projects.js';
import { renderBoardSVG } from '../board.js';
import { completeProject, getState, passSafety, setStep } from '../store.js';
import { bindTips, copyText, difficultyBricks, download, el, fmtMinutes, toast } from '../ui.js';

function notFound() {
  return el('div', { class: 'wrap wrap--narrow' }, el('div', { class: 'empty' }, el('h2', { text: '그런 프로젝트는 없어요' })));
}

export function renderGuide(id) {
  const project = getProject(id);
  if (!project) return notFound();

  const stored = getState().progress[id];
  const isDone = Boolean(stored?.done);
  let step = Math.min(Math.max(0, stored?.step ?? 0), project.steps.length - 1);
  let bigLabels = false;
  let codeTab = 'arduino';
  const safetyState = new Map();
  let safetyCredited = false;

  const wrap = el('div', { class: 'wrap' });

  /* ---------------- 머리 ---------------- */
  const head = el(
    'div',
    { class: 'guide-head' },
    el(
      'div',
      {},
      el('a', { class: 'crumb', href: '#/projects', text: '← 조립 가이드' }),
      el('h1', { style: 'margin-top:8px', html: `${project.emoji} ${project.title}` }),
      el(
        'div',
        { class: 'row', style: 'margin-top:8px' },
        el('span', { class: 'pill', html: `${difficultyBricks(project.difficulty)} <span style="margin-left:5px">난이도 ${project.difficulty}</span>` }),
        el('span', { class: 'pill', text: `⏱ ${fmtMinutes(project.minutes)}` }),
        el('span', { class: 'pill pill--blue', text: `${project.steps.length}단계` }),
        isDone ? el('span', { class: 'pill pill--green', text: '✓ 완성했어요' }) : null
      )
    ),
    el('a', { class: 'btn btn--ghost btn--sm', href: '#/helper', text: '🔧 막혔어요' })
  );
  wrap.append(head);

  /* ---------------- 무대 ---------------- */
  const boardHost = el('div', {});
  const hint = el('div', { class: 'hint-scroll', text: '← → 옆으로 밀면 브레드보드 전체가 보여요' });
  const stepPane = el('div', { class: 'step-pane' });

  const bigToggle = el('input', { type: 'checkbox', id: 'big-labels' });
  bigToggle.addEventListener('change', () => {
    bigLabels = bigToggle.checked;
    paintBoard();
  });

  const stage = el(
    'section',
    { class: 'stage' },
    el(
      'div',
      { class: 'stage-bar' },
      el('span', { class: 'pill pill--orange', text: '🧱 브레드보드 위에서 보기' }),
      el('span', { class: 'grow' }),
      el('label', { class: 'switch', for: 'big-labels' }, bigToggle, el('span', { text: '핀 번호 크게 보기' }))
    ),
    hint,
    el('div', { class: 'board-scroll' }, boardHost),
    stepPane
  );

  /* ---------------- 코드 ---------------- */
  const codeBox = el('div', {});
  const codeCard = el(
    'section',
    { class: 'card card-pad', style: 'margin-top:16px' },
    el('div', { class: 'section-head', style: 'margin-bottom:10px' }, el('div', {}, el('h2', { style: 'font-size:17px', text: '💾 코드 (복사해서 붙여넣기)' }))),
    codeBox
  );

  /* ---------------- 사이드 ---------------- */
  const sideParts = el(
    'div',
    { class: 'side-card' },
    el('h3', { text: '📦 준비물' }),
    el(
      'ul',
      { class: 'part-list' },
      ...project.parts.map((p) =>
        el('li', {}, el('span', { class: 'qty', text: `×${p.qty}` }), el('span', {}, el('span', { text: p.name }), p.note ? el('small', { text: p.note }) : null))
      )
    )
  );

  const stepperList = el('ul', { class: 'stepper' });
  const sideSteps = el('div', { class: 'side-card' }, el('h3', { text: '🗺️ 단계' }), stepperList);

  const side = el(
    'aside',
    { class: 'side' },
    sideParts,
    sideSteps,
    el(
      'div',
      { class: 'side-card' },
      el('h3', { text: '💡 이 회로에서 배우는 것' }),
      el(
        'div',
        { class: 'row' },
        ...project.learn.map((lid) =>
          el('a', { class: 'pill pill--blue', href: '#/dictionary', text: lid === 'led' ? 'LED' : lid === 'resistor' ? '저항' : lid === 'breadboard' ? '브레드보드' : lid === 'wire' ? '점퍼선' : lid === 'power' ? 'GND·전원' : lid === 'button' ? '택트 스위치' : lid === 'buzzer' ? '피에조 부저' : lid === 'ldr' ? '조도센서' : '온도센서' })
        )
      )
    )
  );

  wrap.append(el('div', { class: 'guide-layout' }, el('div', {}, stage, codeCard), side));

  /* ---------------- 그리기 ---------------- */
  function paintBoard() {
    const s = project.steps[step];
    boardHost.innerHTML = renderBoardSVG(project, step, { bigLabels, focus: s.focus || {} });
  }

  function paintStepper() {
    stepperList.innerHTML = '';
    project.steps.forEach((st, i) => {
      const li = el(
        'li',
        { class: i === step ? 'on' : i < step ? 'done' : '' },
        el(
          'button',
          {
            type: 'button',
            onclick: () => go(i),
          },
          el('span', { class: 'dot', text: i < step ? '✓' : String(i + 1) }),
          el('span', { text: st.title })
        )
      );
      stepperList.append(li);
    });
  }

  function paintStep() {
    const s = project.steps[step];
    stepPane.innerHTML = '';
    const isLast = step === project.steps.length - 1;

    stepPane.append(
      el(
        'div',
        { class: 'step-top' },
        el('span', { class: 'step-num', text: String(step + 1) }),
        el('h2', { text: s.title }),
        el('span', { class: 'spacer' }),
        el('span', { class: 'step-count', text: `${step + 1} / ${project.steps.length}` })
      ),
      el('p', { class: 'step-say', html: s.say })
    );

    if (s.why) {
      const d = el('details', { class: 'why' }, el('summary', { text: '왜 이렇게 꽂을까? (10초 원리)' }), el('div', { class: 'why-body', html: s.why }));
      stepPane.append(d);
    }

    let safetyOk = true;
    if (s.safety && s.safety.length) {
      const box = el('div', { class: 'safety' }, el('h3', { text: '🛡️ 전원 켜기 전 안전 체크' }), el('p', { class: 'lead', text: '하나씩 눌러서 확인해요. 모두 확인해야 다음으로 넘어갈 수 있어요.' }));
      const boxes = [];
      const recount = () => {
        const all = boxes.every((b) => b.checked);
        safetyOk = all;
        nextBtn.disabled = !all;
        if (all && !safetyCredited) {
          safetyCredited = true;
          passSafety();
        }
      };
      s.safety.forEach((text, i) => {
        const key = `${project.id}:${step}:${i}`;
        const input = el('input', { type: 'checkbox', checked: Boolean(safetyState.get(key)) });
        const label = el('label', { class: `check ${safetyState.get(key) ? 'done' : ''}` }, input, el('span', { text }));
        input.addEventListener('change', () => {
          safetyState.set(key, input.checked);
          label.classList.toggle('done', input.checked);
          recount();
        });
        boxes.push(input);
        box.append(label);
      });
      stepPane.append(box);
      safetyOk = boxes.every((b) => b.checked);
    }

    const prevBtn = el('button', { class: 'btn btn--ghost', type: 'button', text: '← 이전', onclick: () => go(step - 1) });
    prevBtn.disabled = step === 0;

    const doneNow = Boolean(getState().progress[project.id]?.done);
    const nextBtn = isLast
      ? doneNow
        ? el('a', { class: 'btn btn--green', href: '#/home', text: '🏠 내 공방에서 보기' })
        : el('button', { class: 'btn btn--green', type: 'button', text: '🎉 완성! 기록 남기기', onclick: finish })
      : el('button', { class: 'btn btn--primary', type: 'button', text: '다음 →', onclick: () => go(step + 1) });
    if (s.safety && s.safety.length) nextBtn.disabled = !safetyOk;

    stepPane.append(el('div', { class: 'step-nav' }, prevBtn, el('span', { class: 'grow' }), nextBtn));

    if (isLast) {
      const idx = PROJECTS.findIndex((p) => p.id === project.id);
      const nextP = PROJECTS[idx + 1];
      if (nextP) {
        stepPane.append(
          el(
            'div',
            { class: 'row', style: 'margin-top:12px' },
            el('a', { class: 'btn btn--ghost btn--sm', href: `#/project/${nextP.id}`, text: `다음 프로젝트 → ${nextP.emoji} ${nextP.title}` })
          )
        );
      }
    }

    paintStepper();
  }

  function paintCode() {
    const c = project.code[codeTab];
    codeBox.innerHTML = '';
    const tabs = el(
      'div',
      { class: 'code-tabs' },
      ...Object.entries(project.code).map(([key, val]) =>
        el('button', {
          type: 'button',
          class: key === codeTab ? 'on' : '',
          text: val.label,
          onclick: () => {
            codeTab = key;
            paintCode();
          },
        })
      )
    );
    const note = el('p', { class: 'code-note', text: c.note || '' });
    const pre = el('pre', { class: 'code' });
    pre.textContent = c.code;
    const actions = el(
      'div',
      { class: 'code-actions' },
      el('button', {
        class: 'btn btn--primary btn--sm',
        type: 'button',
        text: '📋 코드 복사',
        onclick: async () => {
          const ok = await copyText(c.code);
          toast(ok ? '코드를 복사했어요. 아두이노 IDE에 붙여넣으세요!' : '복사가 안 됐어요. 코드를 직접 선택해 주세요.');
        },
      }),
      el('button', {
        class: 'btn btn--ghost btn--sm',
        type: 'button',
        text: `⬇ ${c.file} 내려받기`,
        onclick: () => {
          download(c.file, c.code);
          toast(`${c.file} 파일을 저장했어요.`);
        },
      })
    );
    codeBox.append(tabs, note, pre, actions);
  }

  function go(next) {
    if (next < 0 || next >= project.steps.length) return;
    step = next;
    setStep(project.id, step);
    paintBoard();
    paintStep();
    const top = stage.getBoundingClientRect().top + window.scrollY - 70;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
  }

  function finish() {
    completeProject(project.id, project.learn);
    toast('🎉 완성! 내 공방에 기록했어요. 배지도 확인해 보세요.');
    head.querySelectorAll('.pill--green').forEach((n) => n.remove());
    head.querySelector('.row')?.append(el('span', { class: 'pill pill--green', text: '✓ 완성했어요' }));
    paintStep();
  }

  /* ---------------- 시작 ---------------- */
  // 안전 체크 상태 기본값
  project.steps.forEach((s, si) => {
    (s.safety || []).forEach((_, i) => safetyState.set(`${project.id}:${si}:${i}`, false));
  });

  paintBoard();
  paintStep();
  paintCode();
  bindTips(boardHost);

  return wrap;
}
