import {
  Armchair, Baby, Bike, BookOpen, Briefcase, Camera, Car, Dumbbell, Flower2, Gamepad2, Gift, Headphones, House,
  Laptop, Music, PawPrint, Shirt, ShoppingBag, Smartphone, Sparkles, Tag, Tv, Utensils, Watch, Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ProductCondition, ProductSort } from './types';

/** The icons an admin can pick for a category. The key is what the database stores. */
export const CATEGORY_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  smartphone: { icon: Smartphone, label: 'Phone' },
  laptop: { icon: Laptop, label: 'Computer' },
  tv: { icon: Tv, label: 'TV' },
  headphones: { icon: Headphones, label: 'Audio' },
  camera: { icon: Camera, label: 'Camera' },
  watch: { icon: Watch, label: 'Watch' },
  'gamepad-2': { icon: Gamepad2, label: 'Gaming' },
  shirt: { icon: Shirt, label: 'Fashion' },
  'shopping-bag': { icon: ShoppingBag, label: 'Bags' },
  home: { icon: House, label: 'Home' },
  armchair: { icon: Armchair, label: 'Furniture' },
  utensils: { icon: Utensils, label: 'Food' },
  sparkles: { icon: Sparkles, label: 'Beauty' },
  baby: { icon: Baby, label: 'Baby' },
  dumbbell: { icon: Dumbbell, label: 'Fitness' },
  bike: { icon: Bike, label: 'Sports' },
  car: { icon: Car, label: 'Auto' },
  'book-open': { icon: BookOpen, label: 'Books' },
  briefcase: { icon: Briefcase, label: 'Office' },
  wrench: { icon: Wrench, label: 'Services' },
  music: { icon: Music, label: 'Music' },
  gift: { icon: Gift, label: 'Gifts' },
  'flower-2': { icon: Flower2, label: 'Garden' },
  'paw-print': { icon: PawPrint, label: 'Pets' },
};

export const FALLBACK_CATEGORY_ICON: LucideIcon = Tag;

export const SORT_OPTIONS: Array<{ value: ProductSort; label: string }> = [
  { value: 'new', label: 'Newest' },
  { value: 'popular', label: 'Most popular' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
];

export const CONDITION_OPTIONS: Array<{ value: ProductCondition; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'used', label: 'Used' },
  { value: 'refurbished', label: 'Refurbished' },
];

/** First page is rendered on the server, every scroll after that fetches the same amount. */
export const PAGE_SIZE = 20;
