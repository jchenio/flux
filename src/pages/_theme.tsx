import getSystem from '@/utils/get-system'
const OS = getSystem()

// default theme setting
export const defaultTheme = {
  primary_color: '#4F6BFF',
  secondary_color: '#06B6D4',
  primary_text: '#0F172A',
  secondary_text: '#475569',
  info_color: '#3B82F6',
  error_color: '#EF4444',
  warning_color: '#F59E0B',
  success_color: '#10B981',
  background_color: '#F4F7FB',
  font_family: `-apple-system, BlinkMacSystemFont,"Microsoft YaHei UI", "Microsoft YaHei", Roboto, "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji"${
    OS === 'windows' ? ', twemoji mozilla' : ''
  }`,
}

// dark mode
export const defaultDarkTheme = {
  ...defaultTheme,
  primary_color: '#6382FF',
  secondary_color: '#22D3EE',
  primary_text: '#F8FAFC',
  background_color: '#0B101B',
  secondary_text: '#94A3B8',
  info_color: '#38BDF8',
  error_color: '#F87171',
  warning_color: '#FBBF24',
  success_color: '#34D399',
}
