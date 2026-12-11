// 出海顾问 — 聊天式 AI 问答
(function () {
  var chatMessages = document.getElementById('chatMessages');
  var chatInput = document.getElementById('chatInput');
  var chatSend = document.getElementById('chatSend');
  var chatOffline = document.getElementById('chatOffline');

  // 后端 AI 接口地址（部署后改成你的服务器地址）
  var AI_BASE = window.AI_API_BASE || 'http://101.34.50.111:8080';

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // 简单 Markdown 渲染：**加粗**、- 列表、换行
  function renderMarkdown(text) {
    var html = escapeHtml(text);
    // 加粗
    html = html.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    // 列表项（行首 - 或 ·）
    var lines = html.split('\n');
    var out = [];
    var inList = false;
    lines.forEach(function (line) {
      var trimmed = line.trim();
      if (/^[-•·]\s+/.test(trimmed)) {
        if (!inList) { out.push('<ul>'); inList = true; }
        out.push('<li>' + trimmed.replace(/^[-•·]\s+/, '') + '</li>');
      } else {
        if (inList) { out.push('</ul>'); inList = false; }
        out.push('<p>' + line + '</p>');
      }
    });
    if (inList) out.push('</ul>');
    return out.join('');
  }

  function addMessage(role, content, isHtml) {
    var msg = document.createElement('div');
    msg.className = 'msg ' + role;
    var avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? '👤' : '🌏';
    var bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = isHtml ? content : renderMarkdown(content);
    msg.appendChild(avatar);
    msg.appendChild(bubble);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return bubble;
  }

  function addTyping() {
    var msg = document.createElement('div');
    msg.className = 'msg assistant';
    msg.id = 'typingMsg';
    var avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = '🌏';
    var bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = '<div class="typing"><span></span><span></span><span></span></div>';
    msg.appendChild(avatar);
    msg.appendChild(bubble);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function removeTyping() {
    var t = document.getElementById('typingMsg');
    if (t) t.remove();
  }

  function setBusy(busy) {
    chatSend.disabled = busy;
    chatInput.disabled = busy;
    chatSend.textContent = busy ? '…' : '发送';
  }

  function send(message) {
    var text = (message || chatInput.value).trim();
    if (!text) return;

    addMessage('user', text);
    chatInput.value = '';
    setBusy(true);
    chatOffline.style.display = 'none';
    addTyping();

    fetch(AI_BASE + '/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        removeTyping();
        if (json && json.code === 0 && json.data && json.data.result) {
          addMessage('assistant', json.data.result, true);
        } else {
          throw new Error((json && json.message) || 'AI 返回异常');
        }
      })
      .catch(function (err) {
        removeTyping();
        chatOffline.style.display = 'block';
        addMessage('assistant', '抱歉，AI 服务暂时不可用（' + (err && err.message ? err.message : '网络或未启用') + '）。\n\n你可以先使用上方的「App 审核拒绝解读器」「申诉信生成器」等工具，或稍后再试。', true);
      })
      .finally(function () {
        setBusy(false);
        chatInput.focus();
      });
  }

  chatSend.addEventListener('click', function () { send(); });
  chatInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  });

  // 快捷提问
  document.getElementById('chatQuick').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    send(btn.dataset.q);
  });
})();
