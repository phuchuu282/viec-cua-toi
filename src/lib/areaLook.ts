import {
  BookOpen, Briefcase, Camera, Car, Code, Dumbbell, GraduationCap, HeartPulse, House, Leaf,
  Lightbulb, type LucideIcon, Music, Palette, Plane, ShoppingBag, Star, Target, Users, Utensils,
  Wallet,
} from 'lucide-react'
import type { AreaColor } from '../types'

export const AREA_COLORS: Record<AreaColor, string> = {
  blue: 'Xanh dương',
  teal: 'Xanh ngọc',
  green: 'Xanh lá',
  amber: 'Vàng',
  orange: 'Cam',
  red: 'Đỏ',
  pink: 'Hồng',
  violet: 'Tím',
  gray: 'Xám',
}

export const AREA_ICONS: Record<string, { label: string; Icon: LucideIcon }> = {
  briefcase: { label: 'Công việc', Icon: Briefcase },
  house: { label: 'Nhà cửa', Icon: House },
  users: { label: 'Gia đình, bạn bè', Icon: Users },
  health: { label: 'Sức khỏe', Icon: HeartPulse },
  sport: { label: 'Thể thao', Icon: Dumbbell },
  wallet: { label: 'Tài chính', Icon: Wallet },
  shop: { label: 'Bán hàng', Icon: ShoppingBag },
  study: { label: 'Học tập', Icon: GraduationCap },
  book: { label: 'Đọc sách', Icon: BookOpen },
  code: { label: 'Lập trình', Icon: Code },
  design: { label: 'Thiết kế', Icon: Palette },
  idea: { label: 'Ý tưởng', Icon: Lightbulb },
  target: { label: 'Mục tiêu', Icon: Target },
  travel: { label: 'Du lịch', Icon: Plane },
  car: { label: 'Xe cộ', Icon: Car },
  food: { label: 'Ăn uống', Icon: Utensils },
  camera: { label: 'Hình ảnh', Icon: Camera },
  music: { label: 'Âm nhạc', Icon: Music },
  nature: { label: 'Cây cối', Icon: Leaf },
  star: { label: 'Khác', Icon: Star },
}

export const areaColor = (color: AreaColor) => `var(--area-${color})`
