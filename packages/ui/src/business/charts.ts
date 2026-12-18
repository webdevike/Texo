import { useTexoTheme } from '../texo-theme-provider';

/**
 * Chart series colors from the theme tokens (primary first, then the accent colors), as Mantine
 * color names for @mantine/charts: `series={[{ name: 'savings', color: colors[0] }]}`.
 */
export function useTexoChartColors(): readonly string[] {
  return useTexoTheme().config.chartSeries;
}
