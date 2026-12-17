import { BG_OPTIONS, PRIORITY_META } from '../data/constants';
import { NoteItem } from '../types/note';

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function buildHtmlDocument(notes: NoteItem[], ownerName = 'Khách'): string {
  const nowStr = new Date().toLocaleString('vi-VN');

  const cardsHtml = notes
    .map((note) => {
      const bg = BG_OPTIONS.find((b) => b.id === note.bgId) ?? BG_OPTIONS[0];
      const priority = PRIORITY_META[note.priority];
      const doneCount = note.tasks.filter((t) => t.done).length;
      const totalTasks = note.tasks.length;
      const percent = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

      const tasksHtml =
        totalTasks > 0
          ? `
          <div class="tasks-box">
            <div class="tasks-header">
              <span>Tiến độ việc cần làm</span>
              <span class="mono">${doneCount}/${totalTasks} (${percent}%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div>
            <ul class="task-list">
              ${note.tasks
                .map(
                  (t) =>
                    `<li class="${t.done ? 'done' : ''}"><span>${t.done ? '☑' : '☐'}</span> <span>${escapeHtml(
                      t.text
                    )}</span></li>`
                )
                .join('')}
            </ul>
          </div>`
          : '';

      const imageHtml = note.image
        ? `<div class="cover-wrap"><img src="${escapeHtml(note.image)}" alt="${escapeHtml(
            note.title
          )}" /></div>`
        : '';

      const collabHtml =
        note.collaborators.length > 0
          ? `<div class="meta-line"><strong>Cộng tác:</strong> ${note.collaborators
              .map((c) => escapeHtml(c.name))
              .join(', ')}</div>`
          : '';

      const reminderHtml = note.reminder
        ? `<div class="meta-line"><strong>Nhắc nhở:</strong> ${escapeHtml(
            formatDateTime(note.reminder)
          )}</div>`
        : '';

      return `
      <article class="note-card" style="background:${bg.exportBg};border-color:${bg.exportBorder}">
        ${imageHtml}
        <div class="card-body">
          <div class="card-meta">
            <span style="color:${priority.exportColor};font-weight:700">${priority.emoji} ${escapeHtml(
        priority.label
      )}</span>
            ${note.pinned ? '<span>· 📌 Đã ghim</span>' : ''}
          </div>
          <h2>${escapeHtml(note.emoji)} ${escapeHtml(note.title || 'Ghi chú không tiêu đề')}</h2>
          ${note.content ? `<p class="content">${escapeHtml(note.content).replace(/\n/g, '<br/>')}</p>` : ''}
          ${tasksHtml}
          ${reminderHtml}
          ${collabHtml}
        </div>
      </article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sổ Tay Vui Nhộn — Bản Xuất HTML (${notes.length} ghi chú)</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px 20px 60px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f4f7fb;
      color: #0f172a;
      line-height: 1.6;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      padding-bottom: 20px;
      margin-bottom: 28px;
      border-bottom: 1px solid #cbd5e1;
    }
    header h1 { margin: 0 0 6px; font-size: 28px; }
    .sub { color: #475569; font-size: 14px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
      gap: 20px;
      align-items: start;
    }
    .note-card {
      border: 1.5px solid #e2e8f0;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
      break-inside: avoid;
    }
    .cover-wrap img {
      display: block;
      width: 100%;
      height: 170px;
      object-fit: cover;
    }
    .card-body { padding: 18px; }
    .card-meta { font-size: 12px; margin-bottom: 8px; display: flex; gap: 6px; flex-wrap: wrap; }
    h2 { margin: 0 0 8px; font-size: 18px; line-height: 1.35; }
    .content { margin: 0 0 12px; font-size: 14px; color: #334155; }
    .tasks-box {
      background: rgba(255,255,255,0.65);
      border: 1px solid rgba(15,23,42,0.08);
      border-radius: 12px;
      padding: 10px 12px;
      margin-bottom: 12px;
    }
    .tasks-header {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 6px;
    }
    .mono { font-variant-numeric: tabular-nums; }
    .progress-track {
      height: 6px;
      background: rgba(15,23,42,0.1);
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: 8px;
    }
    .progress-fill { height: 100%; background: #16a34a; border-radius: 999px; }
    .task-list { list-style: none; padding: 0; margin: 0; font-size: 13px; }
    .task-list li { display: flex; gap: 6px; padding: 3px 0; }
    .task-list li.done { text-decoration: line-through; opacity: 0.65; }
    .meta-line { font-size: 12px; color: #475569; margin-top: 4px; }
    @media print {
      body { background: #fff; padding: 0; }
      .note-card { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>📒 Sổ Tay Vui Nhộn — Bản Xuất HTML</h1>
        <div class="sub">Chủ sở hữu: ${escapeHtml(ownerName)} · Tổng số: ${notes.length} ghi chú · Xuất lúc: ${escapeHtml(
    nowStr
  )}</div>
      </div>
      <div class="sub">Mở offline trên mọi trình duyệt hoặc nhấn Ctrl+P để in thành PDF</div>
    </header>
    <main class="grid">
      ${cardsHtml}
    </main>
  </div>
</body>
</html>`;
}

async function resolveImageForExport(src: string | null): Promise<string | null> {
  if (!src) return null;
  if (src.startsWith('data:')) return src;
  if (src.startsWith('/')) {
    try {
      const res = await fetch(src);
      if (!res.ok) return src;
      const blob = await res.blob();
      return await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : src);
        reader.onerror = () => resolve(src);
        reader.readAsDataURL(blob);
      });
    } catch {
      return src;
    }
  }
  return src;
}

export async function downloadNotesAsHtml(
  notes: NoteItem[],
  ownerName = 'Khách',
  filename = 'so-tay-vui-nhon.html'
): Promise<void> {
  const resolvedNotes = await Promise.all(
    notes.map(async (n) => ({
      ...n,
      image: await resolveImageForExport(n.image),
    }))
  );
  const html = buildHtmlDocument(resolvedNotes, ownerName);
  triggerHtmlDownload(html, filename);
}

function triggerHtmlDownload(html: string, filename: string): void {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildInteractiveHtmlApp(notes: NoteItem[], ownerName = 'Khách'): string {
  const safeJson = JSON.stringify(notes).replace(/</g, '\\u003c');
  const safeOwner = escapeHtml(ownerName);

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sổ Tay Vui Nhộn — Bản HTML Độc Lập</title>
  <style>
    :root { --bg:#f4f7fb; --surface:#ffffff; --muted:#eef2f8; --border:#e2e8f0; --text:#0f172a; --sub:#475569; }
    html.warm { --bg:#fcf8ee; --surface:#fffdf7; --muted:#f5edd9; --border:#eadec0; --text:#1c1917; --sub:#57534e; }
    html.dark { --bg:#0b1120; --surface:#131c31; --muted:#1b2742; --border:#253352; --text:#f1f5f9; --sub:#94a3b8; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--text); transition:background .2s,color .2s; }
    header { position:sticky; top:0; z-index:20; background:var(--surface); border-bottom:1px solid var(--border); padding:12px 20px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; }
    .brand { font-weight:800; font-size:18px; display:flex; align-items:center; gap:8px; }
    .controls { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
    input, select, textarea { font-family:inherit; background:var(--muted); color:var(--text); border:1px solid var(--border); border-radius:10px; padding:8px 12px; font-size:13px; }
    button { font-family:inherit; cursor:pointer; border-radius:10px; border:1px solid var(--border); background:var(--surface); color:var(--text); padding:8px 12px; font-size:12px; font-weight:600; }
    button.primary { background:#2563eb; color:#fff; border-color:#2563eb; }
    .wrap { max-width:1280px; margin:0 auto; padding:24px 20px 60px; }
    .toolbar { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:18px; }
    .filters { display:flex; flex-wrap:wrap; gap:6px; }
    .filters button.active { background:#0f172a; color:#fff; border-color:#0f172a; }
    html.dark .filters button.active { background:#2563eb; border-color:#2563eb; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:16px; align-items:start; }
    .card { border:1.5px solid var(--border); border-radius:16px; overflow:hidden; display:flex; flex-direction:column; transition:transform .15s; }
    .card:hover { transform:translateY(-2px); }
    .card img.cover { width:100%; height:150px; object-fit:cover; display:block; }
    .card-body { padding:16px; display:flex; flex-direction:column; gap:10px; }
    .meta { display:flex; justify-content:space-between; align-items:center; font-size:12px; font-weight:700; gap:8px; }
    .title { font-size:16px; font-weight:800; margin:0; }
    .content { font-size:13px; line-height:1.55; margin:0; white-space:pre-line; opacity:.9; }
    .tasks { background:rgba(255,255,255,.6); border:1px solid rgba(0,0,0,.08); border-radius:12px; padding:10px; font-size:12px; }
    html.dark .tasks { background:rgba(15,23,42,.45); border-color:rgba(255,255,255,.1); }
    .bar { height:5px; background:rgba(0,0,0,.1); border-radius:99px; overflow:hidden; margin:6px 0 8px; }
    .bar > div { height:100%; background:#16a34a; }
    .task-row { display:flex; align-items:flex-start; gap:6px; padding:3px 0; cursor:pointer; }
    .task-row.done span { text-decoration:line-through; opacity:.6; }
    .card-foot { padding:8px 12px; border-top:1px solid rgba(0,0,0,.06); display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; }
    .swatches { display:flex; gap:4px; }
    .swatch { width:16px; height:16px; border-radius:50%; border:1px solid rgba(0,0,0,.2); padding:0; }
    .modal-bg { position:fixed; inset:0; background:rgba(2,6,23,.6); display:none; align-items:center; justify-content:center; padding:16px; z-index:40; }
    .modal-bg.open { display:flex; }
    .modal { width:100%; max-width:520px; background:var(--surface); border:1px solid var(--border); border-radius:18px; padding:20px; display:flex; flex-direction:column; gap:12px; }
    @media print { header, .toolbar, .card-foot { display:none !important; } }
  </style>
</head>
<body>
  <header>
    <div class="brand">📒 Sổ Tay Vui Nhộn · ${safeOwner}</div>
    <div class="controls">
      <input id="search" type="search" placeholder="Tìm ghi chú, việc cần làm..." />
      <select id="sort">
        <option value="custom">Thứ tự tùy chỉnh</option>
        <option value="priority">Ưu tiên cao → thấp</option>
        <option value="newest">Mới nhất</option>
      </select>
      <button id="themeBtn" type="button">Đổi giao diện</button>
      <button id="printBtn" type="button">In / Lưu PDF</button>
      <button id="newBtn" class="primary" type="button">+ Ghi chú mới</button>
    </div>
  </header>

  <main class="wrap">
    <div class="toolbar">
      <div class="filters" id="filters">
        <button data-f="all" class="active">Tất cả</button>
        <button data-f="pinned">Đã ghim</button>
        <button data-f="urgent">🔥 Khẩn cấp</button>
        <button data-f="important">⚡ Quan trọng</button>
        <button data-f="normal">🌱 Bình thường</button>
        <button data-f="chill">☕ Chill thôi</button>
      </div>
      <div id="counter" style="font-size:12px;color:var(--sub);font-weight:600"></div>
    </div>
    <div class="grid" id="grid"></div>
  </main>

  <div class="modal-bg" id="modalBg">
    <form class="modal" id="noteForm">
      <h3 style="margin:0" id="modalTitle">Thêm ghi chú</h3>
      <input id="fTitle" required placeholder="Tiêu đề ghi chú..." />
      <textarea id="fContent" rows="4" placeholder="Nội dung ghi chú..."></textarea>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <select id="fPriority">
          <option value="urgent">🔥 Khẩn cấp</option>
          <option value="important">⚡ Quan trọng</option>
          <option value="normal" selected>🌱 Bình thường</option>
          <option value="chill">☕ Chill thôi</option>
        </select>
        <select id="fBg">
          <option value="cream">Trắng sữa</option>
          <option value="lemon">Nắng chanh</option>
          <option value="mint">Bạc hà</option>
          <option value="sky">Mây xanh</option>
          <option value="lavender">Oải hương</option>
          <option value="coral">Đào san hô</option>
          <option value="ocean">Ngọc lam</option>
          <option value="sunset">Cam hoàng hôn</option>
        </select>
      </div>
      <input id="fTasks" placeholder="Danh sách việc cần làm (cách nhau bằng dấu phẩy)" />
      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button type="button" id="cancelBtn">Hủy</button>
        <button type="submit" class="primary">Lưu vào LocalStorage</button>
      </div>
    </form>
  </div>

  <script id="seed-notes" type="application/json">${safeJson}</script>
  <script>
    (function () {
      var STORAGE_KEY = 'stvn_standalone_html_notes_v1';
      var THEME_KEY = 'stvn_standalone_html_theme_v1';
      var BG_MAP = {
        cream: ['#ffffff', '#e2e8f0'], lemon: ['#fef3c7', '#fcd34d'], mint: ['#dcfce7', '#6ee7b7'],
        sky: ['#e0f2fe', '#7dd3fc'], lavender: ['#ede9fe', '#c4b5fd'], coral: ['#ffe4e6', '#fda4af'],
        ocean: ['#ccfbf1', '#5eead4'], sunset: ['#ffedd5', '#fdba74']
      };
      var DARK_BG_MAP = {
        cream: ['#172136', '#334155'], lemon: ['#2f2712', '#78350f'], mint: ['#112a21', '#065f46'],
        sky: ['#11253b', '#075985'], lavender: ['#211b3b', '#5b21b6'], coral: ['#351721', '#9f1239'],
        ocean: ['#102b2b', '#115e59'], sunset: ['#331f12', '#9a3412']
      };
      var PRIO = {
        urgent: { label: '🔥 Khẩn cấp', rank: 1 },
        important: { label: '⚡ Quan trọng', rank: 2 },
        normal: { label: '🌱 Bình thường', rank: 3 },
        chill: { label: '☕ Chill thôi', rank: 4 }
      };

      var seed = JSON.parse(document.getElementById('seed-notes').textContent || '[]');
      var notes;
      try {
        var saved = localStorage.getItem(STORAGE_KEY);
        notes = saved ? JSON.parse(saved) : seed;
      } catch (e) { notes = seed; }

      var filter = 'all', sortMode = 'custom', search = '', editingId = null;
      var themes = ['light', 'warm', 'dark'];
      var themeIdx = Math.max(0, themes.indexOf(localStorage.getItem(THEME_KEY) || 'light'));

      function applyTheme() {
        var t = themes[themeIdx];
        document.documentElement.classList.remove('warm', 'dark');
        if (t !== 'light') document.documentElement.classList.add(t);
        localStorage.setItem(THEME_KEY, t);
      }
      applyTheme();

      function save() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(notes)); } catch (e) {}
        render();
      }

      function render() {
        var isDark = themes[themeIdx] === 'dark';
        var q = search.trim().toLowerCase();
        var list = notes.filter(function (n) {
          if (filter === 'pinned' && !n.pinned) return false;
          if (PRIO[filter] && n.priority !== filter) return false;
          if (!q) return true;
          return (n.title || '').toLowerCase().indexOf(q) !== -1 || (n.content || '').toLowerCase().indexOf(q) !== -1;
        }).slice().sort(function (a, b) {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          if (sortMode === 'priority') return (PRIO[a.priority]?.rank || 3) - (PRIO[b.priority]?.rank || 3);
          if (sortMode === 'newest') return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
          return (a.order || 0) - (b.order || 0);
        });

        document.getElementById('counter').textContent = list.length + ' ghi chú';
        var grid = document.getElementById('grid');
        grid.textContent = '';

        list.forEach(function (n) {
          var card = document.createElement('article');
          card.className = 'card';
          var palette = (isDark ? DARK_BG_MAP : BG_MAP)[n.bgId] || (isDark ? DARK_BG_MAP.cream : BG_MAP.cream);
          card.style.background = palette[0];
          card.style.borderColor = palette[1];

          if (n.image) {
            var img = document.createElement('img');
            img.className = 'cover';
            img.src = n.image;
            img.alt = n.title || '';
            card.appendChild(img);
          }

          var body = document.createElement('div');
          body.className = 'card-body';

          var meta = document.createElement('div');
          meta.className = 'meta';
          var pSpan = document.createElement('span');
          pSpan.textContent = (PRIO[n.priority] ? PRIO[n.priority].label : '🌱 Bình thường') + (n.pinned ? ' · 📌 Đã ghim' : '');
          meta.appendChild(pSpan);
          var pinBtn = document.createElement('button');
          pinBtn.type = 'button';
          pinBtn.textContent = n.pinned ? 'Bỏ ghim' : 'Ghim';
          pinBtn.onclick = function () { n.pinned = !n.pinned; save(); };
          meta.appendChild(pinBtn);
          body.appendChild(meta);

          var h3 = document.createElement('h3');
          h3.className = 'title';
          h3.textContent = (n.emoji ? n.emoji + ' ' : '') + (n.title || 'Ghi chú');
          body.appendChild(h3);

          if (n.content) {
            var p = document.createElement('p');
            p.className = 'content';
            p.textContent = n.content;
            body.appendChild(p);
          }

          if (Array.isArray(n.tasks) && n.tasks.length > 0) {
            var done = n.tasks.filter(function (t) { return t.done; }).length;
            var pct = Math.round((done / n.tasks.length) * 100);
            var tBox = document.createElement('div');
            tBox.className = 'tasks';
            var tHead = document.createElement('div');
            tHead.style.display = 'flex';
            tHead.style.justifyContent = 'space-between';
            tHead.style.fontWeight = '700';
            tHead.textContent = 'Việc cần làm: ' + done + '/' + n.tasks.length + ' (' + pct + '%)';
            tBox.appendChild(tHead);

            var bar = document.createElement('div');
            bar.className = 'bar';
            var fill = document.createElement('div');
            fill.style.width = pct + '%';
            bar.appendChild(fill);
            tBox.appendChild(bar);

            n.tasks.forEach(function (task) {
              var row = document.createElement('div');
              row.className = 'task-row' + (task.done ? ' done' : '');
              row.textContent = (task.done ? '☑ ' : '☐ ') + task.text;
              row.onclick = function () { task.done = !task.done; save(); };
              tBox.appendChild(row);
            });
            body.appendChild(tBox);
          }

          card.appendChild(body);

          var foot = document.createElement('div');
          foot.className = 'card-foot';
          var swWrap = document.createElement('div');
          swWrap.className = 'swatches';
          Object.keys(BG_MAP).forEach(function (k) {
            var sw = document.createElement('button');
            sw.type = 'button';
            sw.className = 'swatch';
            sw.style.background = BG_MAP[k][0];
            sw.onclick = function () { n.bgId = k; save(); };
            swWrap.appendChild(sw);
          });
          foot.appendChild(swWrap);

          var btns = document.createElement('div');
          btns.style.display = 'flex';
          btns.style.gap = '4px';
          var editB = document.createElement('button');
          editB.type = 'button';
          editB.textContent = 'Sửa';
          editB.onclick = function () { openModal(n); };
          var delB = document.createElement('button');
          delB.type = 'button';
          delB.textContent = 'Xóa';
          delB.onclick = function () { notes = notes.filter(function (x) { return x.id !== n.id; }); save(); };
          btns.appendChild(editB);
          btns.appendChild(delB);
          foot.appendChild(btns);

          card.appendChild(foot);
          grid.appendChild(card);
        });
      }

      function openModal(note) {
        editingId = note ? note.id : null;
        document.getElementById('modalTitle').textContent = note ? 'Chỉnh sửa ghi chú' : 'Thêm ghi chú mới';
        document.getElementById('fTitle').value = note ? note.title : '';
        document.getElementById('fContent').value = note ? note.content : '';
        document.getElementById('fPriority').value = note ? note.priority : 'normal';
        document.getElementById('fBg').value = note ? note.bgId : 'cream';
        document.getElementById('fTasks').value = note && note.tasks ? note.tasks.map(function (t) { return t.text; }).join(', ') : '';
        document.getElementById('modalBg').classList.add('open');
      }

      document.getElementById('newBtn').onclick = function () { openModal(null); };
      document.getElementById('cancelBtn').onclick = function () { document.getElementById('modalBg').classList.remove('open'); };
      document.getElementById('themeBtn').onclick = function () { themeIdx = (themeIdx + 1) % themes.length; applyTheme(); render(); };
      document.getElementById('printBtn').onclick = function () { window.print(); };
      document.getElementById('search').oninput = function (e) { search = e.target.value; render(); };
      document.getElementById('sort').onchange = function (e) { sortMode = e.target.value; render(); };
      document.getElementById('filters').onclick = function (e) {
        if (e.target.tagName !== 'BUTTON') return;
        filter = e.target.getAttribute('data-f');
        Array.prototype.forEach.call(this.children, function (b) { b.classList.remove('active'); });
        e.target.classList.add('active');
        render();
      };

      document.getElementById('noteForm').onsubmit = function (e) {
        e.preventDefault();
        var title = document.getElementById('fTitle').value.trim();
        var content = document.getElementById('fContent').value.trim();
        var priority = document.getElementById('fPriority').value;
        var bgId = document.getElementById('fBg').value;
        var taskRaw = document.getElementById('fTasks').value;
        var tasks = taskRaw ? taskRaw.split(',').map(function (s, idx) {
          return { id: 't_' + Date.now() + '_' + idx, text: s.trim(), done: false };
        }).filter(function (t) { return t.text; }) : [];

        if (editingId) {
          notes = notes.map(function (n) {
            return n.id === editingId ? Object.assign({}, n, { title: title, content: content, priority: priority, bgId: bgId, tasks: tasks, updatedAt: new Date().toISOString() }) : n;
          });
        } else {
          notes.unshift({
            id: 'n_' + Date.now(), title: title, content: content, emoji: '📝',
            priority: priority, bgId: bgId, pinned: false, tasks: tasks, collaborators: [],
            order: 0, updatedAt: new Date().toISOString()
          });
        }
        document.getElementById('modalBg').classList.remove('open');
        save();
      };

      render();
    })();
  </script>
</body>
</html>`;
}

export async function downloadInteractiveHtmlApp(
  notes: NoteItem[],
  ownerName = 'Khách',
  filename = 'so-tay-vui-nhon-offline.html'
): Promise<void> {
  const resolvedNotes = await Promise.all(
    notes.map(async (n) => ({
      ...n,
      image: await resolveImageForExport(n.image),
    }))
  );
  const html = buildInteractiveHtmlApp(resolvedNotes, ownerName);
  triggerHtmlDownload(html, filename);
}
