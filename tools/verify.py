"""Tinkly 검증 스위트 — 실제 브라우저에서 모든 흐름을 눌러 확인합니다."""
import subprocess, time, sys, pathlib, json, shutil, re
from playwright.sync_api import sync_playwright

EXE = "/workspace/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
ROOT = pathlib.Path("/workspace/Tinkly")
SHOTS = pathlib.Path("/workspace/downloads/tinkly_screens")
PORT = 8130
BASE = f"http://127.0.0.1:{PORT}/"

results = []

def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""))

SHOTS.mkdir(parents=True, exist_ok=True)

srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--directory", str(ROOT)],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.2)

console_errors, page_errors, net_logs = [], [], []

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=EXE, args=["--no-sandbox"])

        # ================= 데스크톱 =================
        ctx = browser.new_context(viewport={"width": 1280, "height": 800}, accept_downloads=True)
        ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=f"http://127.0.0.1:{PORT}")
        pg = ctx.new_page()
        pg.on("console", lambda m: (net_logs if "Failed to load resource" in m.text else console_errors).append(f"{m.type}: {m.text}") if m.type == "error" else None)
        pg.on("pageerror", lambda e: page_errors.append(str(e)))

        pg.goto(BASE, wait_until="networkidle")
        check("홈 렌더", "오늘은 무엇을" in pg.locator("h1").first.inner_text())
        pg.screenshot(path=str(SHOTS / "desktop_home.png"))

        # 프로젝트 목록
        pg.goto(BASE + "#/projects", wait_until="networkidle")
        n_cards = pg.locator(".project-grid .project-card").count()
        check("프로젝트 4개", n_cards == 4, f"cards={n_cards}")

        # ---- 가이드: 8단계 전체 진행 ----
        pg.goto(BASE + "#/project/rainbow-light", wait_until="networkidle")
        pg.evaluate("localStorage.clear()")
        pg.reload(wait_until="networkidle")
        check("가이드 보드 렌더", pg.locator("svg.board-canvas").count() == 1)
        holes = pg.locator("svg.board-canvas circle").count()
        check("브레드보드 구멍 그리드", holes > 600, f"circles={holes}")

        step_titles = []
        for i in range(9):
            step_titles.append(pg.locator(".step-pane h2").first.inner_text())
            nxt = pg.locator(".step-nav button", has_text="다음")
            if nxt.count() == 0 or not nxt.first.is_enabled():
                break
            nxt.first.click()
            pg.wait_for_timeout(180)
        check("안전 체크 앞까지 7단계 이동", len(step_titles) == 7, f"{len(step_titles)}단계")
        check("안전 체크에서 다음 잠김",
              pg.locator(".safety .check").count() >= 3 and not pg.locator(".step-nav button", has_text="다음").first.is_enabled())

        # 안전 체크 전 보드 상태 저장용 스크린샷
        pg.locator(".stage").screenshot(path=str(SHOTS / "desktop_safety_check.png"))

        for cb in pg.locator(".safety .check input").all():
            cb.check()
        pg.wait_for_timeout(150)
        check("안전 체크 후 다음 열림", pg.locator(".step-nav button", has_text="다음").first.is_enabled())

        pg.locator(".step-nav button", has_text="다음").first.click()
        pg.wait_for_timeout(200)
        check("마지막 단계 도착", "코드를 올리고" in pg.locator(".step-pane h2").first.inner_text())

        # 코드 탭
        pg.locator(".code-tabs button", has_text="MicroPython").first.click()
        pg.wait_for_timeout(150)
        code_py = pg.locator("pre.code").inner_text()
        check("MicroPython 코드 표시", "machine import" in code_py and "while True" in code_py)
        pg.locator(".code-tabs button", has_text="Arduino").first.click()
        pg.wait_for_timeout(150)
        code_cpp = pg.locator("pre.code").inner_text()
        check("Arduino 코드 표시", "void setup()" in code_cpp and "analogWrite" in code_cpp)

        # 클립보드 복사
        pg.locator(".code-actions button", has_text="복사").first.click()
        pg.wait_for_timeout(400)
        clip = pg.evaluate("navigator.clipboard.readText()")
        check("코드 복사", clip.strip() == code_cpp.strip(), f"{len(clip)}자")

        # 다운로드
        with pg.expect_download() as dl_info:
            pg.locator(".code-actions button", has_text="내려받기").first.click()
        dl = dl_info.value
        check("코드 파일 다운로드", dl.suggested_filename == "rainbow_light.ino", dl.suggested_filename)

        # 완성 기록
        pg.locator(".step-nav button", has_text="완성").first.click()
        pg.wait_for_timeout(400)
        prog = pg.evaluate("JSON.parse(localStorage.getItem('tinkly.state.v1'))")
        check("완성 기록 저장", prog["progress"]["rainbow-light"]["done"] is True)
        check("배운 부품 저장", "led" in prog["learned"] and "resistor" in prog["learned"], str(prog["learned"]))
        check("안전 체크 카운트", prog.get("safetyPassed", 0) >= 1, str(prog.get("safetyPassed")))

        # 핀 번호 크게 보기
        before = pg.evaluate("document.querySelector('.board-canvas text.bb-pin-label').getAttribute('font-size')")
        pg.locator(".switch input").check()
        pg.wait_for_timeout(200)
        after = pg.evaluate("document.querySelector('.board-canvas text.bb-pin-label').getAttribute('font-size')")
        check("핀 번호 크게 보기", float(after) > float(before), f"{before} -> {after}")
        pg.locator(".switch input").uncheck()
        pg.wait_for_timeout(150)

        # 툴팁 (핀 위에 마우스)
        pg.locator(".stepper li").nth(4).locator("button").click()
        pg.wait_for_timeout(300)
        pin = pg.locator(".board-canvas [data-pin='D9']").first
        pin.hover()
        pg.wait_for_timeout(250)
        tip = pg.locator("#tooltip")
        check("핀 툴팁 표시", tip.evaluate("e => e.classList.contains('on')") and "D9" in tip.inner_text(), tip.inner_text()[:40])
        pg.screenshot(path=str(SHOTS / "desktop_guide.png"))
        pg.locator(".stage").screenshot(path=str(SHOTS / "desktop_guide_stage.png"))

        # ---- 나머지 프로젝트 렌더 ----
        for pid in ("mini-piano", "night-light", "temp-alarm"):
            pg.goto(BASE + f"#/project/{pid}", wait_until="networkidle")
            pg.wait_for_timeout(250)
            ok = pg.locator("svg.board-canvas").count() == 1 and pg.locator(".step-pane h2").count() == 1
            # 마지막 단계까지 이동
            pg.locator(".stepper li").last.locator("button").click()
            pg.wait_for_timeout(300)
            shapes = pg.locator("svg.board-canvas circle").count()
            check(f"{pid} 보드 렌더", ok and shapes > 600, f"circles={shapes}")

        # ---- 부품 도감 ----
        pg.goto(BASE + "#/dictionary", wait_until="networkidle")
        n_doc = pg.locator(".dict-card").count()
        check("부품 도감 9종", n_doc == 9, f"cards={n_doc}")
        pg.locator(".dict-card").nth(6).click()
        pg.wait_for_timeout(250)
        modal_h2 = pg.locator(".modal h2").inner_text() if pg.locator(".modal").count() else "(모달없음)"
        check("도감 상세 모달", pg.locator(".modal").count() == 1 and "조도센서" in modal_h2, modal_h2)
        pg.screenshot(path=str(SHOTS / "desktop_dictionary_modal.png"))
        label_before = pg.locator("#learn-toggle").inner_text()
        pg.locator("#learn-toggle").click()
        pg.wait_for_timeout(250)
        learned = pg.evaluate("JSON.parse(localStorage.getItem('tinkly.state.v1')).learned")
        check("배웠어요 기록", "ldr" in learned, f"{label_before} -> {pg.locator('#learn-toggle').inner_text()}")
        pg.locator("#learn-toggle").click()
        pg.wait_for_timeout(200)
        learned2 = pg.evaluate("JSON.parse(localStorage.getItem('tinkly.state.v1')).learned")
        check("배웠어요 취소", "ldr" not in learned2, str(learned2))
        pg.keyboard.press("Escape")
        pg.wait_for_timeout(200)
        check("모달 닫기", pg.locator(".modal").count() == 0)

        # ---- 도우미 ----
        pg.goto(BASE + "#/helper", wait_until="networkidle")
        val = pg.locator(".res-value").inner_text()
        check("저항 계산기 기본값 220Ω", val.replace(" ", "") == "220Ω", val)
        sub = pg.locator(".res-sub").inner_text()
        check("저항 오차 표시", "±5%" in sub, sub)

        pg.select_option("#band-1", "brown")
        pg.select_option("#band-2", "black")
        pg.select_option("#band-3", "orange")
        pg.wait_for_timeout(150)
        val = pg.locator(".res-value").inner_text()
        check("저항 계산기 10kΩ", val.replace(" ", "") == "10kΩ", val)

        pg.select_option("#band-1", "green")
        pg.select_option("#band-2", "blue")
        pg.select_option("#band-3", "red")
        pg.wait_for_timeout(150)
        val = pg.locator(".res-value").inner_text()
        check("저항 계산기 5.6kΩ", val.replace(" ", "") == "5.6kΩ", val)
        pg.select_option("#band-1", "red")
        pg.select_option("#band-2", "red")
        pg.select_option("#band-3", "brown")
        pg.wait_for_timeout(150)

        # 증상 점검표
        pg.locator(".symptom summary").first.click()
        pg.wait_for_timeout(250)
        items = pg.locator(".symptom").first.locator("ol li")
        check("증상 체크리스트", items.count() >= 5, f"items={items.count()}")
        for it in items.all():
            it.click()
        pg.wait_for_timeout(200)
        check("모두 체크하면 해결 팁 표시", pg.locator(".symptom").first.evaluate("e => e.classList.contains('all-done')"))

        # 사진 업로드
        pg.set_input_files("input[type=file] >> nth=1", str(ROOT / "icons" / "icon-192.png"))
        pg.wait_for_timeout(700)
        check("사진 미리보기", pg.locator(".photo-drop img").count() == 1)
        pg.locator("button", has_text="사진 AI 점검").click()
        pg.wait_for_timeout(500)
        msg = pg.locator(".status-line").last.inner_text()
        check("키 없을 때 안내", "API 키가 필요" in msg, msg[:60])
        pg.screenshot(path=str(SHOTS / "desktop_tools.png"), full_page=True)

        # ---- 만들기 ----
        pg.goto(BASE + "#/builder", wait_until="networkidle")
        pg.fill("#idea-input", "어두워지면 스스로 켜지는 책상 무드등")
        pg.locator("button", has_text="설계 만들어 주세요").click()
        pg.wait_for_timeout(400)
        bp = pg.locator(".blueprint")
        check("설계 초안 생성", bp.count() == 1)
        txt = pg.locator(".blueprint").inner_text()
        check("조도센서 자동 선택", "조도센서" in txt and "10kΩ" in txt, txt[:70].replace("\n", " "))
        rows = pg.locator(".wire-table tbody tr").count()
        check("배선 연결표", rows >= 4, f"rows={rows}")
        code = pg.locator("pre.code").first.inner_text()
        check("시작 코드 생성", "void loop" in code and "analogRead" in code, code.splitlines()[0])
        check("안전 주의사항", "220Ω" in pg.locator(".bp-block").nth(2).inner_text())
        pg.screenshot(path=str(SHOTS / "desktop_builder.png"), full_page=True)

        # 부품 체크박스 흐름
        pg.locator(".part-toggle", has_text="서보모터").click()
        pg.locator("button", has_text="설계 만들어 주세요").click()
        pg.wait_for_timeout(300)
        txt2 = pg.locator(".card.card-pad").nth(1).inner_text()
        check("서보모터 반영", "서보모터" in txt2 and "D5" in pg.locator(".wire-table").last.inner_text())

        # ---- 홈 배지 반영 ----
        pg.goto(BASE + "#/home", wait_until="networkidle")
        pg.wait_for_timeout(200)
        stats_txt = pg.locator(".stats").inner_text()
        check("홈 진행 요약 반영", "1 / 4" in stats_txt.replace("\n", " "), stats_txt.replace("\n", " ")[:40])
        check("배지 획득", pg.locator(".badge.on").count() >= 2, f"on={pg.locator('.badge.on').count()}")
        pg.screenshot(path=str(SHOTS / "desktop_home_done.png"))

        # ---- 설정 · BYOK 실제 호출 확인 (가짜 키 → 실제 API 오류 응답) ----
        pg.goto(BASE + "#/helper", wait_until="networkidle")
        pg.locator("#btn-settings").click()
        pg.wait_for_timeout(300)
        pg.fill("#api-key-input", "sk-invalid-test-key-000")
        pg.locator(".modal button", has_text="연결 테스트").first.click()
        pg.wait_for_timeout(4000)
        st = pg.locator(".status-line").last.inner_text() if pg.locator(".status-line").count() else ""
        check("BYOK 실제 API 호출(가짜 키 거부 확인)", ("401" in st or "Invalid" in st or "incorrect" in st) , st[:90])
        pg.screenshot(path=str(SHOTS / "desktop_settings_byok.png"))
        pg.keyboard.press("Escape")

        # ---- PWA ----
        mf = pg.request.get(BASE + "manifest.webmanifest")
        check("manifest 제공", mf.ok and (mf.json().get("short_name") == "Tinkly"))
        sw = pg.request.get(BASE + "sw.js")
        check("service worker 제공", sw.ok and "tinkly" in sw.text())
        icon = pg.request.get(BASE + "icons/icon-512.png")
        check("PNG 아이콘 제공", icon.ok and icon.headers.get("content-type") == "image/png")

        pg.goto(BASE + "#/home", wait_until="networkidle")
        sw_ready = pg.evaluate("""async () => {
            const reg = await navigator.serviceWorker.ready;
            return !!reg.active;
        }""")
        check("서비스 워커 활성화", sw_ready)

        # 오프라인 동작
        ctx.set_offline(True)
        pg.reload(wait_until="domcontentloaded")
        pg.wait_for_timeout(900)
        offline_ok = pg.locator("h1").count() > 0 and "무엇을" in pg.locator("h1").first.inner_text()
        check("오프라인에서 앱 열림", offline_ok)
        pg.goto(BASE + "#/helper", wait_until="domcontentloaded")
        pg.wait_for_timeout(700)
        check("오프라인 도우미 동작", pg.locator(".res-value").count() == 1, pg.locator(".res-value").first.inner_text() if pg.locator(".res-value").count() else "")
        ctx.set_offline(False)
        ctx.close()

        # ================= 모바일 =================
        mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                   is_mobile=True, has_touch=True,
                                   user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
        m = mctx.new_page()
        m.on("console", lambda msg: (net_logs if "Failed to load resource" in msg.text else console_errors).append(f"[mobile] {msg.type}: {msg.text}") if msg.type == "error" else None)
        m.on("pageerror", lambda e: page_errors.append(f"[mobile] {e}"))

        m.goto(BASE, wait_until="networkidle")
        m.wait_for_timeout(300)
        check("모바일 하단탭", m.locator(".tabbar").is_visible())
        overflow = m.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        check("모바일 가로 넘침 없음", overflow <= 0, f"overflow={overflow}px")
        m.screenshot(path=str(SHOTS / "mobile_home.png"))

        m.goto(BASE + "#/project/rainbow-light", wait_until="networkidle")
        m.locator(".stepper li").nth(4).locator("button").scroll_into_view_if_needed()
        m.locator(".stepper li").nth(4).locator("button").click()
        m.wait_for_timeout(500)
        overflow = m.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        check("모바일 가이드 가로 넘침 없음(보드 내부 스크롤)", overflow <= 0, f"overflow={overflow}px")
        m.screenshot(path=str(SHOTS / "mobile_guide.png"))
        m.locator(".stage").screenshot(path=str(SHOTS / "mobile_guide_stage.png"))

        m.goto(BASE + "#/helper", wait_until="networkidle")
        m.wait_for_timeout(300)
        m.screenshot(path=str(SHOTS / "mobile_tools.png"))
        m.goto(BASE + "#/dictionary", wait_until="networkidle")
        m.wait_for_timeout(300)
        m.screenshot(path=str(SHOTS / "mobile_dictionary.png"))
        m.goto(BASE + "#/builder", wait_until="networkidle")
        m.fill("#idea-input", "버튼을 누르면 소리가 나는 장난감")
        m.locator("button", has_text="설계 만들어 주세요").click()
        m.wait_for_timeout(400)
        m.screenshot(path=str(SHOTS / "mobile_builder.png"), full_page=True)

        # 설정 모달
        m.goto(BASE, wait_until="networkidle")
        m.locator("#btn-settings").click()
        m.wait_for_timeout(300)
        check("설정 모달 열림", m.locator(".modal").count() == 1)
        m.screenshot(path=str(SHOTS / "mobile_settings.png"))
        mctx.close()

        browser.close()
finally:
    srv.terminate()

check("앱 콘솔 오류 0", len(console_errors) == 0, f"{len(console_errors)}건")
check("브라우저 네트워크 로그(의도한 401만)", all("401" in x for x in net_logs), f"{len(net_logs)}건")
for e in console_errors[:10]:
    print("   console:", e)
check("페이지 예외 0", len(page_errors) == 0, f"{len(page_errors)}건")
for e in page_errors[:10]:
    print("   pageerror:", e)

ok = sum(1 for _, o, _ in results if o)
print(f"\n===== {ok}/{len(results)} 통과 =====")
fails = [r for r in results if not r[1]]
for n, _, d in fails:
    print("FAILED:", n, d)
sys.exit(0 if not fails else 1)
