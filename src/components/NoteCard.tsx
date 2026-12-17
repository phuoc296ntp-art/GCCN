import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BellRing,
  Check,
  CheckSquare,
  FileCode2,
  GripVertical,
  ImageOff,
  Palette,
  Pin,
  Sparkles,
  Square,
  Trash2,
  Users,
} from 'lucide-react';
import { BG_OPTIONS, PRIORITY_META } from '../data/constants';
import { BgOptionId, NoteItem } from '../types/note';

interface NoteCardProps {
  note: NoteItem;
  viewMode: 'grid' | 'list';
  canReorder: boolean;
  isFirst: boolean;
  isLast: boolean;
  isDragging: boolean;
  isDragOver: boolean;
  onOpenEdit: (note: NoteItem) => void;
  onOpenAiAssist: (note: NoteItem) => void;
  onTogglePin: (id: string) => void;
  onToggleTask: (noteId: string, taskId: string) => void;
  onChangeBg: (noteId: string, bgId: BgOptionId) => void;
  onMoveNote: (noteId: string, direction: 'up' | 'down') => void;
  onExportSingle: (note: NoteItem) => void;
  onRequestDelete: (note: NoteItem) => void;
  onDragStart: (e: React.DragEvent, noteId: string) => void;
  onDragOver: (e: React.DragEvent, noteId: string) => void;
  onDrop: (e: React.DragEvent, noteId: string) => void;
  onDragEnd: () => void;
}

function formatReminder(iso: string): { label: string; overdue: boolean } {
  const target = new Date(iso).getTime();
  const now = Date.now();
  const overdue = target < now;
  const label = new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  return { label, overdue };
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  viewMode,
  canReorder,
  isFirst,
  isLast,
  isDragging,
  isDragOver,
  onOpenEdit,
  onOpenAiAssist,
  onTogglePin,
  onToggleTask,
  onChangeBg,
  onMoveNote,
  onExportSingle,
  onRequestDelete,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}) => {
  const [showBgPicker, setShowBgPicker] = useState(false);
  const [imgError, setImgError] = useState(false);

  const bgMeta = BG_OPTIONS.find((b) => b.id === note.bgId) ?? BG_OPTIONS[0];
  const priorityMeta = PRIORITY_META[note.priority];
  const totalTasks = note.tasks.length;
  const doneTasks = note.tasks.filter((t) => t.done).length;
  const progressPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const reminderInfo = note.reminder ? formatReminder(note.reminder) : null;

  return (
    <article
      draggable={canReorder}
      onDragStart={(e) => onDragStart(e, note.id)}
      onDragOver={(e) => onDragOver(e, note.id)}
      onDrop={(e) => onDrop(e, note.id)}
      onDragEnd={onDragEnd}
      onClick={() => onOpenEdit(note)}
      className={`group relative rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-visible ${
        bgMeta.cardClass
      } ${bgMeta.borderClass} ${
        isDragging ? 'opacity-50 scale-[0.98]' : 'hover:-translate-y-0.5 hover:shadow-lg'
      } ${isDragOver ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900' : ''} ${
        viewMode === 'list' ? 'w-full' : ''
      }`}
    >
      <div>
        {/* Cover Image */}
        {note.image && (
          <div className="relative w-full h-40 overflow-hidden rounded-t-[15px] border-b border-black/5 dark:border-white/10 bg-slate-100 dark:bg-slate-800">
            {!imgError ? (
              <img
                src={note.image}
                alt={note.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900">
                <ImageOff className="w-6 h-6" />
                <span className="text-xs font-medium">{note.title}</span>
              </div>
            )}
          </div>
        )}

        <div className="p-4 sm:p-5 space-y-3">
          {/* Top Metadata + Pin Row (Clean unboxed metadata, no pill sandwiches) */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs font-semibold min-w-0">
              <span className={`${priorityMeta.textClass} inline-flex items-center gap-1`}>
                <span aria-hidden="true">{priorityMeta.emoji}</span>
                <span>{priorityMeta.label}</span>
              </span>
              {reminderInfo && (
                <>
                  <span className="text-slate-400" aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono-num ${
                      reminderInfo.overdue
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                    title={reminderInfo.overdue ? 'Lời nhắc đã đến hạn' : 'Lời nhắc sắp tới'}
                  >
                    <BellRing className="w-3.5 h-3.5 shrink-0" />
                    <span>{reminderInfo.label}</span>
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {canReorder && (
                <span
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-grab active:cursor-grabbing"
                  title="Kéo thả để đổi vị trí"
                  onClick={(e) => e.stopPropagation()}
                >
                  <GripVertical className="w-4 h-4" />
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePin(note.id);
                }}
                className={`p-1.5 rounded-full transition-all animate-wiggle-hover cursor-pointer ${
                  note.pinned
                    ? 'bg-slate-900 text-amber-300 dark:bg-amber-400 dark:text-slate-950 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10'
                }`}
                title={note.pinned ? 'Bỏ ghim ghi chú' : 'Ghim ghi chú lên đầu'}
                aria-label={note.pinned ? 'Bỏ ghim' : 'Ghim lên đầu'}
              >
                <Pin className={`w-3.5 h-3.5 icon-animated ${note.pinned ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Title with animated playful emoji */}
          <h3 className="text-[17px] font-bold leading-snug text-slate-900 dark:text-slate-50 flex items-start gap-2">
            <span
              className="inline-block text-xl leading-none mt-0.5 transition-transform duration-200 group-hover:scale-125 group-hover:-rotate-12 shrink-0"
              aria-hidden="true"
            >
              {note.emoji}
            </span>
            <span className="break-words">{note.title || 'Ghi chú chưa đặt tên'}</span>
          </h3>

          {/* Body Content */}
          {note.content && (
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 line-clamp-4 whitespace-pre-line">
              {note.content}
            </p>
          )}

          {/* Checklist / Task List with live progress */}
          {totalTasks > 0 && (
            <div
              className="rounded-xl p-3 bg-white/65 dark:bg-slate-900/45 border border-black/5 dark:border-white/10 space-y-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                <span>Tiến độ việc cần làm</span>
                <span className="font-mono-num text-emerald-700 dark:text-emerald-400">
                  {doneTasks}/{totalTasks} ({progressPct}%)
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-400 rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <ul className="space-y-1.5 pt-0.5">
                {note.tasks.slice(0, 4).map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => onToggleTask(note.id, task.id)}
                      className="w-full flex items-start gap-2 text-left text-[13px] text-slate-800 dark:text-slate-200 hover:opacity-80 cursor-pointer"
                    >
                      {task.done ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <span className={task.done ? 'line-through opacity-60' : ''}>
                        {task.text}
                      </span>
                    </button>
                  </li>
                ))}
                {note.tasks.length > 4 && (
                  <li className="text-[11px] font-medium text-slate-500 dark:text-slate-400 pl-6">
                    +{note.tasks.length - 4} đầu việc khác (nhấn để xem hết)
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Collaborators */}
          {note.collaborators.length > 0 && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <Users className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                <div className="flex -space-x-1.5 overflow-hidden">
                  {note.collaborators.slice(0, 4).map((collab) => (
                    <span
                      key={collab.id}
                      style={{ backgroundColor: collab.color }}
                      title={`${collab.name} (${collab.email})`}
                      className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-bold text-white ring-2 ring-white dark:ring-slate-900"
                    >
                      {collab.name.trim().charAt(0).toUpperCase()}
                    </span>
                  ))}
                </div>
                <span className="text-xs text-slate-600 dark:text-slate-300 truncate">
                  {note.collaborators.map((c) => c.name.split(' ')[0]).join(', ')}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Interactive Toolbar */}
      <div
        className="px-3 py-2 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-1 bg-black/[0.02] dark:bg-white/[0.02] rounded-b-[15px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-0.5 relative">
          {/* Background Color Switcher */}
          <button
            type="button"
            onClick={() => setShowBgPicker(!showBgPicker)}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer animate-wiggle-hover"
            title="Đổi màu nền ghi chú"
            aria-label="Đổi màu nền"
          >
            <Palette className="w-4 h-4 icon-animated" />
          </button>

          {showBgPicker && (
            <div className="absolute bottom-full left-0 mb-2 z-30 p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl flex items-center gap-1.5 animate-pop-in">
              {BG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onChangeBg(note.id, opt.id);
                    setShowBgPicker(false);
                  }}
                  title={opt.label}
                  className={`w-6 h-6 rounded-full border flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${opt.swatchClass}`}
                >
                  {note.bgId === opt.id && <Check className="w-3.5 h-3.5 text-slate-900" />}
                </button>
              ))}
            </div>
          )}

          {/* AI Assist Button */}
          <button
            type="button"
            onClick={() => onOpenAiAssist(note)}
            className="p-2 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer animate-wiggle-hover"
            title="Gợi ý thông minh bằng AI Gemini"
            aria-label="Gợi ý AI"
          >
            <Sparkles className="w-4 h-4 icon-animated" />
          </button>

          {/* Export Single HTML */}
          <button
            type="button"
            onClick={() => onExportSingle(note)}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Xuất ghi chú này ra HTML"
            aria-label="Xuất HTML"
          >
            <FileCode2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-0.5">
          {canReorder && (
            <>
              <button
                type="button"
                disabled={isFirst}
                onClick={() => onMoveNote(note.id, 'up')}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                title="Đẩy lên trước"
                aria-label="Đẩy lên trước"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={isLast}
                onClick={() => onMoveNote(note.id, 'down')}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                title="Đẩy xuống sau"
                aria-label="Đẩy xuống sau"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => onRequestDelete(note)}
            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
            title="Xóa ghi chú"
            aria-label="Xóa ghi chú"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};
