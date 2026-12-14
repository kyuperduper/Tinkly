/* ============================================================
   Tinkly · 나만의 만들기 — 규칙 기반 설계 엔진
   ------------------------------------------------------------
   AI 없이도 실제로 쓸 수 있는 설계 초안을 만듭니다.
   (키워드 + 고른 부품 → 부품 목록 · 배선표 · 안전 주의 · 시작 코드)
   ============================================================ */

export const FEATURES = [
  { id: 'led', name: 'LED (불빛)', short: 'LED', emoji: '💡', words: ['led', '불', '빛', '무드', '램프', '조명', '전구', '반짝'] },
  { id: 'buzzer', name: '피에조 부저 (소리)', short: '피에조 부저', emoji: '🔔', words: ['부저', '소리', '음악', '피아노', '알람', '삐', '벨', '노래'] },
  { id: 'button', name: '택트 스위치 (버튼)', short: '택트 스위치', emoji: '🔘', words: ['버튼', '누르', '스위치', '딸깍'] },
  { id: 'ldr', name: '조도센서 (밝기)', short: '조도센서', emoji: '🌗', words: ['조도', '밝', '어두', '해', '낮', '밤', '그늘'] },
  { id: 'temp', name: '온도센서', short: '온도센서', emoji: '🌡️', words: ['온도', '따뜻', '덥', '더워', '냉', '열', '시원'] },
  { id: 'servo', name: '서보모터 (움직임)', short: '서보모터', emoji: '⚙️', words: ['서보', '모터', '움직', '돌', '문', '팔', '열림', '닫힘'] },
];

const PIN = { led: 'D9', buzzer: 'D8', button: 'D2', ldr: 'A0', temp: 'A1', servo: 'D5' };

const PART_DEFS = {
  led: [
    { qty: 1, name: 'LED', note: '불빛을 내는 부품' },
    { qty: 1, name: '저항 220Ω', note: 'LED 보호용 (꼭 필요!)' },
  ],
  buzzer: [{ qty: 1, name: '피에조 부저', note: '소리를 내는 부품' }],
  button: [{ qty: 1, name: '택트 스위치', note: 'INPUT_PULLUP으로 저항 없이 연결' }],
  ldr: [
    { qty: 1, name: '조도센서 (LDR)', note: '빛의 양을 재요' },
    { qty: 1, name: '저항 10kΩ', note: '전압 나누기 짝꿍' },
  ],
  temp: [{ qty: 1, name: '온도센서 TMP36', note: '온도를 전압으로' }],
  servo: [{ qty: 1, name: '서보모터 (SG90 등)', note: '각도를 움직여요' }],
};

const SAFETY = {
  led: ['LED에는 반드시 220Ω 저항을 함께 꽂아요. 저항 없이 5V에 직접 꽂으면 몇 초 만에 타요.'],
  buzzer: ['부저의 긴 다리(+)와 짧은 다리(−)를 확인해요.'],
  button: ['버튼은 다리 네 개 중 마주 보는 쌍이 이어져 있어요. 가운데 홈을 사이에 두고 꽂아요.'],
  ldr: ['A0 선은 LDR과 10kΩ “사이 지점”에 꽂아야 해요. 5V나 GND에 직접 꽂으면 값이 고정돼요.'],
  temp: ['TMP36은 다리 순서가 정해져 있어요(왼쪽부터 5V·신호·GND). 반대로 꽂으면 뜨거워져요.'],
  servo: ['서보모터는 전기를 많이 써요. 움직일 때 보드가 이상해지면 별도 전원(4.8~6V)을 써요.'],
};

const BASE_SAFETY = [
  '전원을 넣기 전에 5V와 GND가 직접 닿아 있지 않은지 확인해요 (짧은 회로 주의).',
  '모든 부품의 GND가 브레드보드 −줄 한 곳으로 모여 있는지 확인해요.',
];

export function detectFeatures(text, picked = []) {
  const t = String(text || '').toLowerCase();
  const found = new Set(picked);
  for (const f of FEATURES) {
    if (f.words.some((w) => t.includes(w))) found.add(f.id);
  }
  // 서보모터를 고르면 자연히 "움직임"만, 부저를 고르면 소리만 — 그대로 둠
  return [...found];
}

export function buildBlueprint({ text, picked = [], title }) {
  const features = detectFeatures(text, picked);
  if (!features.length) return { empty: true, features };

  const parts = [
    { qty: 1, name: '아두이노 우노 (또는 ESP32)', note: '머리 역할' },
    { qty: 1, name: '브레드보드', note: '납땜 없이 꽂는 판' },
    { qty: 10, name: '점퍼선', note: '수-수 점퍼선' },
  ];
  for (const f of features) parts.push(...(PART_DEFS[f] || []));

  const wiring = [{ from: '아두이노 GND', to: '브레드보드 −줄', note: '모든 부품의 돌아가는 길' }];
  if (features.includes('led')) {
    wiring.push(
      { from: `D9`, to: `220Ω 왼쪽 다리`, note: '신호가 나오는 곳' },
      { from: `220Ω 오른쪽 다리`, to: 'LED 긴 다리(+)', note: '저항을 지나 LED로' },
      { from: 'LED 짧은 다리(−)', to: '−줄', note: 'GND' }
    );
  }
  if (features.includes('buzzer')) {
    wiring.push({ from: 'D8', to: '부저 + (긴 다리)', note: 'tone()으로 소리' }, { from: '부저 −', to: '−줄', note: 'GND' });
  }
  if (features.includes('button')) {
    wiring.push({ from: 'D2', to: '버튼 한쪽 다리', note: 'INPUT_PULLUP' }, { from: '버튼 반대쪽 다리', to: '−줄', note: '누르면 LOW' });
  }
  if (features.includes('ldr')) {
    wiring.push(
      { from: '5V', to: 'LDR 위쪽 다리', note: '전원' },
      { from: 'LDR 아래쪽 다리', to: 'A0', note: '측정 지점' },
      { from: 'A0 (같은 지점)', to: '10kΩ 한쪽', note: '전압 나누기' },
      { from: '10kΩ 다른 쪽', to: '−줄', note: 'GND' }
    );
  }
  if (features.includes('temp')) {
    wiring.push(
      { from: '5V', to: 'TMP36 왼쪽 다리', note: '전원' },
      { from: 'TMP36 가운데 다리', to: 'A1', note: '온도 신호' },
      { from: 'TMP36 오른쪽 다리', to: '−줄', note: 'GND' }
    );
  }
  if (features.includes('servo')) {
    wiring.push(
      { from: 'D5', to: '서보 신호선 (주황/노랑)', note: '각도 명령' },
      { from: '서보 빨강', to: '5V', note: '전원' },
      { from: '서보 갈색/검정', to: '−줄', note: 'GND' }
    );
  }

  const difficulty = Math.min(3, Math.max(1, Math.ceil(features.length / 2) + (features.includes('servo') ? 1 : 0)));
  const safety = [...BASE_SAFETY, ...features.flatMap((f) => SAFETY[f] || [])];

  const code = makeCode(features, title || '나만의 만들기');

  return {
    empty: false,
    features,
    featureNames: features.map((f) => FEATURES.find((x) => x.id === f)?.name || f),
    parts,
    wiring,
    difficulty,
    safety,
    code,
    minutes: 20 + features.length * 10,
  };
}

/* ---------------- 코드 만들기 ---------------- */
function makeCode(features, title) {
  const has = (f) => features.includes(f);
  const mode = has('button') ? 'button' : has('ldr') ? 'light' : has('temp') ? 'temp' : 'always';

  /* --- Arduino --- */
  const decl = [];
  const setup = [];
  const loop = [];

  if (has('led')) {
    decl.push('const int LED_PIN = 9;');
    setup.push('  pinMode(LED_PIN, OUTPUT);');
  }
  if (has('buzzer')) {
    decl.push('const int BUZZER_PIN = 8;');
    setup.push('  pinMode(BUZZER_PIN, OUTPUT);');
  }
  if (has('button')) {
    decl.push('const int BUTTON_PIN = 2;');
    setup.push('  pinMode(BUTTON_PIN, INPUT_PULLUP);');
  }
  if (has('ldr')) {
    decl.push('const int LDR_PIN = A0;', 'const int THRESHOLD = 600;');
  }
  if (has('temp')) {
    decl.push('const int TEMP_PIN = A1;', 'const float WARN_C = 28.0;');
  }
  if (has('servo')) {
    decl.push('#include <Servo.h>', 'Servo myServo;');
    setup.push('  myServo.attach(5);');
  }

  // 동작(action)
  const action = [];
  if (has('led')) action.push('    digitalWrite(LED_PIN, HIGH);');
  if (has('buzzer')) action.push('    tone(BUZZER_PIN, 880);');
  if (has('servo')) action.push('    myServo.write(90);');
  const rest = [];
  if (has('led')) rest.push('    digitalWrite(LED_PIN, LOW);');
  if (has('buzzer')) rest.push('    noTone(BUZZER_PIN);');
  if (has('servo')) rest.push('    myServo.write(0);');

  if (!action.length) action.push('    // 아직 출력 부품이 없어요. LED나 부저를 골라 보세요.');

  if (mode === 'button') {
    loop.push('  if (digitalRead(BUTTON_PIN) == LOW) {  // 버튼을 눌렀다!', ...action, '  } else {', ...rest, '  }', '  delay(10);');
  } else if (mode === 'light') {
    loop.push('  int light = analogRead(LDR_PIN);', '  Serial.println(light);', '  if (light > THRESHOLD) {  // 어둡다', ...action, '  } else {', ...rest, '  }', '  delay(200);');
  } else if (mode === 'temp') {
    loop.push(
      '  float volt = analogRead(TEMP_PIN) * 5.0 / 1024.0;',
      '  float celsius = (volt - 0.5) * 100.0;',
      '  Serial.println(celsius);',
      '  if (celsius >= WARN_C) {  // 더워요!',
      ...action,
      '  } else {',
      ...rest,
      '  }',
      '  delay(200);'
    );
  } else {
    loop.push(...action, '  delay(500);', ...rest, '  delay(500);');
  }

  const serial = mode === 'light' || mode === 'temp' ? ['  Serial.begin(9600);'] : [];

  const arduino = `/* ${title}
   Tinkly가 만든 시작 코드예요. 부품에 맞게 숫자를 바꿔 보세요. */

${decl.join('\n')}

void setup() {
${[...serial, ...setup].join('\n') || '  // 준비할 것이 없어요'}
}

void loop() {
${loop.join('\n')}
}
`;

  /* --- MicroPython --- */
  const pyDecl = ['from machine import Pin' + (has('ldr') || has('temp') ? ', ADC' : '') + (has('buzzer') || has('servo') ? ', PWM' : ''), 'import time'];
  const pySetup = [];
  const pyLoop = [];

  if (has('led')) {
    pyDecl.push('led = Pin(4, Pin.OUT)          # 아두이노 D9 → GPIO4');
  }
  if (has('buzzer')) {
    pyDecl.push('buzzer = PWM(Pin(19))          # D8 → GPIO19');
  }
  if (has('button')) {
    pyDecl.push('button = Pin(2, Pin.IN, Pin.PULL_UP)   # D2 → GPIO2');
  }
  if (has('ldr')) {
    pyDecl.push('ldr = ADC(Pin(34))             # A0 → GPIO34', 'ldr.atten(ADC.ATTN_11DB)', 'THRESHOLD = 2000');
  }
  if (has('temp')) {
    pyDecl.push('temp = ADC(Pin(35))            # A1 → GPIO35', 'temp.atten(ADC.ATTN_11DB)', 'WARN_C = 28.0');
  }
  if (has('servo')) {
    pyDecl.push('servo = PWM(Pin(18), freq=50)  # D5 → GPIO18');
  }

  const pyOn = [];
  const pyOff = [];
  if (has('led')) {
    pyOn.push('        led.value(1)');
    pyOff.push('        led.value(0)');
  }
  if (has('buzzer')) {
    pyOn.push('        buzzer.freq(880)', '        buzzer.duty(512)');
    pyOff.push('        buzzer.duty(0)');
  }
  if (has('servo')) {
    pyOn.push('        servo.duty(77)      # 90도 근처');
    pyOff.push('        servo.duty(26)      # 0도 근처');
  }
  if (!pyOn.length) pyOn.push('        pass  # 출력 부품을 골라 보세요');

  if (mode === 'button') pyLoop.push('    if button.value() == 0:', ...pyOn, '    else:', ...pyOff, '    time.sleep_ms(10)');
  else if (mode === 'light')
    pyLoop.push('    value = ldr.read()', '    print("밝기:", value)', '    if value > THRESHOLD:', ...pyOn, '    else:', ...pyOff, '    time.sleep_ms(200)');
  else if (mode === 'temp')
    pyLoop.push(
      '    volt = temp.read() * 3.3 / 4095',
      '    celsius = (volt - 0.5) * 100',
      '    print("온도:", round(celsius, 1))',
      '    if celsius >= WARN_C:',
      ...pyOn,
      '    else:',
      ...pyOff,
      '    time.sleep_ms(200)'
    );
  else pyLoop.push(...pyOn, '    time.sleep(1)', ...pyOff, '    time.sleep(1)');

  const py = `# ${title} (ESP32 · MicroPython)
# 아두이노 핀 이름을 ESP32 번호로 바꿔 적었어요.
${pyDecl.join('\n')}

while True:
${pyLoop.join('\n')}
`;
  return { arduino, micropython: py };
}

/* ---------------- 비슷한 프로젝트 추천 ---------------- */
export function suggestProject(features, projects) {
  let best = null;
  let bestScore = 0;
  const map = { led: 'led', buzzer: 'buzzer', button: 'button', ldr: 'ldr', temp: 'temp', servo: 'power' };
  for (const p of projects) {
    const score = features.reduce((acc, f) => {
      if (f === 'servo') return acc;
      return acc + (p.learn.includes(map[f]) ? 1 : 0);
    }, 0);
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return bestScore >= 2 ? best : null;
}
