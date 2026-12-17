import React, { useEffect, useState } from 'react';
import {
  BellRing,
  Check,
  CheckSquare,
  FileCode2,
  Globe,
  Image as ImageIcon,
  Loader2,
  Pin,
  Plus,
  Sparkles,
  Square,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import {
  BG_OPTIONS,
  COLLABORATOR_COLORS,
  FUNNY_EMOJIS,
  GALLERY_IMAGES,
  PRIORITY_META,
} from '../data/constants';
import {
  BgOptionId,
  Collaborator,
  NoteItem,
  PriorityLevel,
  TaskItem,
} from '../types/note';

interface NoteEditorModalProps {
  isOpen: boolean;
  initialNote: NoteItem | null;
  autoTriggerAi?: boolean;
  onClose: () => void;
  onSave: (note: NoteItem) => void;
  onExportSingle: (note: NoteItem) => void;
  onRequestUtilityInsert?: (onInsert: (text: string, suggestedImage?: string | null) => void) => void;
}

interface AiAssistResult {
  headline: string;
  body: string;
  suggestedTasks: string[];
  suggestedPriority: PriorityLevel;
  funNote: string;
  _meta?: { modelUsed: string; cached: boolean };
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
      img.onload = () => {
        const maxWidth = 900;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const NoteEditorModal: React.FC<NoteEditorModalProps> = ({
  isOpen,
  initialNote,
  autoTriggerAi = false,
  onClose,
  onSave,
  onExportSingle,
  onRequestUtilityInsert,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [emoji, setEmoji] = useState('📝');
  const [bgId, setBgId] = useState<BgOptionId>('cream');
  const [priority, setPriority] = useState<PriorityLevel>('normal');
  const [pinned, setPinned] = useState(false);
  const [reminder, setReminder] = useState<string>('');
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [collabInput, setCollabInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showImagePanel, setShowImagePanel] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiAssistResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialNote) {
      setTitle(initialNote.title);
      setContent(initialNote.content);
      setEmoji(initialNote.emoji || '📝');
      setBgId(initialNote.bgId);
      setPriority(initialNote.priority);
      setPinned(initialNote.pinned);
      setReminder(initialNote.reminder || '');
      setTasks(initialNote.tasks);
      setCollaborators(initialNote.collaborators);
      setImage(initialNote.image);
    } else {
      setTitle('');
      setContent('');
      setEmoji('🚀');
      setBgId('cream');
      setPriority('normal');
      setPinned(false);
      setReminder('');
      setTasks([]);
      setCollaborators([]);
      setImage(null);
    }
    setNewTaskText('');
    setCollabInput('');
    setImageUrlInput('');
    setAiResult(null);
    setAiError(null);
    setShowEmojiPicker(false);
    setShowImagePanel(false);
  }, [isOpen, initialNote]);

  const runAiAssist = async (
    action: 'summarize' | 'generate-tasks' | 'rewrite-fun' | 'rewrite-pro' | 'suggest-priority'
  ) => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/note-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, tasks, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Lỗi khi gọi trợ lý Gemini AI.');
      }
      setAiResult(data as AiAssistResult);
    } catch (err: any) {
      setAiError(err?.message || 'Không thể kết nối AI Gemini.');
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && autoTriggerAi && initialNote) {
      runAiAssist('generate-tasks');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, autoTriggerAi, initialNote?.id]);

  if (!isOpen) return null;

  const bgMeta = BG_OPTIONS.find((b) => b.id === bgId) ?? BG_OPTIONS[0];

  const handleAddTask = () => {
    const text = newTaskText.trim();
    if (!text) return;
    setTasks((prev) => [...prev, { id: `task_${Date.now()}_${Math.random()}`, text, done: false }]);
    setNewTaskText('');
  };

  const handleAddCollaborator = () => {
    const raw = collabInput.trim();
    if (!raw) return;
    const isEmail = raw.includes('@');
    const name = isEmail ? raw.split('@')[0] : raw;
    const email = isEmail ? raw : `${raw.toLowerCase().replace(/\s+/g, '.')}@team.vn`;
    const color = COLLABORATOR_COLORS[collaborators.length % COLLABORATOR_COLORS.length];
    setCollaborators((prev) => [
      ...prev,
      { id: `col_${Date.now()}_${Math.random()}`, name, email, color },
    ]);
    setCollabInput('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setImage(compressed);
      setShowImagePanel(false);
    } catch (err: any) {
      setAiError(err?.message || 'Không thể tải ảnh lên.');
    }
  };

  const setQuickReminder = (minutes: number | 'tonight' | 'tomorrow') => {
    const d = new Date();
    if (typeof minutes === 'number') {
      d.setMinutes(d.getMinutes() + minutes);
    } else if (minutes === 'tonight') {
      d.setHours(20, 0, 0, 0);
      if (d.getTime() < Date.now()) d.setDate(d.getDate() + 1);
    } else {
      d.setDate(d.getDate() + 1);
      d.setHours(9, 0, 0, 0);
    }
    const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setReminder(localIso);
  };

  const buildCurrentNote = (): NoteItem => {
    const now = new Date().toISOString();
    return {
      id: initialNote?.id ?? `note_${Date.now()}`,
      title: title.trim() || 'Ghi chú mới',
      content: content.trim(),
      emoji,
      bgId,
      priority,
      pinned,
      reminder: reminder || null,
      collaborators,
      image,
      tasks,
      order: initialNote?.order ?? 0,
      createdAt: initialNote?.createdAt ?? now,
      updatedAt: now,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(buildCurrentNote());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl rounded-2xl border shadow-2xl animate-pop-in overflow-hidden my-auto ${bgMeta.cardClass} ${bgMeta.borderClass} text-slate-900 dark:text-slate-100`}
      >
        {/* Cover Image Preview */}
        {image && (
          <div className="relative w-full h-48 bg-slate-200 dark:bg-slate-800 border-b border-black/10 dark:border-white/10">
            <img
              src={image}
              alt={title || 'Ảnh ghi chú'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => setImage(null)}
              className="absolute top-3 right-3 px-2.5 py-1.5 rounded-lg bg-slate-950/75 text-white text-xs font-semibold hover:bg-rose-600 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Gỡ ảnh</span>
            </button>
          </div>
        )}

        {/* Top Controls Header */}
        <div className="px-5 pt-4 pb-3 border-b border-black/5 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(Object.keys(PRIORITY_META) as PriorityLevel[]).map((level) => {
              const meta = PRIORITY_META[level];
              const active = priority === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriority(level)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    active ? meta.activeBtnClass : meta.idleBtnClass
                  }`}
                >
                  <span className="mr-1">{meta.emoji}</span>
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPinned(!pinned)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                pinned
                  ? 'bg-slate-900 text-amber-300 border-slate-900 dark:bg-amber-400 dark:text-slate-950'
                  : 'bg-white/70 dark:bg-slate-800/80 border-black/10 dark:border-white/15 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Pin className={`w-3.5 h-3.5 ${pinned ? 'fill-current' : ''}`} />
              <span>{pinned ? 'Đã ghim' : 'Ghim'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Body */}
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Emoji + Title */}
          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="w-11 h-11 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-black/10 dark:border-white/15 text-2xl flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shrink-0"
              title="Đổi icon vui nhộn"
            >
              {emoji}
            </button>

            {showEmojiPicker && (
              <div className="absolute top-12 left-0 z-30 p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl grid grid-cols-8 gap-1 animate-pop-in">
                {FUNNY_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => {
                      setEmoji(em);
                      setShowEmojiPicker(false);
                    }}
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-lg flex items-center justify-center cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tiêu đề ghi chú siêu chất..."
              className="w-full text-xl font-bold bg-transparent border-0 focus:outline-none placeholder:text-slate-400"
            />
          </div>

          {/* Content */}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder="Viết nội dung ghi chú, ý tưởng điên rồ hoặc kế hoạch của bạn..."
            className="w-full text-sm leading-relaxed bg-white/60 dark:bg-slate-900/40 rounded-xl p-3.5 border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
          />

          {/* Gemini AI Assistant Toolbar */}
          <div className="rounded-xl p-3.5 bg-indigo-50/90 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-300">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Gợi ý thông minh bằng AI Gemini (Miễn phí)</span>
              </div>
              {aiLoading && (
                <span className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-300 font-medium">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Gemini đang suy nghĩ...</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => runAiAssist('generate-tasks')}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                + Tạo Task List
              </button>
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => runAiAssist('rewrite-fun')}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                Viết lại vui nhộn
              </button>
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => runAiAssist('rewrite-pro')}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                Chuyên nghiệp hóa
              </button>
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => runAiAssist('summarize')}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                Tóm tắt & Gợi ý
              </button>
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => runAiAssist('suggest-priority')}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                Đánh giá ưu tiên
              </button>
              {onRequestUtilityInsert && (
                <button
                  type="button"
                  onClick={() =>
                    onRequestUtilityInsert((textToInsert, suggestedImage) => {
                      setContent((prev) => (prev ? `${prev}\n${textToInsert.trim()}` : textToInsert.trim()));
                      if (suggestedImage && !image) {
                        setImage(suggestedImage);
                      }
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Chèn dữ liệu 0đ (Thời tiết/Wiki/Tỷ giá)</span>
                </button>
              )}
            </div>

            {aiError && (
              <div className="text-xs text-rose-700 dark:text-rose-300 bg-rose-100/80 dark:bg-rose-950/60 px-3 py-2 rounded-lg">
                {aiError}
              </div>
            )}

            {aiResult && (
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-700 p-3 space-y-2 animate-pop-in">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {aiResult.headline}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {aiResult.body}
                </p>
                {aiResult.suggestedTasks?.length > 0 && (
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 pl-1">
                    {aiResult.suggestedTasks.map((t, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-indigo-600 font-bold">•</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="text-[11px] italic text-indigo-700 dark:text-indigo-300">
                  “{aiResult.funNote}”
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (aiResult.headline && !title.trim()) setTitle(aiResult.headline);
                      if (aiResult.body) setContent(aiResult.body);
                      if (aiResult.suggestedPriority) setPriority(aiResult.suggestedPriority);
                      if (aiResult.suggestedTasks?.length) {
                        setTasks((prev) => [
                          ...prev,
                          ...aiResult.suggestedTasks.map((text, idx) => ({
                            id: `ai_task_${Date.now()}_${idx}`,
                            text,
                            done: false,
                          })),
                        ]);
                      }
                      setAiResult(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Áp dụng toàn bộ vào ghi chú</span>
                  </button>
                  {aiResult.suggestedTasks?.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setTasks((prev) => [
                          ...prev,
                          ...aiResult.suggestedTasks.map((text, idx) => ({
                            id: `ai_task_${Date.now()}_${idx}`,
                            text,
                            done: false,
                          })),
                        ]);
                        setAiResult(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      + Chỉ thêm Task List
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Task List (Checklist) Builder */}
          <div className="rounded-xl p-3.5 bg-white/70 dark:bg-slate-900/45 border border-black/10 dark:border-white/10 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 flex items-center justify-between">
              <span>Danh sách công việc (Task List)</span>
              <span className="font-mono-num">
                {tasks.filter((t) => t.done).length}/{tasks.length}
              </span>
            </div>

            {tasks.length > 0 && (
              <ul className="space-y-1.5">
                {tasks.map((task) => (
                  <li key={task.id} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTasks((prev) =>
                          prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
                        )
                      }
                      className="cursor-pointer shrink-0"
                    >
                      {task.done ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                    <input
                      type="text"
                      value={task.text}
                      onChange={(e) =>
                        setTasks((prev) =>
                          prev.map((t) => (t.id === task.id ? { ...t, text: e.target.value } : t))
                        )
                      }
                      className={`flex-1 text-sm bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none py-0.5 ${
                        task.done ? 'line-through opacity-60' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setTasks((prev) => prev.filter((t) => t.id !== task.id))}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Xóa đầu việc"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTask();
                  }
                }}
                placeholder="Thêm việc cần làm rồi nhấn Enter..."
                className="flex-1 px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-800 border border-black/10 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={handleAddTask}
                className="px-3 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold flex items-center gap-1 hover:opacity-90 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm</span>
              </button>
            </div>
          </div>

          {/* Reminder & Collaborators Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Remind Me */}
            <div className="rounded-xl p-3.5 bg-white/70 dark:bg-slate-900/45 border border-black/10 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <BellRing className="w-3.5 h-3.5 text-amber-600" />
                  <span>Nhắc nhở (Remind me)</span>
                </label>
                {reminder && (
                  <button
                    type="button"
                    onClick={() => setReminder('')}
                    className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                  >
                    Xóa nhắc
                  </button>
                )}
              </div>
              <input
                type="datetime-local"
                value={reminder}
                onChange={(e) => setReminder(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-800 border border-black/10 dark:border-white/15 font-mono-num"
              />
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setQuickReminder(15)}
                  className="px-2 py-1 rounded-md bg-black/5 dark:bg-white/10 text-[11px] font-medium hover:bg-black/10 cursor-pointer"
                >
                  +15 phút
                </button>
                <button
                  type="button"
                  onClick={() => setQuickReminder('tonight')}
                  className="px-2 py-1 rounded-md bg-black/5 dark:bg-white/10 text-[11px] font-medium hover:bg-black/10 cursor-pointer"
                >
                  Tối nay 20:00
                </button>
                <button
                  type="button"
                  onClick={() => setQuickReminder('tomorrow')}
                  className="px-2 py-1 rounded-md bg-black/5 dark:bg-white/10 text-[11px] font-medium hover:bg-black/10 cursor-pointer"
                >
                  Sáng mai 09:00
                </button>
              </div>
            </div>

            {/* Collaborators */}
            <div className="rounded-xl p-3.5 bg-white/70 dark:bg-slate-900/45 border border-black/10 dark:border-white/10 space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                <span>Người cộng tác</span>
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={collabInput}
                  onChange={(e) => setCollabInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCollaborator();
                    }
                  }}
                  placeholder="Tên hoặc email đồng đội..."
                  className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-800 border border-black/10 dark:border-white/15 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCollaborator}
                  className="p-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                  title="Thêm người cộng tác"
                >
                  <UserPlus className="w-4 h-4" />
                </button>
              </div>
              {collaborators.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {collaborators.map((c) => (
                    <span
                      key={c.id}
                      className="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-black/10 dark:border-white/15 text-[11px] font-medium"
                    >
                      <span
                        className="w-4 h-4 rounded-full text-white flex items-center justify-center text-[9px] font-bold"
                        style={{ backgroundColor: c.color }}
                      >
                        {c.name.charAt(0).toUpperCase()}
                      </span>
                      <span>{c.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCollaborators((prev) => prev.filter((item) => item.id !== c.id))
                        }
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Background Palette + Image Picker */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Màu nền:
              </span>
              {BG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBgId(opt.id)}
                  title={opt.label}
                  className={`w-7 h-7 rounded-full border flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${opt.swatchClass}`}
                >
                  {bgId === opt.id && <Check className="w-4 h-4 text-slate-900" />}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowImagePanel(!showImagePanel)}
              className="px-3 py-1.5 rounded-lg bg-white/80 dark:bg-slate-800 border border-black/10 dark:border-white/15 text-xs font-semibold flex items-center gap-1.5 hover:bg-white cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-emerald-600" />
              <span>{image ? 'Đổi hình ảnh' : 'Thêm hình ảnh'}</span>
            </button>
          </div>

          {showImagePanel && (
            <div className="rounded-xl p-3.5 bg-white/85 dark:bg-slate-900/75 border border-black/10 dark:border-white/15 space-y-3 animate-pop-in">
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Tải ảnh từ máy</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <div className="flex-1 flex items-center gap-1.5 min-w-[200px]">
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Hoặc dán đường dẫn URL ảnh..."
                    className="flex-1 px-2.5 py-2 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (imageUrlInput.trim()) {
                        setImage(imageUrlInput.trim());
                        setImageUrlInput('');
                        setShowImagePanel(false);
                      }
                    }}
                    className="px-3 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Dùng URL
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Hoặc chọn ảnh minh họa có sẵn:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {GALLERY_IMAGES.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setImage(g.url);
                        setShowImagePanel(false);
                      }}
                      className="group relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 h-16 cursor-pointer"
                    >
                      <img
                        src={g.url}
                        alt={g.label}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-slate-950/65 text-white text-[10px] font-medium px-1.5 py-0.5 truncate">
                        {g.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-black/5 dark:border-white/10 bg-white/50 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onExportSingle(buildCurrentNote())}
            className="px-3 py-2 rounded-xl border border-black/10 dark:border-white/15 bg-white/80 dark:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 hover:bg-white cursor-pointer"
          >
            <FileCode2 className="w-4 h-4 text-blue-600" />
            <span>Xuất HTML ghi chú này</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              Lưu ghi chú
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
