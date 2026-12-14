/* ============================================================
   Tinkly · 설정 모달 (API 키 · 기록)
   ============================================================ */

import { getSettings, saveSettings, clearSettings, resetAll } from '../store.js';
import { PROVIDERS, testKey } from '../ai.js';
import { el, openModal, toast } from '../ui.js';

let bound = false;
export function bindGlobal() {
  if (bound) return;
  bound = true;
  window.addEventListener('hashchange', () => {
    document.getElementById('tooltip')?.classList.remove('on');
  });
}

export function openSettings() {
  const s = getSettings();
  let provider = s.provider || 'openai';

  const status = el('div', { class: 'status-line wait', style: 'display:none' });
  const keyInput = el('input', {
    class: 'input',
    type: 'password',
    id: 'api-key-input',
    placeholder: 'API 키를 붙여넣으세요',
    autocomplete: 'off',
    spellcheck: 'false',
    value: s.apiKey || '',
  });

  const providerRow = el('div', { class: 'seg' });
  const drawProviders = () => {
    providerRow.innerHTML = '';
    Object.values(PROVIDERS).forEach((p) => {
      const b = el('button', {
        type: 'button',
        class: p.id === provider ? 'on' : '',
        text: p.name,
        onclick: () => {
          provider = p.id;
          drawProviders();
          keyInput.placeholder = `${PROVIDERS[provider].name} ${PROVIDERS[provider].keyHint}`;
          setStatus('', '');
        },
      });
      providerRow.append(b);
    });
  };
  drawProviders();
  keyInput.placeholder = `${PROVIDERS[provider].name} ${PROVIDERS[provider].keyHint}`;

  const setStatus = (msg, kind) => {
    status.style.display = msg ? 'block' : 'none';
    status.className = `status-line ${kind || 'wait'}`;
    status.textContent = msg;
  };

  const showKey = el('input', { type: 'checkbox', id: 'show-key' });
  showKey.addEventListener('change', () => {
    keyInput.type = showKey.checked ? 'text' : 'password';
  });

  const keyLink = () => {
    const p = PROVIDERS[provider];
    return el(
      'div',
      { class: 'help' },
      '키 발급: ',
      el('a', { href: p.keyUrl, target: '_blank', rel: 'noopener noreferrer', text: p.keyUrl.replace('https://', '') })
    );
  };
  const linkBox = el('div');
  const drawLink = () => {
    linkBox.innerHTML = '';
    linkBox.append(keyLink());
  };
  drawLink();
  providerRow.addEventListener('click', drawLink);

  const body = el(
    'div',
    {},
    el(
      'div',
      { class: 'field' },
      el('label', { text: '제공자' }),
      providerRow,
      el('div', { class: 'help', text: `사진 점검은 ${PROVIDERS[provider].model} 모델로 보내요.` })
    ),
    el('div', { class: 'field' }, el('label', { for: 'api-key-input', text: '내 API 키' }), keyInput, linkBox),
    el(
      'label',
      { class: 'check', style: 'background:#FBFAF6;border-color:#E7E1D7' },
      showKey,
      el('span', { text: '키를 화면에 보이게 하기' })
    ),
    status,
    el(
      'div',
      { class: 'divider' }
    ),
    el(
      'div',
      { class: 'field' },
      el('label', { text: '이 키는 어디로 가나요?' }),
      el('div', {
        class: 'help',
        html:
          '키는 <b>이 브라우저에만</b> 저장돼요(서버로 보내지 않아요). ' +
          '사진 점검을 누를 때만 사진과 함께 OpenAI 또는 Google로 전송되고, 그 외에는 아무 데도 가지 않아요. ' +
          '공용 컴퓨터에서는 쓰지 마세요.',
      })
    ),
    el('div', { class: 'divider' }),
    el(
      'div',
      { class: 'field' },
      el('label', { text: '내 기록' }),
      el('div', {
        class: 'help',
        html: '완성한 프로젝트, 배운 부품, 배지는 이 기기에만 저장돼요. 기록을 지우면 처음 상태로 돌아가요.',
      })
    ),
    el(
      'div',
      { class: 'row' },
      el('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        text: '학습 기록 지우기',
        onclick: () => {
          if (confirm('완성 기록과 배지를 모두 지울까요? 되돌릴 수 없어요.')) {
            resetAll();
            toast('기록을 지웠어요. 처음부터 다시 시작해요!');
            location.reload();
          }
        },
      })
    ),
    el('p', {
      class: 'help',
      style: 'margin-top:16px',
      text: `Tinkly 1.0 · 오프라인에서도 조립 가이드와 저항 계산기는 그대로 동작해요.`,
    })
  );

  const { close } = openModal({
    title: '설정',
    sub: '사진 AI 점검을 쓰려면 내 API 키가 필요해요. 키가 없어도 가이드·도우미·계산기는 모두 쓸 수 있어요.',
    body,
    actions: [
      {
        label: '키 삭제',
        variant: 'btn--ghost',
        small: true,
        onClick: () => {
          clearSettings();
          toast('API 키를 지웠어요.');
        },
      },
      {
        label: '연결 테스트',
        variant: 'btn--ghost',
        small: true,
        onClick: async (e) => {
          const btn = e?.target?.closest?.('button');
          if (btn) btn.disabled = true;
          setStatus('키를 확인하는 중…', 'wait');
          try {
            const msg = await testKey({ provider, apiKey: keyInput.value.trim() });
            setStatus(msg, 'ok');
            saveSettings({ provider, apiKey: keyInput.value.trim() });
          } catch (err) {
            setStatus(String(err.message || err), 'err');
          } finally {
            if (btn) btn.disabled = false;
          }
          return false;
        },
      },
      {
        label: '저장',
        variant: 'btn--primary',
        grow: true,
        onClick: () => {
          saveSettings({ provider, apiKey: keyInput.value.trim(), model: '' });
          toast(keyInput.value.trim() ? '저장했어요. 이제 사진 점검을 쓸 수 있어요!' : '키를 비웠어요.');
        },
      },
    ],
  });

  // 버튼 안에서 비동기 작업을 하고 창을 유지하려면 onClick이 false를 반환해야 해요.
  void close;
}
