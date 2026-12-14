/* ============================================================
   Tinkly · 브레드보드 SVG 렌더러
   ------------------------------------------------------------
   실제 브레드보드의 연결 규칙을 그대로 그립니다.
   같은 열 a~e / f~j 는 한 덩어리, 가운데 홈은 분리, 전원 줄은 줄 전체.
   ============================================================ */

export const VB = { w: 960, h: 500 };

const COL_X0 = 70;
const COL_GAP = 18;
const ROW_Y = { a: 164, b: 182, c: 200, d: 218, e: 236, f: 290, g: 308, h: 326, i: 344, j: 362 };
const RAIL_Y = { tp: 108, tm: 128, bp: 400, bm: 420 };
export const RAIL_ROWS = Object.keys(RAIL_Y);

const BOARD = { x: 44, y: 84, w: 574, h: 358 };
const UNO = { x: 646, y: 84, w: 274, h: 384 };

const DIGITAL = ['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13'];
const POWER = ['5V', '3.3V', 'GND', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
const PIN_ORDER = [...DIGITAL, ...POWER];

const PIN_X = 662;
const PIN_Y0 = 112;
const PIN_Y1 = 444;

export const cols = (n = 30) => Array.from({ length: n }, (_, i) => i + 1);

export function holeXY(col, row) {
  if (RAIL_Y[row] != null) return { x: COL_X0 + (col - 1) * COL_GAP, y: RAIL_Y[row] };
  return { x: COL_X0 + (col - 1) * COL_GAP, y: ROW_Y[row] ?? 250 };
}

export function pinXY(name) {
  const i = PIN_ORDER.indexOf(name);
  if (i < 0) return { x: 0, y: 0 };
  const gap = (PIN_Y1 - PIN_Y0) / (PIN_ORDER.length - 1);
  return { x: PIN_X, y: PIN_Y0 + i * gap };
}

export function point(spec) {
  if (!spec) return { x: 0, y: 0 };
  if (spec.p) return pinXY(spec.p);
  const [c, r] = spec.h;
  return holeXY(c, r);
}

/* ---------- 색띠 ---------- */
const BAND = {
  black: '#1B1A18',
  brown: '#7A4A21',
  red: '#C62B2B',
  orange: '#EE7722',
  yellow: '#F2C41A',
  green: '#2E9E5B',
  blue: '#2A6FDB',
  violet: '#7B4FD1',
  gray: '#8B8B8B',
  gold: '#C9A227',
};
const BANDS_FOR = {
  '220Ω': [BAND.red, BAND.red, BAND.brown, BAND.gold],
  '10kΩ': [BAND.brown, BAND.black, BAND.orange, BAND.gold],
};

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MONO = 'ui-monospace,SFMono-Regular,Menlo,monospace';

/* ---------- 브레드보드 ---------- */
function renderBoardBase(big) {
  const out = [];
  out.push(
    `<defs>
      <linearGradient id="bbGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#EDE3D1"/><stop offset="1" stop-color="#DED2BD"/>
      </linearGradient>
      <linearGradient id="unoGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#17A2A8"/><stop offset="1" stop-color="#0C7278"/>
      </linearGradient>
    </defs>`
  );

  out.push(`<rect x="${BOARD.x}" y="${BOARD.y}" width="${BOARD.w}" height="${BOARD.h}" rx="16" fill="url(#bbGrad)" stroke="#C9BDA8" stroke-width="1.8"/>`);
  out.push(`<rect x="${BOARD.x + 6}" y="${BOARD.y + 6}" width="${BOARD.w - 12}" height="${BOARD.h - 12}" rx="12" fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="1"/>`);

  // 가운데 홈
  out.push(`<rect x="${BOARD.x + 8}" y="250" width="${BOARD.w - 16}" height="26" rx="4" fill="#DED3C0"/>`);
  out.push(`<line x1="${BOARD.x + 14}" y1="263" x2="${BOARD.x + BOARD.w - 14}" y2="263" stroke="#CFC2AD" stroke-width="1" stroke-dasharray="4 5"/>`);

  // 전원 줄
  const railColor = { tp: '#E05252', tm: '#3A7BD5', bp: '#E05252', bm: '#3A7BD5' };
  for (const r of RAIL_ROWS) {
    const y = RAIL_Y[r];
    out.push(`<line x1="${COL_X0 - 11}" y1="${y}" x2="${COL_X0 + 29 * COL_GAP + 11}" y2="${y}" stroke="${railColor[r]}" stroke-width="2.6" opacity=".26" stroke-linecap="round"/>`);
    const sign = r[1] === 'p' ? '+' : '−';
    out.push(`<text x="${COL_X0 - 22}" y="${y + 5}" text-anchor="middle" font-size="${big ? 17 : 13}" font-weight="900" fill="${railColor[r]}">${sign}</text>`);
    out.push(`<text x="${COL_X0 + 29 * COL_GAP + 22}" y="${y + 5}" text-anchor="middle" font-size="${big ? 17 : 13}" font-weight="900" fill="${railColor[r]}">${sign}</text>`);
  }

  // 구멍
  const holeR = big ? 4.2 : 3.7;
  for (const r of RAIL_ROWS) {
    for (const c of cols()) {
      const { x, y } = holeXY(c, r);
      out.push(`<circle cx="${x}" cy="${y}" r="${holeR}" fill="#C3B8A3"/>`);
      out.push(`<circle cx="${x}" cy="${y}" r="${holeR * 0.42}" fill="#6F6757" opacity=".7"/>`);
    }
  }
  for (const r of Object.keys(ROW_Y)) {
    for (const c of cols()) {
      const { x, y } = holeXY(c, r);
      out.push(`<circle cx="${x}" cy="${y}" r="${holeR}" fill="#C9BEA9"/>`);
      out.push(`<circle cx="${x}" cy="${y}" r="${holeR * 0.42}" fill="#776E5C" opacity=".65"/>`);
    }
  }

  // 열 번호
  const nf = big ? 15 : 10.5;
  for (const c of cols()) {
    const { x } = holeXY(c, 'a');
    out.push(`<text x="${x}" y="${263 + nf / 3}" text-anchor="middle" font-size="${nf}" font-weight="700" fill="#9A9182" font-family="${MONO}">${c}</text>`);
  }
  // 줄 문자
  const rf = big ? 17 : 12;
  for (const r of Object.keys(ROW_Y)) {
    const y = ROW_Y[r] + rf / 3;
    out.push(`<text x="${BOARD.x - 14}" y="${y}" text-anchor="middle" font-size="${rf}" font-weight="800" fill="#948B7A" font-family="${MONO}">${r}</text>`);
    out.push(`<text x="${BOARD.x + BOARD.w + 14}" y="${y}" text-anchor="middle" font-size="${rf}" font-weight="800" fill="#948B7A" font-family="${MONO}">${r}</text>`);
  }
  return out.join('');
}

function pinTip(name) {
  if (DIGITAL.includes(name)) {
    const pwm = ['D3', 'D5', 'D6', 'D9', 'D10', 'D11'].includes(name) ? ' · 밝기 조절(PWM)도 돼요' : '';
    return `${name} · 전기를 내보내거나 읽는 디지털 핀${pwm}`;
  }
  const map = {
    '5V': '5V · 플러스 전원 (빨강 선)',
    '3.3V': '3.3V · 조금 약한 전원 (센서에 써요)',
    GND: 'GND · 마이너스(그라운드). 회로가 돌아가는 길',
  };
  if (map[name]) return map[name];
  return `${name} · 아날로그 입력 핀 (센서 값을 숫자로 읽어요)`;
}

function renderUno(big) {
  const o = [];
  o.push(`<rect x="${UNO.x}" y="${UNO.y}" width="${UNO.w}" height="${UNO.h}" rx="16" fill="url(#unoGrad)" stroke="#075A5F" stroke-width="1.5"/>`);
  o.push(`<rect x="${UNO.x + 7}" y="${UNO.y + 7}" width="${UNO.w - 14}" height="${UNO.h - 14}" rx="12" fill="none" stroke="#ffffff" stroke-opacity=".16"/>`);

  // 핀 레일
  o.push(`<rect x="652" y="102" width="21" height="352" rx="6" fill="#1B1D1F"/>`);

  const fs = big ? 15.5 : 11.6;
  PIN_ORDER.forEach((name, i) => {
    const { x, y } = pinXY(name);
    const isPower = POWER.includes(name);
    o.push(`<circle cx="${x}" cy="${y}" r="5" fill="#0B0C0D"/><circle cx="${x}" cy="${y}" r="2.8" fill="${isPower ? '#D9B679' : '#B9C4C6'}"/>`);
    o.push(
      `<text x="${x + 16}" y="${y + fs / 3}" font-size="${fs}" font-weight="800" fill="${isPower ? '#FFE1AE' : '#EAF7F8'}" font-family="${MONO}" data-tip="${esc(pinTip(name))}" class="bb-pin-label">${esc(name)}</text>`
    );
    o.push(`<rect x="${x - 9}" y="${y - 8}" width="46" height="16" fill="transparent" data-tip="${esc(pinTip(name))}" class="bb-hit" data-pin="${esc(name)}"/>`);
  });

  // 구분선 (디지털 / 전원·아날로그)
  const midY = (pinXY('D13').y + pinXY('5V').y) / 2;
  o.push(`<line x1="680" y1="${midY}" x2="910" y2="${midY}" stroke="#ffffff" stroke-opacity=".22" stroke-width="1" stroke-dasharray="4 4"/>`);

  // 장식
  o.push(`<text x="866" y="176" transform="rotate(90 866 176)" text-anchor="middle" font-size="15" font-weight="900" fill="#ffffff" opacity=".26" letter-spacing="3" font-family="sans-serif">ARDUINO UNO</text>`);
  o.push(`<rect x="790" y="330" width="96" height="80" rx="5" fill="#1B1D1F"/>`);
  o.push(`<text x="838" y="374" text-anchor="middle" font-size="10" fill="#6E7578" font-family="${MONO}">ATmega328</text>`);
  o.push(`<rect x="700" y="330" width="54" height="60" rx="5" fill="#C9C7C2"/>`);
  o.push(`<rect x="705" y="336" width="44" height="48" rx="3" fill="#8E8C88"/>`);
  return o.join('');
}

/* ---------- 부품 ---------- */
function leg(x1, y1, x2, y2, w = 2.6, color = '#9C9484') {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
}

function renderLED(c) {
  const [p1, p2] = c.pins.map(([col, row]) => holeXY(col, row));
  const cx = p1.x;
  const cy = 262;
  const r = 11.5;
  const color = c.color || '#E05252';
  const o = [];
  o.push(leg(p1.x, p1.y, p1.x, cy - r + 3, 3));
  o.push(leg(p2.x, p2.y, p2.x, cy + r + 2, 3));
  o.push(`<circle cx="${cx}" cy="${cy}" r="${r + 9}" fill="${color}" opacity=".13"/>`);
  // 몸통(돔)
  o.push(`<path d="M${cx - r} ${cy + 2} a ${r} ${r} 0 0 1 ${2 * r} 0 z" fill="${color}" stroke="#00000033" stroke-width="1"/>`);
  o.push(`<ellipse cx="${cx}" cy="${cy + 2}" rx="${r}" ry="3.4" fill="${color}" opacity=".85"/>`);
  o.push(`<rect x="${cx - r}" y="${cy + 4}" width="${2 * r}" height="3" rx="1.5" fill="#00000033"/>`);
  o.push(`<ellipse cx="${cx - 4.2}" cy="${cy - 4.5}" rx="4.2" ry="3.2" fill="#ffffff" opacity=".55"/>`);
  o.push(`<text x="${cx + r + 3}" y="${cy - 6}" font-size="12" font-weight="900" fill="#6E6759">+</text>`);
  o.push(`<text x="${cx + r + 3}" y="${cy + 16}" font-size="12" font-weight="900" fill="#6E6759">−</text>`);
  o.push(`<circle cx="${cx}" cy="${cy}" r="${r + 9}" fill="transparent" data-tip="${esc(c.tip || `${c.label || 'LED'} · 다리가 긴 쪽이 + 예요`)}" class="bb-hit"/>`);
  return o.join('');
}

function renderResistor(c) {
  const [p1, p2] = c.pins.map(([col, row]) => holeXY(col, row));
  const y = p1.y;
  const bx = p1.x + 8;
  const bw = p2.x - p1.x - 16;
  const bh = 16;
  const o = [];
  o.push(leg(p1.x, y, bx, y));
  o.push(leg(bx + bw, y, p2.x, y));
  o.push(`<rect x="${bx}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="7" fill="#EAD9B6" stroke="#C7B187" stroke-width="1"/>`);
  const bands = BANDS_FOR[c.label] || BANDS_FOR['220Ω'];
  bands.forEach((col, i) => {
    o.push(`<rect x="${bx + 8 + i * 9}" y="${y - bh / 2}" width="5.6" height="${bh}" fill="${col}"/>`);
  });
  o.push(`<rect x="${bx}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="7" fill="none" stroke="#00000018" stroke-width="1"/>`);
  o.push(`<text x="${(p1.x + p2.x) / 2}" y="${y - 13}" text-anchor="middle" font-size="11" font-weight="800" fill="#7E7666" paint-order="stroke" stroke="#EFE6D6" stroke-width="3.4" stroke-linejoin="round">${esc(c.label || '220Ω')}</text>`);
  o.push(`<rect x="${p1.x - 4}" y="${y - 13}" width="${p2.x - p1.x + 8}" height="26" fill="transparent" data-tip="${esc(c.tip || `${c.label || '저항'} · 방향이 없어서 거꾸로 꽂아도 괜찮아요`)}" class="bb-hit"/>`);
  return o.join('');
}

function renderButton(c) {
  const pts = c.pins.map(([col, row]) => holeXY(col, row));
  const x0 = Math.min(...pts.map((p) => p.x));
  const x1 = Math.max(...pts.map((p) => p.x));
  const yTop = ROW_Y.e;
  const yBot = ROW_Y.f;
  const o = [];
  for (const p of pts) {
    const toY = p.y < 260 ? yTop - 2 : yBot + 2;
    o.push(leg(p.x, p.y, p.x, toY, 2.4));
  }
  const bw = x1 - x0 + 24;
  const bx = x0 - 12;
  const by = yTop - 8;
  const bh = yBot - yTop + 16;
  const midX = (x0 + x1) / 2;
  const midY = (yTop + yBot) / 2;
  o.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="7" fill="#CFCBC1" stroke="#A29B8F" stroke-width="1.3"/>`);
  o.push(`<rect x="${bx + 3.5}" y="${by + 3.5}" width="${bw - 7}" height="${bh - 7}" rx="5" fill="#E8E5DE"/>`);
  o.push(`<circle cx="${midX}" cy="${midY}" r="12" fill="#9EA3A8" stroke="#767B80" stroke-width="1.3"/>`);
  o.push(`<circle cx="${midX}" cy="${midY - 1.8}" r="7.6" fill="#BBC0C4"/>`);
  if (c.label) o.push(`<text x="${midX}" y="${by - 8}" text-anchor="middle" font-size="12" font-weight="900" fill="#6E6759">${esc(c.label)}</text>`);
  o.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="transparent" data-tip="${esc(c.tip || '택트 스위치 · 누르면 이어져요. 가운데 홈을 사이에 두고 꽂아요.')}" class="bb-hit"/>`);
  return o.join('');
}

function renderBuzzer(c) {
  const [p1, p2] = c.pins.map(([col, row]) => holeXY(col, row));
  const cx = (p1.x + p2.x) / 2;
  const cy = p1.y - 16;
  const r = 14;
  const o = [];
  o.push(leg(p1.x, p1.y, cx - 6, cy + 10, 2.4));
  o.push(leg(p2.x, p2.y, cx + 6, cy + 10, 2.4));
  o.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2B2A28" stroke="#131211" stroke-width="1.3"/>`);
  o.push(`<circle cx="${cx}" cy="${cy}" r="${r - 4.5}" fill="#3A3836"/>`);
  o.push(`<circle cx="${cx}" cy="${cy}" r="3.4" fill="#141312"/>`);
  o.push(`<text x="${cx}" y="${cy - r - 7}" text-anchor="middle" font-size="11" font-weight="800" fill="#6E6759">부저</text>`);
  o.push(`<circle cx="${cx}" cy="${cy}" r="${r + 1}" fill="transparent" data-tip="${esc(c.tip || '피에조 부저 · 긴 다리가 + 예요')}" class="bb-hit"/>`);
  return o.join('');
}

function renderLDR(c) {
  const [p1, p2] = c.pins.map(([col, row]) => holeXY(col, row));
  const cx = p1.x;
  const cy = 263;
  const r = 9;
  const o = [];
  o.push(leg(p1.x, p1.y, p1.x, cy - r + 2));
  o.push(leg(p2.x, p2.y, p2.x, cy + r - 2));
  o.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F1DCA9" stroke="#B99C63" stroke-width="1.3"/>`);
  o.push(
    `<path d="M${cx - 6.6} ${cy - 3.4} h3.2 v3.4 h3.2 v-3.4 h3.2 v3.4 h3.2" fill="none" stroke="#7A5C2A" stroke-width="1.5" stroke-linejoin="round"/>`,
    `<path d="M${cx - 6.6} ${cy + 2.6} h3.2 v-3.4 h3.2 v3.4 h3.2 v-3.4 h3.2" fill="none" stroke="#7A5C2A" stroke-width="1.5" stroke-linejoin="round"/>`
  );
  o.push(`<text x="${cx + 14}" y="${cy + 4}" font-size="10" font-weight="800" fill="#7A7365">LDR</text>`);
  o.push(`<circle cx="${cx}" cy="${cy}" r="${r + 9}" fill="transparent" data-tip="${esc(c.tip || '조도센서 · 밝을수록 저항이 작아져요')}" class="bb-hit"/>`);
  return o.join('');
}

function renderTemp(c) {
  const pts = c.pins.map(([col, row]) => holeXY(col, row));
  const x0 = pts[0].x;
  const x1 = pts[pts.length - 1].x;
  const cx = (x0 + x1) / 2;
  const bodyTop = 194;
  const bodyBot = ROW_Y.e - 2;
  const o = [];
  for (const p of pts) o.push(leg(p.x, p.y, p.x, bodyBot, 2.4));
  const w = x1 - x0 + 30;
  o.push(`<path d="M${cx - w / 2} ${bodyBot} L${cx - w / 2} ${bodyTop + 16} A${w / 2} ${(bodyBot - bodyTop) / 2 + 4} 0 0 1 ${cx + w / 2} ${bodyTop + 16} L${cx + w / 2} ${bodyBot} Z" fill="#2B2A28" stroke="#131211" stroke-width="1.3"/>`);
  o.push(`<text x="${cx}" y="${bodyTop + 26}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#C4C0B7" font-family="${MONO}">TMP36</text>`);
  const labels = c.pinLabels || [];
  pts.forEach((p, i) => {
    if (labels[i]) o.push(`<text x="${p.x}" y="${bodyBot + 15}" text-anchor="middle" font-size="9" font-weight="800" fill="#8A8272">${esc(labels[i])}</text>`);
  });
  o.push(`<rect x="${cx - w / 2}" y="${bodyTop}" width="${w}" height="${bodyBot - bodyTop + 18}" fill="transparent" data-tip="${esc(c.tip || '온도센서 · 왼쪽부터 5V · 신호 · GND')}" class="bb-hit"/>`);
  return o.join('');
}

const RENDERERS = { led: renderLED, resistor: renderResistor, button: renderButton, buzzer: renderBuzzer, ldr: renderLDR, temp: renderTemp };

/* ---------- 전선 ---------- */
function wirePath(a, b) {
  if (Math.abs(a.x - b.x) < 1.5) {
    const bulge = 13;
    const midY1 = a.y + (b.y - a.y) * 0.3;
    const midY2 = a.y + (b.y - a.y) * 0.7;
    return `M${a.x} ${a.y} C${a.x + bulge} ${midY1} ${b.x + bulge} ${midY2} ${b.x} ${b.y}`;
  }
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const sag = Math.min(38, Math.abs(dx) * 0.16 + Math.abs(dy) * 0.18);
  return `M${a.x} ${a.y} C${a.x + dx * 0.3} ${a.y + dy * 0.2 - sag} ${a.x + dx * 0.7} ${b.y - dy * 0.2 - sag * 0.5} ${b.x} ${b.y}`;
}

function renderWire(w) {
  const a = point(w.from);
  const b = point(w.to);
  const d = wirePath(a, b);
  const col = w.color || '#E05252';
  return (
    `<path d="${d}" fill="none" stroke="#26221e" stroke-opacity=".13" stroke-width="6.5" stroke-linecap="round" transform="translate(1.5,3)"/>` +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round" data-tip="${esc(w.tip || '점퍼선')}" class="bb-wire"/>` +
    `<circle cx="${a.x}" cy="${a.y}" r="4.2" fill="${col}"/><circle cx="${b.x}" cy="${b.y}" r="4.2" fill="${col}"/>`
  );
}

/* ---------- 상태 ---------- */
function statusOf(item, step) {
  const at = item.at ?? 0;
  if (at > step) return 'hidden';
  if (at === step) return 'new';
  return 'shown';
}

/* ---------- 메인 ---------- */
export function renderBoardSVG(project, step = 99, opts = {}) {
  const big = Boolean(opts.bigLabels);
  const focus = opts.focus || {};
  const parts = [];
  parts.push(renderBoardBase(big));
  parts.push(renderUno(big));

  for (const r of focus.rails || []) {
    const y = RAIL_Y[r];
    if (y == null) continue;
    parts.push(`<rect x="${COL_X0 - 16}" y="${y - 12}" width="${29 * COL_GAP + 32}" height="24" rx="12" fill="none" stroke="#F26B3A" stroke-width="2.8" class="pulse-soft"/>`);
  }

  for (const w of project.wires) {
    const s = statusOf(w, step);
    if (s === 'hidden') continue;
    parts.push(s === 'new' ? `<g class="pulse-wire">${renderWire(w)}</g>` : renderWire(w));
  }

  for (const c of project.components) {
    const s = statusOf(c, step);
    if (s === 'hidden') continue;
    const fn = RENDERERS[c.type];
    if (!fn) continue;
    const g = fn(c);
    parts.push(s === 'new' ? `<g class="pop-in">${g}</g>` : g);
  }

  for (const [c, r] of focus.holes || []) {
    const { x, y } = holeXY(c, r);
    parts.push(`<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#F26B3A" stroke-width="3" class="pulse-ring"/>`);
  }

  for (const name of focus.pins || []) {
    const { x, y } = pinXY(name);
    parts.push(`<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="#FFD166" stroke-width="3.2" class="pulse-ring"/>`);
  }

  return `<svg class="board-canvas" viewBox="0 0 ${VB.w} ${VB.h}" role="img" aria-label="${esc(project.title)} 회로 그림" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

export const PIN_LISTS = { DIGITAL, POWER };
