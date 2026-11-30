(() => {
  'use strict';
  const profile = window.ArcadeProfile;
  const save = profile.state;
  const $ = id => document.getElementById(id);
  const categories = ['全部', '学习启动', '工作破冰', '环境整理', '身体唤醒', '脑力重启'];
  const icons = { 学习启动: '📚', 工作破冰: '🧩', 环境整理: '🧹', 身体唤醒: '🧘', 脑力重启: '🫧' };
  const quests = window.PROCRASTINATION_QUESTS;
  const views = ['gameView', 'timerView', 'resultView'];
  let activeCategory = '全部', current = quests[0], timer = null, remaining = 180, total = 180, paused = false, demo = false, elapsed = 0;
  const level = () => Math.floor(save.xp / 100) + 1;
  function show(id) { views.forEach(view => $(view).classList.toggle('active', view === id)); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function draw() {
    const pool = activeCategory === '全部' ? quests : quests.filter(([category]) => category === activeCategory);
    let quest = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && quest === current) quest = pool[(pool.indexOf(quest) + 1) % pool.length];
    current = quest;
    $('taskEmoji').textContent = icons[quest[0]] || '🎲';
    $('taskText').textContent = quest[1];
    $('taskCategory').textContent = '悬赏分类 · ' + quest[0];
  }
  function renderCategories() {
    $('categoryTabs').innerHTML = '';
    categories.forEach(category => {
      const button = document.createElement('button');
      button.className = 'tab' + (activeCategory === category ? ' selected' : '');
      button.textContent = category;
      button.addEventListener('click', () => { activeCategory = category; renderCategories(); if (category !== '全部' && current[0] !== category) draw(); });
      $('categoryTabs').appendChild(button);
    });
  }
  function setCustomTask(text) {
    current = ['自定义悬赏', text];
    $('taskEmoji').textContent = '🎯';
    $('taskText').textContent = text;
    $('taskCategory').textContent = '悬赏分类 · 自定义';
  }
  function updateTimer() {
    const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
    const seconds = String(remaining % 60).padStart(2, '0');
    $('timerText').textContent = `${minutes}:${seconds}`;
    $('timerRing').style.setProperty('--progress', `${remaining / total * 100}%`);
    $('timerMonster').style.transform = `scale(${1 + ((total - remaining) / total) * .18})`;
    if (remaining % 15 === 0) $('timerMeta').textContent = remaining ? '拖延怪兽正在缓缓变小……你只需要在这里。' : '最后一下！';
  }
  function start(duration, isDemo) {
    demo = isDemo; remaining = duration; total = duration; elapsed = 0; paused = false;
    $('timerTask').textContent = current[1];
    $('timerMeta').textContent = demo ? '快速演示模式 · 5 秒后展示奖励' : '怪兽血量正在缓缓下降……不用赶。';
    $('pauseTimer').textContent = '暂停一下';
    show('timerView'); updateTimer(); clearInterval(timer);
    timer = setInterval(() => { if (paused) return; remaining--; elapsed++; updateTimer(); if (remaining <= 0) finish(true); }, 1000);
  }
  function confetti() {
    const box = $('confetti'); box.innerHTML = '';
    for (let i = 0; i < 45; i++) { const piece = document.createElement('i'); piece.style.left = Math.random() * 100 + '%'; piece.style.animationDelay = Math.random() * .7 + 's'; box.appendChild(piece); }
    setTimeout(() => { box.innerHTML = ''; }, 3500);
  }
  function finish(completed) {
    clearInterval(timer); timer = null;
    const duration = Math.max(1, elapsed);
    const xp = demo ? 5 : (completed ? 20 : Math.max(5, Math.round(duration / 9)));
    const coins = demo ? 2 : Math.max(2, Math.round(duration / 18));
    const today = new Date().toISOString().slice(0, 10);
    const unlocked = [];
    if (!demo) {
      save.xp += xp; save.coins += coins; save.runs++; save.seconds += duration;
      if (save.lastDay !== today) { const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10); save.streak = save.lastDay === yesterday ? save.streak + 1 : 1; save.lastDay = today; }
      [['first', '迈出第一步的勇士', save.runs >= 1], ['three', '三分钟奇迹创造者', save.seconds >= 180], ['five', '小步不停歇', save.runs >= 5], ['hour', '怪兽克星', save.seconds >= 3600]].forEach(([id, name, eligible]) => { if (eligible && !save.badges.includes(id)) { save.badges.push(id); unlocked.push(name); } });
      save.history.unshift({ task: current[1], date: today, seconds: duration, xp }); save.history = save.history.slice(0, 30);
      profile.save();
    }
    const cheers = demo ? ['这是一次预览，正式挑战时奖励会记入战绩。', '演示通关！正式模式下，这份奖励才会保存。'] : completed ? ['哪怕只做了一点，也比刚才更靠近了。', '拖延怪兽愣住了：你居然真的开始了！', '这一小步已经记在你的冒险日志里。'] : ['开始本身就值得奖励。想停在这里，完全没问题。', '你已经打破了静止状态，今天可以到此为止。', '不需要补做，愿意开始就很了不起。'];
    $('resultTitle').textContent = demo ? '演示完成！' : completed ? '漂亮的开局！' : '你已经迈出一步！';
    $('resultCopy').textContent = cheers[Math.floor(Math.random() * cheers.length)];
    $('xpLoot').textContent = `✨ +${xp} XP${demo ? ' · 预览' : ''}`; $('coinLoot').textContent = `🪙 +${coins} 金币${demo ? ' · 预览' : ''}`;
    $('newBadges').innerHTML = unlocked.map(name => `<span class="badge">🏅 ${name}</span>`).join('') || `<span class="subtle">${demo ? '演示奖励不计入战绩' : `勇者等级 Lv.${level()} · 战利品已放入背包`}</span>`;
    show('resultView'); if (completed) confetti();
  }
  function openGame() { activeCategory = '全部'; renderCategories(); draw(); show('gameView'); }
  $('navLevel').textContent = 'Lv.' + level(); document.body.dataset.theme = save.theme || 'arcade';
  $('backHome').addEventListener('click', () => { location.href = '../../index.html'; });
  $('drawTask').addEventListener('click', draw);
  $('setCustom').addEventListener('click', () => { const text = $('customTask').value.trim(); if (!text) { $('customTask').focus(); return; } setCustomTask(text); $('customTask').value = ''; });
  $('customTask').addEventListener('keydown', event => { if (event.key === 'Enter') $('setCustom').click(); });
  $('startReal').addEventListener('click', () => start(180, false)); $('startDemo').addEventListener('click', () => start(5, true));
  $('pauseTimer').addEventListener('click', () => { paused = !paused; $('pauseTimer').textContent = paused ? '继续挑战' : '暂停一下'; $('timerMeta').textContent = paused ? '暂停不扣分，慢慢来。' : '继续你的三分钟小行动。'; });
  $('finishEarly').addEventListener('click', () => finish(false));
  $('quitTimer').addEventListener('click', () => { clearInterval(timer); show('gameView'); });
  $('again').addEventListener('click', () => start(180, false)); $('homeAfter').addEventListener('click', () => { location.href = '../../index.html'; });
  renderCategories(); draw();
  let incomingTask = '';
  try {
    incomingTask = sessionStorage.getItem('tinyArcade.pendingTask.v1') || '';
    sessionStorage.removeItem('tinyArcade.pendingTask.v1');
  } catch {}
  incomingTask = incomingTask.trim().slice(0, 100);
  if (incomingTask) setCustomTask(incomingTask);
  show('gameView');
})();
