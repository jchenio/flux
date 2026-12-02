import { GitHub, HelpOutlineRounded } from '@mui/icons-material'
import {
  alpha,
  Box,
  ButtonGroup,
  Grid,
  IconButton,
  Tab,
  Tabs,
  useTheme,
} from '@mui/material'
import { useLockFn } from 'ahooks'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { BasePage } from '@/components/base'
import SettingFlux from '@/components/setting/setting-flux'
import SettingFluxAdvanced from '@/components/setting/setting-flux-advanced'
import SettingFluxBasic from '@/components/setting/setting-flux-basic'
import SettingSystem from '@/components/setting/setting-system'
import { SettingsSearch } from '@/components/setting/settings-search'
import { showNotice } from '@/services/notice-service'
import { useThemeMode } from '@/services/states'
import type { TranslationKey } from '@/types/generated/i18n-keys'
import { openExternalUrl } from '@/utils/open-external-url'

type SettingTab = 'all' | 'system' | 'core' | 'basic' | 'advanced'

const SETTING_TABS: Array<{ id: SettingTab; label: TranslationKey }> = [
  { id: 'all', label: 'settings.page.tabs.all' },
  { id: 'system', label: 'settings.sections.system.title' },
  { id: 'core', label: 'settings.sections.flux.title' },
  { id: 'basic', label: 'settings.components.flux.basic.title' },
  { id: 'advanced', label: 'settings.components.flux.advanced.title' },
]

const SettingPage = () => {
  const { t } = useTranslation()
  const theme = useTheme()
  const [activeTab, setActiveTab] = useState<SettingTab>('all')
  const [scrollResetKey, setScrollResetKey] = useState(0)
  const tabBeforeLocateRef = useRef<SettingTab | null>(null)

  const handleManualTabInteraction = () => {
    tabBeforeLocateRef.current = null
    setScrollResetKey((prev) => prev + 1)
  }

  const onError = (err: any) => {
    showNotice.error(err)
  }

  const toGithubRepo = useLockFn(() =>
    openExternalUrl('https://github.com/jchenio/flux').catch(onError),
  )

  const toGithubDoc = useLockFn(() =>
    openExternalUrl('https://github.com/jchenio/flux#faq').catch(onError),
  )

  const mode = useThemeMode()
  const isDark = mode === 'light' ? false : true
  const cardSx = {
    borderRadius: 2,
    backgroundColor: isDark ? '#131A2A' : '#ffffff',
    border: '1px solid',
    borderColor: isDark
      ? 'rgba(148, 163, 184, 0.14)'
      : 'rgba(15, 23, 42, 0.08)',
  }

  const showSystem = activeTab === 'all' || activeTab === 'system'
  const showCore = activeTab === 'all' || activeTab === 'core'
  const showBasic = activeTab === 'all' || activeTab === 'basic'
  const showAdvanced = activeTab === 'all' || activeTab === 'advanced'
  const showLeftColumn = showSystem || showCore
  const showRightColumn = showBasic || showAdvanced

  return (
    <SettingsSearch
      scrollRestoreResetKey={scrollResetKey}
      onBeforeLocate={() => {
        if (activeTab !== 'all') {
          tabBeforeLocateRef.current = activeTab
          setActiveTab('all')
        }
      }}
      onClearSearch={() => {
        if (tabBeforeLocateRef.current) {
          setActiveTab(tabBeforeLocateRef.current)
          tabBeforeLocateRef.current = null
        }
      }}
    >
      {(searchHeader, results, hidden) => (
        <BasePage
          title={t('settings.page.title')}
          header={
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              {searchHeader}
              <ButtonGroup
                variant="contained"
                aria-label={t('settings.page.actionsGroupLabel')}
              >
                <IconButton
                  size="medium"
                  color="inherit"
                  title={t('settings.page.actions.manual')}
                  onClick={toGithubDoc}
                >
                  <HelpOutlineRounded fontSize="inherit" />
                </IconButton>

                <IconButton
                  size="medium"
                  color="inherit"
                  title={t('settings.page.actions.github')}
                  onClick={toGithubRepo}
                >
                  <GitHub fontSize="inherit" />
                </IconButton>
              </ButtonGroup>
            </Box>
          }
        >
          {results}
          {!hidden && (
            <Box
              sx={{
                mb: 1.5,
                p: 0.5,
                borderRadius: 2,
                bgcolor: isDark ? '#131A2A' : '#ffffff',
                border: '1px solid',
                borderColor: isDark
                  ? 'rgba(148, 163, 184, 0.14)'
                  : 'rgba(15, 23, 42, 0.08)',
              }}
            >
              <Tabs
                value={activeTab}
                onChange={(_event, next: SettingTab) => {
                  handleManualTabInteraction()
                  setActiveTab(next)
                }}
                variant="scrollable"
                scrollButtons="auto"
                slotProps={{ indicator: { sx: { display: 'none' } } }}
                sx={{
                  minHeight: 34,
                  '& .MuiTab-root': {
                    minHeight: 34,
                    py: 0.5,
                    px: 1.5,
                    borderRadius: 1.5,
                    textTransform: 'none',
                    fontSize: 13,
                    fontWeight: 500,
                    color: 'text.secondary',
                    '&.Mui-selected': {
                      color: 'primary.main',
                      fontWeight: 600,
                      bgcolor: alpha(
                        theme.palette.primary.main,
                        isDark ? 0.18 : 0.1,
                      ),
                    },
                  },
                }}
              >
                {SETTING_TABS.map((tab) => (
                  <Tab
                    key={tab.id}
                    value={tab.id}
                    label={t(tab.label)}
                    onClick={handleManualTabInteraction}
                  />
                ))}
              </Tabs>
            </Box>
          )}
          <Grid
            container
            spacing={1.5}
            columns={{ xs: 6, sm: 6, md: 12 }}
            sx={{ display: hidden ? 'none' : undefined }}
          >
            <Grid
              size={activeTab === 'all' ? 6 : { xs: 6, md: 12 }}
              sx={{
                display: showLeftColumn ? undefined : 'none',
                maxWidth: activeTab === 'all' ? undefined : 860,
              }}
            >
              <Box
                sx={{
                  ...cardSx,
                  marginBottom: showCore ? 1.5 : 0,
                  display: showSystem ? undefined : 'none',
                }}
              >
                <SettingSystem onError={onError} />
              </Box>
              <Box
                sx={{
                  ...cardSx,
                  display: showCore ? undefined : 'none',
                }}
              >
                <SettingFlux onError={onError} />
              </Box>
            </Grid>
            <Grid
              size={activeTab === 'all' ? 6 : { xs: 6, md: 12 }}
              sx={{
                display: showRightColumn ? undefined : 'none',
                maxWidth: activeTab === 'all' ? undefined : 860,
              }}
            >
              <Box
                sx={{
                  ...cardSx,
                  marginBottom: showAdvanced ? 1.5 : 0,
                  display: showBasic ? undefined : 'none',
                }}
              >
                <SettingFluxBasic onError={onError} />
              </Box>
              <Box
                sx={{
                  ...cardSx,
                  display: showAdvanced ? undefined : 'none',
                }}
              >
                <SettingFluxAdvanced onError={onError} />
              </Box>
            </Grid>
          </Grid>
        </BasePage>
      )}
    </SettingsSearch>
  )
}

export default SettingPage
