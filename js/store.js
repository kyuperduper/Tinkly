/* ============================================================
   Tinkly · 저장소 (localStorage)
   모든 기록은 이 기기 브라우저 안에만 저장돼요.
   ============================================================ */

const KEY = 'tinkly.state.v1';

const DEFAULT = {
  progress: {},        // { projectId: { done:true, at:ISO, step:n } }
  learned: [],         // 배운 부품 id
  safetyPassed: 0,     // 안전 체크를 통과한 횟수
  visits: 0,
  lastProject: null,
  settings: {
    provider: 'openai',   // openai | gemini
    apiKey: '',
    model: '',
  },
};

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT),
      ...parsed,
      progress: { ...(parsed.progress || {}) },
      learned: Array.isArray(parsed.learned) ? parsed.learned : [],
      settings: { ...DEFAULT.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return structuredClone(DEFAULT);
  }
}

let state = read();
const listeners = new Set();

function commit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* 저장 공간이 막혀 있어도 앱은 계속 동작해요 */
  }
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function bumpVisit() {
  state.visits = (state.visits || 0) + 1;
  commit();
}

export function setStep(projectId, step) {
  const cur = state.progress[projectId] || {};
  state.progress[projectId] = { ...cur, step, at: new Date().toISOString() };
  state.lastProject = projectId;
  commit();
}

export function completeProject(projectId, learnedIds = []) {
  const cur = state.progress[projectId] || {};
  state.progress[projectId] = { ...cur, done: true, at: new Date().toISOString() };
  state.lastProject = projectId;
  addLearned(learnedIds);
  commit();
}

export function addLearned(ids = []) {
  const set = new Set(state.learned);
  ids.forEach((id) => set.add(id));
  state.learned = [...set];
  commit();
}

export function isLearned(id) {
  return state.learned.includes(id);
}

export function toggleLearned(id) {
  const set = new Set(state.learned);
  if (set.has(id)) set.delete(id);
  else set.add(id);
  state.learned = [...set];
  commit();
}

export function passSafety() {
  state.safetyPassed = (state.safetyPassed || 0) + 1;
  commit();
}

export function getSettings() {
  return state.settings;
}

export function saveSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  commit();
}

export function clearSettings() {
  state.settings = { provider: 'openai', apiKey: '', model: '' };
  commit();
}

export function resetAll() {
  state = structuredClone(DEFAULT);
  commit();
}

/* ---------- 통계 ---------- */
export function stats(projects) {
  const doneIds = Object.keys(state.progress).filter((id) => state.progress[id]?.done);
  const started = Object.keys(state.progress).length;
  return {
    done: doneIds.length,
    total: projects.length,
    started,
    learned: state.learned.length,
  };
}

/* ---------- 배지 ---------- */
export const BADGES = [
  { id: 'first', icon: '🧩', name: '첫 조립', desc: '프로젝트 1개 완성', test: (s) => countDone(s) >= 1 },
  { id: 'all', icon: '🏆', name: '공방 장인', desc: '4개 프로젝트 모두 완성', test: (s, p) => countDone(s) >= p.length },
  { id: 'safe', icon: '🛡️', name: '안전 제일', desc: '안전 체크 3회 통과', test: (s) => (s.safetyPassed || 0) >= 3 },
  { id: 'scholar', icon: '📚', name: '부품 박사', desc: '부품 6종 배우기', test: (s) => (s.learned || []).length >= 6 },
  { id: 'light', icon: '💡', name: '불빛 요정', desc: 'LED 프로젝트 완성', test: (s) => Boolean(s.progress['rainbow-light']?.done) },
  { id: 'sound', icon: '🎵', name: '소리 탐험가', desc: '피아노 프로젝트 완성', test: (s) => Boolean(s.progress['mini-piano']?.done) },
  { id: 'night', icon: '🌙', name: '밤의 수호자', desc: '자동 밤등 완성', test: (s) => Boolean(s.progress['night-light']?.done) },
  { id: 'temp', icon: '🌡️', name: '온도 탐정', desc: '온도 경보기 완성', test: (s) => Boolean(s.progress['temp-alarm']?.done) },
];

function countDone(s) {
  return Object.keys(s.progress || {}).filter((id) => s.progress[id]?.done).length;
}

export function earnedBadges(projects) {
  return BADGES.filter((b) => {
    try {
      return b.test(state, projects);
    } catch {
      return false;
    }
  }).map((b) => b.id);
}
