(() => {
  const KEY = 'tinyArcade.save.v1';
  const defaults = { xp: 0, coins: 0, runs: 0, seconds: 0, badges: [], history: [], theme: 'arcade', streak: 0, lastDay: '' };
  let state;
  try { state = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { state = { ...defaults }; }
  window.ArcadeProfile = {
    get state() { return state; },
    save() { localStorage.setItem(KEY, JSON.stringify(state)); window.dispatchEvent(new CustomEvent('arcade:profile-updated')); }
  };
})();
