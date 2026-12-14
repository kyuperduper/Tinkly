/* ============================================================
   Tinkly · AI 도우미 (BYOK — 사용자 본인 API 키)
   ------------------------------------------------------------
   · 키가 없으면 아무것도 보내지 않아요. 기능도 흉내내지 않아요.
   · 키는 이 브라우저(localStorage)에만 저장되고,
     사진 점검을 누를 때만 해당 회사(OpenAI/Google)로 전송돼요.
   ============================================================ */

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const OPENAI_MODELS = 'https://api.openai.com/v1/models';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

export const PROVIDERS = {
  openai: {
    id: 'openai',
    name: 'OpenAI',
    model: 'gpt-4o-mini',
    keyHint: 'sk- 로 시작하는 키',
    keyUrl: 'https://platform.openai.com/api-keys',
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    model: 'gemini-2.5-flash',
    keyHint: 'AIza 로 시작하는 키',
    keyUrl: 'https://aistudio.google.com/app/apikey',
  },
};

const SYSTEM_PROMPT = `너는 전자공작을 처음 시작한 어린이와 초보자를 돕는 다정한 선생님이야.
사진에 보이는 브레드보드 회로를 보고 문제를 찾아 줘.
규칙:
- 한국어로, 존댓말로, 아주 쉽게 말해.
- 한 번에 3~5개까지만, 중요한 것부터 순서대로 알려 줘.
- "먼저 ~를 확인해 보세요" 처럼 바로 할 수 있는 행동으로 써.
- 사진에서 확실하지 않은 것은 "사진으로는 잘 안 보여요"라고 솔직히 말해.
- 부품을 태우거나 보드를 망가뜨릴 수 있는 위험(짧은 회로, 극성 반대, 저항 없음)은 맨 앞에 경고해.
- 마지막에 "잘하고 있어요!" 같은 짧은 격려 한 줄을 붙여.`;

function errText(status, body) {
  try {
    const j = typeof body === 'string' ? JSON.parse(body) : body;
    const msg = j?.error?.message || j?.message;
    if (msg) return `${status ? `(${status}) ` : ''}${msg}`;
  } catch {
    /* 무시 */
  }
  return status ? `요청이 실패했어요 (HTTP ${status})` : '요청이 실패했어요';
}

async function readError(res) {
  let body = '';
  try {
    body = await res.text();
  } catch {
    body = '';
  }
  return errText(res.status, body);
}

/* ---------- 키 확인 ---------- */
export async function testKey(settings) {
  const { provider, apiKey } = settings;
  if (!apiKey) throw new Error('API 키를 먼저 입력해 주세요.');
  if (provider === 'gemini') {
    const res = await fetch(`${GEMINI_URL}?key=${encodeURIComponent(apiKey)}`, { method: 'GET' });
    if (!res.ok) throw new Error(await readError(res));
    const j = await res.json();
    const models = (j.models || []).map((m) => m.name).filter((n) => n.includes('flash'));
    return `연결됐어요. 사용할 수 있는 모델 ${j.models?.length ?? 0}개 (예: ${models[0]?.replace('models/', '') || 'gemini-2.5-flash'})`;
  }
  const res = await fetch(OPENAI_MODELS, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) throw new Error(await readError(res));
  const j = await res.json();
  return `연결됐어요. 사용할 수 있는 모델 ${j.data?.length ?? 0}개 (사진 점검은 gpt-4o-mini로 보내요)`;
}

/* ---------- 사진 점검 ---------- */
export async function visionCheck({ settings, imageDataUrl, mimeType, context, question }) {
  const { provider, apiKey } = settings;
  if (!apiKey) throw new Error('NO_KEY');
  const userText =
    `지금 상황: ${context || '브레드보드 조 assembling 중'}\n` +
    `아이의 질문: ${question || '이 회로가 맞게 꽂혀 있는지 봐 주세요.'}\n` +
    `사진에서 문제를 찾아 3~5가지로 알려 주세요.`;

  if (provider === 'gemini') {
    const model = settings.model || PROVIDERS.gemini.model;
    const base64 = imageDataUrl.split(',')[1] || '';
    const body = {
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [
        {
          role: 'user',
          parts: [{ text: userText }, { inline_data: { mime_type: mimeType || 'image/jpeg', data: base64 } }],
        },
      ],
      generationConfig: { temperature: 0.3, maxOutputTokens: 900 },
    };
    const res = await fetch(`${GEMINI_URL}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(await readError(res));
    const j = await res.json();
    const text = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text).filter(Boolean).join('\n');
    if (!text) throw new Error('모델이 답을 보내지 않았어요. 사진을 다시 찍어 볼까요?');
    return { text, model };
  }

  const model = settings.model || PROVIDERS.openai.model;
  const body = {
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          { type: 'text', text: userText },
          { type: 'image_url', image_url: { url: imageDataUrl, detail: 'low' } },
        ],
      },
    ],
    max_tokens: 700,
    temperature: 0.3,
  };
  const res = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readError(res));
  const j = await res.json();
  const text = j.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('모델이 답을 보내지 않았어요. 사진을 다시 찍어 볼까요?');
  return { text, model };
}

/* ---------- 설계 도와주기 (텍스트) ---------- */
export async function enhanceBlueprint({ settings, request, blueprintText }) {
  const { provider, apiKey } = settings;
  if (!apiKey) throw new Error('NO_KEY');
  const prompt =
    `초보자가 만들고 싶어 하는 것: "${request}"\n\n` +
    `아래는 규칙으로 만든 기본 설계 초안이야. 이걸 읽고, 초보자가 실제로 만들 수 있게\n` +
    `1) 빠진 부품이 있으면 알려 주고\n2) 가장 조심해야 할 점 3가지를 알려 주고\n3) 첫걸음 순서 5단계를 아주 쉽게 알려 줘.\n\n` +
    `[기본 설계]\n${blueprintText}`;

  if (provider === 'gemini') {
    const model = settings.model || PROVIDERS.gemini.model;
    const res = await fetch(`${GEMINI_URL}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
      }),
    });
    if (!res.ok) throw new Error(await readError(res));
    const j = await res.json();
    const text = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text).filter(Boolean).join('\n');
    if (!text) throw new Error('모델이 답을 보내지 않았어요.');
    return { text, model };
  }

  const model = settings.model || PROVIDERS.openai.model;
  const res = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      max_tokens: 700,
      temperature: 0.4,
    }),
  });
  if (!res.ok) throw new Error(await readError(res));
  const j = await res.json();
  const text = j.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('모델이 답을 보내지 않았어요.');
  return { text, model };
}
