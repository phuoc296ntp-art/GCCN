import React, { useState } from 'react';
import {
  CheckSquare,
  CloudSun,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { LIFESTYLE_PRESET_GROUPS } from '../data/lifestylePresets';
import { LifestyleCategory } from '../types/note';

interface LifestyleBarProps {
  quickText: string;
  onChangeQuickText: (val: string) => void;
  onQuickAdd: () => void;
  onOpenChecklistModal: () => void;
  onOpenImageModal: () => void;
  onGenerateLifestyleAi: (category: LifestyleCategory, prompt: string, includeWeather: boolean) => Promise<void>;
  isLoading: boolean;
}

export const LifestyleBar: React.FC<LifestyleBarProps> = ({
  quickText,
  onChangeQuickText,
  onQuickAdd,
  onOpenChecklistModal,
  onOpenImageModal,
  onGenerateLifestyleAi,
  isLoading,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<LifestyleCategory>('food');
  const [includeWeather, setIncludeWeather] = useState(true);

  const activeGroup =
    LIFESTYLE_PRESET_GROUPS.find((g) => g.id === selectedCategory) ?? LIFESTYLE_PRESET_GROUPS[0];

  const handleTriggerAi = (overridePrompt?: string) => {
    const target = (overridePrompt ?? quickText).trim();
    if (!target) return;
    onGenerateLifestyleAi(selectedCategory, target, includeWeather);
  };

  return (
    <section className="max-w-3xl mx-auto space-y-2.5">
      {/* Category Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {LIFESTYLE_PRESET_GROUPS.map((group) => {
            const active = selectedCategory === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => setSelectedCategory(group.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-blue-600 shadow-xs'
                    : 'bg-[var(--app-surface)] border border-[var(--app-border)] text-slate-600 dark:text-slate-300 hover:bg-[var(--app-surface-muted)]'
                }`}
              >
                <span aria-hidden="true">{group.emoji}</span>
                <span>{group.label}</span>
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeWeather}
            onChange={(e) => setIncludeWeather(e.target.checked)}
            className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5"
          />
          <CloudSun className="w-3.5 h-3.5 text-sky-500" />
          <span>Gợi ý theo thời tiết</span>
        </label>
      </div>

      {/* Main Input Bar */}
      <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-sm p-2 pl-4 flex flex-wrap sm:flex-nowrap items-center gap-2 focus-within:ring-2 focus-within:ring-blue-500 transition-shadow">
        <input
          type="text"
          value={quickText}
          onChange={(e) => onChangeQuickText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onQuickAdd();
            }
          }}
          placeholder={activeGroup.placeholder}
          className="flex-1 min-w-[200px] py-2 text-sm bg-transparent focus:outline-none"
        />

        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          <button
            type="button"
            disabled={isLoading || !quickText.trim()}
            onClick={() => handleTriggerAi()}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
            title="Tạo ghi chú tự động bằng Gemini Flash miễn phí"
          >
            {isLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Wand2 className="w-3.5 h-3.5" />
            )}
            <span>Tạo AI (0đ)</span>
          </button>

          <button
            type="button"
            onClick={onOpenChecklistModal}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-[var(--app-surface-muted)] cursor-pointer"
            title="Tạo ghi chú có Task List"
            aria-label="Tạo Task List"
          >
            <CheckSquare className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenImageModal}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-[var(--app-surface-muted)] cursor-pointer"
            title="Tạo ghi chú kèm hình ảnh"
            aria-label="Thêm hình ảnh"
          >
            <ImageIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Clickable Preset Prompt Chips */}
      <div className="flex items-center gap-1.5 flex-wrap px-1">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 mr-1">
          <Sparkles className="w-3 h-3 text-indigo-500" />
          <span>Mẫu gợi ý nhanh:</span>
        </span>
        {activeGroup.quickPrompts.map((presetPrompt) => (
          <button
            key={presetPrompt}
            type="button"
            disabled={isLoading}
            onClick={() => {
              onChangeQuickText(presetPrompt);
              handleTriggerAi(presetPrompt);
            }}
            className="px-2.5 py-1 rounded-lg bg-[var(--app-surface)] border border-[var(--app-border)] hover:border-indigo-400 dark:hover:border-indigo-500 text-[11px] font-medium text-slate-700 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50"
          >
            {presetPrompt}
          </button>
        ))}
      </div>
    </section>
  );
};
