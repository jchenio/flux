import {
  ComputerRounded,
  DirectionsRounded,
  KeyboardArrowRightRounded,
  LanguageRounded,
  MultipleStopRounded,
  ShieldRounded,
} from '@mui/icons-material'
import {
  alpha,
  Box,
  Button,
  ButtonBase,
  Chip,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material'
import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { useProfiles } from '@/hooks/use-profiles'
import {
  FLUX_MODES,
  type FluxMode,
  useQuickControls,
} from '@/hooks/use-quick-controls'
import { navigationItems } from '@/pages/_navigation-meta'
import type { TranslationKey } from '@/types/generated/i18n-keys'

const MODE_LABELS: Record<FluxMode, TranslationKey> = {
  rule: 'home.components.fluxMode.labels.rule',
  global: 'home.components.fluxMode.labels.global',
  direct: 'home.components.fluxMode.labels.direct',
}

const MODE_DESCRIPTIONS: Record<FluxMode, TranslationKey> = {
  rule: 'home.components.fluxMode.descriptions.rule',
  global: 'home.components.fluxMode.descriptions.global',
  direct: 'home.components.fluxMode.descriptions.direct',
}

const MODE_ICONS: Record<FluxMode, ReactNode> = {
  rule: <MultipleStopRounded sx={{ fontSize: 16 }} />,
  global: <LanguageRounded sx={{ fontSize: 16 }} />,
  direct: <DirectionsRounded sx={{ fontSize: 16 }} />,
}

export const HeroControlCard = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const navigate = useNavigate()
  const isDark = theme.palette.mode === 'dark'

  const { current: currentProfile } = useProfiles()
  const {
    currentMode,
    effectiveSysProxy,
    tunActive,
    tunEnabledFlag,
    isTunModeAvailable,
    coreStopped,
    isModePending,
    isSysProxyPending,
    isTunPending,
    switchMode,
    toggleSysProxy,
    toggleTun,
  } = useQuickControls()

  const isProtected = effectiveSysProxy || tunActive

  const statusColor = coreStopped
    ? theme.palette.error.main
    : isProtected
      ? theme.palette.success.main
      : theme.palette.text.secondary

  const statusTitle = coreStopped
    ? t('home.components.systemInfo.badges.notRunning')
    : isProtected
      ? t('home.components.hero.connected')
      : t('home.components.hero.standby')

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: 2.5,
        px: 2.25,
        py: 1.75,
        backgroundColor: isDark ? '#131A2A' : '#ffffff',
        border: '1px solid',
        borderColor: isProtected
          ? alpha(theme.palette.primary.main, isDark ? 0.35 : 0.25)
          : isDark
            ? 'rgba(148, 163, 184, 0.14)'
            : 'rgba(15, 23, 42, 0.08)',
        backgroundImage: isProtected
          ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, isDark ? 0.14 : 0.06)} 0%, ${alpha(theme.palette.secondary.main, isDark ? 0.08 : 0.03)} 100%)`
          : 'none',
      }}
    >
      {/* Decorative top accent line contained to border radius */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          overflow: 'hidden',
          pointerEvents: 'none',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: isProtected
              ? `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`
              : alpha(theme.palette.text.disabled, 0.2),
          },
        }}
      />

      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        {/* Left: Status + Active Profile */}
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}
        >
          <Box
            sx={{
              position: 'relative',
              width: 12,
              height: 12,
              borderRadius: '50%',
              flexShrink: 0,
              bgcolor: statusColor,
              ...(isProtected && {
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: -4,
                  borderRadius: '50%',
                  border: `2px solid ${alpha(statusColor, 0.4)}`,
                },
              }),
            }}
          />
          <Box sx={{ minWidth: 0 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
              }}
            >
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 700, lineHeight: 1.25 }}
                noWrap
              >
                {statusTitle}
              </Typography>
              <Chip
                size="small"
                label={
                  currentProfile?.name || t('home.components.hero.noProfile')
                }
                onClick={() => navigate(navigationItems.profiles.path)}
                sx={{
                  height: 22,
                  maxWidth: 180,
                  fontSize: 12,
                  fontWeight: 500,
                  bgcolor: alpha(
                    theme.palette.primary.main,
                    isDark ? 0.18 : 0.1,
                  ),
                  color: isDark
                    ? theme.palette.primary.light
                    : theme.palette.primary.main,
                  cursor: 'pointer',
                  '&:hover': {
                    bgcolor: alpha(
                      theme.palette.primary.main,
                      isDark ? 0.26 : 0.16,
                    ),
                  },
                }}
              />
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 0.25 }}
              noWrap
            >
              {currentMode
                ? t(MODE_DESCRIPTIONS[currentMode])
                : t('home.components.hero.subtitle')}
            </Typography>
          </Box>
        </Box>

        {/* Right: Quick Controls */}
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{ flexWrap: 'wrap', alignItems: 'center', maxWidth: '100%' }}
        >
          {/* Segmented Outbound Mode */}
          <Box
            role="group"
            aria-label={t('home.page.cards.proxyMode')}
            aria-busy={isModePending}
            sx={{
              display: 'inline-flex',
              flexWrap: 'wrap',
              maxWidth: '100%',
              p: '3px',
              borderRadius: 1.75,
              bgcolor: isDark
                ? alpha('#0B101B', 0.8)
                : alpha(theme.palette.text.primary, 0.05),
              border: '1px solid',
              borderColor: isDark
                ? 'rgba(148, 163, 184, 0.14)'
                : 'rgba(15, 23, 42, 0.08)',
            }}
          >
            {FLUX_MODES.map((mode) => {
              const active = mode === currentMode
              return (
                <ButtonBase
                  key={mode}
                  disabled={isModePending}
                  onClick={() => void switchMode(mode)}
                  aria-pressed={active}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    px: 1.25,
                    py: 0.5,
                    borderRadius: 1.25,
                    fontSize: 12,
                    fontWeight: active ? 600 : 500,
                    opacity: isModePending && !active ? 0.6 : 1,
                    color: active ? 'primary.contrastText' : 'text.secondary',
                    bgcolor: active ? 'primary.main' : 'transparent',
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      color: active ? 'primary.contrastText' : 'text.primary',
                      bgcolor: active
                        ? 'primary.main'
                        : alpha(theme.palette.primary.main, 0.08),
                    },
                  }}
                >
                  {MODE_ICONS[mode]}
                  <span>{t(MODE_LABELS[mode])}</span>
                </ButtonBase>
              )
            })}
          </Box>

          {/* System Proxy Pill */}
          <Tooltip
            title={t('settings.sections.proxyControl.tooltips.systemProxy')}
            arrow
          >
            <span>
              <Button
                size="small"
                disabled={isSysProxyPending}
                aria-busy={isSysProxyPending}
                aria-pressed={effectiveSysProxy}
                variant={effectiveSysProxy ? 'contained' : 'outlined'}
                color={effectiveSysProxy ? 'success' : 'inherit'}
                startIcon={<ComputerRounded sx={{ fontSize: 16 }} />}
                onClick={() => void toggleSysProxy()}
                sx={{
                  borderRadius: 1.75,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: 12,
                  px: 1.25,
                  py: 0.5,
                  minHeight: 32,
                  borderColor: effectiveSysProxy
                    ? 'transparent'
                    : isDark
                      ? 'rgba(148, 163, 184, 0.24)'
                      : 'rgba(15, 23, 42, 0.16)',
                  color: effectiveSysProxy ? undefined : 'text.secondary',
                }}
              >
                {t('settings.sections.proxyControl.fields.systemProxy')}
              </Button>
            </span>
          </Tooltip>

          {/* TUN Mode Pill */}
          <Tooltip
            title={
              isTunModeAvailable
                ? t('settings.sections.proxyControl.tooltips.tunMode')
                : t('settings.sections.proxyControl.tooltips.tunUnavailable')
            }
            arrow
          >
            <span>
              <Button
                size="small"
                disabled={isTunPending}
                aria-busy={isTunPending}
                aria-pressed={tunEnabledFlag}
                variant={tunEnabledFlag ? 'contained' : 'outlined'}
                color={
                  tunActive
                    ? 'secondary'
                    : tunEnabledFlag
                      ? 'warning'
                      : 'inherit'
                }
                startIcon={<ShieldRounded sx={{ fontSize: 16 }} />}
                onClick={() => void toggleTun()}
                sx={{
                  borderRadius: 1.75,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: 12,
                  px: 1.25,
                  py: 0.5,
                  minHeight: 32,
                  borderColor: tunEnabledFlag
                    ? 'transparent'
                    : isDark
                      ? 'rgba(148, 163, 184, 0.24)'
                      : 'rgba(15, 23, 42, 0.16)',
                  color: tunEnabledFlag ? undefined : 'text.secondary',
                }}
              >
                {t('settings.sections.proxyControl.fields.tunMode')}
              </Button>
            </span>
          </Tooltip>

          {/* Jump to Proxies */}
          <Button
            size="small"
            variant="text"
            endIcon={<KeyboardArrowRightRounded sx={{ fontSize: 16 }} />}
            onClick={() => navigate(navigationItems.proxies.path)}
            sx={{
              borderRadius: 1.75,
              textTransform: 'none',
              fontWeight: 600,
              fontSize: 12,
              px: 1,
              minHeight: 32,
            }}
          >
            {t('home.components.hero.selectNode')}
          </Button>
        </Stack>
      </Box>
    </Box>
  )
}
