// App Review Rejection Decoder — 中文解读 Apple 审核拒绝原因
// 知识库：常见审核指南违规 → 中文解读 + 修复建议 + 申诉要点
(function () {
  // 常见拒绝场景知识库（guideline 编号 + 英文关键词用于自动识别 + 中文解读）
  var RULES = [
    {
      id: "2.1", keywords: ["2.1", "information needed", "complete", "demo", "review account", "login"],
      title: "2.1 — 信息不完整 / 无法正常审核",
      summary: "Apple 审核员无法完整使用你的 App 来审核，最常见的是：缺少演示账号、崩溃、或者需要登录但没给测试账号。",
      reason: "这不是说你的 App 质量差，而是审核员「卡在门外进不去」。很多情况是：你做了登录，但没给 Apple 一个测试账号；或者你提供了付费/内购功能，但没有对应的演示方式。",
      fix: [
        "在 App Store Connect 的「App 审核信息」里，提供可用的测试账号（用户名 + 密码），并在备注里写清楚怎么用",
        "如果 App 有付费墙或内购，说明审核员如何免费体验完整功能",
        "确认提交的版本在审核环境下能正常启动、不崩溃、能走通核心流程"
      ],
      appeal: "回复时直接说清楚「已提供测试账号：xxx / 密码：xxx，登录后如何进入核心功能」，附上截图。这类拒绝最容易通过，关键是别让审核员猜。"
    },
    {
      id: "2.3.1", keywords: ["2.3.1", "hidden", "undocumented", "switch", "feature", "functionality"],
      title: "2.3.1 — 隐藏功能 / 未申报的功能",
      summary: "Apple 发现你的 App 里有「未在元数据中声明」的功能或开关（比如隐藏的付费开关、后门、未申报的跳转）。",
      reason: "通常是因为：App 里藏了一个审核时看不到、审核后能远程开启的功能（俗称「审核开关」），或者描述里没写清楚某个功能。Apple 对此零容忍。",
      fix: [
        "删除所有「审核开关」类逻辑，让审核版本和线上版本功能一致",
        "确保 App 描述、截图、元数据里写清楚全部功能，不藏、不隐",
        "如果某个功能必须隐藏，改成「明确告知用户」的方式，而不是偷偷开关"
      ],
      appeal: "这类拒绝比较严重。申诉时不要辩解「别人也这么做」，而是说明「已移除该隐藏功能，现提交的版本功能与描述完全一致」。态度诚恳 + 彻底整改，通过率才高。"
    },
    {
      id: "3.1.1", keywords: ["3.1.1", "in-app purchase", "iap", "payment", "unlock", "external"],
      title: "3.1.1 — 内购（IAP）支付问题",
      summary: "涉及「付费解锁、虚拟货币、去广告」等，但没有走 Apple 的 In-App Purchase，或者引导用户去外部支付。",
      reason: "Apple 规定：App 内的「数字内容」（去广告、解锁关卡、虚拟道具）必须用 IAP 支付，不能跳转到外部网站/微信/支付宝收款。否则会抽走你的分成，也违反规定。",
      fix: [
        "把「去广告」「解锁」「虚拟道具」等数字内容，全部接入 Apple 的 In-App Purchase",
        "删除 App 内任何引导用户去外部支付（微信/支付宝/网页）的入口或提示",
        "如果是实物商品或线下服务，确认不在 IAP 范围内，并在回复中说明"
      ],
      appeal: "回复时说明「已接入 IAP，所有数字内容均通过 App Store 支付」。如果你认为自己的商品是实物/线下服务不属于 IAP，要给出清晰的业务说明和证据。"
    },
    {
      id: "3.2.2", keywords: ["3.2.2", "acceptable", "unacceptable", "content", "copyright", "infringement"],
      title: "3.2.2 — 内容不合规 / 版权问题",
      summary: "App 的内容（素材、图片、音乐、IP 形象）涉及侵权、抄袭，或包含 Apple 认为不可接受的内容。",
      reason: "常见是：用了别人的美术素材/音乐没授权、模仿了知名 IP（比如用了别人游戏的角色形象）、或者内容低俗违规。",
      fix: [
        "排查所有素材来源，替换掉没有授权或侵权的图片、音乐、形象",
        "如果是自己原创，准备好创作过程/版权证明，在申诉中说明",
        "检查是否有模仿知名 IP 的角色或名称，改掉"
      ],
      appeal: "如果是误判（你的素材确实原创），提供原创证明（源文件、创作时间线）申诉。如果确实侵权，先替换素材再重新提交，不要硬申诉。"
    },
    {
      id: "4.0", keywords: ["4.0", "design", "4. design", "minimum functionality", "spam", "template"],
      title: "4.0 — 设计 / 功能太简陋（最低功能标准）",
      summary: "Apple 认为你的 App「功能过于简单」，像是套模板、占位，没有提供足够的用户价值（也就是「最低功能标准」）。",
      reason: "常见于：App 只有一个网页壳、功能过于单一、或者看起来像「凑数」的模板 App。Apple 在清理这类低质量应用。",
      fix: [
        "增加真正的核心功能，让 App 有实际使用价值，而不是一个空壳或跳转页面",
        "如果是工具类，确保功能完整可独立使用，而不是「请访问网站」",
        "完善 UI，避免看起来像未完成的模板"
      ],
      appeal: "说明你的 App 提供了什么独特价值、目标用户是谁、解决了什么问题。补充功能后再提交，比单纯辩解更有效。"
    },
    {
      id: "4.3", keywords: ["4.3", "spam", "duplicate", "similar", "reskin", "saturate"],
      title: "4.3 — 垃圾应用 / 重复应用",
      summary: "Apple 认为你的 App 是「换皮应用」（reskin）、重复提交，或与大量同类 App 高度雷同，属于垃圾应用。",
      reason: "最常见于：同一个模板改改图标就上架多个 App（「马甲包」）、或者与 App Store 里已有的大量同类应用几乎没有区别。",
      fix: [
        "给 App 增加真正差异化的功能或独特内容，而不是换个皮肤",
        "如果是一次性误传了重复包，下架重复版本，只保留一个",
        "确保 App 有独立的定位和价值，而非批量套壳"
      ],
      appeal: "这是较难申诉的一类。要拿出「你的 App 和同类有什么本质不同」的证据。如果确实是在批量套壳，建议老实整改，否则账号有被封风险。"
    },
    {
      id: "5.1.1", keywords: ["5.1.1", "data collection", "privacy", "permission", "consent"],
      title: "5.1.1 — 隐私 / 数据收集问题",
      summary: "App 收集了用户数据，但没有说清楚、没有征得同意，或者收集了不该收集的数据。",
      reason: "常见是：申请了定位/通讯录/照片等权限但没说明用途；或者收集了设备信息、广告标识符却没在隐私政策和 App Store 的「隐私」标签里如实申报。",
      fix: [
        "在 App Store Connect 的「App 隐私」里，如实填写你收集的所有数据类型",
        "确保隐私政策（Privacy Policy）里写清楚了数据收集和用途",
        "只在真正需要时申请权限，并在申请时向用户说明用途"
      ],
      appeal: "回复时说明「已更新 App 隐私标签和隐私政策，数据收集已如实申报」。关键是「如实」，虚报会招致更严重的处罚。"
    },
    {
      id: "5.1.5", keywords: ["5.1.5", "location", "background location", "location data"],
      title: "5.1.5 — 定位权限滥用",
      summary: "App 申请了定位权限（尤其是后台定位），但用途与 App 的核心功能无关，Apple 认为没必要。",
      reason: "Apple 对定位权限非常敏感，尤其是「后台持续定位」。如果你一个游戏/工具申请定位，但和功能没关系，就会被拒。",
      fix: [
        "如果定位不是核心功能，直接移除定位权限和相关代码",
        "如果确实需要，把权限级别降到最低（如「使用时定位」而非「始终定位」），并说明用途"
      ],
      appeal: "说明定位的必要性和具体用途。如果确实不需要，删掉权限重新提交最快。"
    },
    {
      id: "5.2.1", keywords: ["5.2.1", "legal", "intellectual property", "rights", "permission"],
      title: "5.2.1 — 知识产权 / 缺乏授权证明",
      summary: "App 使用了第三方的内容、品牌、IP，但你没有提供相应的授权证明。",
      reason: "常见是：App 名称或内容用了别人注册的品牌/商标，或者用了别人的素材但拿不出授权文件。",
      fix: [
        "准备好授权文件（素材授权书、品牌授权书等）",
        "如果是自己原创，提供版权声明或创作证明",
        "改名或替换掉没有授权的品牌/素材"
      ],
      appeal: "在 App Store Connect 里上传授权文件（有专门的「附加审核信息」入口）。没有授权就赶紧整改，别冒险。"
    }
  ];

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // 根据文本匹配最可能的规则
  function matchRule(text) {
    var lower = text.toLowerCase();
    var best = null, bestScore = 0;
    RULES.forEach(function (rule) {
      var score = 0;
      rule.keywords.forEach(function (kw) {
        if (lower.indexOf(kw) !== -1) score++;
      });
      if (score > bestScore) { bestScore = score; best = rule; }
    });
    return best;
  }

  function renderResult(rule, matchedText) {
    var box = document.getElementById('resultBox');
    var head = document.getElementById('resultHead');
    var body = document.getElementById('resultBody');
    if (!box || !rule) return;
    box.hidden = false;

    head.innerHTML = '<div class="result-guideline">Guideline ' + escapeHtml(rule.id) + '</div>' +
      '<h2>' + escapeHtml(rule.title) + '</h2>';

    var html = '';
    html += '<div class="result-section"><h3>📌 一句话总结</h3><p>' + escapeHtml(rule.summary) + '</p></div>';
    html += '<div class="result-section"><h3>🔍 为什么会被拒</h3><p>' + escapeHtml(rule.reason) + '</p></div>';
    html += '<div class="result-section"><h3>🛠️ 怎么修复</h3><ul>' +
      rule.fix.map(function (f) { return '<li>' + escapeHtml(f) + '</li>'; }).join('') + '</ul></div>';
    html += '<div class="result-section"><h3>✉️ 申诉要点</h3><p>' + escapeHtml(rule.appeal) + '</p></div>';

    if (matchedText) {
      html += '<div class="result-section result-warning"><h3>⚠️ 未自动识别？</h3>' +
        '<p>你的邮件里没有命中已知的关键词，上面显示的是「最接近」的场景。建议你完整读完拒绝邮件，找到具体的 Guideline 编号（形如 2.1、4.3），再对照看对应的解读。</p></div>';
    }
    body.innerHTML = html;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // 快速场景选择
  var quickGrid = document.getElementById('quickGrid');
  if (quickGrid) {
    quickGrid.innerHTML = RULES.map(function (rule) {
      return '<button class="quick-item" data-id="' + rule.id + '">' +
        '<span class="quick-id">' + escapeHtml(rule.id) + '</span>' +
        '<span class="quick-title">' + escapeHtml(rule.title.split('—')[1] || rule.title) + '</span></button>';
    }).join('');
    quickGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('.quick-item');
      if (!btn) return;
      var rule = RULES.filter(function (r) { return r.id === btn.dataset.id; })[0];
      renderResult(rule, false);
    });
  }

  // 解读按钮
  var decodeBtn = document.getElementById('decodeBtn');
  if (decodeBtn) {
    decodeBtn.addEventListener('click', function () {
      var text = document.getElementById('rejectInput').value.trim();
      if (!text) {
        document.getElementById('decoderHint').textContent = '请先粘贴拒绝邮件，或直接点上面的常见场景快速查看。';
        document.getElementById('decoderHint').style.color = '#ff7b72';
        return;
      }
      document.getElementById('decoderHint').style.color = '';
      var rule = matchRule(text);
      if (rule) {
        renderResult(rule, false);
      } else {
        // 没匹配到，给通用提示
        var box = document.getElementById('resultBox');
        var head = document.getElementById('resultHead');
        var body = document.getElementById('resultBody');
        box.hidden = false;
        head.innerHTML = '<div class="result-guideline">无法自动识别</div><h2>需要人工确认</h2>';
        body.innerHTML = '<div class="result-section result-warning"><h3>⚠️ 没匹配到已知的拒绝原因</h3>' +
          '<p>你的邮件内容里没有命中我们内置的常见关键词。请找到邮件里的 <b>Guideline 编号</b>（形如 2.1、4.3、5.1.1），然后点上面的对应场景查看解读。</p>' +
          '<p>如果你愿意，也可以把拒绝邮件<b>发到 fengyuegame@foxmail.com</b>，我会把它补充进知识库，帮更多出海的开发者。</p></div>';
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // 清空
  var clearBtn = document.getElementById('clearBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      document.getElementById('rejectInput').value = '';
      document.getElementById('resultBox').hidden = true;
    });
  }
})();
