import { BgOptionId, NoteItem, PriorityLevel } from '../types/note';

export interface BgOptionMeta {
  id: BgOptionId;
  label: string;
  swatchClass: string;
  cardClass: string;
  borderClass: string;
  exportBg: string;
  exportBorder: string;
}

export const BG_OPTIONS: BgOptionMeta[] = [
  {
    id: 'cream',
    label: 'Trắng Sữa',
    swatchClass: 'bg-white border-slate-300',
    cardClass: 'bg-white dark:bg-[#172136]',
    borderClass: 'border-slate-200 dark:border-slate-700/80',
    exportBg: '#ffffff',
    exportBorder: '#e2e8f0',
  },
  {
    id: 'lemon',
    label: 'Nắng Chanh',
    swatchClass: 'bg-amber-200 border-amber-400',
    cardClass: 'bg-[#FEF3C7] dark:bg-[#2F2712]',
    borderClass: 'border-amber-300/90 dark:border-amber-700/60',
    exportBg: '#fef3c7',
    exportBorder: '#fcd34d',
  },
  {
    id: 'mint',
    label: 'Bạc Hà',
    swatchClass: 'bg-emerald-200 border-emerald-400',
    cardClass: 'bg-[#DCFCE7] dark:bg-[#112A21]',
    borderClass: 'border-emerald-300/80 dark:border-emerald-700/60',
    exportBg: '#dcfce7',
    exportBorder: '#6ee7b7',
  },
  {
    id: 'sky',
    label: 'Mây Xanh',
    swatchClass: 'bg-sky-200 border-sky-400',
    cardClass: 'bg-[#E0F2FE] dark:bg-[#11253B]',
    borderClass: 'border-sky-300/80 dark:border-sky-700/60',
    exportBg: '#e0f2fe',
    exportBorder: '#7dd3fc',
  },
  {
    id: 'lavender',
    label: 'Oải Hương',
    swatchClass: 'bg-violet-200 border-violet-400',
    cardClass: 'bg-[#EDE9FE] dark:bg-[#211B3B]',
    borderClass: 'border-violet-300/80 dark:border-violet-700/60',
    exportBg: '#ede9fe',
    exportBorder: '#c4b5fd',
  },
  {
    id: 'coral',
    label: 'Đào San Hô',
    swatchClass: 'bg-rose-200 border-rose-400',
    cardClass: 'bg-[#FFE4E6] dark:bg-[#351721]',
    borderClass: 'border-rose-300/80 dark:border-rose-700/60',
    exportBg: '#ffe4e6',
    exportBorder: '#fda4af',
  },
  {
    id: 'ocean',
    label: 'Ngọc Lam',
    swatchClass: 'bg-teal-200 border-teal-400',
    cardClass: 'bg-[#CCFBF1] dark:bg-[#102B2B]',
    borderClass: 'border-teal-300/80 dark:border-teal-700/60',
    exportBg: '#ccfbf1',
    exportBorder: '#5eead4',
  },
  {
    id: 'sunset',
    label: 'Cam Hoàng Hôn',
    swatchClass: 'bg-orange-200 border-orange-400',
    cardClass: 'bg-[#FFEDD5] dark:bg-[#331F12]',
    borderClass: 'border-orange-300/80 dark:border-orange-700/60',
    exportBg: '#ffedd5',
    exportBorder: '#fdba74',
  },
];

export const PRIORITY_META: Record<
  PriorityLevel,
  {
    label: string;
    emoji: string;
    rank: number;
    textClass: string;
    activeBtnClass: string;
    idleBtnClass: string;
    funnyTagline: string;
    exportColor: string;
  }
> = {
  urgent: {
    label: 'Khẩn cấp',
    emoji: '🔥',
    rank: 1,
    textClass: 'text-rose-700 dark:text-rose-300',
    activeBtnClass: 'bg-rose-600 text-white border-rose-600 shadow-sm',
    idleBtnClass:
      'bg-rose-50/80 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/70 hover:bg-rose-100 dark:hover:bg-rose-900/50',
    funnyTagline: 'Cháy nhà rồi làm ngay!',
    exportColor: '#be123c',
  },
  important: {
    label: 'Quan trọng',
    emoji: '⚡',
    rank: 2,
    textClass: 'text-amber-700 dark:text-amber-300',
    activeBtnClass: 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm',
    idleBtnClass:
      'bg-amber-50/80 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/70 hover:bg-amber-100 dark:hover:bg-amber-900/50',
    funnyTagline: 'Ưu tiên xử lý sớm',
    exportColor: '#b45309',
  },
  normal: {
    label: 'Bình thường',
    emoji: '🌱',
    rank: 3,
    textClass: 'text-emerald-700 dark:text-emerald-300',
    activeBtnClass: 'bg-emerald-600 text-white border-emerald-600 shadow-sm',
    idleBtnClass:
      'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70 hover:bg-emerald-100 dark:hover:bg-emerald-900/50',
    funnyTagline: 'Cứ thong thả làm',
    exportColor: '#047857',
  },
  chill: {
    label: 'Chill thôi',
    emoji: '☕',
    rank: 4,
    textClass: 'text-sky-700 dark:text-sky-300',
    activeBtnClass: 'bg-sky-600 text-white border-sky-600 shadow-sm',
    idleBtnClass:
      'bg-sky-50/80 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800/70 hover:bg-sky-100 dark:hover:bg-sky-900/50',
    funnyTagline: 'Rảnh thì ngó qua',
    exportColor: '#0369a1',
  },
};

export const GALLERY_IMAGES = [
  {
    id: 'coding-coffee',
    label: 'Coding & Cà phê',
    url: '/src/assets/images/note_coding_coffee_1797481677715.jpg',
  },
  {
    id: 'dalat-escape',
    label: 'Trốn phố lên Đà Lạt',
    url: '/src/assets/images/note_dalat_escape_1797481678376.jpg',
  },
  {
    id: 'fresh-market',
    label: 'Đi chợ sống khỏe',
    url: '/src/assets/images/note_fresh_market_1797481679236.jpg',
  },
  {
    id: 'creative-spark',
    label: 'Bùng nổ ý tưởng',
    url: '/src/assets/images/note_creative_spark_1797481677916.jpg',
  },
];

export const FUNNY_EMOJIS = [
  '🚀', '🐱', '☕', '🔥', '🥑', '🏔️', '💡', '🎉',
  '🧠', '🐢', '🍕', '🎧', '📚', '💸', '🦖', '🌈',
];

export const COLLABORATOR_COLORS = [
  '#2563EB', '#7C3AED', '#DB2777', '#EA580C', '#059669', '#0891B2',
];

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString().slice(0, 16);
}

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86400 * 1000).toISOString();
}

export const INITIAL_SAMPLE_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'Giải cứu Deadline dự án Python & AI',
    content:
      'Code từ sáng tới tối chỉ mong không dính lỗi thụt đầu dòng. Nhớ pha thêm ly cà phê sữa đá và test API trước khi sếp hỏi thăm!',
    emoji: '🐱',
    bgId: 'lavender',
    priority: 'urgent',
    pinned: true,
    reminder: hoursFromNow(3),
    collaborators: [
      { id: 'c1', name: 'Minh Dev', email: 'minh.dev@team.vn', color: '#7C3AED' },
      { id: 'c2', name: 'Lan QA', email: 'lan.qa@team.vn', color: '#DB2777' },
    ],
    image: '/src/assets/images/note_coding_coffee_1797481677715.jpg',
    tasks: [
      { id: 't1-1', text: 'Tối ưu endpoint FastAPI phản hồi dưới 200ms', done: true },
      { id: 't1-2', text: 'Viết unit test cho module xử lý ghi chú', done: true },
      { id: 't1-3', text: 'Kiểm tra log trước khi deploy lên server', done: false },
      { id: 't1-4', text: 'Mua trà sữa tạ lỗi team backend', done: false },
    ],
    order: 0,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(0),
  },
  {
    id: 'note-2',
    title: 'Danh sách đi siêu thị cuối tuần (Cấm mua lố!)',
    content:
      'Nhớ mang theo túi vải bảo vệ môi trường và tuyệt đối không đi ngang qua quầy bánh kẹo khi đang đói bụng.',
    emoji: '🥑',
    bgId: 'lemon',
    priority: 'important',
    pinned: true,
    reminder: hoursFromNow(18),
    collaborators: [
      { id: 'c3', name: 'Hương Bạn Cùng Phòng', email: 'huong.roomie@gmail.com', color: '#059669' },
    ],
    image: '/src/assets/images/note_fresh_market_1797481679236.jpg',
    tasks: [
      { id: 't2-1', text: 'Ức gà phi lê 1kg (tập gym cho khỏe)', done: true },
      { id: 't2-2', text: 'Bơ sáp Đắk Lắk 2 quả chín tới', done: false },
      { id: 't2-3', text: 'Rau cải bó xôi + cà chua bi', done: false },
      { id: 't2-4', text: 'Sữa hạt không đường 2 hộp', done: false },
    ],
    order: 1,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(0),
  },
  {
    id: 'note-3',
    title: 'Kế hoạch "Đi Trốn" Đà Lạt 3N2Đ',
    content:
      'Tắt thông báo Slack, hít thở mùi thông non và ăn bánh tráng nướng giữa trời 16 độ. Ai gọi việc gấp hẹn thứ Hai tính tiếp!',
    emoji: '🏔️',
    bgId: 'sky',
    priority: 'chill',
    pinned: true,
    reminder: hoursFromNow(120),
    collaborators: [
      { id: 'c4', name: 'Tuấn Photographer', email: 'tuan.photo@studio.vn', color: '#2563EB' },
      { id: 'c5', name: 'Vy Travel', email: 'vy.chill@gmail.com', color: '#EA580C' },
      { id: 'c6', name: 'Nam Guitar', email: 'nam.music@gmail.com', color: '#0891B2' },
    ],
    image: '/src/assets/images/note_dalat_escape_1797481678376.jpg',
    tasks: [
      { id: 't3-1', text: 'Đặt vé xe giường nằm khứ hồi', done: true },
      { id: 't3-2', text: 'Book homestay view đồi thông có lò sưởi', done: false },
      { id: 't3-3', text: 'Mang áo len + máy ảnh + pin dự phòng', done: false },
    ],
    order: 2,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(1),
  },
  {
    id: 'note-4',
    title: 'Ý tưởng App triệu đô lúc nửa đêm',
    content:
      'Vừa đánh răng vừa nghĩ ra: Ứng dụng dịch tiếng mèo kêu sang tiếng người để biết hoàng thượng đang đòi ăn hay đang chửi thầm mình.',
    emoji: '💡',
    bgId: 'sunset',
    priority: 'important',
    pinned: false,
    reminder: null,
    collaborators: [
      { id: 'c7', name: 'Bình Designer', email: 'binh.uiux@design.vn', color: '#EA580C' },
    ],
    image: '/src/assets/images/note_creative_spark_1797481677916.jpg',
    tasks: [
      { id: 't4-1', text: 'Thu âm 50 kiểu kêu "meo" của bé Mướp', done: true },
      { id: 't4-2', text: 'Huấn luyện mô hình phân loại cảm xúc mèo', done: false },
      { id: 't4-3', text: 'Thiết kế logo hình con mèo đeo kính râm', done: false },
    ],
    order: 3,
    createdAt: daysAgo(4),
    updatedAt: daysAgo(1),
  },
  {
    id: 'note-5',
    title: 'Thử thách uống 2 lít nước & giãn cơ mỗi ngày',
    content:
      'Ngồi code 6 tiếng liên tục lưng cong như con tôm rồi. Cứ 45 phút phải đứng dậy vươn vai một lần không là thoát vị đĩa đệm sớm!',
    emoji: '🐢',
    bgId: 'mint',
    priority: 'normal',
    pinned: false,
    reminder: hoursFromNow(2),
    collaborators: [],
    image: null,
    tasks: [
      { id: 't5-1', text: 'Uống 1 cốc nước ấm ngay khi ngủ dậy', done: true },
      { id: 't5-2', text: 'Xoay cổ tay & vai 5 phút buổi chiều', done: true },
      { id: 't5-3', text: 'Đi bộ 30 phút quanh công viên tối nay', done: false },
    ],
    order: 4,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(2),
  },
  {
    id: 'note-6',
    title: 'Đóng tiền điện, nước, Internet kẻo bị cắt mạng!',
    content:
      'Tháng trước quên đóng đúng ngày làm rớt mạng giữa trận leo rank và cuộc họp Zoom. Tháng này ghim lịch nhắc sớm cho chắc ăn!',
    emoji: '💸',
    bgId: 'coral',
    priority: 'urgent',
    pinned: false,
    reminder: hoursFromNow(6),
    collaborators: [
      { id: 'c8', name: 'Quân Chủ Nhà', email: 'quan.landlord@vn.com', color: '#DB2777' },
    ],
    image: null,
    tasks: [
      { id: 't6-1', text: 'Chuyển khoản tiền phòng + điện nước', done: false },
      { id: 't6-2', text: 'Gia hạn gói cước Internet cáp quang', done: false },
    ],
    order: 5,
    createdAt: daysAgo(6),
    updatedAt: daysAgo(2),
  },
  {
    id: 'note-7',
    title: 'Review quán bún bò mới mở đầu hẻm',
    content:
      'Nước dùng đậm đà, chả cua siêu to khổng lồ, giá chỉ 40k. Điểm trừ duy nhất là cô chủ quán hay cho nhiều hành lá quá mức cho phép.',
    emoji: '🍲',
    bgId: 'cream',
    priority: 'chill',
    pinned: false,
    reminder: null,
    collaborators: [
      { id: 'c9', name: 'Thảo Foodie', email: 'thao.eat@food.vn', color: '#059669' },
    ],
    image: null,
    tasks: [],
    order: 6,
    createdAt: daysAgo(7),
    updatedAt: daysAgo(3),
  },
  {
    id: 'note-8',
    title: 'Lộ trình học Python nâng cao trong 30 ngày',
    content:
      'Tập trung vào Asyncio, Pydantic v2, Type Hints chuẩn chỉnh và tối ưu hiệu năng truy vấn. Không học lan man nữa!',
    emoji: '🐍',
    bgId: 'ocean',
    priority: 'important',
    pinned: false,
    reminder: hoursFromNow(48),
    collaborators: [
      { id: 'c10', name: 'Khánh Mentor', email: 'khanh.py@academy.vn', color: '#0891B2' },
    ],
    image: null,
    tasks: [
      { id: 't8-1', text: 'Đọc sâu về Event Loop & asyncio.gather', done: true },
      { id: 't8-2', text: 'Thực hành viết Decorator đo thời gian thực thi', done: false },
      { id: 't8-3', text: 'Xây dựng CLI tool tự động dọn thư mục Downloads', done: false },
    ],
    order: 7,
    createdAt: daysAgo(8),
    updatedAt: daysAgo(4),
  },
  {
    id: 'note-9',
    title: 'Playlist nhạc Lo-fi chống buồn ngủ lúc chạy code',
    content:
      'Tuyển tập các bản beat mưa rơi, tiếng gõ phím cơ lách tách và nhạc anime remix giúp tập trung 200% công lực.',
    emoji: '🎧',
    bgId: 'lavender',
    priority: 'chill',
    pinned: false,
    reminder: null,
    collaborators: [],
    image: null,
    tasks: [
      { id: 't9-1', text: 'Thêm 5 bài Studio Ghibli Piano Jazz', done: true },
      { id: 't9-2', text: 'Lưu bản mix Rainy Tokyo Night 2 tiếng', done: true },
    ],
    order: 8,
    createdAt: daysAgo(9),
    updatedAt: daysAgo(5),
  },
  {
    id: 'note-10',
    title: 'Chuẩn bị quà sinh nhật bất ngờ cho mẹ',
    content:
      'Mẹ thích trồng lan và hay đau vai gáy. Năm nay tặng máy massage cổ vai gáy kèm một bó hoa hướng dương thật tươi!',
    emoji: '🎉',
    bgId: 'coral',
    priority: 'important',
    pinned: false,
    reminder: hoursFromNow(72),
    collaborators: [
      { id: 'c11', name: 'Em Gái Út', email: 'emut.cute@gmail.com', color: '#DB2777' },
    ],
    image: null,
    tasks: [
      { id: 't10-1', text: 'Đặt mua máy massage trước 3 ngày', done: true },
      { id: 't10-2', text: 'Đặt bánh kem ít ngọt vị trà xanh', done: false },
      { id: 't10-3', text: 'Viết thiệp tay chúc mừng sinh nhật', done: false },
    ],
    order: 9,
    createdAt: daysAgo(10),
    updatedAt: daysAgo(6),
  },
  {
    id: 'note-11',
    title: 'Dọn dẹp 482 ảnh chụp màn hình trên Desktop',
    content:
      'Mỗi lần chia sẻ màn hình họp team lại thấy 482 file tên "Screen Shot...png" nằm la liệt. Phải phân loại lại ngay trước khi ổ cứng kêu cứu.',
    emoji: '🧠',
    bgId: 'sky',
    priority: 'normal',
    pinned: false,
    reminder: null,
    collaborators: [],
    image: null,
    tasks: [
      { id: 't11-1', text: 'Xóa ảnh meme cũ và ảnh lỗi', done: false },
      { id: 't11-2', text: 'Chuyển tài liệu quan trọng vào Google Drive', done: false },
    ],
    order: 10,
    createdAt: daysAgo(11),
    updatedAt: daysAgo(7),
  },
  {
    id: 'note-12',
    title: 'Danh ngôn tự động viên bản thân mỗi sáng',
    content:
      '"Bug không tự sinh ra và cũng không tự mất đi, nó chỉ chuyển từ dòng code này sang dòng code khác. Hãy bình tĩnh đọc traceback!"',
    emoji: '🦖',
    bgId: 'lemon',
    priority: 'normal',
    pinned: false,
    reminder: null,
    collaborators: [
      { id: 'c12', name: 'Hội Anh Em Fix Bug', email: 'dev.club@company.vn', color: '#2563EB' },
    ],
    image: null,
    tasks: [],
    order: 11,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(8),
  },
];
