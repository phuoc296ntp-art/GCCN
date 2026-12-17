import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '4mb' }));

const PORT = Number(process.env.PORT || 3000);

// ---------------------------------------------------------------------------
// In-memory TTL Cache for Free-Tier Sustainability (AI + Public APIs)
// ---------------------------------------------------------------------------
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const serverCache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = serverCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    serverCache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCached<T>(key: string, value: T, ttlMs: number): void {
  if (serverCache.size > 250) {
    const firstKey = serverCache.keys().next().value;
    if (firstKey) serverCache.delete(firstKey);
  }
  serverCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

// ---------------------------------------------------------------------------
// Gemini Free-Tier Resilient Client (Primary: Flash, Fallback: Flash Lite)
// ---------------------------------------------------------------------------
const FREE_MODELS = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'] as const;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY chưa được cấu hình trên máy chủ.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getFriendlyAiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('GEMINI_API_KEY')) {
    return {
      status: 400,
      message: 'Khóa Gemini API chưa hợp lệ hoặc chưa được thiết lập trong Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Hệ thống Gemini miễn phí đang tạm quá tải. Vui lòng thử lại sau ít phút.',
    };
  }
  return {
    status: 500,
    message: raw || 'Không thể kết nối tới Gemini AI lúc này.',
  };
}

async function runResilientFreeJsonInteraction<T extends Record<string, unknown>>(params: {
  cacheKey?: string;
  cacheTtlMs?: number;
  systemInstruction: string;
  input: string;
  schema: Record<string, unknown>;
}): Promise<T & { _meta: { modelUsed: string; cached: boolean } }> {
  if (params.cacheKey) {
    const hit = getCached<T & { _meta: { modelUsed: string; cached: boolean } }>(params.cacheKey);
    if (hit) {
      return { ...hit, _meta: { ...hit._meta, cached: true } };
    }
  }

  const ai = getGeminiClient();
  let lastError: unknown = null;

  for (const modelName of FREE_MODELS) {
    try {
      const interaction = await ai.interactions.create({
        model: modelName,
        system_instruction: params.systemInstruction,
        input: params.input,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: params.schema,
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || '{}') as T;
      const result = {
        ...parsed,
        _meta: {
          modelUsed: modelName === 'gemini-4-hydrogen' ? 'Gemini 4 Flash (Miễn phí)' : 'Gemini Flash Lite (Dự phòng)',
          cached: false,
        },
      };

      if (params.cacheKey) {
        setCached(params.cacheKey, result, params.cacheTtlMs ?? 15 * 60 * 1000);
      }
      return result;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isKeyError = msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED');
      if (isKeyError) break;
      // Otherwise continue to fallback free model
    }
  }

  throw lastError;
}

// ---------------------------------------------------------------------------
// AI Routes
// ---------------------------------------------------------------------------
app.post('/api/ai/quick-draft', async (req, res) => {
  try {
    const prompt = String(req.body?.prompt ?? '').trim();
    if (!prompt) {
      return res.status(400).json({ error: 'Vui lòng nhập ý tưởng để AI hỗ trợ viết ghi chú.' });
    }

    const result = await runResilientFreeJsonInteraction({
      cacheKey: `quick-draft:${prompt.toLowerCase()}`,
      systemInstruction:
        'Bạn là trợ lý ghi chú thông minh, hài hước và năng động cho ứng dụng "Sổ Tay Vui Nhộn". ' +
        'Hãy viết hoàn toàn bằng tiếng Việt tự nhiên, gần gũi, vui nhộn nhưng rõ ràng và thực tế. ' +
        'Luôn trả về JSON đúng schema được yêu cầu.',
      input: `Hãy biến ý tưởng sau thành một ghi chú hoàn chỉnh kèm danh sách việc cần làm: "${prompt}"`,
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Tiêu đề ghi chú ngắn gọn, thu hút.' },
          content: { type: 'string', description: 'Nội dung ghi chú súc tích, vui tươi (2-4 câu).' },
          tasks: {
            type: 'array',
            items: { type: 'string' },
            description: 'Danh sách 3 đến 5 đầu việc cụ thể để thực hiện.',
          },
          priority: {
            type: 'string',
            enum: ['urgent', 'important', 'normal', 'chill'],
          },
          bgId: {
            type: 'string',
            enum: ['cream', 'sky', 'mint', 'lavender', 'coral', 'lemon', 'ocean', 'sunset'],
          },
          aiTip: {
            type: 'string',
            description: 'Một câu nhận xét hoặc lời khuyên hài hước ngắn gọn (1 câu).',
          },
        },
        required: ['title', 'content', 'tasks', 'priority', 'bgId', 'aiTip'],
      },
    });

    return res.json(result);
  } catch (err) {
    const info = getFriendlyAiError(err);
    return res.status(info.status).json({ error: info.message });
  }
});

app.post('/api/ai/lifestyle-note', async (req, res) => {
  try {
    const category = String(req.body?.category ?? 'food') as 'food' | 'drink' | 'routine' | 'custom';
    const prompt = String(req.body?.prompt ?? '').trim();
    const weatherText = String(req.body?.weatherContext ?? '').trim();

    if (!prompt) {
      return res.status(400).json({ error: 'Vui lòng nhập hoặc chọn một mẫu gợi ý.' });
    }

    const categoryGuide: Record<string, string> = {
      food: 'Chủ đề ĐỒ ĂN & THỰC ĐƠN: Gợi ý thực đơn ngon miệng, nguyên liệu đi chợ rõ ràng hoặc mẹo ăn uống lành mạnh, tính toán khẩu phần hợp lý.',
      drink: 'Chủ đề NƯỚC UỐNG & HYDRATION: Gợi ý công thức đồ uống thơm ngon, ít đường, hoặc lịch nhắc nhở uống nước/detox đúng giờ trong ngày.',
      routine: 'Chủ đề THỜI GIAN SINH HOẠT: Lập khung giờ sinh hoạt khoa học (sáng/trưa/tối), nghỉ ngơi, vận động, giãn cơ hợp lý kèm mốc giờ cụ thể.',
      custom: 'Chủ đề TỰ DO: Biến ý tưởng thành ghi chú thực tế, sinh động và dễ áp dụng ngay.',
    };

    const weatherPart = weatherText
      ? `\nNgữ cảnh thời tiết thực tế hiện tại: ${weatherText}. Hãy khéo léo lồng ghép lời khuyên phù hợp với thời tiết này.`
      : '';

    const result = await runResilientFreeJsonInteraction({
      cacheKey: `lifestyle:${category}:${prompt.toLowerCase()}:${weatherText.toLowerCase()}`,
      systemInstruction:
        'Bạn là chuyên gia lối sống vui nhộn của "Sổ Tay Vui Nhộn". ' +
        'Viết tiếng Việt tự nhiên, sôi động, thực tế. Luôn trả về JSON hợp lệ theo schema.',
      input:
        `${categoryGuide[category] || categoryGuide.custom}\n` +
        `Yêu cầu của người dùng: "${prompt}"${weatherPart}`,
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Tiêu đề ghi chú hấp dẫn, ngắn gọn.' },
          emoji: { type: 'string', description: '1 emoji phù hợp nhất với chủ đề.' },
          content: { type: 'string', description: 'Nội dung chi tiết 2-4 câu, vui tươi, dễ áp dụng.' },
          tasks: {
            type: 'array',
            items: { type: 'string' },
            description: 'Danh sách 4 đến 6 đầu việc (nguyên liệu, các bước pha chế, hoặc các khung giờ sinh hoạt).',
          },
          priority: {
            type: 'string',
            enum: ['urgent', 'important', 'normal', 'chill'],
          },
          bgId: {
            type: 'string',
            enum: ['cream', 'sky', 'mint', 'lavender', 'coral', 'lemon', 'ocean', 'sunset'],
          },
          suggestedReminderOffsetMinutes: {
            type: 'integer',
            description: 'Số phút từ bây giờ nên đặt nhắc nhở (ví dụ 30, 60, 120, 480; dùng 0 nếu không cần nhắc).',
          },
          aiTip: {
            type: 'string',
            description: 'Một mẹo nhỏ hài hước giúp người dùng duy trì thói quen.',
          },
        },
        required: [
          'title',
          'emoji',
          'content',
          'tasks',
          'priority',
          'bgId',
          'suggestedReminderOffsetMinutes',
          'aiTip',
        ],
      },
    });

    return res.json(result);
  } catch (err) {
    const info = getFriendlyAiError(err);
    return res.status(info.status).json({ error: info.message });
  }
});

app.post('/api/ai/note-assist', async (req, res) => {
  try {
    const { title = '', content = '', tasks = [], action = 'summarize' } = req.body ?? {};
    const taskListText =
      Array.isArray(tasks) && tasks.length > 0
        ? tasks.map((t: { text?: string; done?: boolean }) => `- [${t.done ? 'x' : ' '}] ${t.text ?? ''}`).join('\n')
        : '(Chưa có checklist)';

    const actionPrompts: Record<string, string> = {
      summarize: 'Tóm tắt ngắn gọn nội dung ghi chú thành 2-3 ý chính dễ nhớ và đề xuất bước tiếp theo.',
      'generate-tasks': 'Phân tích ghi chú và tạo thêm 3-5 đầu việc (task list) cụ thể, rõ ràng, có thể tick hoàn thành ngay.',
      'rewrite-fun': 'Viết lại tiêu đề và nội dung ghi chú theo phong cách dí dỏm, sôi động, truyền cảm hứng tích cực nhưng vẫn giữ đủ ý.',
      'rewrite-pro': 'Chuẩn hóa tiêu đề và nội dung ghi chú theo phong cách chuyên nghiệp, mạch lạc, súc tích.',
      'suggest-priority': 'Đánh giá mức độ ưu tiên phù hợp nhất (urgent/important/normal/chill) và gợi ý thời điểm nhắc nhở hợp lý.',
    };

    const instruction = actionPrompts[String(action)] || actionPrompts.summarize;

    const result = await runResilientFreeJsonInteraction({
      systemInstruction:
        'Bạn là trợ lý ghi chú AI Gemini miễn phí vui tính và sắc bén trong ứng dụng Sổ Tay Vui Nhộn. ' +
        'Trả lời bằng tiếng Việt tự nhiên, súc tích, trả về JSON hợp lệ theo schema.',
      input:
        `Yêu cầu: ${instruction}\n\n` +
        `Tiêu đề hiện tại: ${String(title)}\n` +
        `Nội dung hiện tại: ${String(content)}\n` +
        `Checklist:\n${taskListText}`,
      schema: {
        type: 'object',
        properties: {
          headline: { type: 'string', description: 'Tiêu đề gợi ý hoặc tóm tắt ngắn gọn.' },
          body: { type: 'string', description: 'Nội dung gợi ý hoặc phần viết lại/tóm tắt.' },
          suggestedTasks: {
            type: 'array',
            items: { type: 'string' },
            description: 'Danh sách các đầu việc mới gợi ý (nếu có).',
          },
          suggestedPriority: {
            type: 'string',
            enum: ['urgent', 'important', 'normal', 'chill'],
          },
          funNote: {
            type: 'string',
            description: 'Một câu bình luận dí dỏm khích lệ người dùng.',
          },
        },
        required: ['headline', 'body', 'suggestedTasks', 'suggestedPriority', 'funNote'],
      },
    });

    return res.json(result);
  } catch (err) {
    const info = getFriendlyAiError(err);
    return res.status(info.status).json({ error: info.message });
  }
});

app.post('/api/ai/board-insights', async (req, res) => {
  try {
    const notes = Array.isArray(req.body?.notes) ? req.body.notes : [];
    const compactNotes = notes.slice(0, 20).map((n: any, idx: number) => ({
      index: idx + 1,
      title: String(n.title || ''),
      priority: String(n.priority || 'normal'),
      pinned: Boolean(n.pinned),
      reminder: n.reminder || null,
      tasksTotal: Array.isArray(n.tasks) ? n.tasks.length : 0,
      tasksDone: Array.isArray(n.tasks) ? n.tasks.filter((t: any) => t.done).length : 0,
      snippet: String(n.content || '').slice(0, 120),
    }));

    const result = await runResilientFreeJsonInteraction({
      systemInstruction:
        'Bạn là Trợ lý AI Siêu Cấp của Sổ Tay Vui Nhộn. Hãy phân tích danh sách ghi chú của người dùng bằng tiếng Việt sôi động, thông minh, hài hước nhẹ nhàng.',
      input: `Hãy xem qua ${compactNotes.length} ghi chú sau và gợi ý kế hoạch hành động hôm nay:\n${JSON.stringify(compactNotes, null, 2)}`,
      schema: {
        type: 'object',
        properties: {
          greeting: { type: 'string', description: 'Lời chào tổng quan vui nhộn.' },
          topFocusTitle: { type: 'string', description: 'Tên ghi chú cần xử lý ngay nhất.' },
          actionPlan: {
            type: 'array',
            items: { type: 'string' },
            description: '3 bước hành động ngắn gọn, thực tế cho hôm nay.',
          },
          motivationQuote: { type: 'string', description: 'Câu chốt hài hước giúp người dùng có động lực.' },
        },
        required: ['greeting', 'topFocusTitle', 'actionPlan', 'motivationQuote'],
      },
    });

    return res.json(result);
  } catch (err) {
    const info = getFriendlyAiError(err);
    return res.status(info.status).json({ error: info.message });
  }
});

// ---------------------------------------------------------------------------
// 4 Zero-Cost Public APIs (No API Key, Long-Term Reliable, Cached)
// ---------------------------------------------------------------------------
const VN_CITY_PRESETS: Record<string, { name: string; lat: number; lon: number }> = {
  hanoi: { name: 'Hà Nội', lat: 21.0285, lon: 105.8542 },
  'ha noi': { name: 'Hà Nội', lat: 21.0285, lon: 105.8542 },
  'hà nội': { name: 'Hà Nội', lat: 21.0285, lon: 105.8542 },
  hcm: { name: 'TP. Hồ Chí Minh', lat: 10.8231, lon: 106.6297 },
  'ho chi minh': { name: 'TP. Hồ Chí Minh', lat: 10.8231, lon: 106.6297 },
  'hồ chí minh': { name: 'TP. Hồ Chí Minh', lat: 10.8231, lon: 106.6297 },
  saigon: { name: 'TP. Hồ Chí Minh', lat: 10.8231, lon: 106.6297 },
  danang: { name: 'Đà Nẵng', lat: 16.0544, lon: 108.2022 },
  'da nang': { name: 'Đà Nẵng', lat: 16.0544, lon: 108.2022 },
  'đà nẵng': { name: 'Đà Nẵng', lat: 16.0544, lon: 108.2022 },
  dalat: { name: 'Đà Lạt', lat: 11.9404, lon: 108.4583 },
  'da lat': { name: 'Đà Lạt', lat: 11.9404, lon: 108.4583 },
  'đà lạt': { name: 'Đà Lạt', lat: 11.9404, lon: 108.4583 },
  nhatrang: { name: 'Nha Trang', lat: 12.2388, lon: 109.1967 },
  'nha trang': { name: 'Nha Trang', lat: 12.2388, lon: 109.1967 },
  cantho: { name: 'Cần Thơ', lat: 10.0452, lon: 105.7469 },
  'can tho': { name: 'Cần Thơ', lat: 10.0452, lon: 105.7469 },
  'cần thơ': { name: 'Cần Thơ', lat: 10.0452, lon: 105.7469 },
  hue: { name: 'Huế', lat: 16.4637, lon: 107.5909 },
  'huế': { name: 'Huế', lat: 16.4637, lon: 107.5909 },
};

function interpretWmoCode(code: number): { label: string; emoji: string; tip: string } {
  if (code === 0) {
    return {
      label: 'Trời quang nắng đẹp',
      emoji: '☀️',
      tip: 'Trời nắng đẹp, nhớ uống thêm nước mát hoặc trà chanh giải nhiệt nhé!',
    };
  }
  if (code >= 1 && code <= 3) {
    return {
      label: 'Có mây nhẹ, dễ chịu',
      emoji: '⛅',
      tip: 'Thời tiết mát mẻ rất hợp đi bộ giãn cơ hoặc nhâm nhi cà phê sữa đá.',
    };
  }
  if (code === 45 || code === 48) {
    return {
      label: 'Sương mù nhẹ',
      emoji: '🌫️',
      tip: 'Trời có sương mù, làm ngay một tô phở nóng hoặc trà gừng ấm bụng!',
    };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      label: 'Có mưa rào',
      emoji: '🌧️',
      tip: 'Trời mưa rồi! Nhớ mang áo mưa và cực kỳ hợp ăn lẩu hoặc uống cacao nóng.',
    };
  }
  if (code >= 95) {
    return {
      label: 'Có dông sấm',
      emoji: '⛈️',
      tip: 'Ngoài trời có dông, ưu tiên làm việc trong nhà và đặt đồ ăn giao tận nơi cho an toàn.',
    };
  }
  return {
    label: 'Nhiều mây',
    emoji: '☁️',
    tip: 'Thời tiết dịu nhẹ, rất hợp tập trung hoàn thành checklist hôm nay.',
  };
}

// 1. Open-Meteo Free Weather API
app.get('/api/public/weather', async (req, res) => {
  try {
    const rawCity = String(req.query.city || 'Hà Nội').trim();
    const cacheKey = `weather:${rawCity.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    const preset = VN_CITY_PRESETS[rawCity.toLowerCase()];
    let cityName = preset?.name || rawCity;
    let lat = preset?.lat;
    let lon = preset?.lon;

    if (lat === undefined || lon === undefined) {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(rawCity)}&count=1&language=vi&format=json`;
      const geoRes = await fetch(geoUrl);
      if (!geoRes.ok) throw new Error('Không tìm được tọa độ thành phố từ Open-Meteo.');
      const geoJson = (await geoRes.json()) as any;
      if (!geoJson?.results?.length) {
        return res.status(404).json({ error: `Không tìm thấy thành phố "${rawCity}". Hãy thử tên khác (ví dụ: Hà Nội, Đà Lạt, Tokyo).` });
      }
      cityName = `${geoJson.results[0].name}${geoJson.results[0].country ? `, ${geoJson.results[0].country}` : ''}`;
      lat = geoJson.results[0].latitude;
      lon = geoJson.results[0].longitude;
    }

    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Asia%2FHo_Chi_Minh`;
    const weatherRes = await fetch(forecastUrl);
    if (!weatherRes.ok) throw new Error('Không thể lấy dữ liệu thời tiết từ Open-Meteo.');
    const wData = (await weatherRes.json()) as any;
    const current = wData.current;
    const info = interpretWmoCode(Number(current?.weather_code ?? 0));

    const payload = {
      city: cityName,
      temperature: Number(current?.temperature_2m ?? 0),
      feelsLike: Number(current?.apparent_temperature ?? 0),
      humidity: Number(current?.relative_humidity_2m ?? 0),
      windSpeed: Number(current?.wind_speed_10m ?? 0),
      condition: info.label,
      emoji: info.emoji,
      lifestyleTip: info.tip,
      updatedAt: new Date().toISOString(),
      source: 'Open-Meteo (Miễn phí)',
    };

    setCached(cacheKey, payload, 15 * 60 * 1000);
    return res.json(payload);
  } catch (err: any) {
    return res.status(502).json({ error: err?.message || 'Lỗi khi gọi API thời tiết Open-Meteo.' });
  }
});

// 2. Wikipedia Vietnamese Summary API
app.get('/api/public/wiki', async (req, res) => {
  try {
    const query = String(req.query.q || '').trim();
    if (!query) {
      return res.status(400).json({ error: 'Vui lòng nhập từ khóa cần tra cứu Wikipedia.' });
    }
    const cacheKey = `wiki:${query.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    let targetTitle = query;
    const directUrl = `https://vi.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(targetTitle)}`;
    let summaryRes = await fetch(directUrl, {
      headers: { 'User-Agent': 'SoTayVuiNhon/1.0 (https://aistudio.google.com)' },
    });

    if (!summaryRes.ok) {
      const searchUrl = `https://vi.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=1&namespace=0&format=json`;
      const searchRes = await fetch(searchUrl, {
        headers: { 'User-Agent': 'SoTayVuiNhon/1.0' },
      });
      if (searchRes.ok) {
        const searchArr = (await searchRes.json()) as any[];
        const firstHit = Array.isArray(searchArr?.[1]) ? searchArr[1][0] : null;
        if (firstHit) {
          targetTitle = firstHit;
          summaryRes = await fetch(
            `https://vi.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(targetTitle)}`,
            { headers: { 'User-Agent': 'SoTayVuiNhon/1.0' } }
          );
        }
      }
    }

    if (!summaryRes.ok) {
      return res.status(404).json({ error: `Không tìm thấy bài viết Wikipedia tiếng Việt cho "${query}".` });
    }

    const wikiData = (await summaryRes.json()) as any;
    const payload = {
      title: wikiData.title || targetTitle,
      description: wikiData.description || '',
      extract: wikiData.extract || 'Chưa có đoạn tóm tắt.',
      thumbnail: wikiData.thumbnail?.source || null,
      url: wikiData.content_urls?.desktop?.page || `https://vi.wikipedia.org/wiki/${encodeURIComponent(targetTitle)}`,
      source: 'Wikipedia Tiếng Việt (Miễn phí)',
    };

    setCached(cacheKey, payload, 24 * 60 * 60 * 1000);
    return res.json(payload);
  } catch (err: any) {
    return res.status(502).json({ error: err?.message || 'Lỗi khi tra cứu Wikipedia.' });
  }
});

// 3. Frankfurter Free Currency Exchange API (+ VND reference)
app.get('/api/public/rates', async (req, res) => {
  try {
    const base = String(req.query.base || 'USD').toUpperCase();
    const amount = Math.max(1, Number(req.query.amount || 100));
    const cacheKey = `rates:${base}:${amount}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    const symbols = ['USD', 'EUR', 'JPY', 'KRW', 'GBP', 'SGD', 'THB', 'AUD'].filter((s) => s !== base);
    const frankUrl = `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(base)}&amount=${amount}&symbols=${symbols.join(',')}`;
    const frankRes = await fetch(frankUrl);
    if (!frankRes.ok) {
      throw new Error('Không thể lấy tỷ giá từ Frankfurter API.');
    }
    const frankData = (await frankRes.json()) as any;

    // Reference VND rate (free open.er-api.com with graceful fallback)
    let vndAmount: number | null = null;
    try {
      const vndCacheKey = `vnd-rate:${base}`;
      let unitVnd = getCached<number>(vndCacheKey);
      if (!unitVnd) {
        const erRes = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`);
        if (erRes.ok) {
          const erJson = (await erRes.json()) as any;
          if (erJson?.rates?.VND) {
            unitVnd = Number(erJson.rates.VND);
            setCached(vndCacheKey, unitVnd, 6 * 60 * 60 * 1000);
          }
        }
      }
      if (unitVnd) {
        vndAmount = Math.round(unitVnd * amount);
      }
    } catch {
      vndAmount = null;
    }

    const payload = {
      base,
      amount,
      date: frankData.date,
      rates: frankData.rates || {},
      vndAmount,
      source: 'Frankfurter ECB (Miễn phí)',
    };

    setCached(cacheKey, payload, 60 * 60 * 1000);
    return res.json(payload);
  } catch (err: any) {
    return res.status(502).json({ error: err?.message || 'Lỗi khi lấy dữ liệu tỷ giá.' });
  }
});

// 4. Nager.Date Vietnam Public Holidays + Funny Vietnamese Daily Quotes
const FUNNY_VN_QUOTES = [
  { quote: 'Đừng bao giờ trì hoãn niềm vui uống trà sữa đến ngày mai nếu hôm nay bạn vẫn còn lương.', tag: 'Triết lý ăn uống' },
  { quote: 'Code chạy lần đầu tiên không lỗi đáng sợ hơn cả việc code báo 17 lỗi đỏ rực.', tag: 'Tâm sự Coder' },
  { quote: 'Ngủ sớm là liều thuốc bổ rẻ nhất, nhưng lướt điện thoại tới 1 giờ sáng lại là thói quen khó bỏ nhất.', tag: 'Nhắc nhẹ sinh hoạt' },
  { quote: 'Muốn giàu thì phải tiết kiệm, nhưng muốn vui thì tối nay phải ăn bún đậu mắm tôm!', tag: 'Châm ngôn ẩm thực' },
  { quote: 'Mỗi ngày uống đủ 2 lít nước giúp da đẹp, dáng xinh và có cớ đứng dậy đi lại khỏi bàn làm việc.', tag: 'Sống khỏe mỗi ngày' },
  { quote: 'Deadline không làm ta gục ngã, chính cái nút "Snooze 5 phút nữa" mới làm ta trễ giờ.', tag: 'Cảnh tỉnh buổi sáng' },
];

app.get('/api/public/holidays', async (_req, res) => {
  try {
    const cacheKey = 'holidays:vn:next';
    let holidays = getCached<Array<{ date: string; localName: string; name: string; daysLeft: number }>>(cacheKey);

    if (!holidays) {
      const apiUrl = 'https://date.nager.at/api/v3/NextPublicHolidays/VN';
      const hRes = await fetch(apiUrl);
      if (hRes.ok) {
        const rawList = (await hRes.json()) as any[];
        const now = new Date();
        holidays = rawList.slice(0, 6).map((h) => {
          const target = new Date(h.date);
          const daysLeft = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86400000));
          return {
            date: String(h.date),
            localName: String(h.localName || h.name),
            name: String(h.name),
            daysLeft,
          };
        });
      } else {
        holidays = [
          { date: '2027-01-01', localName: 'Tết Dương Lịch', name: 'New Year Day', daysLeft: 16 },
          { date: '2027-02-06', localName: 'Tết Nguyên Đán', name: 'Lunar New Year', daysLeft: 52 },
          { date: '2027-04-30', localName: 'Ngày Giải phóng miền Nam', name: 'Reunification Day', daysLeft: 135 },
          { date: '2027-05-01', localName: 'Ngày Quốc tế Lao động', name: 'Labour Day', daysLeft: 136 },
        ];
      }
      setCached(cacheKey, holidays, 12 * 60 * 60 * 1000);
    }

    const randomQuote = FUNNY_VN_QUOTES[Math.floor(Math.random() * FUNNY_VN_QUOTES.length)];
    return res.json({
      holidays,
      quote: randomQuote,
      source: 'Nager.Date VN (Miễn phí)',
    });
  } catch (err: any) {
    return res.status(502).json({ error: err?.message || 'Không thể tải lịch ngày lễ Việt Nam.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
