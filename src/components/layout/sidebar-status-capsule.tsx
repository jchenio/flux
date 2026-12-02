import {
  alpha,
  Box,
  ButtonBase,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { type FluxMode, useQuickControls } from '@/hooks/use-quick-controls'
import { navigationItems } from '@/pages/_navigation-meta'
import type { TranslationKey } from '@/types/generated/i18n-keys'

const MODE_LABELS: Record<FluxMode, TranslationKey> = {
  rule: 'home.components.fluxMode.labels.rule',
  global: 'home.components.fluxMode.labels.global',
  direct: 'home.components.fluxMode.labels.direct',
}

export const SidebarCollapsedStatusDots = memo(
  function SidebarCollapsedStatusDots() {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const { effectiveSysProxy, tunActive } = useQuickControls()

    return (
      <Tooltip
        title={`${t('settings.sections.proxyControl.fields.systemProxy')}: ${effectiveSysProxy ? t('shared.statuses.enabled') : t('shared.statuses.disabled')} · ${t('settings.sections.proxyControl.fields.tunMode')}: ${tunActive ? t('shared.statuses.enabled') : t('shared.statuses.disabled')}`}
        placement="right"
        arrow
      >
        <ButtonBase
          onClick={() => navigate(navigationItems.home.path)}
          aria-label={t('home.page.title')}
          sx={{
            p: 0.75,
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.75,
          }}
        >
          <Box
            sx={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              bgcolor: effectiveSysProxy ? 'success.main' : 'text.disabled',
            }}
          />
          <Box
            sx={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              bgcolor: tunActive ? 'secondary.main' : 'text.disabled',
            }}
          />
        </ButtonBase>
      </Tooltip>
    )
  },
)

export const SidebarStatusCapsule = memo(function SidebarStatusCapsule() {
  const { t } = useTranslation()
  const theme = useTheme()
  const navigate = useNavigate()
  const isDark = theme.palette.mode === 'dark'

  const { currentMode, effectiveSysProxy, tunActive } = useQuickControls()
  const modeText = currentMode ? t(MODE_LABELS[currentMode]) : '—'

  return (
    <ButtonBase
      onClick={() => navigate(navigationItems.home.path)}
      aria-label={`${t('home.page.title')} · ${modeText}`}
      sx={{
        width: '100%',
        mb: 1,
        px: 1.25,
        py: 0.75,
        borderRadius: 1.75,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 0.75,
        textAlign: 'left',
        bgcolor: isDark
          ? alpha('#131A2A', 0.9)
          : alpha(theme.palette.primary.main, 0.05),
        border: '1px solid',
        borderColor: isDark
          ? 'rgba(148, 163, 184, 0.14)'
          : 'rgba(15, 23, 42, 0.07)',
        transition: 'border-color 0.15s ease',
        '&:hover': {
          borderColor: alpha(theme.palette.primary.main, 0.4),
        },
      }}
    >
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          fontSize: 11,
          color: currentMode ? 'primary.main' : 'text.secondary',
          lineHeight: 1,
        }}
        noWrap
      >
        {modeText}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <Tooltip
          title={
            effectiveSysProxy
              ? t('home.components.proxyTun.status.systemProxyEnabled')
              : t('home.components.proxyTun.status.systemProxyDisabled')
          }
          arrow
        >
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}>
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: effectiveSysProxy ? 'success.main' : 'text.disabled',
              }}
            />
            <Typography
              variant="caption"
              sx={{
                fontSize: 10,
                fontWeight: 600,
                color: effectiveSysProxy ? 'text.primary' : 'text.disabled',
                lineHeight: 1,
              }}
            >
              SYS
            </Typography>
          </Box>
        </Tooltip>

        <Tooltip
          title={
            tunActive
              ? t('home.components.proxyTun.status.tunModeEnabled')
              : t('home.components.proxyTun.status.tunModeDisabled')
          }
          arrow
        >
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}>
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: tunActive ? 'secondary.main' : 'text.disabled',
              }}
            />
            <Typography
              variant="caption"
              sx={{
                fontSize: 10,
                fontWeight: 600,
                color: tunActive ? 'text.primary' : 'text.disabled',
                lineHeight: 1,
              }}
            >
              TUN
            </Typography>
          </Box>
        </Tooltip>
      </Box>
    </ButtonBase>
  )
})
