import { ACTIONS, EXPRESSIONS } from './state.js';

export function updateClockUI() {
  const clockEl = document.getElementById('liveClock');
  const periodEl = document.getElementById('dayPeriod');
  if (!clockEl || !periodEl) return;

  const now = new Date();
  const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  clockEl.textContent = `${hh}:${mm} | ${days[now.getDay()]}, ${dd}/${mo}/${yyyy}`;

  const h = now.getHours();
  if (h < 12) periodEl.textContent = 'Buổi sáng ☀️';
  else if (h < 18) periodEl.textContent = 'Buổi chiều 🌤️';
  else periodEl.textContent = 'Buổi tối 🌙';
}

export function renderInspector(state, bears, callbacks) {
  const el = document.getElementById('inspectorCard');
  if (!state.selectedBearId || !bears[state.selectedBearId]) {
    el.classList.add('hidden');
    return;
  }
  const b = bears[state.selectedBearId];
  el.classList.remove('hidden');

  const isFollowing = state.followingBearId === b.id;

  const gridHtml = state.inspectorTab === 'actions'
    ? ACTIONS.map(a => `
        <button class="act-tile ${b.action === a.id ? 'active' : ''}" data-action="${a.id}">
          <span class="em">${a.emoji}</span>
          <span>${a.label}</span>
        </button>`).join('')
    : EXPRESSIONS.map(ex => `
        <button class="act-tile ${b.expression === ex.id ? 'active' : ''}" data-expr="${ex.id}">
          <span class="em">${ex.emoji}</span>
          <span>${ex.label}</span>
        </button>`).join('');

  el.innerHTML = `
    <div class="ins-head">
      <div class="ins-avatar" style="background:${b.avatarBg}">${b.emoji}</div>
      <div>
        <div class="ins-name">${b.name}</div>
        <div class="ins-role">${b.role}</div>
      </div>
      <button class="icon-btn-sm" id="insClose" title="Đóng">×</button>
    </div>

    <div class="ins-meta">
      <span class="k">Trạng thái</span><span class="v">${b.status}</span>
      <span class="k">Lịch</span><span class="v">${b.schedule}</span>
      <span class="k">Hành động</span><span class="v">${b.actionLabel}</span>
      <span class="k">Tăng ca</span>
      <span class="v">
        <select id="insOvertime">
          <option ${b.overtime === 'Không tăng ca' ? 'selected' : ''}>Không tăng ca</option>
          <option ${b.overtime === 'Tăng ca 1 giờ' ? 'selected' : ''}>Tăng ca 1 giờ</option>
          <option ${b.overtime === 'Chế độ deadline' ? 'selected' : ''}>Chế độ deadline</option>
        </select>
      </span>
      <span class="k">Biểu cảm</span><span class="v">${b.expressionLabel}</span>
      <span class="k">Nhiệm vụ AI</span><span class="v">${b.aiTask}</span>
    </div>

    <div class="ins-btn-row">
      <button class="ins-pill-btn" id="insViewTasks">📋 Xem công việc</button>
      <button class="ins-pill-btn" id="insAssignTask">✉️ Giao việc trực tiếp</button>
      <button class="ins-pill-btn ${isFollowing ? 'active-pink' : ''}" id="insFollow">
        ${isFollowing ? '🎯 Đang theo dõi' : '👁 Theo dõi gấu'}
      </button>
      <button class="ins-pill-btn" id="insGoDesk">🪑 Về bàn làm việc</button>
      ${b.id === 'boss' ? `<button class="ins-pill-btn active-pink full" id="insBossPanel">💬 Bảng điều khiển Boss</button>` : ''}
    </div>

    <div class="ins-tabs">
      <button class="ins-tab ${state.inspectorTab === 'actions' ? 'active' : ''}" data-tab="actions">Hành động</button>
      <button class="ins-tab ${state.inspectorTab === 'expressions' ? 'active' : ''}" data-tab="expressions">Biểu cảm</button>
    </div>

    <div class="action-grid">${gridHtml}</div>
  `;

  el.querySelector('#insClose').onclick = () => callbacks.selectBear(null);
  el.querySelector('#insOvertime').onchange = (e) => {
    b.overtime = e.target.value;
    b.schedule = e.target.value === 'Không tăng ca' ? 'Giờ làm việc' : e.target.value;
    renderInspector(state, bears, callbacks);
  };
  el.querySelector('#insViewTasks').onclick = () => {
    state.chatOpen = true;
    state.chatTab = 'tasks';
    renderChatPanel(state, bears, callbacks);
  };
  el.querySelector('#insAssignTask').onclick = () => {
    state.chatOpen = true;
    state.chatTab = 'chat';
    state.chatTarget = b.id;
    renderChatPanel(state, bears, callbacks);
    setTimeout(() => document.getElementById('cpInput')?.focus(), 50);
  };
  el.querySelector('#insFollow').onclick = () => callbacks.toggleFollow(b.id);
  el.querySelector('#insGoDesk').onclick = () => callbacks.triggerAction(b.id, 'sit');
  const bp = el.querySelector('#insBossPanel');
  if (bp) bp.onclick = () => {
    state.chatOpen = true;
    state.chatTab = 'chat';
    renderChatPanel(state, bears, callbacks);
  };

  el.querySelectorAll('.ins-tab').forEach(btn => {
    btn.onclick = () => {
      state.inspectorTab = btn.dataset.tab;
      renderInspector(state, bears, callbacks);
    };
  });
  el.querySelectorAll('[data-action]').forEach(btn => {
    btn.onclick = () => callbacks.triggerAction(b.id, btn.dataset.action);
  });
  el.querySelectorAll('[data-expr]').forEach(btn => {
    btn.onclick = () => callbacks.triggerExpression(b.id, btn.dataset.expr);
  });
}

export function renderChatPanel(state, bears, callbacks) {
  const panel = document.getElementById('chatPanel');
  if (!state.chatOpen) {
    panel.classList.add('hidden');
    return;
  }
  panel.classList.remove('hidden');

  const targetBear = bears[state.chatTarget] || bears.boss;
  const runningCount = state.tasks.filter(t => t.status === 'running').length;
  const doneCount = state.tasks.filter(t => t.status === 'done').length;

  let bodyHtml = '';
  if (state.chatTab === 'chat') {
    bodyHtml = state.messages.map(m => {
      if (m.role === 'user') {
        return `<div class="msg-user">${escapeHtml(m.text)}</div>`;
      }
      if (m.role === 'task') {
        return renderTaskCardHtml(m.task);
      }
      return `<div class="msg-ai">${m.html}</div>`;
    }).join('');
  } else if (state.chatTab === 'tasks' || state.chatTab === 'history') {
    const filtered = state.chatTab === 'history'
      ? state.tasks
      : state.tasks.slice().reverse();
    bodyHtml = filtered.length
      ? filtered.map(renderTaskCardHtml).join('')
      : `<div class="msg-ai">Chưa có nhiệm vụ nào. Gõ yêu cầu bên dưới để giao việc cho đội gấu nhé!</div>`;
  } else if (state.chatTab === 'team') {
    bodyHtml = Object.values(bears).map(b => `
      <div class="team-row">
        <div class="av">${b.emoji}</div>
        <div class="info">
          <div class="nm">${b.name}</div>
          <div class="rl">${b.role} · <i>${b.actionLabel}</i></div>
        </div>
        <button class="tc-btn" data-focus-bear="${b.id}">Xem 3D</button>
      </div>
    `).join('');
  }

  panel.innerHTML = `
    <div class="cp-header">
      <div class="cp-avatar" style="background:${targetBear.avatarBg}">${targetBear.emoji}</div>
      <div class="cp-head-text">
        <div class="cp-title">${escapeHtml(state.activeThreadTitle)}</div>
        <div class="cp-sub">${targetBear.name} · ${state.settings.aiMode === 'claude' ? state.settings.model : 'Demo cục bộ'} · 50.1057</div>
      </div>
      <div class="cp-controls">
        <button class="icon-btn-sm" id="cpNewThread" title="Cuộc trò chuyện mới">+</button>
        <button class="icon-btn-sm" id="cpClose" title="Đóng">×</button>
      </div>
    </div>

    <div class="cp-tabs">
      <button class="cp-chip ${state.chatTab === 'chat' ? 'active' : ''}" data-ctab="chat">💬 Trò chuyện</button>
      <button class="cp-chip ${state.chatTab === 'tasks' ? 'active' : ''}" data-ctab="tasks">📋 Danh sách (${state.tasks.length})</button>
      <button class="cp-chip ${state.chatTab === 'team' ? 'active' : ''}" data-ctab="team">👥 Nhân viên (5)</button>
      <span class="cp-chip">⏳ Đang chạy: ${runningCount}</span>
      <span class="cp-chip">✅ Xong: ${doneCount}</span>
    </div>

    <div class="cp-body" id="cpBody">${bodyHtml}</div>

    <div class="cp-footer">
      <div class="cp-target-row">
        <select class="cp-select" id="cpTargetSelect">
          ${Object.values(bears).map(b => `<option value="${b.id}" ${state.chatTarget === b.id ? 'selected' : ''}>💬 Trò chuyện với: ${b.name}</option>`).join('')}
        </select>
        <span class="pill" style="padding:4px 9px;font-size:10.5px;">${state.settings.aiMode === 'claude' ? state.settings.model : 'Local Sim'}</span>
      </div>
      <div class="cp-input-box">
        <textarea id="cpInput" rows="2" placeholder="Nhắn cho ${targetBear.name}... (Enter gửi · Shift+Enter xuống dòng)"></textarea>
        <button class="cp-send" id="cpSend" title="Gửi">➤</button>
      </div>
      <div class="cp-note">
        ${state.settings.aiMode === 'claude'
          ? 'Chế độ Claude API sẽ gọi trực tiếp nếu có CORS proxy; khi lỗi tự động chuyển về mô phỏng Bear Office.'
          : 'Chế độ Demo cục bộ: Boss sẽ tự điều phối các bé gấu chạy qua bàn nhau & xử lý nhiệm vụ trong 3D.'}
      </div>
    </div>
  `;

  // Scroll chat bottom
  const cpBody = panel.querySelector('#cpBody');
  if (state.chatTab === 'chat') cpBody.scrollTop = cpBody.scrollHeight;

  panel.querySelector('#cpClose').onclick = () => {
    state.chatOpen = false;
    renderChatPanel(state, bears, callbacks);
  };
  panel.querySelector('#cpNewThread').onclick = () => {
    state.messages = [state.messages[0]];
    state.activeThreadTitle = 'Cuộc trò chuyện mới · Bear Office';
    renderChatPanel(state, bears, callbacks);
  };
  panel.querySelectorAll('[data-ctab]').forEach(btn => {
    btn.onclick = () => {
      state.chatTab = btn.dataset.ctab;
      renderChatPanel(state, bears, callbacks);
    };
  });
  panel.querySelectorAll('[data-focus-bear]').forEach(btn => {
    btn.onclick = () => callbacks.selectBear(btn.dataset.focusBear, true);
  });
  panel.querySelector('#cpTargetSelect').onchange = (e) => {
    state.chatTarget = e.target.value;
    renderChatPanel(state, bears, callbacks);
  };

  const input = panel.querySelector('#cpInput');
  const send = () => {
    const val = input.value.trim();
    if (!val) return;
    input.value = '';
    callbacks.sendMessage(val);
  };
  panel.querySelector('#cpSend').onclick = send;
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };
}

function renderTaskCardHtml(t) {
  const badgeCls = t.status === 'done' ? 'done' : (t.status === 'running' ? 'running' : 'cancel');
  const badgeLabel = t.status === 'done' ? 'Hoàn thành' : (t.status === 'running' ? 'Đang chạy' : 'Đã hủy');
  return `
    <div class="task-card">
      <div class="tc-top">
        <span>📌 ${t.id}</span>
        <span class="tc-badge ${badgeCls}">${badgeLabel}</span>
        <span class="tc-cost">${t.cost}</span>
      </div>
      <div class="tc-desc">
        <div>🌐 ${escapeHtml(t.channel)}</div>
        <div><b>${escapeHtml(t.owner)}</b>: ${escapeHtml(t.title)}</div>
      </div>
      <div class="tc-actions">
        <span class="tc-btn">📄 Chi tiết</span>
        <span class="tc-btn">🗂 Thư mục</span>
      </div>
    </div>
  `;
}

export function renderCharPicker(state, bears, callbacks) {
  const bar = document.getElementById('charPicker');
  if (state.mode !== 'chars') {
    bar.classList.add('hidden');
    return;
  }
  bar.classList.remove('hidden');
  bar.innerHTML = Object.values(bears).map(b => `
    <button class="char-chip ${state.selectedBearId === b.id ? 'active' : ''}" data-pick="${b.id}">
      <span>${b.emoji}</span> ${b.name}
    </button>
  `).join('');
  bar.querySelectorAll('[data-pick]').forEach(btn => {
    btn.onclick = () => callbacks.selectBear(btn.dataset.pick, true);
  });
}

export function updateToast(state) {
  const toast = document.getElementById('taskToast');
  const txt = document.getElementById('taskToastText');
  const running = state.tasks.filter(t => t.status === 'running');
  if (state.toastHidden || running.length === 0) {
    toast.classList.add('hidden');
    return;
  }
  toast.classList.remove('hidden');
  txt.innerHTML = `<b>${running[0].owner}</b> · ${running.length} nhiệm vụ đang chạy`;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
