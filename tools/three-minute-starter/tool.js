(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const profile = window.ArcadeProfile;
  const themes = ['arcade', 'soft', 'minimal'];
  const themeNames = { arcade: '像素街机', soft: '可爱卡通', minimal: '极简清爽' };
  let task = '';
  let choices = [];
  let choiceIndex = 0;

  function suggestionsFor(value) {
    const normalized = value.toLowerCase();
    if (/考试|学习|复习|背单词|课程|作业|刷题|教材/.test(normalized)) return [
      '打开相关资料，只读一小段，并圈出一个关键词。',
      '找一道最简单的题，只读题目并划出已知条件。',
      '把今天要看的资料打开，先看目录里的第一个小标题。'
    ];
    if (/收拾|整理|打扫|清理|桌面|房间|衣服|厨房/.test(normalized)) return [
      '只选眼前一个小角落，把 3 件东西放回原位。',
      '拿一个袋子，只清掉看得见的 5 件垃圾。',
      '把最碍事的一样东西挪到它该在的位置。'
    ];
    if (/写|报告|周报|论文|作文|简历|文档|文章|方案|计划/.test(normalized)) return [
      '打开一个空白文档，先写下标题。',
      '写一句很粗糙的开头，不用修改，也不用发给别人。',
      '列出这份内容必须提到的 3 个关键词。'
    ];
    if (/回复|联系|消息|邮件|电话|沟通|询问|通知/.test(normalized)) return [
      '打开对话或邮件草稿，先写一句简单的开场白。',
      '写下你最想传达的一句话，先存成草稿。',
      '找到对方的联系方式，把对话窗口打开就好。'
    ];
    if (/运动|锻炼|健身|跑步|散步|瑜伽|拉伸/.test(normalized)) return [
      '换上舒服的鞋或衣服，先站起来活动 1 分钟。',
      '做一组轻松的肩颈伸展，感觉舒服就停。',
      '走到门口或窗边，呼吸几次，再决定要不要继续。'
    ];
    if (/预约|挂号|缴费|报销|申请|提交|填写|注册/.test(normalized)) return [
      '打开办理页面或找到需要的表格，先看一眼要准备什么。',
      '只填写最容易的一项，其他内容可以先留空。',
      '把办理这件事需要的一个证件或文件放到手边。'
    ];
    return [
      `找到「${value}」需要的第一个材料，把它打开或放到手边。`,
      `用一句话写下「${value}」做到什么样就算有进展。`,
      '把这件事切成一个看得见的动作：打开、拿出、写下一句，任选最轻的那个。'
    ];
  }

  function makeStep(value) {
    task = value.trim();
    choices = suggestionsFor(task);
    choiceIndex = 0;
    renderStep();
  }

  function renderStep() {
    const step = choices[choiceIndex];
    $('stepContext').textContent = `你想处理：${task}`;
    $('stepText').textContent = step;
    $('playStep').href = '../../games/procrastination-quest/';
    $('stepStatus').textContent = '';
    $('stepResult').hidden = false;
    $('stepResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  $('stuckTask').addEventListener('input', event => {
    $('charCount').textContent = `${[...event.target.value].length} / 100`;
  });
  document.querySelectorAll('.starter-chip').forEach(button => button.addEventListener('click', () => {
    $('stuckTask').value = button.dataset.example;
    $('stuckTask').dispatchEvent(new Event('input', { bubbles: true }));
    $('stuckTask').focus();
  }));
  $('starterForm').addEventListener('submit', event => {
    event.preventDefault();
    const value = $('stuckTask').value.trim();
    if (value) makeStep(value);
  });
  $('anotherStep').addEventListener('click', () => {
    choiceIndex = (choiceIndex + 1) % choices.length;
    renderStep();
  });
  $('copyStep').addEventListener('click', async () => {
    const text = $('stepText').textContent;
    try {
      await navigator.clipboard.writeText(text);
      $('stepStatus').textContent = '这一步已复制。';
    } catch {
      window.prompt('复制这一步', text);
      $('stepStatus').textContent = '可以复制这一步，或直接带进游戏。';
    }
  });
  $('playStep').addEventListener('click', event => {
    try { sessionStorage.setItem('tinyArcade.pendingTask.v1', $('stepText').textContent); }
    catch {
      event.preventDefault();
      $('stepStatus').textContent = '无法在本次会话中传递任务，请复制这一步后再进入游戏。';
    }
  });
  $('themeToggle').addEventListener('click', () => {
    const current = profile.state.theme || 'arcade';
    profile.state.theme = themes[(themes.indexOf(current) + 1) % themes.length];
    profile.save();
    updateTheme();
  });

  function updateTheme() {
    const theme = profile.state.theme || 'arcade';
    document.body.dataset.theme = theme;
    $('themeName').textContent = themeNames[theme] || themeNames.arcade;
  }
  updateTheme();
})();
