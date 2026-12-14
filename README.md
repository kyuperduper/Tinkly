# Tinkly 🧱

> 처음 만드는 전자공작 — 어린이와 성인 초보자를 위한 하드웨어 조립 도우미 (PWA)

브레드보드에 LED·버튼·센서를 꽂는 법을 **그림으로 한 단계씩** 알려 주는 웹 앱입니다.
설치도, 빌드도, 서버도 필요 없어요. 그냥 열면 됩니다.

- 라이브: **https://kyuperduper.github.io/Tinkly/** (GitHub Pages)
- 빌드 도구 없음: 순수 HTML + CSS + ES 모듈 + SVG
- 오프라인 동작: 서비스 워커가 앱 껍데기를 캐시 (인터넷이 끊겨도 가이드·도우미·계산기 사용 가능)

---

## 무엇을 할 수 있나요

### 1. 내 공방 (홈)
- 완성한 프로젝트 · 배운 부품 · 모은 배지 진행 요약
- 모든 기록은 `localStorage`에만 저장 (서버 없음)

### 2. 조립 가이드 — 4개 프로젝트
| 프로젝트 | 난이도 | 시간 | 핵심 부품 |
|---|---|---|---|
| 🚦 무지개 신호등 · 무드등 | ★ | 약 25분 | LED ×3, 220Ω ×3 |
| 🎹 삐뽀삐뽀 미니 피아노 | ★★ | 약 25분 | 택트 스위치 ×3, 피에조 부저 |
| 🌙 어두워지면 켜지는 자동 밤등 | ★★ | 약 30분 | LDR, 10kΩ, LED |
| 🌡️ 내 책상 스마트 온도 경보기 | ★★★ | 약 35분 | TMP36, LED, 부저 |

**인터랙티브 SVG 브레드보드**
- 행 `a`–`j`, 열 `1`–`30`, 위/아래 `+`·`−` 전원 줄을 실제 규칙대로 그림
- 단계마다 꽂을 구멍과 핀이 **깜빡이며 강조**되고, 점퍼선이 색으로 그려짐
- 모든 부품/핀에 초보자용 한국어 툴팁 (마우스 올리기 또는 탭)
- `핀 번호 크게 보기` 토글

**안전 체크 (Safety Guard)**
- 전원을 켜기 전, 극성 · GND · 저항 위치를 체크박스로 하나씩 확인
- 모두 확인해야 다음 단계(전원 켜기)로 넘어감

**코드 탭**
- Arduino(C++)와 MicroPython(ESP32) 코드를 프로젝트마다 제공
- 1클릭 복사 / `.ino` · `.py` 파일 다운로드

### 3. 실시간 도우미
- **사진 체크**: `<input type="file" accept="image/*" capture="environment">`로 촬영/선택 → 미리보기
- **증상별 점검표** (키 필요 없음, 오프라인 동작): LED가 안 켜져요 / 부저 소리가 안 나요 / 센서 값이 이상해요 / 전선이 너무 헷갈려요 / 보드가 뜨거워요
- **4색 저항 계산기**: 색띠 4개를 고르면 값·오차·초보자 팁이 즉시 표시

### 4. 나만의 만들기 (설계 도우미)
- 만들고 싶은 것을 적거나 가진 부품을 고르면 **규칙 기반**으로 설계 초안 생성
  - 필요한 부품 / 예상 난이도·시간 / 기본 배선 연결표 / 안전 주의사항 / Arduino · MicroPython 시작 코드
- 비슷한 기존 프로젝트를 추천해 줌

### 5. 부품 도감
- 브레드보드, LED, 저항, 점퍼선, 택트 스위치, 피에조 부저, 조도센서(LDR), GND·5V·3.3V, 온도센서(TMP36)
- SVG 일러스트 + 다리 방향·사용법, `배웠어요` 표시

---

## 선택 기능: 사진 AI 점검 (BYOK)

사진을 실제로 AI에게 보내 점검받을 수 있습니다. **본인 API 키가 필요**해요.

- 설정(⚙️)에서 OpenAI 또는 Google Gemini 키 입력 → `연결 테스트`로 실제 확인
- 키는 **브라우저 localStorage에만** 저장되고, 사진 점검을 누를 때만
  `api.openai.com`(`gpt-4o-mini`) 또는 `generativelanguage.googleapis.com`(`gemini-2.5-flash`)로 전송됩니다.
- 키가 없으면 앱은 그 사실을 명확히 알려 주고, 증상 점검표 · 저항 계산기 · 모든 가이드는 그대로 동작합니다.
  (AI 응답을 흉내내지 않습니다.)

---

## 로컬에서 실행

ES 모듈과 서비스 워커를 쓰기 때문에 `file://` 대신 로컬 서버로 열어 주세요.

```bash
cd Tinkly
python3 -m http.server 8000
# http://localhost:8000
```

## GitHub Pages 배포

1. 저장소 Settings → Pages
2. Source: **Deploy from a branch** → Branch: `main` / Folder: `/ (root)`
3. 저장 후 1~2분이면 게시됩니다. (워크플로 파일이 필요 없는 정적 사이트)

---

## 구조

```
Tinkly/
├── index.html               앱 껍데기 (내비게이션 · 뷰 컨테이너)
├── manifest.webmanifest     PWA 매니페스트
├── sw.js                    오프라인 캐시 (앱 껍데기만 캐시, 외부 API는 건드리지 않음)
├── icons/                   SVG 원본 + PNG 192/512 + maskable
├── css/style.css            디자인 시스템 (따뜻한 종이색 + 레고 설명서 느낌)
└── js/
    ├── main.js              해시 라우터 · PWA 등록
    ├── ui.js                공용 UI (토스트 · 툴팁 · 모달 · 복사/다운로드)
    ├── store.js             localStorage 기록 · 배지 규칙
    ├── board.js             브레드보드 SVG 렌더러 (기하 · 부품 · 배선)
    ├── resistor.js          4색 저항 계산기 로직
    ├── blueprint.js         나만의 만들기 규칙 엔진 + 코드 생성기
    ├── ai.js                BYOK (OpenAI / Gemini) 실제 호출
    ├── data/
    │   ├── projects.js      프로젝트 4종: 배치 · 단계 · 코드 · 부품 설명
    │   └── troubleshooting.js 증상별 점검표
    └── views/               home · guide · helper · dictionary · builder · settings
```

### 브레드보드 좌표 규칙 (`js/data/projects.js`)
- `col` 1–30, `row` `a`–`e` (위 덩어리) / `f`–`j` (아래 덩어리), 전원 줄은 `tp·tm·bp·bm`
- **같은 열 + 같은 덩어리 = 연결**, 가운데 홈은 분리, 전원 줄은 줄 전체가 연결
- 부품은 `pins: [[col,row], ...]`, 전선은 `{ p: 'D9' }`(보드 핀) 또는 `{ h: [4,'b'] }`(구멍)

---

## 개발 검증

`tools/verify.py` — 실제 Chromium(Playwright)으로 55개 항목을 확인합니다.

```bash
pip install playwright && playwright install chromium
python3 tools/verify.py     # 로컬 서버를 띄우고 검사 후 스크린샷 저장
```

검사 항목: 라우팅 · 8단계 진행 · 안전 체크 잠금/해제 · 코드 탭 전환 · 클립보드 복사 ·
파일 다운로드 · localStorage 기록 · 툴팁 · 부품 도감 모달 · 저항 계산기 · 증상 체크리스트 ·
사진 업로드/미리보기 · BYOK 실제 API 호출(가짜 키 → 401 확인) · 설계 생성 · PWA/오프라인 · 모바일 레이아웃.

`tools/make-icons.py` — `icons/icon.svg`에서 PNG 아이콘을 생성합니다.

---

## 개인정보

- 계정도, 서버도, 분석 도구도 없습니다.
- 기록(진행·배지)은 브라우저 `localStorage`에만 저장됩니다.
- AI 점검을 쓰지 않으면 사진은 기기 밖으로 나가지 않습니다.
- AI 점검 시에도 사진은 브라우저에서 최대 1200px로 줄여 전송합니다.

MIT License
