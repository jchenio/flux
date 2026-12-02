import {
  ComputerRounded,
  DarkModeRounded,
  DirectionsRounded,
  KeyboardReturnRounded,
  LanguageRounded,
  LightModeRounded,
  LocalFireDepartmentRounded,
  MultipleStopRounded,
  SearchRounded,
  ShieldRounded,
} from '@mui/icons-material'
import {
  alpha,
  Box,
  Dialog,
  InputBase,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
} from '@mui/material'
import { useLockFn } from 'ahooks'
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { useFlux } from '@/hooks/use-flux'
import { useQuickControls } from '@/hooks/use-quick-controls'
import { navItems } from '@/pages/_navigation'
import { enhanceProfiles } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { showNotice } from '@/services/notice-service'
import { useThemeMode } from '@/services/states'

import { OPEN_COMMAND_PALETTE_EVENT } from './command-palette-events'

interface CommandItem {
  id: string
  group: 'navigation' | 'actions'
  label: string
  keywords: string
  icon: ReactNode
  badge?: string
  disabled?: boolean
  run: () => void | Promise<void>
}

const COMMAND_LIST_ID = 'flux-command-palette-list'

export const CommandPalette = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const navigate = useNavigate()
  const isDark = theme.palette.mode === 'dark'
  const themeMode = useThemeMode()

  const { patchFlux } = useFlux()
  const {
    currentMode,
    effectiveSysProxy,
    tunActive,
    isModePending,
    isSysProxyPending,
    isTunPending,
    switchMode,
    toggleSysProxy,
    toggleTun,
  } = useQuickControls()

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const handleClose = useCallback(() => {
    setOpen(false)
    setQuery('')
    setActiveIndex(0)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.repeat) return
      const isKKey = event.code === 'KeyK' || event.key.toLowerCase() === 'k'
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey &&
        isKKey
      ) {
        setOpen((prev) => {
          if (prev) {
            event.preventDefault()
            setQuery('')
            setActiveIndex(0)
            return false
          }
          // Do not stack on top of another open modal dialog.
          if (document.querySelector('[role="dialog"]')) {
            return prev
          }
          event.preventDefault()
          setQuery('')
          setActiveIndex(0)
          return true
        })
      }
    }

    const onOpenEvent = () => {
      if (document.querySelector('[role="dialog"]')) return
      setQuery('')
      setActiveIndex(0)
      setOpen(true)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpenEvent)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpenEvent)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 20)
    return () => clearTimeout(timer)
  }, [open])

  const handleReactivate = useLockFn(async () => {
    try {
      const result = await mutate(() => enhanceProfiles(), {
        id: 'enhance-profiles',
        errorNotice: false,
      })
      if (result.ok && result.value === true) {
        showNotice.success(
          'profiles.page.feedback.notifications.profileReactivated',
          1000,
        )
      }
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleToggleTheme = useLockFn(async () => {
    const nextTheme = themeMode === 'dark' ? 'light' : 'dark'
    try {
      await patchFlux({ theme_mode: nextTheme })
    } catch (err) {
      showNotice.error(err)
    }
  })

  const commands = useMemo<CommandItem[]>(() => {
    const navCommands: CommandItem[] = navItems.map((item) => ({
      id: `nav:${item.path}`,
      group: 'navigation',
      label: t(item.label),
      keywords: `${t(item.label)} ${item.path} navigate go open`,
      icon: item.icon[0],
      run: () => navigate(item.path),
    }))

    const actionCommands: CommandItem[] = [
      {
        id: 'action:mode-rule',
        group: 'actions',
        label: t('settings.modals.hotkey.functions.rule'),
        keywords: `rule mode proxy routing ${t('home.components.fluxMode.labels.rule')}`,
        icon: <MultipleStopRounded fontSize="small" />,
        badge:
          currentMode === 'rule'
            ? t('layout.components.commandPalette.active')
            : undefined,
        disabled: isModePending,
        run: () => switchMode('rule'),
      },
      {
        id: 'action:mode-global',
        group: 'actions',
        label: t('settings.modals.hotkey.functions.global'),
        keywords: `global mode proxy all ${t('home.components.fluxMode.labels.global')}`,
        icon: <LanguageRounded fontSize="small" />,
        badge:
          currentMode === 'global'
            ? t('layout.components.commandPalette.active')
            : undefined,
        disabled: isModePending,
        run: () => switchMode('global'),
      },
      {
        id: 'action:mode-direct',
        group: 'actions',
        label: t('settings.modals.hotkey.functions.direct'),
        keywords: `direct mode bypass ${t('home.components.fluxMode.labels.direct')}`,
        icon: <DirectionsRounded fontSize="small" />,
        badge:
          currentMode === 'direct'
            ? t('layout.components.commandPalette.active')
            : undefined,
        disabled: isModePending,
        run: () => switchMode('direct'),
      },
      {
        id: 'action:toggle-sysproxy',
        group: 'actions',
        label: t('settings.modals.hotkey.functions.toggleSystemProxy'),
        keywords: `system proxy toggle switch sysproxy ${t('settings.sections.proxyControl.fields.systemProxy')}`,
        icon: <ComputerRounded fontSize="small" />,
        badge: effectiveSysProxy
          ? t('shared.statuses.enabled')
          : t('shared.statuses.disabled'),
        disabled: isSysProxyPending,
        run: () => toggleSysProxy(),
      },
      {
        id: 'action:toggle-tun',
        group: 'actions',
        label: t('settings.modals.hotkey.functions.toggleTunMode'),
        keywords: `tun mode virtual nic vpn toggle ${t('settings.sections.proxyControl.fields.tunMode')}`,
        icon: <ShieldRounded fontSize="small" />,
        badge: tunActive
          ? t('shared.statuses.enabled')
          : t('shared.statuses.disabled'),
        disabled: isTunPending,
        run: () => toggleTun(),
      },
      {
        id: 'action:reactivate-profiles',
        group: 'actions',
        label: t('profiles.page.actions.reactivate'),
        keywords: `reactivate profiles reload enhance ${t('profiles.page.title')}`,
        icon: <LocalFireDepartmentRounded fontSize="small" />,
        run: () => handleReactivate(),
      },
      {
        id: 'action:toggle-theme',
        group: 'actions',
        label: t('layout.components.commandPalette.toggleTheme'),
        keywords: `theme dark light appearance color ${t('settings.sections.appearance.dark')} ${t('settings.sections.appearance.light')}`,
        icon:
          themeMode === 'dark' ? (
            <LightModeRounded fontSize="small" />
          ) : (
            <DarkModeRounded fontSize="small" />
          ),
        badge:
          themeMode === 'dark'
            ? t('settings.sections.appearance.dark')
            : t('settings.sections.appearance.light'),
        run: () => handleToggleTheme(),
      },
    ]

    return [...actionCommands, ...navCommands]
  }, [
    currentMode,
    effectiveSysProxy,
    handleReactivate,
    handleToggleTheme,
    isModePending,
    isSysProxyPending,
    isTunPending,
    navigate,
    switchMode,
    t,
    themeMode,
    toggleSysProxy,
    toggleTun,
    tunActive,
  ])

  const filteredCommands = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return commands
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(trimmed) ||
        cmd.keywords.toLowerCase().includes(trimmed),
    )
  }, [commands, query])

  const clampedIndex =
    filteredCommands.length === 0
      ? 0
      : Math.min(activeIndex, filteredCommands.length - 1)

  const activeDescendantId = filteredCommands[clampedIndex]
    ? `flux-command-option-${clampedIndex}`
    : undefined

  const executeCommand = useCallback(
    (item: CommandItem) => {
      if (item.disabled) return
      handleClose()
      void item.run()
    },
    [handleClose],
  )

  useEffect(() => {
    if (!open) return
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      `[data-command-index="${clampedIndex}"]`,
    )
    activeEl?.scrollIntoView({ block: 'nearest' })
  }, [clampedIndex, open])

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          'aria-label': t('layout.components.commandPalette.trigger'),
          sx: {
            borderRadius: 2.5,
            overflow: 'hidden',
            maxHeight: '80vh',
            border: '1px solid',
            borderColor: isDark
              ? 'rgba(148, 163, 184, 0.2)'
              : 'rgba(15, 23, 42, 0.12)',
          },
        },
      }}
    >
      {/* Search bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 2,
          py: 1.25,
          gap: 1.25,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <SearchRounded sx={{ color: 'text.secondary', fontSize: 20 }} />
        <InputBase
          inputRef={inputRef}
          fullWidth
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || event.keyCode === 229) {
              if (event.key === 'Escape') {
                event.stopPropagation()
              }
              return
            }
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              if (filteredCommands.length > 0) {
                setActiveIndex((prev) => (prev + 1) % filteredCommands.length)
              }
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              if (filteredCommands.length > 0) {
                setActiveIndex(
                  (prev) =>
                    (prev - 1 + filteredCommands.length) %
                    filteredCommands.length,
                )
              }
            } else if (event.key === 'Enter') {
              const target = filteredCommands[clampedIndex]
              if (target) {
                event.preventDefault()
                executeCommand(target)
              }
            }
          }}
          placeholder={t('layout.components.commandPalette.placeholder')}
          slotProps={{
            input: {
              'aria-label': t('layout.components.commandPalette.placeholder'),
              role: 'combobox',
              'aria-expanded': true,
              'aria-controls': COMMAND_LIST_ID,
              'aria-activedescendant': activeDescendantId,
              'aria-autocomplete': 'list',
            },
          }}
          sx={{ fontSize: 15 }}
        />
        <Box
          component="kbd"
          sx={{
            px: 0.75,
            py: 0.25,
            borderRadius: 1,
            fontSize: 11,
            fontFamily: 'inherit',
            color: 'text.secondary',
            border: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
          }}
        >
          ESC
        </Box>
      </Box>

      {/* Results */}
      <List
        ref={listRef}
        id={COMMAND_LIST_ID}
        role="listbox"
        aria-label={t('layout.components.commandPalette.trigger')}
        dense
        sx={{
          maxHeight: 360,
          overflowY: 'auto',
          py: 1,
          px: 1,
        }}
      >
        {filteredCommands.length === 0 ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {t('layout.components.commandPalette.empty')}
            </Typography>
          </Box>
        ) : (
          filteredCommands.map((item, idx) => {
            const isSelected = idx === clampedIndex
            const showGroupHeader =
              idx === 0 || filteredCommands[idx - 1].group !== item.group

            return (
              <Box key={item.id} role="presentation">
                {showGroupHeader && (
                  <Typography
                    variant="caption"
                    role="presentation"
                    sx={{
                      display: 'block',
                      px: 1.25,
                      pt: idx === 0 ? 0.25 : 1,
                      pb: 0.5,
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                      color: 'text.secondary',
                    }}
                  >
                    {item.group === 'actions'
                      ? t('layout.components.commandPalette.groups.actions')
                      : t('layout.components.commandPalette.groups.navigation')}
                  </Typography>
                )}
                <ListItemButton
                  id={`flux-command-option-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-busy={item.disabled || undefined}
                  disabled={item.disabled}
                  data-command-index={idx}
                  selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeCommand(item)}
                  sx={{
                    borderRadius: 1.5,
                    mb: 0.25,
                    py: 0.75,
                    '&.Mui-selected': {
                      bgcolor: alpha(
                        theme.palette.primary.main,
                        isDark ? 0.22 : 0.12,
                      ),
                    },
                    '&.Mui-selected:hover': {
                      bgcolor: alpha(
                        theme.palette.primary.main,
                        isDark ? 0.28 : 0.16,
                      ),
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 32,
                      color: isSelected ? 'primary.main' : 'text.secondary',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: 14,
                          fontWeight: isSelected ? 600 : 500,
                        },
                      },
                    }}
                  />
                  {item.badge && (
                    <Typography
                      variant="caption"
                      sx={{
                        px: 0.75,
                        py: 0.15,
                        borderRadius: 1,
                        fontSize: 11,
                        bgcolor: alpha(theme.palette.primary.main, 0.12),
                        color: 'primary.main',
                        mr: isSelected ? 1 : 0,
                      }}
                    >
                      {item.badge}
                    </Typography>
                  )}
                  {isSelected && (
                    <KeyboardReturnRounded
                      sx={{ fontSize: 15, color: 'text.secondary' }}
                    />
                  )}
                </ListItemButton>
              </Box>
            )
          })
        )}
      </List>
    </Dialog>
  )
}
