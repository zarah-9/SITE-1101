const freshState = () => ({ xp: 0, level: 1, collected: {}, completed: [], discoveries: [], unlocked: [], sound: false });
let pageState = freshState();

function resumeKey(adventureId) {
  return `curiosity-adventure-return-v1-${adventureId}`;
}

export function loadState() {
  return {
    ...pageState,
    collected: { ...pageState.collected },
    completed: [...pageState.completed],
    discoveries: [...pageState.discoveries],
    unlocked: [...pageState.unlocked]
  };
}

export function saveState(state) {
  if (!state || typeof state !== "object") return false;
  pageState = {
    ...freshState(),
    ...state,
    collected: state.collected && typeof state.collected === "object" ? { ...state.collected } : {},
    completed: Array.isArray(state.completed) ? [...state.completed] : [],
    discoveries: Array.isArray(state.discoveries) ? [...state.discoveries] : [],
    unlocked: Array.isArray(state.unlocked) ? [...state.unlocked] : []
  };
  return true;
}

export function restoreSharedState(savedState) {
  if (!savedState || typeof savedState !== "object" || Array.isArray(savedState)) {
    return freshState();
  }
  const state = freshState();
  if (Number.isFinite(savedState.xp) && savedState.xp >= 0) state.xp = savedState.xp;
  if (Number.isFinite(savedState.level) && savedState.level >= 1) state.level = savedState.level;
  if (savedState.collected && typeof savedState.collected === "object" && !Array.isArray(savedState.collected)) {
    state.collected = { ...savedState.collected };
  }
  if (Array.isArray(savedState.completed)) state.completed = savedState.completed.filter(item => typeof item === "string");
  if (Array.isArray(savedState.discoveries)) state.discoveries = savedState.discoveries.filter(item => typeof item === "string");
  if (Array.isArray(savedState.unlocked)) state.unlocked = savedState.unlocked.filter(item => typeof item === "string");
  if (typeof savedState.sound === "boolean") state.sound = savedState.sound;
  return state;
}

export function loadReturnSnapshot(adventureId) {
  if (new URLSearchParams(window.location.search).get("resume") !== adventureId) return null;
  let serialized;
  try {
    const key = resumeKey(adventureId);
    serialized = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error(`Could not restore Adventure ${adventureId} progress.`, error);
    return null;
  }
  if (!serialized) return null;
  let envelope;
  try {
    envelope = JSON.parse(serialized);
  } catch (error) {
    console.error(`Adventure ${adventureId} return data was invalid JSON.`, error);
    return null;
  }
  if (envelope?.version !== 1 || envelope.adventureId !== adventureId || !envelope.snapshot || typeof envelope.snapshot !== "object") {
    console.error(`Adventure ${adventureId} return data had an invalid shape.`);
    return null;
  }
  return envelope.snapshot;
}

export function registerReturnSnapshot(adventureId, getSnapshot) {
  document.addEventListener("click", event => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link) return;
    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.searchParams.get("return") !== adventureId) return;
    preserveReturnSnapshot(adventureId, getSnapshot());
  }, true);
}

export function preserveReturnSnapshot(adventureId, snapshot) {
  try {
    sessionStorage.setItem(resumeKey(adventureId), JSON.stringify({
      version: 1,
      adventureId,
      snapshot
    }));
  } catch (error) {
    console.error(`Could not preserve Adventure ${adventureId} progress before leaving.`, error);
  }
}
