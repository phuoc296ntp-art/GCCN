import React from 'react';
import { Bot, CheckCircle2, Loader2, RefreshCw, Sparkles, X } from 'lucide-react';

export interface BoardInsightsData {
  greeting: string;
  topFocusTitle: string;
  actionPlan: string[];
  motivationQuote: string;
}

interface AiInsightsModalProps {
  isOpen: boolean;
  loading: boolean;
  error: string | null;
  data: BoardInsightsData | null;
  onClose: () => void;
  onRefresh: () => void;
}

export const AiInsightsModal: React.FC<AiInsightsModalProps> = ({
  isOpen,
  loading,
  error,
  data,
  onClose,
  onRefresh,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131c31] text-slate-900 dark:text-slate-100 shadow-2xl animate-pop-in overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-600 to-blue-600 text-white">
          <div className="flex items-center gap-2.5">
            <Bot className="w-6 h-6 animate-float-gentle" />
            <div>
              <h2 className="text-base font-bold">Trợ lý AI Siêu Cấp Gemini</h2>
              <p className="text-xs text-indigo-100">Phân tích bảng ghi chú & gợi ý kế hoạch hôm nay</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {loading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <p className="text-sm font-medium">
                Gemini đang đọc lướt toàn bộ ghi chú của bạn để lên kế hoạch...
              </p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 space-y-3">
              <p>{error}</p>
              <button
                type="button"
                onClick={onRefresh}
                className="px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Thử phân tích lại
              </button>
            </div>
          ) : data ? (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-medium">
                {data.greeting}
              </p>

              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70">
                <div className="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Tâm điểm cần xử lý ngay</span>
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-white">
                  {data.topFocusTitle}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  3 bước hành động gợi ý
                </div>
                <ul className="space-y-2">
                  {data.actionPlan.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 text-xs italic text-indigo-800 dark:text-indigo-200">
                “{data.motivationQuote}”
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onRefresh}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Phân tích lại</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Triển khai ngay!
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
