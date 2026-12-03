import { CATEGORY_ICONS, FALLBACK_CATEGORY_ICON } from '../constants';

/** Renders the lucide icon stored under a category's `icon` key, with a tag as the fallback. */
export function CategoryIcon({ name, className }: { name: string | null; className?: string }) {
  const Icon = (name && CATEGORY_ICONS[name]?.icon) || FALLBACK_CATEGORY_ICON;
  return <Icon className={className} aria-hidden="true" />;
}
