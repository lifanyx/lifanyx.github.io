// Appeal Generator — 生成规范的英文 Resolution Center 申诉信
(function () {
  // 不同拒绝类型对应的申诉信正文模板（英文）
  var TEMPLATES = {
    metadata: {
      heading: "Metadata Update and Resubmission",
      body: function (app, dev) {
        return "We have reviewed the App Review feedback regarding our metadata (title, description, and/or screenshots) and have made the following corrections to ensure compliance with the App Store Review Guidelines. The updated metadata now accurately describes the app's features and functionality, with no misleading or unsupported claims. We have resubmitted the corrected version for your review.";
      }
    },
    crash: {
      heading: "Crash / Stability Fix",
      body: function (app, dev) {
        return "We sincerely apologize for the inconvenience. We have identified and fixed the crash issue that prevented the app from launching properly during review. The root cause has been resolved and thoroughly tested on multiple devices and iOS versions. The updated build has been resubmitted and is now stable for your review.";
      }
    },
    privacy: {
      heading: "Privacy & Data Collection Compliance",
      body: function (app, dev) {
        return "We have carefully reviewed our data collection practices and made the following updates to fully comply with the App Store privacy requirements: (1) updated the App Privacy labels in App Store Connect to accurately reflect all data collected, and (2) revised our privacy policy to clearly disclose how data is collected, used, and shared. The app now requests permissions only where necessary and provides clear explanations to users.";
      }
    },
    iap: {
      heading: "In-App Purchase Compliance",
      body: function (app, dev) {
        return "We have reviewed our monetization model and made corrections to ensure full compliance with Guideline 3.1.1. All digital content and features within the app are now unlocked exclusively through Apple's In-App Purchase. We have removed any external payment links or references. The updated build has been resubmitted for your review.";
      }
    },
    spam: {
      heading: "App Differentiation and Uniqueness",
      body: function (app, dev) {
        return "We respectfully note that our app provides distinct value and functionality that differentiates it from other apps in the same category. We have further enhanced the unique features, content, and user experience to clearly demonstrate its independent value. We kindly request a re-evaluation of the updated submission.";
      }
    },
    design: {
      heading: "Enhanced Functionality and Design",
      body: function (app, dev) {
        return "We have significantly improved the app's design and functionality to meet the minimum functionality standard. The app now provides a complete, standalone user experience with meaningful features that deliver real value to users. The updated version has been resubmitted for your review.";
      }
    }
  };

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function buildLetter(app, dev, appId, reason, fixDesc) {
    var t = TEMPLATES[reason] || TEMPLATES.metadata;
    var date = new Date().toISOString().slice(0, 10);
    var lines = [];
    lines.push('Subject: ' + t.heading + ' - ' + app);
    lines.push('');
    lines.push('Dear App Review Team,');
    lines.push('');
    lines.push(t.body(app, dev));
    lines.push('');
    if (fixDesc && fixDesc.trim()) {
      lines.push('Specific changes made in this update:');
      lines.push(fixDesc.trim());
      lines.push('');
    }
    lines.push('App name: ' + app);
    if (dev && dev.trim()) lines.push('Developer: ' + dev.trim());
    if (appId && appId.trim()) lines.push('Apple ID: ' + appId.trim());
    lines.push('');
    lines.push('Thank you for your time and consideration. We appreciate the thorough review and are committed to meeting the App Store guidelines.');
    lines.push('');
    lines.push('Best regards,');
    lines.push(dev.trim() || 'The Development Team');
    return lines.join('\n');
  }

  var generateBtn = document.getElementById('generateBtn');
  var copyBtn = document.getElementById('copyBtn');
  var output = document.getElementById('appealOutput');
  var resultBox = document.getElementById('resultBox');
  var tip = document.getElementById('appealTip');

  if (generateBtn) {
    generateBtn.addEventListener('click', function () {
      var app = document.getElementById('appName').value.trim() || 'My App';
      var dev = document.getElementById('devName').value.trim() || 'The Development Team';
      var appId = document.getElementById('appId').value.trim();
      var fixDesc = document.getElementById('fixDesc').value.trim();
      var reason = document.querySelector('input[name="reason"]:checked').value;

      var letter = buildLetter(app, dev, appId, reason, fixDesc);
      output.value = letter;
      resultBox.hidden = false;

      tip.innerHTML = '💡 使用提示：把上面的英文复制到 App Store Connect 的 <b>Resolution Center</b> 回复框里。' +
        '如果你修复的内容和模板描述不完全一致，请手动改一下「Specific changes」那一段，改成你实际做的事。';
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!output.value) return;
      output.select();
      document.execCommand('copy');
      if (tip) { tip.innerHTML = '✅ 已复制到剪贴板，去 App Store Connect 粘贴即可。'; }
    });
  }
})();
