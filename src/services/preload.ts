import { getFluxConfig } from './cmds'
import {
  getCachedLanguage,
  initializeLanguage,
  resolveLanguage,
  resolveSupportedLanguage,
} from './i18n'

let fluxConfigCache: IFluxConfig | null | undefined

const detectSystemTheme = (): 'light' | 'dark' => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function')
    return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

const getThemeModeFromWindow = (): IFluxConfig['theme_mode'] | undefined => {
  if (typeof window === 'undefined') return undefined
  const mode = (
    window as typeof window & {
      __FLUX_INITIAL_THEME_MODE?: unknown
    }
  ).__FLUX_INITIAL_THEME_MODE
  if (mode === 'light' || mode === 'dark' || mode === 'system') {
    return mode
  }
  return undefined
}

export const resolveThemeMode = (
  fluxConfig?: IFluxConfig | null,
): 'light' | 'dark' => {
  const initialMode = fluxConfig?.theme_mode ?? getThemeModeFromWindow()
  if (initialMode === 'dark' || initialMode === 'light') {
    return initialMode
  }
  return detectSystemTheme()
}

export const setPreloadConfig = (config: IFluxConfig | null) => {
  fluxConfigCache = config
}

export const getPreloadConfig = () => fluxConfigCache

const preloadConfig = async () => {
  try {
    const config = await getFluxConfig()
    setPreloadConfig(config)
    return config
  } catch (error) {
    console.warn('[preload.ts] Failed to read Flux config:', error)
    setPreloadConfig(null)
    return null
  }
}

export const preloadAppData = async () => {
  const config = await preloadConfig()
  const initialLanguage =
    resolveSupportedLanguage(config?.language ?? undefined) ??
    getCachedLanguage() ??
    resolveLanguage(
      typeof navigator !== 'undefined' ? navigator.language : undefined,
    )
  await initializeLanguage(initialLanguage)
  const initialThemeMode = resolveThemeMode(config)
  return { initialThemeMode }
}
