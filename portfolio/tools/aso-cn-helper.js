// ASO 中文关键词助手 — 中文→英文关键词映射 + 100字符计数
(function () {
  // 常用游戏/应用中文关键词 → 英文 ASO 关键词词典
  var DICT = {
    "贪吃蛇": "snake", "蛇": "snake", "休闲": "casual", "休闲游戏": "casual game",
    "益智": "puzzle", "消除": "match", "三消": "match 3", "连连看": "link", "麻将": "mahjong",
    "儿童": "kids", "小孩": "kids", "宝宝": "baby", "免费": "free", "离线": "offline",
    "单机": "offline", "街机": "arcade", "经典": "classic", "复古": "retro", "跑酷": "runner",
    "跳跃": "jump", "闯关": "levels", "关卡": "levels", "挑战": "challenge", "竞技": "battle",
    "对战": "battle", "脑力": "brain", "解谜": "brain teaser", "策略": "strategy", "经营": "simulation",
    "建造": "building", "城市": "city", "农场": "farm", "烹饪": "cooking", "餐厅": "restaurant",
    "换装": "dress up", "化妆": "makeup", "模拟": "simulator", "驾驶": "driving", "停车": "parking",
    "汽车": "car", "赛车": "racing", "飞机": "plane", "射击": "shooter", "打砖块": "block breaker",
    "弹球": "ball", "泡泡": "bubble", "泡泡龙": "bubble shooter", "钓鱼": "fishing", "捕鱼": "fish",
    "棋牌": "board game", "纸牌": "card", "扑克": "poker", "五子棋": "gomoku", "围棋": "go",
    "象棋": "chess", "国际象棋": "chess", "数独": "sudoku", "填字": "crossword", "单词": "word",
    "拼图": "jigsaw", "涂色": "coloring", "绘画": "drawing", "画画": "draw", "音乐": "music",
    "节奏": "rhythm", "钢琴": "piano", "舞蹈": "dance", "运动": "sports", "足球": "soccer",
    "篮球": "basketball", "台球": "billiards", "高尔夫": "golf", "保龄球": "bowling", "塔防": "tower defense",
    "角色扮演": "rpg", "冒险": "adventure", "剧情": "story", "生存": "survival", "沙盒": "sandbox",
    "建造世界": "sandbox", "无限": "endless", "无尽": "endless", "合集": "collection", "大师": "master",
    "达人": "master", "专业": "pro", "高级": "pro", "简单": "easy", "容易": "easy",
    "放松": "relaxing", "治愈": "relaxing", "减压": "stress relief", "上瘾": "addictive", "好玩": "fun",
    "趣味": "fun", "可爱": "cute", "萌": "cute", "卡通": "cartoon", "像素": "pixel",
    "3d": "3d", "2d": "2d", "高清": "hd", "无广告": "no ads", "无需网络": "offline",
    "低配": "lightweight", "轻量": "lightweight", "新版": "new", "更新": "update", "热门": "popular",
    "排行": "top", "推荐": "featured", "年度": "award", "获奖": "award"
  };

  // 常用游戏关键词预设（点击填入）
  var PRESETS = [
    { label: "休闲益智", words: "casual, puzzle, match, brain, relaxing" },
    { label: "贪吃蛇", words: "snake, arcade, classic, casual, offline" },
    { label: "麻将", words: "mahjong, match, puzzle, relaxing, brain" },
    { label: "消除类", words: "match 3, bubble, puzzle, casual, levels" },
    { label: "儿童", words: "kids, baby, cute, learning, fun" },
    { label: "跑酷", words: "runner, jump, arcade, endless, challenge" }
  ];

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var cnInput = document.getElementById('cnInput');
  var enOutput = document.getElementById('enOutput');
  var kwStats = document.getElementById('kwStats');
  var charCount = document.getElementById('charCount');
  var charMeterBar = document.getElementById('charMeterBar');
  var dictNote = document.getElementById('dictNote');

  function updateMeter(text) {
    var len = text.length;
    charCount.textContent = len + ' / 100 characters';
    var pct = Math.min(len / 100, 1);
    charMeterBar.style.width = (pct * 100) + '%';
    charMeterBar.style.background = len > 100 ? '#ff7b72' : len > 90 ? '#f5b842' : 'var(--accent2)';
    charCount.style.color = len > 100 ? '#ff7b72' : '';
  }

  // 中文→英文转换 + 去重
  function convert(text) {
    var raw = text.split(/[\s,，;；、]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var results = [];
    var seen = {};
    var unmatched = [];
    raw.forEach(function (word) {
      var en = DICT[word];
      if (en) {
        // 英文可能含空格（如 "match 3"），用逗号整体作为一个关键词
        var parts = en.split(' ');
        parts.forEach(function (p) {
          if (!seen[p]) { seen[p] = true; results.push(p); }
        });
      } else {
        unmatched.push(word);
      }
    });
    return { results: results, unmatched: unmatched };
  }

  document.getElementById('convertBtn').addEventListener('click', function () {
    var text = cnInput.value.trim();
    if (!text) {
      kwStats.textContent = '请先输入中文关键词。';
      kwStats.style.color = '#ff7b72';
      return;
    }
    kwStats.style.color = '';
    var r = convert(text);
    var result = r.results.join(', ');
    enOutput.value = result;

    var statsText = r.results.length + ' 个关键词 · ' + result.length + ' 字符';
    if (r.unmatched.length) {
      statsText += ' · ⚠️ 未匹配到词典: ' + r.unmatched.join('、') + '（请手动补充英文）';
    }
    kwStats.textContent = statsText;
    if (r.unmatched.length) {
      dictNote.innerHTML = '💡 词典没有覆盖的：<b>' + r.unmatched.map(escapeHtml).join('、') + '</b>，请自己翻译后补充到结果里。想扩展词典？发邮件到 fengyuegame@foxmail.com。';
    } else {
      dictNote.innerHTML = '';
    }
    updateMeter(result);
  });

  enOutput.addEventListener('input', function () { updateMeter(enOutput.value); });

  document.getElementById('copyBtn').addEventListener('click', function () {
    if (!enOutput.value) return;
    enOutput.select();
    document.execCommand('copy');
    kwStats.textContent = '已复制到剪贴板 ✓';
  });

  // 预设速查
  var presetGrid = document.getElementById('presetGrid');
  if (presetGrid) {
    presetGrid.innerHTML = PRESETS.map(function (p) {
      return '<button class="quick-item" data-words="' + escapeHtml(p.words) + '">' +
        '<span class="quick-id">' + escapeHtml(p.label) + '</span>' +
        '<span class="quick-title">' + escapeHtml(p.words) + '</span></button>';
    }).join('');
    presetGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('.quick-item');
      if (!btn) return;
      enOutput.value = btn.dataset.words;
      updateMeter(btn.dataset.words);
      kwStats.textContent = '已填入预设关键词，可继续手动调整。';
    });
  }
})();
