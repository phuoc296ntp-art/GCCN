import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  BellRing,
  Bot,
  Cloud,
  Compass,
  FileCode2,
  LayoutGrid,
  List,
  LogOut,
  Menu,
  Moon,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  StickyNote,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { AiInsightsModal, BoardInsightsData } from './components/AiInsightsModal';
import { AuthModal } from './components/AuthModal';
import { LifestyleBar } from './components/LifestyleBar';
import { NoteCard } from './components/NoteCard';
import { NoteEditorModal } from './components/NoteEditorModal';
import {
  PublicUtilitiesModal,
  PublicUtilityTab,
  UtilityNoteDraft,
} from './components/PublicUtilitiesModal';
import { INITIAL_SAMPLE_NOTES, PRIORITY_META } from './data/constants';
import { downloadInteractiveHtmlApp, downloadNotesAsHtml } from './lib/exportHtml';
import { signOutGoogle, subscribeToGoogleAuth } from './lib/firebaseAuth';
import {
  loadActiveUser,
  loadNotesForUser,
  loadPublicSnapshot,
  loadSortMode,
  loadTheme,
  loadViewMode,
  saveActiveUser,
  saveNotesForUser,
  savePublicSnapshot,
  saveSortMode,
  saveTheme,
  saveViewMode,
} from './lib/storage';
import {
  BgOptionId,
  FilterView,
  LifestyleCategory,
  NoteItem,
  PriorityLevel,
  SortMode,
  ThemeMode,
  UserAccount,
  WeatherData,
} from './types/note';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => loadActiveUser());
  const [notes, setNotes] = useState<NoteItem[]>(() => loadNotesForUser(loadActiveUser()?.id));
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [sortMode, setSortMode] = useState<SortMode>(() => loadSortMode());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => loadViewMode());
  const [filterView, setFilterView] = useState<FilterView>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Quick capture
  const [quickText, setQuickText] = useState('');
  const [quickAiLoading, setQuickAiLoading] = useState(false);

  // Modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [editorAutoAi, setEditorAutoAi] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<NoteItem | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  // Board AI Insights
  const [insightsOpen, setInsightsOpen] = useState(false);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);
  const [insightsData, setInsightsData] = useState<BoardInsightsData | null>(null);

  // Free Public APIs Utilities Modal
  const [utilitiesOpen, setUtilitiesOpen] = useState(false);
  const [utilitiesTab, setUtilitiesTab] = useState<PublicUtilityTab>('weather');
  const [utilityInsertHandler, setUtilityInsertHandler] = useState<
    ((text: string, suggestedImage?: string | null) => void) | null
  >(null);

  // Drag-and-drop state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Toast feedback
  const [toast, setToast] = useState<{ text: string; tone?: 'info' | 'success' | 'error' } | null>(
    null
  );
  const searchInputRef = useRef<HTMLInputElement>(null);

  const showToast = (text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    setToast({ text, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Apply theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'warm', 'dark');
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'warm') {
      root.classList.add('warm');
    }
    saveTheme(theme);
  }, [theme]);

  // Ctrl+K search focus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Subscribe to Firebase Google Auth state
  useEffect(() => {
    const unsub = subscribeToGoogleAuth((fbUser) => {
      if (fbUser) {
        const googleUser: UserAccount = {
          id: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Google User',
          email: fbUser.email || '',
          photoURL: fbUser.photoURL,
          provider: 'google',
        };
        setCurrentUser(googleUser);
        saveActiveUser(googleUser);
        setNotes(loadNotesForUser(googleUser.id));
      }
    });
    return unsub;
  }, []);

  // Persist notes whenever they change
  useEffect(() => {
    saveNotesForUser(notes, currentUser?.id);
  }, [notes, currentUser?.id]);

  // Persist sort & view mode
  useEffect(() => {
    saveSortMode(sortMode);
  }, [sortMode]);

  useEffect(() => {
    saveViewMode(viewMode);
  }, [viewMode]);

  // Counts for sidebar
  const counts = useMemo(() => {
    return {
      all: notes.length,
      pinned: notes.filter((n) => n.pinned).length,
      reminders: notes.filter((n) => Boolean(n.reminder)).length,
      collaborators: notes.filter((n) => n.collaborators.length > 0).length,
      urgent: notes.filter((n) => n.priority === 'urgent').length,
      important: notes.filter((n) => n.priority === 'important').length,
      normal: notes.filter((n) => n.priority === 'normal').length,
      chill: notes.filter((n) => n.priority === 'chill').length,
    };
  }, [notes]);

  // Filter and sort notes
  const visibleNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = notes.filter((note) => {
      if (filterView === 'pinned' && !note.pinned) return false;
      if (filterView === 'reminders' && !note.reminder) return false;
      if (filterView === 'collaborators' && note.collaborators.length === 0) return false;
      if (
        (filterView === 'urgent' ||
          filterView === 'important' ||
          filterView === 'normal' ||
          filterView === 'chill') &&
        note.priority !== filterView
      ) {
        return false;
      }

      if (!q) return true;
      const inTitle = note.title.toLowerCase().includes(q);
      const inContent = note.content.toLowerCase().includes(q);
      const inTasks = note.tasks.some((t) => t.text.toLowerCase().includes(q));
      const inCollabs = note.collaborators.some(
        (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
      );
      return inTitle || inContent || inTasks || inCollabs;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortMode === 'priority') {
        const diff = PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank;
        if (diff !== 0) return diff;
      } else if (sortMode === 'newest') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      } else if (sortMode === 'reminder') {
        if (a.reminder && b.reminder) {
          return new Date(a.reminder).getTime() - new Date(b.reminder).getTime();
        }
        if (a.reminder) return -1;
        if (b.reminder) return 1;
      } else if (sortMode === 'title') {
        return a.title.localeCompare(b.title, 'vi');
      }
      return a.order - b.order;
    });

    return sorted;
  }, [notes, filterView, searchQuery, sortMode]);

  const pinnedNotes = useMemo(() => visibleNotes.filter((n) => n.pinned), [visibleNotes]);
  const otherNotes = useMemo(() => visibleNotes.filter((n) => !n.pinned), [visibleNotes]);

  const canReorder = sortMode === 'custom' && !searchQuery.trim() && filterView === 'all';

  // Handlers
  const handleAuthSuccess = (account: UserAccount) => {
    setCurrentUser(account);
    saveActiveUser(account);
    setNotes(loadNotesForUser(account.id));
    showToast(`Chào mừng ${account.name}! Dữ liệu đã được đồng bộ vào LocalStorage.`, 'success');
  };

  const handleLogout = async () => {
    if (currentUser?.provider === 'google') {
      try {
        await signOutGoogle();
      } catch (err) {
        console.error(err);
      }
    }
    setCurrentUser(null);
    saveActiveUser(null);
    setNotes(loadNotesForUser(null));
    showToast('Đã đăng xuất. Đang hiển thị sổ tay LocalStorage mặc định.', 'info');
  };

  const handleQuickAdd = () => {
    const text = quickText.trim();
    if (!text) {
      setEditingNote(null);
      setEditorAutoAi(false);
      setEditorOpen(true);
      return;
    }
    const now = new Date().toISOString();
    const newNote: NoteItem = {
      id: `note_${Date.now()}`,
      title: text.length > 56 ? `${text.slice(0, 56)}...` : text,
      content: text.length > 56 ? text : '',
      emoji: '✨',
      bgId: 'cream',
      priority: 'normal',
      pinned: false,
      reminder: null,
      collaborators: [],
      image: null,
      tasks: [],
      order: 0,
      createdAt: now,
      updatedAt: now,
    };
    setNotes((prev) => [newNote, ...prev.map((n, idx) => ({ ...n, order: idx + 1 }))]);
    setQuickText('');
    showToast('Đã thêm ghi chú mới!', 'success');
  };

  const handleGenerateLifestyleAi = async (
    category: LifestyleCategory,
    prompt: string,
    includeWeather: boolean
  ) => {
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) {
      showToast('Hãy chọn một mẫu hoặc gõ vài từ ý tưởng trước nhé!', 'info');
      return;
    }

    setQuickAiLoading(true);
    try {
      let weatherContext = '';
      if (includeWeather) {
        const snap = loadPublicSnapshot<WeatherData>('weather');
        if (snap) {
          weatherContext = `${snap.city} ${snap.temperature}°C, ${snap.condition}`;
        } else {
          try {
            const wRes = await fetch('/api/public/weather?city=Hà Nội');
            if (wRes.ok) {
              const wJson = (await wRes.json()) as WeatherData;
              savePublicSnapshot('weather', wJson);
              weatherContext = `${wJson.city} ${wJson.temperature}°C, ${wJson.condition}`;
            }
          } catch {
            // Optional weather enrichment; skip silently if offline
          }
        }
      }

      const res = await fetch('/api/ai/lifestyle-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, prompt: cleanPrompt, weatherContext }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể tạo ghi chú bằng AI.');
      }

      const now = new Date().toISOString();
      const offsetMins = Number(data.suggestedReminderOffsetMinutes || 0);
      let reminderIso: string | null = null;
      if (offsetMins > 0) {
        const d = new Date(Date.now() + offsetMins * 60000);
        reminderIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
      }

      const tasks = Array.isArray(data.tasks)
        ? data.tasks.map((t: string, idx: number) => ({
            id: `ai_${Date.now()}_${idx}`,
            text: t,
            done: false,
          }))
        : [];

      const created: NoteItem = {
        id: `note_${Date.now()}`,
        title: data.title || cleanPrompt,
        content: data.content || '',
        emoji: data.emoji || '✨',
        bgId: (data.bgId as BgOptionId) || 'mint',
        priority: (data.priority as PriorityLevel) || 'normal',
        pinned: false,
        reminder: reminderIso,
        collaborators: [],
        image: null,
        tasks,
        order: 0,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => [created, ...prev.map((n, idx) => ({ ...n, order: idx + 1 }))]);
      setQuickText('');
      const modelLabel = data?._meta?.modelUsed ? `[${data._meta.modelUsed}] ` : '';
      showToast(`${modelLabel}${data.aiTip || 'Đã tạo ghi chú AI thành công!'}`, 'success');
    } catch (err: any) {
      showToast(err?.message || 'Lỗi kết nối Gemini AI.', 'error');
    } finally {
      setQuickAiLoading(false);
    }
  };

  const handleCreateNoteFromUtility = (draft: UtilityNoteDraft) => {
    const now = new Date().toISOString();
    const created: NoteItem = {
      id: `note_${Date.now()}`,
      title: draft.title,
      content: draft.content,
      emoji: draft.emoji,
      bgId: draft.bgId,
      priority: draft.priority,
      pinned: false,
      reminder: null,
      collaborators: [],
      image: draft.image ?? null,
      tasks: (draft.tasks ?? []).map((text, idx) => ({
        id: `util_${Date.now()}_${idx}`,
        text,
        done: false,
      })),
      order: 0,
      createdAt: now,
      updatedAt: now,
    };
    setNotes((prev) => [created, ...prev.map((n, idx) => ({ ...n, order: idx + 1 }))]);
    showToast('Đã tạo ghi chú từ dữ liệu API miễn phí!', 'success');
  };

  const handleSaveNote = (saved: NoteItem) => {
    setNotes((prev) => {
      const exists = prev.some((n) => n.id === saved.id);
      if (exists) {
        return prev.map((n) => (n.id === saved.id ? saved : n));
      }
      return [saved, ...prev.map((n, idx) => ({ ...n, order: idx + 1 }))];
    });
    showToast('Đã lưu thay đổi vào LocalStorage!', 'success');
  };

  const handleTogglePin = (id: string) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned, updatedAt: new Date().toISOString() } : n
      )
    );
  };

  const handleToggleTask = (noteId: string, taskId: string) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              tasks: n.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
              updatedAt: new Date().toISOString(),
            }
          : n
      )
    );
  };

  const handleChangeBg = (noteId: string, bgId: BgOptionId) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId ? { ...n, bgId, updatedAt: new Date().toISOString() } : n
      )
    );
  };

  const handleMoveNote = (noteId: string, direction: 'up' | 'down') => {
    setNotes((prev) => {
      const ordered = [...prev].sort((a, b) => a.order - b.order);
      const currentIdx = ordered.findIndex((n) => n.id === noteId);
      if (currentIdx === -1) return prev;
      const targetPinned = ordered[currentIdx].pinned;

      // Find adjacent note within the same pinned group
      const step = direction === 'up' ? -1 : 1;
      let swapIdx = currentIdx + step;
      while (swapIdx >= 0 && swapIdx < ordered.length && ordered[swapIdx].pinned !== targetPinned) {
        swapIdx += step;
      }
      if (swapIdx < 0 || swapIdx >= ordered.length) return prev;

      const temp = ordered[currentIdx];
      ordered[currentIdx] = ordered[swapIdx];
      ordered[swapIdx] = temp;
      return ordered.map((item, idx) => ({ ...item, order: idx }));
    });
  };

  const handleDropReorder = (targetId: string) => {
    if (!draggingId || draggingId === targetId || !canReorder) return;
    setNotes((prev) => {
      const ordered = [...prev].sort((a, b) => a.order - b.order);
      const fromIndex = ordered.findIndex((n) => n.id === draggingId);
      const toIndex = ordered.findIndex((n) => n.id === targetId);
      if (fromIndex === -1 || toIndex === -1) return prev;

      const [moved] = ordered.splice(fromIndex, 1);
      // Match pinned status of target section for intuitive Keep UX
      moved.pinned = ordered[toIndex >= fromIndex ? Math.max(0, toIndex - 1) : toIndex]?.pinned ?? moved.pinned;
      ordered.splice(toIndex, 0, moved);
      return ordered.map((item, idx) => ({ ...item, order: idx }));
    });
    setDraggingId(null);
    setDragOverId(null);
  };

  const handleRunBoardInsights = async () => {
    setInsightsOpen(true);
    setInsightsLoading(true);
    setInsightsError(null);
    try {
      const res = await fetch('/api/ai/board-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể phân tích bảng ghi chú.');
      }
      setInsightsData(data as BoardInsightsData);
    } catch (err: any) {
      setInsightsError(err?.message || 'Lỗi kết nối Gemini AI.');
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleExportAll = async () => {
    const target = visibleNotes.length > 0 ? visibleNotes : notes;
    await downloadNotesAsHtml(
      target,
      currentUser?.name || 'Khách LocalStorage',
      `so-tay-vui-nhon-${new Date().toISOString().slice(0, 10)}.html`
    );
    setExportMenuOpen(false);
    showToast(`Đã xuất ${target.length} ghi chú thành tệp HTML đọc/in!`, 'success');
  };

  const handleExportInteractive = async () => {
    await downloadInteractiveHtmlApp(
      notes,
      currentUser?.name || 'Khách LocalStorage',
      `so-tay-vui-nhon-offline-${new Date().toISOString().slice(0, 10)}.html`
    );
    setExportMenuOpen(false);
    showToast('Đã xuất file HTML tương tác chạy độc lập ngoại tuyến!', 'success');
  };

  const handleExportSingle = (note: NoteItem) => {
    const slug = (note.title || 'ghi-chu')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .slice(0, 32);
    void downloadNotesAsHtml([note], currentUser?.name || 'Khách LocalStorage', `${slug}.html`);
    showToast('Đã xuất ghi chú thành tệp HTML!', 'success');
  };

  const handleRestoreSamples = () => {
    setNotes(INITIAL_SAMPLE_NOTES);
    setFilterView('all');
    setSearchQuery('');
    setSortMode('custom');
    showToast('Đã khôi phục 12 ghi chú mẫu vui nhộn!', 'success');
  };

  const filterTitleMap: Record<FilterView, string> = {
    all: 'Tất cả ghi chú',
    pinned: 'Đã ghim nổi bật',
    reminders: 'Lời nhắc (Remind me)',
    collaborators: 'Có người cộng tác',
    urgent: 'Ưu tiên: Khẩn cấp',
    important: 'Ưu tiên: Quan trọng',
    normal: 'Ưu tiên: Bình thường',
    chill: 'Ưu tiên: Chill thôi',
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar (Clean 3-zone layout) */}
      <header className="sticky top-0 z-30 h-16 px-4 lg:px-6 border-b border-[var(--app-border)] bg-[var(--app-surface)]/95 backdrop-blur-md flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Menu toggle + Single-line Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Đóng mở thanh bên"
          >
            <Menu className="w-5 h-5" />
          </button>

          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setFilterView('all');
              setSearchQuery('');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center shadow-sm transition-transform group-hover:rotate-6">
              <StickyNote className="w-5 h-5" />
            </span>
            <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Sổ Tay Vui Nhộn
            </span>
          </a>
        </div>

        {/* Zone 2: Search Bar */}
        <div className="flex-1 max-w-xl hidden sm:block">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm ghi chú, công việc, người cộng tác..."
              className="w-full pl-10 pr-16 py-2 rounded-xl bg-[var(--app-surface-muted)] border border-transparent focus:border-blue-500 focus:bg-[var(--app-surface)] text-sm focus:outline-none transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Xóa tìm kiếm"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <kbd className="absolute right-3 px-1.5 py-0.5 text-[10px] font-mono-num rounded bg-black/5 dark:bg-white/10 text-slate-500 dark:text-slate-400">
                Ctrl K
              </kbd>
            )}
          </div>
        </div>

        {/* Zone 3: Theme Switcher + Export HTML + Google Sync Login */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* 3-Theme Switcher */}
          <div
            className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)]"
            role="group"
            aria-label="Chọn giao diện"
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              title="Giao diện Sáng mát"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                theme === 'light'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTheme('warm')}
              title="Giao diện Kem ấm"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                theme === 'warm'
                  ? 'bg-[#fff3cf] text-amber-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              title="Giao diện Tối"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'bg-slate-800 text-sky-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Moon className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setExportMenuOpen(!exportMenuOpen)}
              className="px-3 py-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Xuất ghi chú hoặc toàn bộ sổ tay ra tệp HTML"
            >
              <FileCode2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">Xuất HTML</span>
            </button>

            {exportMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-xl p-1.5 z-50 animate-pop-in space-y-1">
                <button
                  type="button"
                  onClick={handleExportInteractive}
                  className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[var(--app-surface-muted)] transition-colors cursor-pointer"
                >
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    Xuất file HTML tương tác (Độc lập)
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Mở offline bằng trình duyệt: thêm, sửa, lọc, tìm kiếm & lưu LocalStorage
                  </div>
                </button>
                <button
                  type="button"
                  onClick={handleExportAll}
                  className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[var(--app-surface-muted)] transition-colors cursor-pointer"
                >
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Xuất ghi chú tĩnh (Đọc & In PDF)
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tệp HTML gọn nhẹ để xem, lưu trữ hoặc in Ctrl+P
                  </div>
                </button>
              </div>
            )}
          </div>

          {currentUser ? (
            <div className="flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)]">
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover"
                />
              ) : (
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  {currentUser.name.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="hidden lg:block leading-tight max-w-[130px]">
                <div className="text-xs font-bold truncate">{currentUser.name}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {currentUser.provider === 'google' ? 'Google Sync' : 'Local Account'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                title="Đăng xuất"
                aria-label="Đăng xuất"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Cloud className="w-4 h-4" />
              <span>Đăng nhập để đồng bộ</span>
            </button>
          )}
        </div>
      </header>

      {/* Mobile search bar */}
      <div className="sm:hidden px-4 py-2.5 border-b border-[var(--app-border)] bg-[var(--app-surface)]">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm ghi chú, công việc..."
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[var(--app-surface-muted)] text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Main Workspace Container */}
      <div className="flex-1 flex relative">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-64 lg:w-[270px] shrink-0 border-r border-[var(--app-border)] bg-[var(--app-surface)]/80 p-4 flex flex-col gap-6">
            {/* Primary Create CTA + Grid/List Switch */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingNote(null);
                  setEditorAutoAi(false);
                  setEditorOpen(true);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer animate-wiggle-hover whitespace-nowrap"
              >
                <Plus className="w-4 h-4 icon-animated" />
                <span>Ghi chú mới</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                className="p-2.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-slate-700 dark:text-slate-200 cursor-pointer"
                title={viewMode === 'grid' ? 'Chuyển sang dạng danh sách' : 'Chuyển sang dạng lưới'}
                aria-label="Đổi chế độ hiển thị"
              >
                {viewMode === 'grid' ? (
                  <List className="w-4 h-4" />
                ) : (
                  <LayoutGrid className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Category Filters */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span>Ghi chú của bạn</span>
                <button
                  type="button"
                  onClick={() => setFilterView('all')}
                  className="text-blue-600 dark:text-blue-400 hover:underline capitalize font-semibold cursor-pointer"
                >
                  Xem tất cả
                </button>
              </div>

              {[
                { id: 'all' as FilterView, label: 'Tất cả ghi chú', icon: StickyNote, count: counts.all, color: 'text-amber-500' },
                { id: 'pinned' as FilterView, label: 'Đã ghim nổi bật', icon: Pin, count: counts.pinned, color: 'text-rose-500' },
                { id: 'reminders' as FilterView, label: 'Lời nhắc (Remind me)', icon: BellRing, count: counts.reminders, color: 'text-indigo-500' },
                { id: 'collaborators' as FilterView, label: 'Có người cộng tác', icon: Users, count: counts.collaborators, color: 'text-emerald-600' },
              ].map((item) => {
                const Icon = item.icon;
                const active = filterView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilterView(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer animate-wiggle-hover ${
                      active
                        ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 border border-sky-200 dark:border-sky-800/80'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-[var(--app-surface-muted)] border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 icon-animated ${item.color}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="font-mono-num text-xs px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10">
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Priority Filters */}
            <div className="space-y-2">
              <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Mức độ ưu tiên
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(PRIORITY_META) as PriorityLevel[]).map((level) => {
                  const meta = PRIORITY_META[level];
                  const active = filterView === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setFilterView(active ? 'all' : level)}
                      className={`px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between gap-1 transition-all cursor-pointer ${
                        active ? meta.activeBtnClass : meta.idleBtnClass
                      }`}
                    >
                      <span className="truncate">
                        {meta.emoji} {meta.label}
                      </span>
                      <span className="font-mono-num text-[11px] opacity-80">{counts[level]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AI Super Assistant + 0đ Public APIs */}
            <div className="mt-auto space-y-3">
              <div className="rounded-2xl p-3.5 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-slate-900 border border-emerald-200/80 dark:border-emerald-800/60 space-y-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
                  <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Tiện Ích API Miễn Phí (0đ)</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  Thời tiết, Wikipedia, Tỷ giá & Lịch ngày lễ VN chèn thẳng vào ghi chú.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setUtilityInsertHandler(null);
                    setUtilitiesTab('weather');
                    setUtilitiesOpen(true);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Mở kho dữ liệu sống</span>
                </button>
              </div>

              <div className="rounded-2xl p-3.5 bg-gradient-to-br from-indigo-50 to-sky-50 dark:from-indigo-950/60 dark:to-slate-900 border border-indigo-200/80 dark:border-indigo-800/60 space-y-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-800 dark:text-indigo-200">
                  <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-float-gentle" />
                  <span>Trợ lý AI Miễn Phí</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  Gemini Flash tự động dự phòng, phân tích ghi chú & lên kế hoạch hôm nay!
                </p>
                <button
                  type="button"
                  onClick={handleRunBoardInsights}
                  className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Phân tích bằng Gemini</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleRestoreSamples}
                className="w-full py-2 px-3 rounded-xl border border-[var(--app-border)] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-[var(--app-surface-muted)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Khôi phục 12 ghi chú mẫu</span>
              </button>
            </div>
          </aside>
        )}

        {/* Main Notes Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto w-full space-y-6">
          {/* Quick Lifestyle & AI Capture Bar */}
          <LifestyleBar
            quickText={quickText}
            onChangeQuickText={setQuickText}
            onQuickAdd={handleQuickAdd}
            isLoading={quickAiLoading}
            onGenerateLifestyleAi={handleGenerateLifestyleAi}
            onOpenChecklistModal={() => {
              setEditingNote({
                id: `note_${Date.now()}`,
                title: quickText.trim(),
                content: '',
                emoji: '✅',
                bgId: 'mint',
                priority: 'normal',
                pinned: false,
                reminder: null,
                collaborators: [],
                image: null,
                tasks: [{ id: `t_${Date.now()}`, text: '', done: false }],
                order: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
              setQuickText('');
              setEditorAutoAi(false);
              setEditorOpen(true);
            }}
            onOpenImageModal={() => {
              setEditingNote(null);
              setEditorAutoAi(false);
              setEditorOpen(true);
            }}
          />

          {/* Header & Sort Bar */}
          <section className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {filterTitleMap[filterView]}
              </h1>
              <span className="font-mono-num text-xs font-semibold px-2.5 py-1 rounded-lg bg-[var(--app-surface-muted)] text-slate-600 dark:text-slate-300">
                {visibleNotes.length} ghi chú
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {canReorder && (
                <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 dark:bg-slate-700 text-slate-100 text-xs font-medium">
                  <ArrowUpDown className="w-3.5 h-3.5 text-sky-400" />
                  <span>Kéo thả thẻ hoặc bấm mũi tên để đổi vị trí</span>
                </span>
              )}

              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sắp xếp ghi chú"
                className="px-3.5 py-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="custom">Sắp xếp: Tùy chỉnh (Kéo thả)</option>
                <option value="priority">Sắp xếp: Mức độ ưu tiên (Cao → Thấp)</option>
                <option value="newest">Sắp xếp: Mới cập nhật nhất</option>
                <option value="reminder">Sắp xếp: Lời nhắc sắp tới</option>
                <option value="title">Sắp xếp: Tiêu đề (A → Z)</option>
              </select>
            </div>
          </section>

          {/* Notes Content */}
          {visibleNotes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--app-border)] bg-[var(--app-surface)] p-12 text-center space-y-3 max-w-lg mx-auto">
              <div className="text-4xl">🕵️‍♂️</div>
              <h2 className="text-lg font-bold">Không tìm thấy ghi chú nào!</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Thử đổi từ khóa tìm kiếm, chọn bộ lọc khác hoặc tạo ngay một ghi chú mới tinh.
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setFilterView('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-xl border border-[var(--app-border)] text-xs font-semibold hover:bg-[var(--app-surface-muted)] cursor-pointer"
                >
                  Xem tất cả ghi chú
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingNote(null);
                    setEditorOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                >
                  + Tạo ghi chú mới
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Pinned Notes */}
              {pinnedNotes.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Pin className="w-3.5 h-3.5 text-rose-500 fill-current" />
                    <span>Được ghim lên đầu</span>
                  </div>
                  <div
                    className={
                      viewMode === 'grid'
                        ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-start'
                        : 'flex flex-col gap-4 max-w-3xl mx-auto'
                    }
                  >
                    {pinnedNotes.map((note, idx) => (
                      <NoteCard
                        key={note.id}
                        note={note}
                        viewMode={viewMode}
                        canReorder={canReorder}
                        isFirst={idx === 0}
                        isLast={idx === pinnedNotes.length - 1}
                        isDragging={draggingId === note.id}
                        isDragOver={dragOverId === note.id}
                        onOpenEdit={(n) => {
                          setEditingNote(n);
                          setEditorAutoAi(false);
                          setEditorOpen(true);
                        }}
                        onOpenAiAssist={(n) => {
                          setEditingNote(n);
                          setEditorAutoAi(true);
                          setEditorOpen(true);
                        }}
                        onTogglePin={handleTogglePin}
                        onToggleTask={handleToggleTask}
                        onChangeBg={handleChangeBg}
                        onMoveNote={handleMoveNote}
                        onExportSingle={handleExportSingle}
                        onRequestDelete={(n) => setDeleteTarget(n)}
                        onDragStart={(_e, id) => setDraggingId(id)}
                        onDragOver={(e, id) => {
                          e.preventDefault();
                          if (dragOverId !== id) setDragOverId(id);
                        }}
                        onDrop={(e, id) => {
                          e.preventDefault();
                          handleDropReorder(id);
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverId(null);
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Other Notes */}
              {otherNotes.length > 0 && (
                <div className="space-y-3">
                  {pinnedNotes.length > 0 && (
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Ghi chú khác
                    </div>
                  )}
                  <div
                    className={
                      viewMode === 'grid'
                        ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-start'
                        : 'flex flex-col gap-4 max-w-3xl mx-auto'
                    }
                  >
                    {otherNotes.map((note, idx) => (
                      <NoteCard
                        key={note.id}
                        note={note}
                        viewMode={viewMode}
                        canReorder={canReorder}
                        isFirst={idx === 0}
                        isLast={idx === otherNotes.length - 1}
                        isDragging={draggingId === note.id}
                        isDragOver={dragOverId === note.id}
                        onOpenEdit={(n) => {
                          setEditingNote(n);
                          setEditorAutoAi(false);
                          setEditorOpen(true);
                        }}
                        onOpenAiAssist={(n) => {
                          setEditingNote(n);
                          setEditorAutoAi(true);
                          setEditorOpen(true);
                        }}
                        onTogglePin={handleTogglePin}
                        onToggleTask={handleToggleTask}
                        onChangeBg={handleChangeBg}
                        onMoveNote={handleMoveNote}
                        onExportSingle={handleExportSingle}
                        onRequestDelete={(n) => setDeleteTarget(n)}
                        onDragStart={(_e, id) => setDraggingId(id)}
                        onDragOver={(e, id) => {
                          e.preventDefault();
                          if (dragOverId !== id) setDragOverId(id);
                        }}
                        onDrop={(e, id) => {
                          e.preventDefault();
                          handleDropReorder(id);
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverId(null);
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <NoteEditorModal
        isOpen={editorOpen}
        initialNote={editingNote}
        autoTriggerAi={editorAutoAi}
        onClose={() => {
          setEditorOpen(false);
          setEditorAutoAi(false);
        }}
        onSave={handleSaveNote}
        onExportSingle={handleExportSingle}
        onRequestUtilityInsert={(onInsert) => {
          setUtilityInsertHandler(() => onInsert);
          setUtilitiesOpen(true);
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <AiInsightsModal
        isOpen={insightsOpen}
        loading={insightsLoading}
        error={insightsError}
        data={insightsData}
        onClose={() => setInsightsOpen(false)}
        onRefresh={handleRunBoardInsights}
      />

      <PublicUtilitiesModal
        isOpen={utilitiesOpen}
        initialTab={utilitiesTab}
        insertMode={Boolean(utilityInsertHandler)}
        onClose={() => {
          setUtilitiesOpen(false);
          setUtilityInsertHandler(null);
        }}
        onCreateNoteFromDraft={handleCreateNoteFromUtility}
        onInsertIntoEditor={(text, suggestedImage) => {
          if (utilityInsertHandler) {
            utilityInsertHandler(text, suggestedImage);
            showToast('Đã chèn dữ liệu API miễn phí vào ghi chú!', 'success');
          }
        }}
      />

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131c31] p-6 space-y-4 shadow-2xl animate-pop-in"
          >
            <h3 className="text-lg font-bold">Xóa ghi chú này?</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Bạn có chắc muốn xóa ghi chú{' '}
              <span className="font-semibold">“{deleteTarget.title}”</span> khỏi LocalStorage? Hành
              động này không thể hoàn tác.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  setNotes((prev) => prev.filter((n) => n.id !== deleteTarget.id));
                  setDeleteTarget(null);
                  showToast('Đã xóa ghi chú.', 'info');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Xóa luôn
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl px-4 py-3 shadow-xl border text-xs font-semibold flex items-center gap-2.5 animate-pop-in bg-slate-900 text-white border-slate-700 dark:bg-white dark:text-slate-900 dark:border-slate-200">
          <Sparkles className="w-4 h-4 text-amber-400 dark:text-indigo-600 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
