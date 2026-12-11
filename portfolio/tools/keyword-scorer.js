// ASO 关键词竞争力打分器 — 基于行业经验的规则化评分
(function () {
  var kwInput = document.getElementById('kwInput');
  var resultsWrap = document.getElementById('resultsWrap');

  // 过于宽泛的「红海词」，几乎不可能抢到
  var HEAD_WORDS = ['game', 'games', 'app', 'apps', 'free', 'play', 'fun', 'best', 'top', 'new', 'online', 'offline', 'video', 'music', 'photo', 'calculator', 'chat', 'wallpaper'];

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function analyze(kw) {
    var text = kw.trim().toLowerCase();
    var words = text.split(/\s+/).filter(Boolean);
    var charLen = text.length;
    var wordCount = words.length;

    // 维度1：词数（多词组合更具体、竞争更低）
    var specificity;
    if (wordCount >= 3) specificity = 90;
    else if (wordCount === 2) specificity = 75;
    else specificity = 40; // 单词，通常是红海

    // 维度2：是否含红海头词
    var hasHead = words.some(function (w) { return HEAD_WORDS.indexOf(w) !== -1; });

    // 维度3：字符消耗（太短=宽泛，太长=浪费预算）
    var lenScore;
    if (charLen < 3) lenScore = 20;
    else if (charLen <= 15) lenScore = 85;
    else if (charLen <= 30) lenScore = 60;
    else lenScore = 35;

    // 综合机会分
    var opportunity = Math.round(specificity * 0.5 + lenScore * 0.3 + (hasHead ? 15 : 55) * 0.2);

    var verdict, verdictColor;
    if (opportunity >= 70) { verdict = '值得抢 · 机会大'; verdictColor = '#10b981'; }
    else if (opportunity >= 50) { verdict = '中等竞争 · 可尝试'; verdictColor = '#f5b842'; }
    else { verdict = '红海词 · 建议放弃'; verdictColor = '#ff7b72'; }

    return {
      text: text, words: words, charLen: charLen, wordCount: wordCount,
      specificity: specificity, lenScore: lenScore, hasHead: hasHead,
      opportunity: opportunity, verdict: verdict, verdictColor: verdictColor
    };
  }

  function ringColor(score) {
    return score >= 70 ? '#10b981' : score >= 50 ? '#f5b842' : '#ff7b72';
  }

  function render(r) {
    var reasons = [];
    if (r.wordCount >= 3) reasons.push('由 ' + r.wordCount + ' 个词组成的长尾词，搜索意图非常具体，竞争通常远低于单词。');
    else if (r.wordCount === 2) reasons.push('双词组合，比单词具体，属于「可抢」的甜区。');
    else reasons.push('单词关键词搜索量虽大，但几乎被头部 App 垄断，独立开发者极难排上去。');

    if (r.hasHead) reasons.push('包含「' + r.words.filter(function(w){return HEAD_WORDS.indexOf(w)!==-1;}).join('、') + '」这类泛词，会拉低整体竞争力。');
    else reasons.push('没有包含泛化红海词，关键词更精准。');

    if (r.charLen <= 15) reasons.push('共 ' + r.charLen + ' 字符，长度适中，不浪费关键词栏预算。');
    else if (r.charLen <= 30) reasons.push('共 ' + r.charLen + ' 字符，偏长，会吃掉较多 100 字符预算，可考虑精简。');
    else reasons.push('共 ' + r.charLen + ' 字符，过长，一个词就快占满关键词栏了，建议拆分。');

    var color = ringColor(r.opportunity);

    resultsWrap.innerHTML =
      '<div class="kw-result">' +
        '<div class="kw-result-head">' +
          '<div class="score-ring" style="border:4px solid ' + color + ';color:' + color + '">' + r.opportunity + '<small>机会分</small></div>' +
          '<div>' +
            '<div class="kw-result-title">' + escapeHtml(r.text) + '</div>' +
            '<div style="margin-top:6px"><span class="kw-verdict" style="color:' + r.verdictColor + ';border-color:' + r.verdictColor + '">' + r.verdict + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="kw-metrics">' +
          metric('词数', r.wordCount + ' 词', r.wordCount >= 3 ? 90 : r.wordCount === 2 ? 70 : 40, color) +
          metric('具体度', r.specificity + '/100', r.specificity, color) +
          metric('字符消耗', r.charLen + ' 字符', r.lenScore, color) +
          metric('红海度', r.hasHead ? '含泛词' : '无泛词', r.hasHead ? 25 : 90, color) +
        '</div>' +
        '<div class="kw-reasons"><h4>评分依据</h4><ul>' + reasons.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
        '<div class="suggest-box">💡 <b>建议</b>：' + suggest(r) + '</div>' +
      '</div>';
  }

  function metric(label, value, pct, color) {
    return '<div class="metric"><div class="m-label">' + label + '</div>' +
      '<div class="m-value">' + value + '</div>' +
      '<div class="m-bar"><div class="m-bar-fill" style="width:' + Math.min(pct, 100) + '%;background:' + color + '"></div></div></div>';
  }

  function suggest(r) {
    if (r.opportunity >= 70) {
      return '这是理想的长尾词，建议放进标题或副标题，优先级最高。';
    } else if (r.opportunity >= 50) {
      if (r.wordCount <= 1) return '单词竞争激烈，建议在它前面加一个修饰词（如「' + r.text + ' puzzle」「' + r.text + ' offline」）变成长尾词，机会会显著提升。';
      return '竞争中等，值得尝试；建议同时准备 2-3 个同义长尾词一起测试，看哪个先起量。';
    } else {
      return '这是头部垄断的泛词，抢到的概率极低。把预算留给 2-3 个具体的长尾词，性价比高得多。';
    }
  }

  document.getElementById('scoreBtn').addEventListener('click', function () {
    var kw = kwInput.value.trim();
    if (!kw) {
      resultsWrap.innerHTML = '<div class="suggest-box" style="color:#ff7b72">请先输入一个英文关键词。</div>';
      return;
    }
    render(analyze(kw));
  });

  document.getElementById('clearBtn').addEventListener('click', function () {
    kwInput.value = '';
    resultsWrap.innerHTML = '';
  });

  kwInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') document.getElementById('scoreBtn').click();
  });

  // 示例按钮
  document.getElementById('examples').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    kwInput.value = btn.dataset.kw;
    document.getElementById('scoreBtn').click();
  });
})();
