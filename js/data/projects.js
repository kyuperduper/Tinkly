/* ============================================================
   Tinkly · 조립 프로젝트 데이터
   ------------------------------------------------------------------
   좌표 규칙
   - 브레드보드 열(col): 1~30
   - 줄(row): a b c d e  |가운데 홈|  f g h i j
     · a~e 는 같은 열이면 서로 이어져 있어요(한 덩어리)
     · f~j 도 같은 열이면 서로 이어져 있어요(다른 덩어리)
     · 전원 줄: tp(위 +) tm(위 −) bp(아래 +) bm(아래 −) — 줄 전체가 이어져요
   - wire.from / wire.to : {h:[col,row]} 구멍  또는  {p:'D9'} 보드 핀
   ============================================================ */

const W = {
  red: '#E05252',
  black: '#514C46',
  orange: '#F26B3A',
  blue: '#3A7BD5',
  green: '#2FA36B',
  purple: '#7B61FF',
  yellow: '#DFA100',
  white: '#C9C2B4',
};

/* 열 하나의 위/아래 덩어리 구멍 목록 */
const colUp = (c) => ['a', 'b', 'c', 'd', 'e'].map((r) => [c, r]);
const colDown = (c) => ['f', 'g', 'h', 'i', 'j'].map((r) => [c, r]);

export const COMPONENT_DOCS = {
  led: {
    id: 'led',
    emoji: '💡',
    name: 'LED',
    tagline: '전기가 지나가면 빛나는 작은 전구',
    short: '다리가 긴 쪽이 +, 짧은 쪽이 −예요. 반대로 꽂으면 불이 안 켜져요.',
    body:
      'LED는 발광 다이오드라고 해요. 전기가 한쪽 방향으로만 흐르는 부품이라서 다리 방향이 아주 중요해요. ' +
      '긴 다리(애노드, +)에 플러스 전기가 들어오고, 짧은 다리(캐소드, −)로 나가면 빛이 나요. ' +
      '저항 없이 그냥 연결하면 너무 많은 전기가 흘러서 LED가 타 버릴 수 있어요.',
    facts: [
      '긴 다리 = + , 짧은 다리 = −',
      '저항(220Ω)을 꼭 함께 꽂아요',
      '빨강·노랑·초록마다 밝기가 조금씩 달라요',
    ],
    tip: '안 켜지면 반대로 꽂아 보세요. 그래도 안 되면 다리를 살짝 구부려 보세요.',
  },
  resistor: {
    id: 'resistor',
    emoji: '🎗️',
    name: '저항',
    tagline: '전기가 너무 많이 흐르지 않게 막아 주는 부품',
    short: '220Ω은 빨강-빨강-갈색. LED를 지켜 주는 안전벨트예요.',
    body:
      '저항은 전기의 흐름을 일정하게 줄여 줘요. LED 앞에 220Ω 저항을 놓으면 LED가 타지 않을 만큼만 전기가 흘러요. ' +
      '저항에는 +/− 가 없어서 어느 방향으로 꽂아도 괜찮아요. 색띠를 읽으면 값을 알 수 있어요.',
    facts: [
      '방향이 없어요 — 거꾸로 꽂아도 OK',
      '색띠 4개 = 숫자·숫자·배수·오차',
      'LED 한 개에 220Ω, 센서에는 10kΩ을 써요',
    ],
    tip: '색띠가 잘 안 보이면 도우미 탭의 저항 계산기를 써 보세요.',
  },
  breadboard: {
    id: 'breadboard',
    emoji: '🧱',
    name: '브레드보드',
    tagline: '납땜 없이 꽂기만 해서 회로를 만드는 판',
    short: '구멍은 세로로 이어져 있어요. 가운데 홈은 위아래를 갈라놓아요.',
    body:
      '브레드보드는 구멍 속에 작은 금속 조각이 들어 있어요. 같은 열의 a~e 다섯 구멍은 하나로 이어져 있고, ' +
      'f~j 다섯 구멍도 하나로 이어져 있어요. 가운데 홈은 둘을 갈라놓아서, 홈을 사이에 두고 두 다리를 꽂으면 서로 다른 길이 돼요. ' +
      '맨 위·아래의 +/− 줄은 그 줄 전체가 하나로 이어져 있어서 전원과 그라운드를 나눠 주는 길로 써요.',
    facts: [
      '같은 열 a~e = 연결, 같은 열 f~j = 연결',
      '가운데 홈을 넘으면 연결이 끊겨요',
      '+/− 줄은 줄 전체가 하나',
    ],
    tip: '부품 다리는 같은 열에 두 개를 꽂으면 서로 닿아 버려요. 한 칸 옆 열에 꽂으세요.',
  },
  wire: {
    id: 'wire',
    emoji: '🧵',
    name: '점퍼선',
    tagline: '부품과 부품을 이어 주는 전선',
    short: '빨강은 전원(+), 검정은 그라운드(−)로 쓰면 헷갈리지 않아요.',
    body:
      '점퍼선은 한쪽은 뾰족한 수(암) 모양, 한쪽은 핀이 꽂히는 암(수) 모양이 있어요. ' +
      '브레드보드에는 핀을 꽂고, 아두이노 보드의 핀에는 선을 끼워요. 색은 기능이 아니라 약속이에요 — ' +
      '빨강을 +와 5V, 검정을 −와 GND에 쓰면 나중에 고칠 때 훨씬 쉬워요.',
    facts: ['색은 약속일 뿐, 전기는 다 똑같이 흘러요', '구부려도 끊어지지 않아요', '끝이 헐거우면 다시 꽂기'],
    tip: '선이 많아지면 한 번에 하나씩! 하나 꽂고 확인하고, 또 하나 꽂으세요.',
  },
  button: {
    id: 'button',
    emoji: '🔘',
    name: '택트 스위치',
    tagline: '누르면 전기가 통하는 작은 버튼',
    short: '네 다리 중 마주 보는 두 쌍이 안에서 이어져 있어요.',
    body:
      '택트 스위치는 네 개의 다리가 있어요. 같은 쪽에 나란한 두 다리는 안에서 이미 이어져 있고, ' +
      '가운데를 누르면 위쪽 쌍과 아래쪽 쌍이 이어져요. 그래서 브레드보드 가운데 홈을 사이에 두고 꽂으면 딱 좋아요. ' +
      '아두이노에서는 INPUT_PULLUP을 쓰면 저항 없이도 연결할 수 있어요.',
    facts: ['다리가 4개지만 스위치는 하나', '홈을 사이에 두고 꽂아요', 'INPUT_PULLUP = 저항 없이 연결'],
    tip: '누르면 딸깍 소리가 나요. 눌렀을 때만 이어지는 게 정상이에요.',
  },
  buzzer: {
    id: 'buzzer',
    emoji: '🔔',
    name: '피에조 부저',
    tagline: '전기로 소리를 내는 작은 스피커',
    short: '긴 다리가 +, 짧은 다리가 −예요.',
    body:
      '피에조 부저 안에는 얇은 판이 들어 있어요. 전기를 빠르게 넣었다 뺐다 하면 판이 떨리면서 소리가 나요. ' +
      '아두이노의 tone() 함수는 이 떨림의 빠르기를 정해 줘요. 262Hz면 도, 330Hz면 미, 392Hz면 솔이에요.',
    facts: ['긴 다리 = +', 'tone(핀, 주파수)로 소리내기', '주파수가 클수록 높은 소리'],
    tip: '소리가 안 나면 부저 다리를 반대로 꽂아 보세요. (일부 부저는 방향이 있어요)',
  },
  ldr: {
    id: 'ldr',
    emoji: '🌗',
    name: '조도센서 (LDR)',
    tagline: '빛이 많으면 저항이 작아지는 센서',
    short: '밝을수록 전기가 잘 흐르고, 어두울수록 잘 안 흘러요.',
    body:
      'LDR은 빛을 받으면 저항이 작아져요. 그래서 10kΩ 저항과 함께 쓰면 “빛의 양”을 전압으로 바꿀 수 있어요. ' +
      '어두워지면 LDR 저항이 커져서 측정 지점의 전압이 올라가요. 코드에서는 그 숫자를 읽어서 밝고 어두움을 판단해요.',
    facts: ['+ / − 구분 없어요', '10kΩ과 짝을 이뤄요', '값이 클수록 어두워요'],
    tip: '손으로 가려 보세요. 숫자가 확 올라가면 정상이에요.',
  },
  temp: {
    id: 'temp',
    emoji: '🌡️',
    name: '온도센서 (TMP36)',
    tagline: '온도를 전압으로 알려 주는 센서',
    short: '0°C에서 0.5V, 1°C 오를 때마다 0.01V씩 올라가요.',
    body:
      'TMP36은 평평한 면을 앞에서 봤을 때 왼쪽부터 전원, 신호, 그라운드 순서예요. ' +
      '온도가 1도 오를 때마다 출력 전압이 0.01V씩 올라가서, 전압만 재면 온도를 알 수 있어요.',
    facts: ['왼쪽부터 5V · 신호 · GND', '0.01V = 1°C', '평평한 면이 앞'],
    tip: '손으로 감싸 쥐면 온도가 천천히 올라가요. 숫자가 움직이는 걸 볼 수 있어요.',
  },
  power: {
    id: 'power',
    emoji: '🔌',
    name: 'GND · 5V · 3.3V',
    tagline: '전기가 들어오는 곳(+)과 돌아가는 곳(−)',
    short: '5V는 +, GND는 −. 회로는 이 두 곳을 반드시 이어야 완성돼요.',
    body:
      '회로는 전기가 5V에서 나와 부품을 지나 GND로 돌아가야 흘러요. 한쪽만 이어져 있으면 아무 일도 일어나지 않아요. ' +
      '그래서 “불이 안 켜져요”의 절반은 GND가 빠져 있는 경우예요. 3.3V는 더 약한 전기가 필요한 센서에 써요.',
    facts: ['빨강 = 5V(+), 검정 = GND(−)', 'GND는 여러 개를 한 줄로 모아도 돼요', '5V에 센서를 잘못 꽂으면 고장나요'],
    tip: 'GND 선이 빠지면 회로 전체가 멈춰요. 가장 먼저 확인할 곳이에요.',
  },
};

/* ============================================================
   1. 무지개 신호등 · 무드등
   ============================================================ */
const p1 = {
  id: 'rainbow-light',
  emoji: '🚦',
  title: '무지개 신호등 · 무드등',
  subtitle: 'LED 세 개로 신호등을 만들고, 스르륵 밝아지는 무드등까지.',
  stripe: '#F26B3A',
  difficulty: 1,
  minutes: 25,
  learn: ['led', 'resistor', 'breadboard', 'wire', 'power'],
  parts: [
    { qty: 1, name: '아두이노 우노 (또는 ESP32)', note: '머리를 담당하는 작은 컴퓨터' },
    { qty: 1, name: '브레드보드 30칸', note: '납땜 없이 꽂는 판' },
    { qty: 3, name: 'LED (빨강 · 노랑 · 초록)', note: '다리 긴 쪽이 +' },
    { qty: 3, name: '저항 220Ω', note: '색띠: 빨강-빨강-갈색' },
    { qty: 8, name: '점퍼선', note: '수-수 점퍼선이면 충분해요' },
  ],
  intro:
    '신호등은 빨강 → 노랑 → 초록 순서로 켜져요. 같은 회로에 “서서히 밝아지는” 명령을 더하면 침실 무드등이 됩니다.',
  components: [
    { id: 'r1', type: 'resistor', label: '220Ω', at: 2, pins: [[4, 'c'], [7, 'c']], holesNote: '4번 열 ~ 7번 열' },
    { id: 'led1', type: 'led', color: '#E05252', label: '빨강', at: 3, pins: [[7, 'e'], [7, 'f']], pinLabels: ['+', '−'] },
    { id: 'r2', type: 'resistor', label: '220Ω', at: 2, pins: [[10, 'c'], [13, 'c']] },
    { id: 'led2', type: 'led', color: '#F2B705', label: '노랑', at: 4, pins: [[13, 'e'], [13, 'f']], pinLabels: ['+', '−'] },
    { id: 'r3', type: 'resistor', label: '220Ω', at: 2, pins: [[16, 'c'], [19, 'c']] },
    { id: 'led3', type: 'led', color: '#2FA36B', label: '초록', at: 4, pins: [[19, 'e'], [19, 'f']], pinLabels: ['+', '−'] },
  ],
  wires: [
    { id: 'w1', color: W.red, at: 4, from: { p: 'D9' }, to: { h: [4, 'b'] }, tip: 'D9 → 빨강 LED의 저항 왼쪽 다리 줄' },
    { id: 'w2', color: W.yellow, at: 4, from: { p: 'D10' }, to: { h: [10, 'b'] }, tip: 'D10 → 노랑 LED의 저항' },
    { id: 'w3', color: W.green, at: 4, from: { p: 'D11' }, to: { h: [16, 'b'] }, tip: 'D11 → 초록 LED의 저항' },
    { id: 'w4', color: W.black, at: 5, from: { p: 'GND' }, to: { h: [27, 'bm'] }, tip: '아두이노 GND → 브레드보드 아래쪽 − 줄' },
    { id: 'w5', color: W.black, at: 5, from: { h: [7, 'g'] }, to: { h: [7, 'bm'] }, tip: '빨강 LED의 −다리 → GND 줄' },
    { id: 'w6', color: W.black, at: 5, from: { h: [13, 'g'] }, to: { h: [13, 'bm'] }, tip: '노랑 LED의 −다리 → GND 줄' },
    { id: 'w7', color: W.black, at: 5, from: { h: [19, 'g'] }, to: { h: [19, 'bm'] }, tip: '초록 LED의 −다리 → GND 줄' },
  ],
  steps: [
    {
      title: '준비물을 펼쳐요',
      say: '브레드보드를 가운데에 두고, 아두이노 보드를 오른쪽에 나란히 놓아요. 점퍼선은 색깔별로 모아 두면 편해요.',
      why:
        '브레드보드는 부품을 꽂는 “작업대”예요. 아두이노는 명령을 내리는 “머리”고요. 두 개를 나란히 두면 선이 짧아서 헷갈리지 않아요.',
      focus: { note: '왼쪽이 브레드보드, 오른쪽이 아두이노예요' },
    },
    {
      title: '브레드보드 구멍의 비밀',
      say: '같은 열(세로줄)의 a~e 다섯 구멍은 <b>서로 이어져</b> 있어요. f~j도 마찬가지고요. 가운데 홈은 위아래를 갈라놓아요.',
      why:
        '구멍 속에 작은 금속판이 세로로 들어 있어서 한 열이 하나의 길이 돼요. 그래서 부품 두 다리를 같은 열에 꽂으면 전기가 그냥 지나가 버려요. 꼭 <b>한 칸 옆 열</b>에 꽂으세요.',
      focus: { holes: [...colUp(7), ...colDown(7)], rails: ['tm', 'bm'], note: '7번 열의 위(a~e)와 아래(f~j)는 서로 다른 길이에요' },
    },
    {
      title: '저항 세 개를 꽂아요',
      say: '220Ω 저항을 <b>4-7번 열</b>, <b>10-13번 열</b>, <b>16-19번 열</b>의 c줄에 하나씩 꽂아요. 저항은 방향이 없어서 거꾸로 꽂아도 괜찮아요.',
      why: '저항은 LED로 가는 전기를 살짝 줄여 줘요. 이게 없으면 LED가 너무 밝게 타서 망가져요. 220Ω은 빨강-빨강-갈색 색띠예요.',
      focus: { comps: ['r1', 'r2', 'r3'], note: 'c줄에 나란히, 3칸 폭으로 꽂았어요' },
    },
    {
      title: '빨강 LED를 꽂아요',
      say: 'LED는 <b>다리가 긴 쪽(+)을 위</b>(e줄), <b>짧은 쪽(−)을 아래</b>(f줄)로 해서 7번 열에 꽂아요. 두 다리가 가운데 홈을 사이에 두고 갈라져요.',
      why:
        '가운데 홈을 사이에 두면 위쪽 다리와 아래쪽 다리가 서로 다른 길이 돼요. LED는 +에서 −로만 전기가 흐르니까, 방향이 뒤집히면 불이 안 켜져요.',
      focus: { comps: ['led1'], note: '긴 다리(+)가 위, 짧은 다리(−)가 아래' },
    },
    {
      title: '노랑·초록 LED와 D핀 선을 이어요',
      say: '같은 방법으로 13번 열에 노랑, 19번 열에 초록 LED를 꽂고, D9·D10·D11에서 각 저항의 <b>왼쪽 다리 줄(b줄)</b>로 점퍼선을 이어요.',
      why:
        '아두이노의 D핀은 “전기를 내보내는 문”이에요. D9·D10·D11은 밝기를 조절하는 PWM 기능도 있어서 무드등처럼 서서히 밝힐 수 있어요.',
      focus: { comps: ['led2', 'led3'], wires: ['w1', 'w2', 'w3'], pins: ['D9', 'D10', 'D11'], note: 'D9→빨강, D10→노랑, D11→초록' },
    },
    {
      title: 'GND(그라운드)를 연결해요',
      say: '아두이노 GND에서 브레드보드 <b>아래쪽 파란 −줄</b>로 검정 선을 이어요. 그리고 각 LED의 −다리 줄(g줄)에서 −줄로 검정 선을 하나씩 내려요.',
      why:
        '전기는 5V에서 나와 부품을 지나 GND로 돌아가야 흘러요. GND가 빠지면 회로가 완성되지 않아서 아무 일도 일어나지 않아요. 가장 흔한 실수 1위예요.',
      focus: { wires: ['w4', 'w5', 'w6', 'w7'], rails: ['bm'], pins: ['GND'], note: '검정 선은 전부 GND로 통하는 길이에요' },
    },
    {
      title: '전원 켜기 전 안전 체크',
      say: '불을 켜기 전에 아래 세 가지를 꼭 확인해요. 하나라도 빠지면 보드가 상할 수 있어요.',
      why: 'LED는 저항 없이 연결하면 몇 초 만에 타요. 확인 10초로 부품을 살릴 수 있어요.',
      focus: { comps: ['led1', 'led2', 'led3', 'r1', 'r2', 'r3'], note: '저항과 LED의 방향을 다시 한 번' },
      safety: [
        'LED 다리의 긴 쪽(+)이 저항과 이어진 위쪽(e줄)에 꽂혀 있나요?',
        'LED의 짧은 쪽(−)이 GND 줄로 이어져 있나요?',
        '모든 LED에 220Ω 저항이 하나씩 함께 꽂혀 있나요?',
        '아두이노 GND 선이 브레드보드 −줄에 잘 꽂혀 있나요?',
      ],
    },
    {
      title: '코드를 올리고 불을 켜요',
      say: '아래 코드 탭에서 코드를 복사해 아두이노에 올려요. 빨강 → 노랑 → 초록 순서로 켜지고, 마지막에 두 LED가 서서히 밝아지면 성공이에요!',
      why: '코드는 “언제, 어느 핀에, 얼마나 전기를 보낼지” 정하는 설명서예요. pinMode로 문을 열고, digitalWrite로 켜고 끄고, analogWrite로 밝기를 조절해요.',
      focus: { comps: ['led1', 'led2', 'led3'], pins: ['D9', 'D10', 'D11'], note: '불이 들어오면 완성!' },
      finish: true,
    },
  ],
  code: {
    arduino: {
      label: 'Arduino (C++)',
      file: 'rainbow_light.ino',
      note: '아두이노 IDE에서 업로드하세요. D9·D10·D11은 밝기 조절(PWM)이 되는 핀이라 무드등이 가능해요.',
      code: `/* 무지개 신호등 · 무드등
   빨강 D9 · 노랑 D10 · 초록 D11
   각 LED에는 220Ω 저항이 함께 꽂혀 있어요. */

const int RED = 9;
const int YELLOW = 10;
const int GREEN = 11;
const int LEDS[3] = {RED, YELLOW, GREEN};

void setup() {
  for (int i = 0; i < 3; i++) {
    pinMode(LEDS[i], OUTPUT);
  }
  Serial.begin(9600);
  Serial.println("무지개 신호등 준비 완료!");
}

void loop() {
  // 1) 신호등처럼 한 칸씩 켜기
  for (int i = 0; i < 3; i++) {
    digitalWrite(LEDS[i], HIGH);
    delay(500);
    digitalWrite(LEDS[i], LOW);
  }

  // 2) 무드등처럼 스르륵 밝아졌다 어두워지기
  for (int b = 0; b <= 255; b += 5) {
    analogWrite(RED, b);
    analogWrite(GREEN, b);
    delay(12);
  }
  for (int b = 255; b >= 0; b -= 5) {
    analogWrite(RED, b);
    analogWrite(GREEN, b);
    delay(12);
  }
}`,
    },
    micropython: {
      label: 'MicroPython (ESP32)',
      file: 'rainbow_light.py',
      note: 'MicroPython은 ESP32 보드에서 돌아가요. 아두이노 핀 이름을 ESP32 번호로 바꿔 적었어요: D9→4, D10→5, D11→18.',
      code: `# 무지개 신호등 · 무드등 (ESP32 · MicroPython)
# 핀 대응: 아두이노 D9 → GPIO4, D10 → GPIO5, D11 → GPIO18
from machine import Pin, PWM
import time

RED, YELLOW, GREEN = 4, 5, 18
leds = [PWM(Pin(RED)), PWM(Pin(YELLOW)), PWM(Pin(GREEN))]
for led in leds:
    led.freq(1000)
    led.duty(0)

print("무지개 신호등 준비 완료!")

while True:
    # 1) 신호등처럼 한 칸씩
    for led in leds:
        led.duty(1023)
        time.sleep_ms(500)
        led.duty(0)

    # 2) 무드등처럼 스르륵
    for b in range(0, 1024, 20):
        leds[0].duty(b)
        leds[2].duty(b)
        time.sleep_ms(12)
    for b in range(1023, -1, -20):
        leds[0].duty(b)
        leds[2].duty(b)
        time.sleep_ms(12)`,
    },
  },
};

/* ============================================================
   2. 삐뽀삐뽀 미니 피아노
   ============================================================ */
const p2 = {
  id: 'mini-piano',
  emoji: '🎹',
  title: '삐뽀삐뽀 미니 피아노',
  subtitle: '버튼 세 개를 누르면 도·미·솔이 울리는 장난감 피아노.',
  stripe: '#7B61FF',
  difficulty: 2,
  minutes: 25,
  learn: ['button', 'buzzer', 'breadboard', 'wire', 'power'],
  parts: [
    { qty: 1, name: '아두이노 우노 (또는 ESP32)', note: '' },
    { qty: 1, name: '브레드보드 30칸', note: '' },
    { qty: 1, name: '피에조 부저', note: '긴 다리가 +' },
    { qty: 3, name: '택트 스위치 (버튼)', note: '다리가 4개' },
    { qty: 7, name: '점퍼선', note: '' },
  ],
  intro:
    '버튼을 누르면 아두이노가 “지금 눌렸어!”를 알아채고 부저로 소리를 내요. 여기에 버튼을 더 달면 진짜 피아노가 됩니다.',
  components: [
    { id: 'b1', type: 'button', at: 1, pins: [[6, 'e'], [8, 'e'], [6, 'f'], [8, 'f']], label: '도' },
    { id: 'b2', type: 'button', at: 2, pins: [[12, 'e'], [14, 'e'], [12, 'f'], [14, 'f']], label: '미' },
    { id: 'b3', type: 'button', at: 2, pins: [[18, 'e'], [20, 'e'], [18, 'f'], [20, 'f']], label: '솔' },
    { id: 'bz', type: 'buzzer', at: 3, pins: [[25, 'f'], [27, 'f']], pinLabels: ['+', '−'] },
  ],
  wires: [
    { id: 'w1', color: W.blue, at: 2, from: { p: 'D2' }, to: { h: [6, 'd'] }, tip: 'D2 → 도 버튼 윗줄' },
    { id: 'w2', color: W.purple, at: 2, from: { p: 'D3' }, to: { h: [12, 'd'] }, tip: 'D3 → 미 버튼' },
    { id: 'w3', color: W.green, at: 2, from: { p: 'D4' }, to: { h: [18, 'd'] }, tip: 'D4 → 솔 버튼' },
    { id: 'w4', color: W.orange, at: 3, from: { p: 'D8' }, to: { h: [25, 'g'] }, tip: 'D8 → 부저의 +다리' },
    { id: 'w5', color: W.black, at: 4, from: { p: 'GND' }, to: { h: [22, 'bm'] }, tip: '아두이노 GND → 브레드보드 −줄' },
    { id: 'w6', color: W.black, at: 4, from: { h: [8, 'g'] }, to: { h: [8, 'bm'] }, tip: '도 버튼 아랫줄 → GND' },
    { id: 'w7', color: W.black, at: 4, from: { h: [14, 'g'] }, to: { h: [14, 'bm'] }, tip: '미 버튼 → GND' },
    { id: 'w8', color: W.black, at: 4, from: { h: [20, 'g'] }, to: { h: [20, 'bm'] }, tip: '솔 버튼 → GND' },
    { id: 'w9', color: W.black, at: 4, from: { h: [27, 'g'] }, to: { h: [27, 'bm'] }, tip: '부저의 −다리 → GND' },
  ],
  steps: [
    {
      title: '준비물을 펼쳐요',
      say: '버튼은 누르는 면이 위로 가게 놓아요. 부저는 다리가 두 개예요. 브레드보드와 아두이노를 나란히 두세요.',
      why: '버튼과 부저는 다리 모양이 달라서 헷갈리지 않아요. 버튼은 네 다리, 부저는 두 다리예요.',
      focus: { note: '버튼 3개, 부저 1개를 먼저 세어 보세요' },
    },
    {
      title: '첫 번째 버튼을 꽂아요',
      say: '버튼을 <b>6번·8번 열</b>에 걸쳐 꽂아요. 다리 네 개가 가운데 홈을 사이에 두고 위아래로 나뉘어야 해요.',
      why:
        '택트 스위치는 같은 쪽 두 다리가 안에서 이미 이어져 있어요. 가운데 홈을 넘어가면 위쪽 쌍과 아래쪽 쌍이 분리돼서, 누를 때만 이어지는 스위치가 돼요.',
      focus: { comps: ['b1'], note: '6번 · 8번 열, 홈을 사이에 두고' },
    },
    {
      title: '나머지 버튼과 D핀을 이어요',
      say: '12번·14번 열, 18번·20번 열에도 버튼을 꽂고, D2·D3·D4에서 각 버튼의 <b>윗줄(d줄)</b>로 선을 이어요.',
      why: '버튼마다 다른 핀에 연결해야 아두이노가 “어느 버튼이 눌렸는지” 구분할 수 있어요.',
      focus: { comps: ['b2', 'b3'], wires: ['w1', 'w2', 'w3'], pins: ['D2', 'D3', 'D4'], note: 'D2=도, D3=미, D4=솔' },
    },
    {
      title: '부저를 꽂아요',
      say: '부저를 <b>25번·27번 열</b>의 f줄에 꽂고, 긴 다리(+) 쪽 줄에서 D8로 선을 이어요.',
      why: '부저는 전기가 들어오면 판이 떨려서 소리를 내요. +다리에 신호를 넣고 −다리는 GND로 보내면 소리가 나요.',
      focus: { comps: ['bz'], wires: ['w4'], pins: ['D8'], note: 'D8 → 부저 +다리' },
    },
    {
      title: 'GND를 한 줄로 모아요',
      say: '아두이노 GND에서 브레드보드 아래쪽 −줄로 선을 하나 이어요. 각 버튼 아랫줄과 부저 −다리는 그 −줄로 내려요.',
      why:
        '버튼은 눌렀을 때 신호를 GND로 보내서 “눌렸다”를 알려요. 버튼마다 GND 선을 따로 보내면 선이 엉키니까, −줄 하나에 모아서 쓰는 게 정리 비법이에요.',
      focus: { wires: ['w5', 'w6', 'w7', 'w8', 'w9'], rails: ['bm'], note: '검정 선 다섯 개가 −줄에서 만나요' },
    },
    {
      title: '전원 켜기 전 안전 체크',
      say: '버튼과 부저가 제대로 꽂혔는지 확인해요. 특히 부저의 +/− 방향을 봐 주세요.',
      why: '부저를 반대로 꽂아도 소리는 나지만, 버튼이 홈을 넘지 않으면 계속 눌린 상태가 돼서 소리가 멈추지 않아요.',
      focus: { comps: ['b1', 'b2', 'b3', 'bz'], note: '버튼은 홈을 넘고, 부저는 긴 다리가 +' },
      safety: [
        '세 버튼 모두 가운데 홈을 사이에 두고 꽂혀 있나요?',
        '부저의 긴 다리(+)가 D8 쪽에 꽂혀 있나요?',
        '모든 버튼의 아랫줄과 부저 −다리가 −줄로 이어져 있나요?',
        '아두이노 GND가 −줄에 꽂혀 있나요?',
      ],
    },
    {
      title: '코드를 올리고 눌러 봐요',
      say: '코드를 올린 뒤 버튼을 하나씩 눌러 보세요. 위에서부터 도 · 미 · 솔이 나면 성공이에요!',
      why: 'INPUT_PULLUP을 쓰면 버튼을 안 눌렀을 때는 HIGH, 눌렀을 때는 LOW가 돼요. 그래서 LOW를 찾으면 “눌렸다”를 알 수 있어요.',
      focus: { comps: ['b1', 'b2', 'b3', 'bz'], pins: ['D2', 'D3', 'D4', 'D8'], note: '누르는 순간에만 소리가 나요' },
      finish: true,
    },
  ],
  code: {
    arduino: {
      label: 'Arduino (C++)',
      file: 'mini_piano.ino',
      note: '버튼은 INPUT_PULLUP으로 연결해서 저항이 필요 없어요. 부저는 D8에 꽂혀 있어요.',
      code: `/* 삐뽀삐뽀 미니 피아노
   버튼 D2 · D3 · D4,  부저 D8
   INPUT_PULLUP을 쓰면 버튼에 저항이 없어도 돼요. */

const int BUZZER = 8;
const int BUTTONS[3] = {2, 3, 4};
const int NOTES[3] = {262, 330, 392};  // 도 · 미 · 솔 (Hz)

void setup() {
  pinMode(BUZZER, OUTPUT);
  for (int i = 0; i < 3; i++) {
    pinMode(BUTTONS[i], INPUT_PULLUP);  // 안 누르면 HIGH
  }
  Serial.begin(9600);
  Serial.println("피아노 준비 완료!");
}

void loop() {
  bool played = false;
  for (int i = 0; i < 3; i++) {
    if (digitalRead(BUTTONS[i]) == LOW) {  // 눌렸다!
      tone(BUZZER, NOTES[i]);
      Serial.print("버튼 ");
      Serial.println(i + 1);
      played = true;
      break;
    }
  }
  if (!played) noTone(BUZZER);
  delay(5);
}`,
    },
    micropython: {
      label: 'MicroPython (ESP32)',
      file: 'mini_piano.py',
      note: '핀 대응: 아두이노 D2→GPIO4, D3→GPIO5, D4→GPIO18, D8→GPIO19.',
      code: `# 삐뽀삐뽀 미니 피아노 (ESP32 · MicroPython)
# 핀 대응: D2 → GPIO4, D3 → GPIO5, D4 → GPIO18, D8 → GPIO19
from machine import Pin, PWM
import time

buzzer = PWM(Pin(19))
buttons = [
    Pin(4, Pin.IN, Pin.PULL_UP),
    Pin(5, Pin.IN, Pin.PULL_UP),
    Pin(18, Pin.IN, Pin.PULL_UP),
]
NOTES = [262, 330, 392]   # 도 · 미 · 솔

print("피아노 준비 완료!")

while True:
    pressed = False
    for i, b in enumerate(buttons):
        if b.value() == 0:          # 눌렸다! (PULL_UP이라 0)
            buzzer.freq(NOTES[i])
            buzzer.duty(512)
            pressed = True
            break
    if not pressed:
        buzzer.duty(0)
    time.sleep_ms(5)`,
    },
  },
};

/* ============================================================
   3. 어두워지면 켜지는 자동 밤등
   ============================================================ */
const p3 = {
  id: 'night-light',
  emoji: '🌙',
  title: '어두워지면 켜지는 자동 밤등',
  subtitle: '조도센서로 빛을 읽어서, 어두워지면 LED가 스스로 켜져요.',
  stripe: '#3A7BD5',
  difficulty: 2,
  minutes: 30,
  learn: ['ldr', 'resistor', 'led', 'breadboard', 'power'],
  parts: [
    { qty: 1, name: '아두이노 우노 (또는 ESP32)', note: '' },
    { qty: 1, name: '브레드보드 30칸', note: '' },
    { qty: 1, name: '조도센서 (LDR)', note: '다리 2개, 방향 없음' },
    { qty: 1, name: '저항 10kΩ', note: '색띠: 갈색-검정-주황' },
    { qty: 1, name: 'LED', note: '' },
    { qty: 1, name: '저항 220Ω', note: '색띠: 빨강-빨강-갈색' },
    { qty: 8, name: '점퍼선', note: '' },
  ],
  intro:
    'LDR과 10kΩ 저항이 “전압 나누기”를 만들어요. 밝을 때와 어두울 때 A0에 들어오는 숫자가 달라지고, 그 숫자로 불을 켜고 꺼요.',
  components: [
    { id: 'ldr', type: 'ldr', at: 1, pins: [[9, 'e'], [9, 'f']], pinLabels: ['', ''] },
    { id: 'r10k', type: 'resistor', label: '10kΩ', at: 1, pins: [[9, 'g'], [13, 'g']] },
    { id: 'r220', type: 'resistor', label: '220Ω', at: 3, pins: [[16, 'c'], [19, 'c']] },
    { id: 'led', type: 'led', color: '#F2B705', label: '노랑', at: 3, pins: [[19, 'e'], [19, 'f']], pinLabels: ['+', '−'] },
  ],
  wires: [
    { id: 'w1', color: W.red, at: 2, from: { p: '5V' }, to: { h: [9, 'd'] }, tip: '5V → LDR 위쪽 다리' },
    { id: 'w2', color: W.blue, at: 2, from: { p: 'A0' }, to: { h: [9, 'h'] }, tip: 'A0 → LDR과 10kΩ이 만나는 지점' },
    { id: 'w3', color: W.black, at: 2, from: { h: [13, 'h'] }, to: { h: [13, 'bm'] }, tip: '10kΩ 끝 → GND 줄' },
    { id: 'w4', color: W.orange, at: 3, from: { p: 'D9' }, to: { h: [16, 'b'] }, tip: 'D9 → 220Ω' },
    { id: 'w5', color: W.black, at: 4, from: { p: 'GND' }, to: { h: [24, 'bm'] }, tip: '아두이노 GND → −줄' },
    { id: 'w6', color: W.black, at: 4, from: { h: [19, 'g'] }, to: { h: [19, 'bm'] }, tip: 'LED −다리 → GND' },
  ],
  steps: [
    {
      title: '준비물을 펼쳐요',
      say: 'LDR은 작은 원판에 구불구불한 줄이 그려져 있어요. 10kΩ 저항은 색띠가 갈색-검정-주황이에요.',
      why: '10kΩ과 220Ω은 색띠로 구분해요. 220Ω은 빨강-빨강-갈색이라 훨씬 붉게 보여요.',
      focus: { note: '저항 두 개의 색띠를 먼저 구분해 보세요' },
    },
    {
      title: 'LDR과 10kΩ으로 전압 나누기',
      say: 'LDR을 <b>9번 열</b>에 걸쳐 꽂고(위 e줄·아래 f줄), 10kΩ 저항을 <b>9~13번 열 g줄</b>에 꽂아요.',
      why:
        'LDR 아래쪽 다리와 10kΩ이 만나는 지점이 “빛의 양을 재는 지점”이에요. 밝으면 LDR 저항이 작아져서 이 지점 전압이 낮아지고, 어두우면 높아져요.',
      focus: { comps: ['ldr', 'r10k'], note: 'LDR 아래 다리 줄에서 오른쪽으로 10kΩ' },
    },
    {
      title: '5V · A0 · GND를 이어요',
      say: '5V를 LDR 위쪽으로, A0를 <b>LDR과 10kΩ이 만나는 지점(h줄)</b>으로, 10kΩ 오른쪽 끝은 GND 줄로 이어요.',
      why: '전압 나누기는 “5V — LDR — 측정점 — 10kΩ — GND” 순서예요. 측정점을 A0로 가져오면 아두이노가 그 전압을 숫자로 읽어요.',
      focus: { wires: ['w1', 'w2', 'w3'], pins: ['5V', 'A0', 'GND'], note: 'A0는 반드시 두 부품 사이 지점!' },
    },
    {
      title: 'LED와 220Ω을 꽂아요',
      say: '220Ω을 <b>16~19번 열 c줄</b>에, 노랑 LED를 <b>19번 열</b>에 꽂고 D9를 저항 왼쪽(b줄)으로 이어요.',
      why: '센서가 읽은 값을 눈으로 확인할 수 있게 불을 하나 달아요. LED에는 늘 220Ω이 함께 와요.',
      focus: { comps: ['r220', 'led'], wires: ['w4'], pins: ['D9'], note: 'D9 → 220Ω → LED +' },
    },
    {
      title: 'GND를 정리해요',
      say: '아두이노 GND에서 브레드보드 −줄로 선을 하나 이어요. 10kΩ 끝과 LED −다리도 −줄로 내려요.',
      why: '센서 쪽 GND와 LED 쪽 GND가 같은 줄에 모이면, 전기가 돌아갈 길이 하나로 깔끔하게 정리돼요.',
      focus: { wires: ['w5', 'w6'], rails: ['bm'], note: '모든 −가 한 줄에' },
    },
    {
      title: '전원 켜기 전 안전 체크',
      say: '센서는 5V에 연결돼 있고, A0는 두 저항 사이에 있는지 확인해요.',
      why: 'A0를 5V나 GND에 직접 이으면 항상 같은 값만 나와서 자동으로 켜지지 않아요.',
      focus: { comps: ['ldr', 'r10k', 'led', 'r220'], pins: ['A0'], note: 'A0는 두 부품 사이 지점에' },
      safety: [
        'LDR의 위쪽 다리가 5V와 이어져 있나요?',
        'A0 선이 LDR과 10kΩ 사이 지점(h줄)에 꽂혀 있나요?',
        '10kΩ의 다른 쪽이 GND 줄에 연결됐나요?',
        'LED에 220Ω 저항이 함께 꽂혀 있나요?',
      ],
    },
    {
      title: '코드를 올리고 손으로 가려 봐요',
      say: '코드를 올린 뒤 LDR을 손으로 가려 보세요. 어두워지면 노란 불이 켜지면 성공이에요.',
      why: '시리얼 모니터를 열면 숫자가 보여요. 밝을 때와 어두울 때 숫자를 비교해서 기준값을 내 상황에 맞게 바꿀 수 있어요.',
      focus: { comps: ['ldr', 'led'], pins: ['A0', 'D9'], note: '손으로 가리면 불이 켜져요' },
      finish: true,
    },
  ],
  code: {
    arduino: {
      label: 'Arduino (C++)',
      file: 'night_light.ino',
      note: '시리얼 모니터(9600)를 열면 밝기 숫자가 보여요. 그 숫자를 보고 threshold를 조정하세요.',
      code: `/* 어두워지면 켜지는 자동 밤등
   LDR + 10kΩ 전압 나누기 → A0
   어두우면 A0 값이 커져요. */

const int LIGHT_SENSOR = A0;
const int LAMP = 9;
int threshold = 600;   // 밝을 때/어두울 때 숫자를 보고 맞춰 보세요

void setup() {
  pinMode(LAMP, OUTPUT);
  Serial.begin(9600);
  Serial.println("손으로 센서를 가려 보세요!");
}

void loop() {
  int value = analogRead(LIGHT_SENSOR);
  Serial.print("밝기: ");
  Serial.println(value);

  if (value > threshold) {
    digitalWrite(LAMP, HIGH);    // 어두움 → 켜기
  } else {
    digitalWrite(LAMP, LOW);     // 밝음 → 끄기
  }
  delay(200);
}`,
    },
    micropython: {
      label: 'MicroPython (ESP32)',
      file: 'night_light.py',
      note: '핀 대응: 아두이노 A0→GPIO34, D9→GPIO4. ESP32는 아날로그 값이 0~4095예요.',
      code: `# 어두워지면 켜지는 자동 밤등 (ESP32 · MicroPython)
# 핀 대응: A0 → GPIO34, D9 → GPIO4
from machine import Pin, ADC
import time

sensor = ADC(Pin(34))
sensor.atten(ADC.ATTN_11DB)   # 0 ~ 3.3V까지 읽기
lamp = Pin(4, Pin.OUT)
THRESHOLD = 2000              # 0~4095 사이에서 맞춰 보세요

while True:
    value = sensor.read()
    print("밝기:", value)
    lamp.value(1 if value > THRESHOLD else 0)
    time.sleep_ms(200)`,
    },
  },
};

/* ============================================================
   4. 내 책상 스마트 온도 경보기
   ============================================================ */
const p4 = {
  id: 'temp-alarm',
  emoji: '🌡️',
  title: '내 책상 스마트 온도 경보기',
  subtitle: '온도가 너무 높아지면 LED가 깜빡이고 부저가 삐삐 울려요.',
  stripe: '#2FA36B',
  difficulty: 3,
  minutes: 35,
  learn: ['temp', 'led', 'buzzer', 'resistor', 'power'],
  parts: [
    { qty: 1, name: '아두이노 우노 (또는 ESP32)', note: '' },
    { qty: 1, name: '브레드보드 30칸', note: '' },
    { qty: 1, name: '온도센서 TMP36', note: '평평한 면이 앞, 다리 3개' },
    { qty: 1, name: 'LED', note: '경고등' },
    { qty: 1, name: '저항 220Ω', note: 'LED 보호' },
    { qty: 1, name: '피에조 부저', note: '' },
    { qty: 9, name: '점퍼선', note: '' },
  ],
  intro:
    'TMP36은 온도를 전압으로 바꿔 줘요. 아두이노가 그 전압을 읽어 섭씨로 계산하고, 기준보다 높으면 LED와 부저로 알려 줘요.',
  components: [
    { id: 'tmp', type: 'temp', at: 1, pins: [[9, 'e'], [10, 'e'], [11, 'e']], pinLabels: ['5V', 'OUT', 'GND'] },
    { id: 'r220', type: 'resistor', label: '220Ω', at: 2, pins: [[16, 'c'], [19, 'c']] },
    { id: 'led', type: 'led', color: '#E05252', label: '빨강', at: 2, pins: [[19, 'e'], [19, 'f']], pinLabels: ['+', '−'] },
    { id: 'bz', type: 'buzzer', at: 3, pins: [[24, 'f'], [26, 'f']], pinLabels: ['+', '−'] },
  ],
  wires: [
    { id: 'w1', color: W.red, at: 1, from: { p: '5V' }, to: { h: [9, 'd'] }, tip: '5V → TMP36 왼쪽 다리' },
    { id: 'w2', color: W.blue, at: 1, from: { p: 'A0' }, to: { h: [10, 'd'] }, tip: 'A0 → TMP36 가운데(신호)' },
    { id: 'w3', color: W.black, at: 1, from: { h: [11, 'd'] }, to: { h: [11, 'bm'] }, tip: 'TMP36 오른쪽 → GND' },
    { id: 'w4', color: W.orange, at: 2, from: { p: 'D9' }, to: { h: [16, 'b'] }, tip: 'D9 → 220Ω → LED' },
    { id: 'w5', color: W.green, at: 3, from: { p: 'D8' }, to: { h: [24, 'g'] }, tip: 'D8 → 부저 +' },
    { id: 'w6', color: W.black, at: 4, from: { p: 'GND' }, to: { h: [28, 'bm'] }, tip: '아두이노 GND → −줄' },
    { id: 'w7', color: W.black, at: 4, from: { h: [19, 'g'] }, to: { h: [19, 'bm'] }, tip: 'LED − → GND' },
    { id: 'w8', color: W.black, at: 4, from: { h: [26, 'g'] }, to: { h: [26, 'bm'] }, tip: '부저 − → GND' },
  ],
  steps: [
    {
      title: '준비물을 펼쳐요',
      say: 'TMP36은 평평한 면이 앞이고 다리가 세 개예요. 다리가 구부러져 있으면 살짝 펴 주세요.',
      why: '센서는 다리 순서가 정해져 있어요. 왼쪽부터 전원(5V) · 신호(OUT) · 그라운드(GND)예요.',
      focus: { note: '센서의 평평한 면을 나에게 보이게' },
    },
    {
      title: '온도센서를 꽂고 전원을 줘요',
      say: '센서 다리 세 개를 <b>9·10·11번 열 e줄</b>에 하나씩 꽂아요. 5V는 9번으로, A0는 10번으로, 센서 오른쪽 다리는 GND 줄로 이어요.',
      why:
        '센서가 온도를 전압으로 바꿔서 가운데 다리로 보내요. 그 전압을 A0로 읽으면 온도를 계산할 수 있어요. 세 다리가 서로 다른 열에 있어야 섞이지 않아요.',
      focus: { comps: ['tmp'], wires: ['w1', 'w2', 'w3'], pins: ['5V', 'A0'], note: '9=5V, 10=신호, 11=GND' },
    },
    {
      title: '경고등을 만들어요',
      say: '220Ω을 <b>16~19번 열 c줄</b>에, 빨강 LED를 <b>19번 열</b>에 꽂고 D9를 저항으로 이어요.',
      why: '온도가 기준을 넘으면 이 빨간불이 깜빡여요. 불만으로도 충분히 눈에 띄어요.',
      focus: { comps: ['r220', 'led'], wires: ['w4'], pins: ['D9'], note: '위험할 때 깜빡이는 경고등' },
    },
    {
      title: '부저를 달아요',
      say: '부저를 <b>24·26번 열 f줄</b>에 꽂고 D8을 긴 다리(+) 쪽으로 이어요.',
      why: '경고등은 멀리서 잘 안 보여요. 소리를 더하면 다른 방에 있어도 알 수 있어요.',
      focus: { comps: ['bz'], wires: ['w5'], pins: ['D8'], note: '삐삐 소리를 담당해요' },
    },
    {
      title: 'GND를 한 줄로 모아요',
      say: '아두이노 GND에서 −줄로 선을 하나 이어요. 센서 GND, LED −, 부저 −를 모두 −줄로 내려요.',
      why: '모든 부품이 같은 GND를 써야 전기가 한 방향으로 돌 수 있어요.',
      focus: { wires: ['w6', 'w7', 'w8'], rails: ['bm'], note: 'GND는 하나로 모으면 깔끔해요' },
    },
    {
      title: '전원 켜기 전 안전 체크',
      say: '센서의 전원과 GND가 뒤바뀌지 않았는지 꼭 확인해요. 센서는 반대로 꽂으면 뜨거워지고 망가질 수 있어요.',
      why: 'TMP36은 다리 순서가 정해진 부품이에요. 다리 세 개의 순서를 눈으로 한 번 더 확인하세요.',
      focus: { comps: ['tmp', 'led', 'r220', 'bz'], pins: ['5V', 'A0', 'GND'], note: '9번=5V, 11번=GND' },
      safety: [
        'TMP36의 왼쪽 다리(5V)가 9번 열에 꽂혀 있나요?',
        '센서 오른쪽 다리(GND)가 −줄로 이어져 있나요?',
        '가운데 다리가 A0로 이어져 있나요?',
        'LED에 220Ω 저항이 함께 꽂혀 있나요?',
      ],
    },
    {
      title: '코드를 올리고 손으로 데워 봐요',
      say: '코드를 올린 뒤 센서를 손으로 감싸 쥐어 보세요. 온도가 올라가 28°C를 넘으면 LED가 깜빡이고 삐 소리가 나요.',
      why: '시리얼 모니터에서 온도가 1도씩 올라가는 걸 볼 수 있어요. WARN_C 값을 바꾸면 경고 온도를 바꿀 수 있어요.',
      focus: { comps: ['tmp', 'led', 'bz'], pins: ['A0', 'D9', 'D8'], note: '28°C를 넘으면 삐삐!' },
      finish: true,
    },
  ],
  code: {
    arduino: {
      label: 'Arduino (C++)',
      file: 'temp_alarm.ino',
      note: 'TMP36은 0°C에서 0.5V, 1°C마다 0.01V가 올라가요. WARN_C를 바꾸면 경고 온도가 바뀌어요.',
      code: `/* 내 책상 스마트 온도 경보기
   TMP36: 0°C에서 0.5V, 1°C마다 +0.01V
   경고등 D9 · 부저 D8 */

const int TEMP_PIN = A0;
const int WARN_LED = 9;
const int BUZZER = 8;
const float WARN_C = 28.0;   // 이 온도를 넘으면 경고!

void setup() {
  pinMode(WARN_LED, OUTPUT);
  Serial.begin(9600);
  Serial.println("온도 경보기 준비 완료!");
}

void loop() {
  int raw = analogRead(TEMP_PIN);
  float volt = raw * 5.0 / 1024.0;          // 아두이노는 5V 기준
  float celsius = (volt - 0.5) * 100.0;

  Serial.print("온도: ");
  Serial.print(celsius, 1);
  Serial.println(" C");

  if (celsius >= WARN_C) {
    digitalWrite(WARN_LED, HIGH);
    tone(BUZZER, 880, 120);
    delay(200);
    digitalWrite(WARN_LED, LOW);
    delay(300);
  } else {
    digitalWrite(WARN_LED, LOW);
    noTone(BUZZER);
    delay(500);
  }
}`,
    },
    micropython: {
      label: 'MicroPython (ESP32)',
      file: 'temp_alarm.py',
      note: 'ESP32에서는 TMP36 전원을 3.3V에 연결하고 기준전압도 3.3V로 계산해요. 핀 대응: A0→GPIO34, D9→4, D8→19.',
      code: `# 내 책상 스마트 온도 경보기 (ESP32 · MicroPython)
# ESP32에서는 TMP36 전원을 3.3V에 연결하세요.
# 핀 대응: A0 → GPIO34, D9 → GPIO4, D8 → GPIO19
from machine import Pin, ADC, PWM
import time

sensor = ADC(Pin(34))
sensor.atten(ADC.ATTN_11DB)      # 0 ~ 3.3V
led = Pin(4, Pin.OUT)
buzzer = PWM(Pin(19))
WARN_C = 28.0

print("온도 경보기 준비 완료!")

while True:
    raw = sensor.read()          # 0 ~ 4095
    volt = raw * 3.3 / 4095
    celsius = (volt - 0.5) * 100.0
    print("온도: %.1f C" % celsius)

    if celsius >= WARN_C:
        led.value(1)
        buzzer.freq(880)
        buzzer.duty(300)
        time.sleep_ms(200)
        led.value(0)
        buzzer.duty(0)
        time.sleep_ms(300)
    else:
        led.value(0)
        buzzer.duty(0)
        time.sleep_ms(500)`,
    },
  },
};

export const PROJECTS = [p1, p2, p3, p4];

export const getProject = (id) => PROJECTS.find((p) => p.id === id) || null;

/* 마지막(완성) 단계에 도달했는지 */
export const isFinishStep = (project, index) =>
  Boolean(project.steps[index] && project.steps[index].finish);

export { W as WIRE_COLORS };
