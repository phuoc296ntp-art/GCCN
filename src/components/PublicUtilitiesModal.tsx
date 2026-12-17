import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarHeart,
  CloudSun,
  Coins,
  Droplets,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import { WEATHER_QUICK_CITIES } from '../data/lifestylePresets';
import { loadPublicSnapshot, savePublicSnapshot } from '../lib/storage';
import {
  BgOptionId,
  ExchangeRatesData,
  HolidaysResponseData,
  PriorityLevel,
  WeatherData,
  WikiSummaryData,
} from '../types/note';

export type PublicUtilityTab = 'weather' | 'wiki' | 'rates' | 'holidays';

export interface UtilityNoteDraft {
  title: string;
  content: string;
  emoji: string;
  bgId: BgOptionId;
  priority: PriorityLevel;
  tasks?: string[];
  image?: string | null;
}

interface PublicUtilitiesModalProps {
  isOpen: boolean;
  initialTab?: PublicUtilityTab;
  insertMode?: boolean;
  onClose: () => void;
  onCreateNoteFromDraft: (draft: UtilityNoteDraft) => void;
  onInsertIntoEditor?: (textToInsert: string, suggestedImage?: string | null) => void;
}

export const PublicUtilitiesModal: React.FC<PublicUtilitiesModalProps> = ({
  isOpen,
  initialTab = 'weather',
  insertMode = false,
  onClose,
  onCreateNoteFromDraft,
  onInsertIntoEditor,
}) => {
  const [tab, setTab] = useState<PublicUtilityTab>(initialTab);

  // Weather state
  const [cityQuery, setCityQuery] = useState('Hà Nội');
  const [weather, setWeather] = useState<WeatherData | null>(() => loadPublicSnapshot('weather'));
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Wiki state
  const [wikiQuery, setWikiQuery] = useState('Cà phê sữa đá');
  const [wiki, setWiki] = useState<WikiSummaryData | null>(() => loadPublicSnapshot('wiki'));
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState<string | null>(null);

  // Rates state
  const [rateBase, setRateBase] = useState('USD');
  const [rateAmount, setRateAmount] = useState('100');
  const [rates, setRates] = useState<ExchangeRatesData | null>(() => loadPublicSnapshot('rates'));
  const [ratesLoading, setRatesLoading] = useState(false);
  const [ratesError, setRatesError] = useState<string | null>(null);

  // Holidays & Quotes state
  const [holidaysData, setHolidaysData] = useState<HolidaysResponseData | null>(() =>
    loadPublicSnapshot('holidays')
  );
  const [holidaysLoading, setHolidaysLoading] = useState(false);
  const [holidaysError, setHolidaysError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const fetchWeather = async (targetCity = cityQuery) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await fetch(`/api/public/weather?city=${encodeURIComponent(targetCity)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không tải được dữ liệu thời tiết.');
      setWeather(data);
      savePublicSnapshot('weather', data);
    } catch (err: any) {
      setWeatherError(err?.message || 'Lỗi kết nối Open-Meteo.');
    } finally {
      setWeatherLoading(false);
    }
  };

  const fetchWiki = async (targetQuery = wikiQuery) => {
    if (!targetQuery.trim()) return;
    setWikiLoading(true);
    setWikiError(null);
    try {
      const res = await fetch(`/api/public/wiki?q=${encodeURIComponent(targetQuery.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không tìm thấy bài viết.');
      setWiki(data);
      savePublicSnapshot('wiki', data);
    } catch (err: any) {
      setWikiError(err?.message || 'Lỗi kết nối Wikipedia.');
    } finally {
      setWikiLoading(false);
    }
  };

  const fetchRates = async (base = rateBase, amt = rateAmount) => {
    setRatesLoading(true);
    setRatesError(null);
    try {
      const numeric = Math.max(1, Number(amt) || 100);
      const res = await fetch(
        `/api/public/rates?base=${encodeURIComponent(base)}&amount=${numeric}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không tải được tỷ giá.');
      setRates(data);
      savePublicSnapshot('rates', data);
    } catch (err: any) {
      setRatesError(err?.message || 'Lỗi kết nối Frankfurter API.');
    } finally {
      setRatesLoading(false);
    }
  };

  const fetchHolidays = async () => {
    setHolidaysLoading(true);
    setHolidaysError(null);
    try {
      const res = await fetch('/api/public/holidays');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không tải được lịch ngày lễ.');
      setHolidaysData(data);
      savePublicSnapshot('holidays', data);
    } catch (err: any) {
      setHolidaysError(err?.message || 'Lỗi kết nối Nager.Date.');
    } finally {
      setHolidaysLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    if (tab === 'weather' && !weather) fetchWeather();
    if (tab === 'wiki' && !wiki) fetchWiki();
    if (tab === 'rates' && !rates) fetchRates();
    if (tab === 'holidays' && !holidaysData) fetchHolidays();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, tab]);

  if (!isOpen) return null;

  const tabs: Array<{ id: PublicUtilityTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'weather', label: 'Thời tiết', icon: CloudSun },
    { id: 'wiki', label: 'Wikipedia', icon: BookOpen },
    { id: 'rates', label: 'Tỷ giá 0đ', icon: Coins },
    { id: 'holidays', label: 'Lễ VN & Câu chúc', icon: CalendarHeart },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131c31] text-slate-900 dark:text-slate-100 shadow-2xl animate-pop-in overflow-hidden flex flex-col max-h-[88vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-teal-600 to-emerald-600 text-white">
          <div>
            <h2 className="text-base font-bold">Tiện Ích Dữ Liệu Sống (4 API Miễn Phí 0đ)</h2>
            <p className="text-xs text-emerald-100">
              Không cần API key · Hoạt động bền vững · Chèn nhanh vào ghi chú
            </p>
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

        {/* Navigation Tabs */}
        <div className="px-4 pt-3 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto bg-slate-50 dark:bg-slate-900/50">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* WEATHER TAB */}
          {tab === 'weather' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchWeather(cityQuery)}
                  placeholder="Nhập tên thành phố (VD: Hà Nội, Đà Lạt, Tokyo)..."
                  className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  disabled={weatherLoading}
                  onClick={() => fetchWeather(cityQuery)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {weatherLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  <span>Xem thời tiết</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {WEATHER_QUICK_CITIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCityQuery(c);
                      fetchWeather(c);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-xs font-medium cursor-pointer"
                  >
                    {c}
                  </button>
                ))}
              </div>

              {weatherError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {weatherError}
                </div>
              )}

              {weather && (
                <div className="rounded-2xl p-5 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                        {weather.source}
                      </div>
                      <h3 className="text-xl font-bold mt-0.5">
                        {weather.emoji} {weather.city}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{weather.condition}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-num text-3xl font-extrabold text-sky-700 dark:text-sky-300">
                        {weather.temperature}°C
                      </div>
                      <div className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                        Cảm giác như {weather.feelsLike}°C
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/50 border border-black/5 flex items-center gap-2">
                      <Thermometer className="w-4 h-4 text-amber-500" />
                      <span className="font-mono-num font-semibold">{weather.temperature}°C</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/50 border border-black/5 flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-sky-500" />
                      <span className="font-mono-num font-semibold">Ẩm {weather.humidity}%</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/50 border border-black/5 flex items-center gap-2">
                      <Wind className="w-4 h-4 text-teal-500" />
                      <span className="font-mono-num font-semibold">{weather.windSpeed} km/h</span>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200 bg-white/70 dark:bg-slate-900/50 p-3 rounded-xl">
                    💡 {weather.lifestyleTip}
                  </p>

                  <div className="flex flex-wrap gap-2 justify-end">
                    {insertMode && onInsertIntoEditor && (
                      <button
                        type="button"
                        onClick={() => {
                          onInsertIntoEditor(
                            `\n${weather.emoji} Thời tiết ${weather.city}: ${weather.temperature}°C (${weather.condition}, ẩm ${weather.humidity}%).\nGợi ý: ${weather.lifestyleTip}`
                          );
                          onClose();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Chèn vào ghi chú đang mở
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onCreateNoteFromDraft({
                          title: `Thời tiết ${weather.city}: ${weather.temperature}°C`,
                          content: `${weather.condition} · Cảm giác ${weather.feelsLike}°C · Độ ẩm ${weather.humidity}% · Gió ${weather.windSpeed} km/h.\n\n${weather.lifestyleTip}`,
                          emoji: weather.emoji,
                          bgId: 'sky',
                          priority: 'normal',
                          tasks: [
                            'Kiểm tra áo khoác / ô dù trước khi ra đường',
                            'Uống đủ nước phù hợp nhiệt độ hôm nay',
                          ],
                        });
                        onClose();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tạo ghi chú mới</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* WIKIPEDIA TAB */}
          {tab === 'wiki' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={wikiQuery}
                  onChange={(e) => setWikiQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchWiki(wikiQuery)}
                  placeholder="Tra cứu món ăn, thức uống, kiến thức trên Wikipedia..."
                  className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  disabled={wikiLoading}
                  onClick={() => fetchWiki(wikiQuery)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {wikiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  <span>Tra cứu</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['Cà phê sữa đá', 'Phở', 'Bánh mì Việt Nam', 'Trà đạo', 'Python (ngôn ngữ lập trình)'].map(
                  (topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        setWikiQuery(topic);
                        fetchWiki(topic);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-xs font-medium cursor-pointer"
                    >
                      {topic}
                    </button>
                  )
                )}
              </div>

              {wikiError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {wikiError}
                </div>
              )}

              {wiki && (
                <div className="rounded-2xl p-5 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-3">
                  <div className="flex gap-4 items-start">
                    {wiki.thumbnail && (
                      <img
                        src={wiki.thumbnail}
                        alt={wiki.title}
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-xl object-cover shrink-0 border border-black/10"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        {wiki.source}
                      </div>
                      <h3 className="text-lg font-bold">{wiki.title}</h3>
                      {wiki.description && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {wiki.description}
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {wiki.extract}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <a
                      href={wiki.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                    >
                      <span>Đọc bài đầy đủ</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <div className="flex flex-wrap gap-2">
                      {insertMode && onInsertIntoEditor && (
                        <button
                          type="button"
                          onClick={() => {
                            onInsertIntoEditor(
                              `\n📚 ${wiki.title}: ${wiki.extract}`,
                              wiki.thumbnail
                            );
                            onClose();
                          }}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Chèn vào ghi chú
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onCreateNoteFromDraft({
                            title: `Kiến thức: ${wiki.title}`,
                            content: `${wiki.extract}\n\nNguồn: ${wiki.url}`,
                            emoji: '📚',
                            bgId: 'lemon',
                            priority: 'chill',
                            image: wiki.thumbnail,
                          });
                          onClose();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tạo ghi chú mới</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* EXCHANGE RATES TAB */}
          {tab === 'rates' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={rateAmount}
                  onChange={(e) => setRateAmount(e.target.value)}
                  className="w-28 px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono-num"
                />
                <select
                  value={rateBase}
                  onChange={(e) => {
                    setRateBase(e.target.value);
                    fetchRates(e.target.value, rateAmount);
                  }}
                  className="px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-semibold cursor-pointer"
                >
                  {['USD', 'EUR', 'JPY', 'KRW', 'GBP', 'SGD', 'THB', 'AUD'].map((cur) => (
                    <option key={cur} value={cur}>
                      {cur}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={ratesLoading}
                  onClick={() => fetchRates(rateBase, rateAmount)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {ratesLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  <span>Quy đổi ngay</span>
                </button>
              </div>

              {ratesError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {ratesError}
                </div>
              )}

              {rates && (
                <div className="rounded-2xl p-5 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        {rates.source} · Cập nhật: {rates.date}
                      </div>
                      <h3 className="text-lg font-bold font-mono-num">
                        {rates.amount.toLocaleString('vi-VN')} {rates.base}
                      </h3>
                    </div>
                    {rates.vndAmount && (
                      <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 font-mono-num text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                        ≈ {rates.vndAmount.toLocaleString('vi-VN')} VND
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.entries(rates.rates).map(([code, val]) => (
                      <div
                        key={code}
                        className="p-2.5 rounded-xl bg-white/85 dark:bg-slate-900/60 border border-black/5 flex items-center justify-between text-xs"
                      >
                        <span className="font-bold text-slate-600 dark:text-slate-300">{code}</span>
                        <span className="font-mono-num font-bold">
                          {Number(val).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2 justify-end">
                    {insertMode && onInsertIntoEditor && (
                      <button
                        type="button"
                        onClick={() => {
                          const summary = Object.entries(rates.rates)
                            .slice(0, 4)
                            .map(([k, v]) => `${k}: ${Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}`)
                            .join(' | ');
                          onInsertIntoEditor(
                            `\n💱 Quy đổi ${rates.amount} ${rates.base}${rates.vndAmount ? ` ≈ ${rates.vndAmount.toLocaleString('vi-VN')} VND` : ''} (${summary})`
                          );
                          onClose();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Chèn vào ghi chú
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const lines = Object.entries(rates.rates).map(
                          ([k, v]) => `• ${k}: ${Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}`
                        );
                        onCreateNoteFromDraft({
                          title: `Bảng tỷ giá ${rates.amount} ${rates.base} (${rates.date})`,
                          content: `${rates.vndAmount ? `Quy đổi tham khảo: ≈ ${rates.vndAmount.toLocaleString('vi-VN')} VND\n\n` : ''}${lines.join('\n')}`,
                          emoji: '💸',
                          bgId: 'mint',
                          priority: 'normal',
                          tasks: ['Cập nhật ngân sách chi tiêu tháng này'],
                        });
                        onClose();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tạo ghi chú chi tiêu</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* HOLIDAYS & QUOTES TAB */}
          {tab === 'holidays' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Nguồn: Nager.Date Việt Nam & Bộ câu chúc vui nhộn
                </span>
                <button
                  type="button"
                  disabled={holidaysLoading}
                  onClick={fetchHolidays}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {holidaysLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>Đổi câu chúc & làm mới</span>
                </button>
              </div>

              {holidaysError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {holidaysError}
                </div>
              )}

              {holidaysData && (
                <div className="space-y-4">
                  {/* Quote card */}
                  <div className="rounded-2xl p-4 bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800/70 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" />
                        <span>{holidaysData.quote.tag}</span>
                      </span>
                      <div className="flex gap-2">
                        {insertMode && onInsertIntoEditor && (
                          <button
                            type="button"
                            onClick={() => {
                              onInsertIntoEditor(`\n✨ "${holidaysData.quote.quote}"`);
                              onClose();
                            }}
                            className="text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                          >
                            Chèn câu chúc
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onCreateNoteFromDraft({
                              title: `Câu nói truyền cảm hứng (${holidaysData.quote.tag})`,
                              content: holidaysData.quote.quote,
                              emoji: '🌈',
                              bgId: 'lavender',
                              priority: 'chill',
                            });
                            onClose();
                          }}
                          className="text-xs font-bold text-violet-700 dark:text-violet-300 hover:underline cursor-pointer"
                        >
                          + Lưu thành ghi chú
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-semibold italic text-slate-800 dark:text-slate-100">
                      “{holidaysData.quote.quote}”
                    </p>
                  </div>

                  {/* Holidays list */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Ngày lễ Việt Nam sắp tới
                    </div>
                    <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                      {holidaysData.holidays.map((h) => (
                        <div
                          key={`${h.date}-${h.name}`}
                          className="px-4 py-3 flex items-center justify-between gap-3 bg-white dark:bg-slate-900/50"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-bold truncate">{h.localName}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                              {new Date(h.date).toLocaleDateString('vi-VN', {
                                weekday: 'long',
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                              })}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300">
                              Còn {h.daysLeft} ngày
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onCreateNoteFromDraft({
                                  title: `Kế hoạch nghỉ lễ: ${h.localName}`,
                                  content: `Ngày ${new Date(h.date).toLocaleDateString('vi-VN')} (còn ${h.daysLeft} ngày nữa!). Lên lịch đi chơi, ăn uống hoặc về thăm gia đình.`,
                                  emoji: '🎉',
                                  bgId: 'coral',
                                  priority: 'important',
                                  tasks: [
                                    'Lên lịch tụ tập bạn bè / gia đình',
                                    'Đặt vé hoặc đặt bàn quán ngon sớm',
                                  ],
                                });
                                onClose();
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                            >
                              + Lên lịch
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
