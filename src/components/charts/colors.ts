/** Chart colours come from CSS variables (globals.css), so light and dark follow the theme with no JS. */
export const CHART_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)'] as const;
export const GRID = 'var(--chart-grid)';
export const AXIS = 'var(--chart-axis)';
export const colorAt = (i: number): string => CHART_COLORS[i % CHART_COLORS.length]!;
