import { useThemeStore } from '../store/themeStore'

export function useTheme() {
  const isDark = useThemeStore(s => s.isDark)

  return {
    isDark,
    bg: isDark ? 'bg-gray-950' : 'bg-gray-50',
    card: isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200',
    text: isDark ? 'text-white' : 'text-gray-900',
    subtext: isDark ? 'text-gray-400' : 'text-gray-500',
    input: isDark
      ? 'bg-white/5 border-white/10 text-white placeholder-gray-600'
      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400',
    border: isDark ? 'border-white/10' : 'border-gray-200',
  }
}