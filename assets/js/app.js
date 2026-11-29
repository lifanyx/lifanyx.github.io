(() => {
  'use strict';
  const profile = window.ArcadeProfile;
  const save = profile.state;
  const $ = id => document.getElementById(id);
  const level = () => Math.floor(save.xp / 100) + 1;
  const views = ['homeView', 'achievementsView', 'aboutView'];
  function show(id) {
    views.forEach(view => $(view)?.classList.toggle('active', view === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }
  function renderAchievements() {
    $('detailLevel').textContent = 'Lv.' + level();
    $('detailStreak').textContent = (save.streak || 0) + ' 天';
    $('detailCoins').textContent = save.coins || 0;
    const badges = [['first', '迈出第一步的勇士', save.runs >= 1], ['three', '三分钟奇迹创造者', save.seconds >= 180], ['five', '小步不停歇', save.runs >= 5], ['hour', '怪兽克星', save.seconds >= 3600]];
    $('badgeCollection').innerHTML = badges.map(([, name, earned]) => `<div class="collection-badge ${earned ? 'earned' : 'locked'}"><span>${earned ? '🏅' : '🔒'}</span><strong>${name}</strong><small>${earned ? '已解锁' : '继续按自己的节奏行动即可解锁'}</small></div>`).join('');
    $('historyList').innerHTML = save.history.length ? save.history.slice(0, 12).map(item => `<article class="history-item"><span>✨</span><div><strong>${escapeHtml(item.task)}</strong><small>${item.date} · ${Math.max(1, Math.round(item.seconds / 60))} 分钟</small></div><b>+${item.xp} XP</b></article>`).join('') : '<p class="empty-history">还没有行动记录。完成一次小挑战后，它会出现在这里。</p>';
  }
  function update() {
    $('navLevel').textContent = 'Lv.' + level();
    $('statRuns').textContent = save.runs;
    $('statMinutes').textContent = Math.floor(save.seconds / 60) + ' 分钟';
    $('statBadges').textContent = save.badges.length;
    document.body.dataset.theme = save.theme;
    const names = { arcade: '像素街机', soft: '可爱卡通', minimal: '极简清爽' };
    $('themeName').textContent = names[save.theme] || names.arcade;
    renderAchievements();
  }
  function shareReport() {
    const today = new Date().toISOString().slice(0, 10);
    const entries = save.history.filter(item => item.date === today);
    const minutes = Math.round(entries.reduce((sum, item) => sum + item.seconds, 0) / 60);
    const text = entries.length ? `今天我在小步街机完成了 ${entries.length} 次小行动，累计 ${minutes} 分钟，获得 ${entries.reduce((sum, item) => sum + item.xp, 0)} XP。小小行动，也算出发！` : '今天我准备在小步街机迈出一个小小的行动。小小行动，也算出发！';
    if (navigator.share) navigator.share({ title: '我的今日战报 · 小步街机', text, url: location.origin }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + location.origin).then(() => alert('战报已复制，可以分享给朋友。'));
    else window.prompt('复制这条今日战报', text + ' ' + location.origin);
  }
  function openLobby(event) {
    event.preventDefault();
    history.replaceState(null, '', '#lobby');
    show('homeView');
    requestAnimationFrame(() => document.getElementById('lobby').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
  document.querySelectorAll('a[href="#lobby"], a[href="#profile"]').forEach(link => link.addEventListener('click', openLobby));
  function openAbout(event) { event.preventDefault(); history.replaceState(null, '', '#about'); show('aboutView'); }
  document.querySelectorAll('a[href="#about"]').forEach(link => link.addEventListener('click', openAbout));
  $('aboutBack').addEventListener('click', () => { history.replaceState(null, '', '#home'); show('homeView'); });
  $('openAchievements').addEventListener('click', event => { event.preventDefault(); history.replaceState(null, '', '#achievements'); show('achievementsView'); });
  $('openAchievementsPill').addEventListener('click', event => { event.preventDefault(); history.replaceState(null, '', '#achievements'); show('achievementsView'); });
  $('achievementsBack').addEventListener('click', () => { history.replaceState(null, '', '#home'); show('homeView'); });
  $('shareReport').addEventListener('click', shareReport);
  $('themeToggle').addEventListener('click', () => {
    const themes = ['arcade', 'soft', 'minimal'];
    save.theme = themes[(themes.indexOf(save.theme) + 1) % themes.length];
    profile.save(); update();
  });
  if (location.hash === '#achievements') show('achievementsView');
  if (location.hash === '#about') show('aboutView');
  update();
  window.addEventListener('arcade:profile-updated', update);
})();
