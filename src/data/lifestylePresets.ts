import { LifestyleCategory } from '../types/note';

export interface LifestylePresetGroup {
  id: LifestyleCategory;
  label: string;
  emoji: string;
  placeholder: string;
  description: string;
  quickPrompts: string[];
}

export const LIFESTYLE_PRESET_GROUPS: LifestylePresetGroup[] = [
  {
    id: 'food',
    label: 'Đồ ăn',
    emoji: '🍜',
    placeholder: 'Ví dụ: Thực đơn cơm trưa văn phòng 3 món ngon bổ rẻ...',
    description: 'Tạo thực đơn, danh sách đi chợ hoặc review món ăn kèm checklist',
    quickPrompts: [
      'Thực đơn eat clean cả ngày dưới 1500 kcal',
      'Lên danh sách nguyên liệu nấu lẩu Thái cuối tuần',
      'Gợi ý 5 bữa sáng nhanh gọn 10 phút trước khi đi làm',
      'Thực đơn tiết kiệm 100k/ngày cho dân văn phòng',
    ],
  },
  {
    id: 'drink',
    label: 'Nước uống',
    emoji: '🧋',
    placeholder: 'Ví dụ: Lịch uống 2 lít nước và pha trà detox chanh sả...',
    description: 'Công thức pha chế ít đường, cà phê tỉnh táo & lịch uống nước đúng giờ',
    quickPrompts: [
      'Lịch nhắc uống đủ 2 lít nước từ 7h sáng đến 21h tối',
      'Công thức Matcha Latte & Trà đào cam sả tại nhà',
      'Combo đồ uống giải nhiệt ngày nắng nóng không tăng cân',
      'Thực đơn cà phê & trà thảo mộc cho ngày chạy deadline',
    ],
  },
  {
    id: 'routine',
    label: 'Giờ sinh hoạt',
    emoji: '⏰',
    placeholder: 'Ví dụ: Lịch sinh hoạt ngủ trước 23h và dậy lúc 6h sáng...',
    description: 'Khung giờ ngủ nghỉ, giãn cơ, nghỉ mắt & thói quen khỏe mạnh kèm Remind Me',
    quickPrompts: [
      'Thời gian biểu ngủ trước 23h, dậy 6h sáng đầy năng lượng',
      'Lịch nghỉ mắt 20-20-20 và giãn cơ cho người ngồi máy tính',
      'Lịch trình buổi tối thư giãn không màn hình trước khi ngủ',
      'Kế hoạch tập thể dục 30 phút/ngày cho người bận rộn',
    ],
  },
  {
    id: 'custom',
    label: 'Tự do',
    emoji: '✨',
    placeholder: 'Bạn đang nghĩ gì thế? Nhập nhanh ghi chú hoặc nhờ AI viết giúp...',
    description: 'Viết ghi chú thông minh từ bất kỳ ý tưởng nào của bạn',
    quickPrompts: [
      'Kế hoạch học Python & làm đồ án cuối tuần',
      'Checklist dọn phòng đón cuối tuần sạch bong kin kít',
      'Lập quỹ tiết kiệm mua laptop mới trong 6 tháng',
    ],
  },
];

export const WEATHER_QUICK_CITIES = [
  'Hà Nội',
  'TP. Hồ Chí Minh',
  'Đà Nẵng',
  'Đà Lạt',
  'Nha Trang',
  'Cần Thơ',
];
