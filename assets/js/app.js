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
    const seconds = entries.reduce((sum, item) => sum + Number(item.seconds || 0), 0);
    const report = {
      today,
      entries,
      runs: entries.length,
      minutes: Math.round(seconds / 60),
      xp: entries.reduce((sum, item) => sum + Number(item.xp || 0), 0),
      level: level(),
      streak: save.streak || 0,
      url: 'https://www.fengyuegame.cn'
    };
    const dialog = $('reportDialog');
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    drawReportCard(canvas.getContext('2d'), report);
    canvas.toBlob(blob => {
      if (!blob) { $('reportStatus').textContent = '图片生成失败，请重试。'; return; }
      if (window.reportCardUrl) URL.revokeObjectURL(window.reportCardUrl);
      window.reportCardBlob = blob;
      window.reportCardUrl = URL.createObjectURL(blob);
      $('reportPreview').src = window.reportCardUrl;
      $('reportPreview').alt = `今日战报：${report.runs} 次行动，${report.minutes} 分钟，${report.xp} XP`;
      $('reportStatus').textContent = report.runs ? '战报只包含今天的记录；你的完整战绩仍保存在本机。' : '今天还没有行动记录，也可以保存这张开局邀请卡。';
      $('shareReportImage').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([blob], 'report.png', { type: 'image/png' })] }));
      if (!dialog.open) dialog.showModal();
    }, 'image/png');
    window.reportCardText = report.runs
      ? `今天我在小步街机完成了 ${report.runs} 次小行动，累计 ${report.minutes} 分钟，获得 ${report.xp} XP。小小行动，也算出发！ ${report.url}`
      : `今天还没有行动记录，我准备在小步街机迈出一个小小的行动。小小行动，也算出发！ ${report.url}`;
  }
  function drawReportCard(ctx, report) {
    const rounded = (x, y, width, height, radius, fill, stroke) => {
      ctx.beginPath(); ctx.roundRect(x, y, width, height, radius);
      ctx.fillStyle = fill; ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
    };
    const text = (value, x, y, size, color, weight = 600) => {
      ctx.fillStyle = color; ctx.font = `${weight} ${size}px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;
      ctx.fillText(value, x, y);
    };
    const short = value => [...String(value)].slice(0, 23).join('') + ([...String(value)].length > 23 ? '…' : '');
    const background = ctx.createLinearGradient(0, 0, 1080, 1350);
    background.addColorStop(0, '#111720'); background.addColorStop(1, '#263346');
    ctx.fillStyle = background; ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = '#b7f34a'; ctx.lineWidth = 3; ctx.strokeRect(28, 28, 1024, 1294);
    ctx.globalAlpha = .13; ctx.fillStyle = '#b7f34a'; ctx.beginPath(); ctx.arc(970, 90, 230, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    text('▶', 72, 112, 48, '#b7f34a', 900);
    text('小步街机  /  TINY ARCADE', 138, 107, 24, '#f6f3e9', 800);
    text('DAILY QUEST REPORT', 72, 210, 19, '#b7f34a', 700);
    text('今日小步战报', 72, 292, 62, '#f6f3e9', 900);
    text(new Date(`${report.today}T00:00:00`).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }), 74, 340, 25, '#aab5c5');
    text('小小行动，也算出发。', 72, 401, 28, '#d8dfeb', 600);
    const metrics = [
      ['行动次数', String(report.runs), '次'],
      ['行动时长', String(report.minutes), '分钟'],
      ['获得经验', String(report.xp), 'XP']
    ];
    metrics.forEach(([label, value, unit], index) => {
      const x = 72 + index * 318;
      rounded(x, 460, 294, 180, 22, '#ffffff0b', '#ffffff24');
      text(label, x + 24, 505, 21, '#aab5c5', 700);
      text(value, x + 24, 570, 49, '#b7f34a', 900);
      text(unit, x + 24, 610, 18, '#d8dfeb', 600);
    });
    rounded(72, 690, 936, 365, 26, '#ffffff0b', '#ffffff24');
    text('今天完成的行动', 108, 746, 25, '#b7f34a', 800);
    const tasks = report.entries.slice(0, 4);
    if (!tasks.length) text('今天还没有记录。愿意开始，就是很好的第一步。', 108, 820, 24, '#d8dfeb');
    else tasks.forEach((item, index) => {
      const y = 812 + index * 57;
      text('✦', 110, y, 22, '#b7f34a', 800);
      text(short(item.task || '完成了一次小挑战'), 152, y, 23, '#f6f3e9', 700);
    });
    text(`Lv.${report.level} 勇者  ·  ${report.streak} 天连续行动`, 74, 1138, 23, '#d8dfeb', 700);
    text('小小一步，也值得被记住。', 74, 1200, 27, '#f6f3e9', 800);
    text(report.url, 74, 1260, 21, '#b7f34a', 700);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch { window.prompt('复制战报文字', text); return false; }
  }
  function openLobby(event) {
    event.preventDefault();
    const target = event.currentTarget.getAttribute('href') === '#tools' ? 'tools' : 'lobby';
    history.replaceState(null, '', '#' + target);
    show('homeView');
    requestAnimationFrame(() => document.getElementById(target).scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
  document.querySelectorAll('a[href="#lobby"], a[href="#profile"], a[href="#tools"]').forEach(link => link.addEventListener('click', openLobby));
  function openAbout(event) { event.preventDefault(); history.replaceState(null, '', '#about'); show('aboutView'); }
  document.querySelectorAll('a[href="#about"]').forEach(link => link.addEventListener('click', openAbout));
  $('aboutBack').addEventListener('click', () => { history.replaceState(null, '', '#home'); show('homeView'); });
  $('openAchievements').addEventListener('click', event => { event.preventDefault(); history.replaceState(null, '', '#achievements'); show('achievementsView'); });
  $('openAchievementsPill').addEventListener('click', event => { event.preventDefault(); history.replaceState(null, '', '#achievements'); show('achievementsView'); });
  $('achievementsBack').addEventListener('click', () => { history.replaceState(null, '', '#home'); show('homeView'); });
  $('shareReport').addEventListener('click', shareReport);
  $('closeReport').addEventListener('click', () => $('reportDialog').close());
  $('reportDialog').addEventListener('click', event => { if (event.target === $('reportDialog')) $('reportDialog').close(); });
  $('saveReportImage').addEventListener('click', () => {
    if (!window.reportCardUrl) return;
    const link = document.createElement('a');
    link.href = window.reportCardUrl;
    link.download = `小步街机-今日战报-${new Date().toISOString().slice(0, 10)}.png`;
    link.click();
    $('reportStatus').textContent = '战报图片已保存到设备。';
  });
  $('copyReportImage').addEventListener('click', async () => {
    if (!window.reportCardBlob || !navigator.clipboard || !window.ClipboardItem) {
      $('reportStatus').textContent = '此浏览器暂不支持复制图片，可使用“保存图片”。'; return;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': window.reportCardBlob })]);
      $('reportStatus').textContent = '战报图片已复制，可以粘贴到聊天或社交平台。';
    } catch { $('reportStatus').textContent = '复制图片未成功，可以改用“保存图片”。'; }
  });
  $('shareReportImage').addEventListener('click', async () => {
    if (!window.reportCardBlob || !navigator.share) return;
    try {
      const file = new File([window.reportCardBlob], '小步街机-今日战报.png', { type: 'image/png' });
      await navigator.share({ title: '我的今日战报 · 小步街机', files: [file] });
    } catch (error) { if (error.name !== 'AbortError') $('reportStatus').textContent = '系统分享没有完成，可保存图片后自行分享。'; }
  });
  $('copyReportText').addEventListener('click', async () => {
    const copied = await copyText(window.reportCardText || '');
    if (copied) $('reportStatus').textContent = '战报文字已复制。';
  });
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
