/* ============================================================
   Tinkly · 4색 저항 계산기
   ============================================================ */

export const DIGITS = [
  { id: 'black', name: '검정', hex: '#1B1A18', value: 0 },
  { id: 'brown', name: '갈색', hex: '#7A4A21', value: 1 },
  { id: 'red', name: '빨강', hex: '#C62B2B', value: 2 },
  { id: 'orange', name: '주황', hex: '#EE7722', value: 3 },
  { id: 'yellow', name: '노랑', hex: '#F2C41A', value: 4 },
  { id: 'green', name: '초록', hex: '#2E9E5B', value: 5 },
  { id: 'blue', name: '파랑', hex: '#2A6FDB', value: 6 },
  { id: 'violet', name: '보라', hex: '#7B4FD1', value: 7 },
  { id: 'gray', name: '회색', hex: '#8B8B8B', value: 8 },
  { id: 'white', name: '흰색', hex: '#F5F2EA', value: 9 },
];

export const MULTIPLIERS = [
  ...DIGITS.map((d) => ({ ...d, mult: Math.pow(10, d.value) })),
  { id: 'gold', name: '금색', hex: '#C9A227', mult: 0.1 },
  { id: 'silver', name: '은색', hex: '#B9B9B9', mult: 0.01 },
];

export const TOLERANCES = [
  { id: 'brown', name: '갈색', hex: '#7A4A21', tol: 1 },
  { id: 'red', name: '빨강', hex: '#C62B2B', tol: 2 },
  { id: 'gold', name: '금색', hex: '#C9A227', tol: 5 },
  { id: 'silver', name: '은색', hex: '#B9B9B9', tol: 10 },
];

const fnum = (n) => {
  if (!isFinite(n)) return '—';
  if (n >= 100) return String(Math.round(n));
  if (n >= 10) return String(Math.round(n * 10) / 10);
  return String(Math.round(n * 100) / 100);
};

export function formatOhms(ohms) {
  if (!isFinite(ohms) || ohms <= 0) return '—';
  if (ohms < 1000) return `${fnum(ohms)} Ω`;
  if (ohms < 1000000) return `${fnum(ohms / 1000)} kΩ`;
  return `${fnum(ohms / 1000000)} MΩ`;
}

const TIPS = [
  { v: 220, tip: 'LED 보호용! 가장 많이 쓰는 값이에요. 빨강-빨강-갈색.' },
  { v: 330, tip: 'LED를 조금 더 어둡게 켜고 싶을 때 써요. 주황-주황-갈색.' },
  { v: 470, tip: 'LED 두 개를 한 핀에서 켤 때 자주 써요. 노랑-보라-갈색.' },
  { v: 1000, tip: '1kΩ. 신호를 살짝만 흘려보낼 때 써요. 갈색-검정-빨강.' },
  { v: 10000, tip: '10kΩ. 센서와 짝을 이루는 값이에요. 갈색-검정-주황.' },
  { v: 100000, tip: '100kΩ. 큰 저항이에요. 갈색-검정-노랑.' },
];

export function bandColors(b1, b2, b3, b4) {
  return [b1.hex, b2.hex, b3.hex, b4.hex];
}

export function compute(b1, b2, b3, b4) {
  const base = b1.value * 10 + b2.value;
  const ohms = base * b3.mult;
  const label = formatOhms(ohms);
  const tol = b4.tol;
  const min = ohms * (1 - tol / 100);
  const max = ohms * (1 + tol / 100);
  const exact = TIPS.find((t) => Math.abs(t.v - ohms) < 0.001);
  const tip =
    exact?.tip ||
    (ohms < 100
      ? '아주 작은 저항이에요. LED와 함께 쓰면 불이 아주 약해져요.'
      : ohms > 1000000
      ? '아주 큰 저항이에요. 전기가 거의 흐르지 않아요.'
      : '이 값은 자주 쓰는 값은 아니에요. 필요하면 가장 가까운 표준값을 쓰세요.');
  return {
    ohms,
    label,
    tol,
    range: `${formatOhms(min)} ~ ${formatOhms(max)}`,
    tip,
    bands: [b1.name, b2.name, b3.name, b4.name].join('-'),
  };
}
