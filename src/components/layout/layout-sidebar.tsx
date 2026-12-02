import { DragDropProvider, KeyboardSensor, PointerSensor } from '@dnd-kit/react'
import { SearchRounded } from '@mui/icons-material'
import {
  alpha,
  Box,
  ButtonBase,
  IconButton,
  List,
  ListSubheader,
  Menu,
  MenuItem,
  SvgIcon,
  Tooltip,
  Typography,
} from '@mui/material'
import { Fragment, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'

import iconDark from '@/assets/image/icon_dark.svg?react'
import iconLight from '@/assets/image/icon_light.svg?react'
import LogoSvg from '@/assets/image/logo.svg?react'
import { useFlux } from '@/hooks/use-flux'
import { useNavMenuOrder } from '@/pages/_layout/hooks'
import { navItems } from '@/pages/_navigation'
import { navigationItems } from '@/pages/_navigation-meta'
import type { TranslationKey } from '@/types/generated/i18n-keys'
import getSystem from '@/utils/get-system'

import { SortableItem } from '../base'

import { openCommandPalette } from './command-palette-events'
import { LayoutItem } from './layout-item'
import { LayoutTraffic } from './layout-traffic'
import {
  SidebarCollapsedStatusDots,
  SidebarStatusCapsule,
} from './sidebar-status-capsule'
import { UpdateButton } from './update-button'

type MenuContextPosition = { top: number; left: number }

interface LayoutSidebarProps {
  isDark: boolean
  isCollapsed: boolean
}

const SENSORS = [PointerSensor, KeyboardSensor]
const OS = getSystem()

const NAV_GROUPS: Array<{
  id: string
  label: TranslationKey
  paths: readonly string[]
}> = [
  {
    id: 'core',
    label: 'layout.components.navigation.groups.core',
    paths: [
      navigationItems.home.path,
      navigationItems.proxies.path,
      navigationItems.profiles.path,
    ],
  },
  {
    id: 'diagnostics',
    label: 'layout.components.navigation.groups.diagnostics',
    paths: [
      navigationItems.connections.path,
      navigationItems.rules.path,
      navigationItems.logs.path,
      navigationItems.unlock.path,
    ],
  },
  {
    id: 'system',
    label: 'layout.components.navigation.groups.system',
    paths: [navigationItems.settings.path],
  },
]

const GROUPED_PATH_SET = new Set(NAV_GROUPS.flatMap((group) => group.paths))

export const LayoutSidebar = (props: LayoutSidebarProps) => {
  const { isDark, isCollapsed } = props
  const { t } = useTranslation()
  const { flux, mutateFlux, patchFlux } = useFlux()
  const [menuUnlocked, setMenuUnlocked] = useState(false)
  const [menuContextPosition, setMenuContextPosition] =
    useState<MenuContextPosition | null>(null)

  const handleMenuOrderOptimisticUpdate = useCallback(
    (order: string[]) => {
      mutateFlux((prev) => (prev ? { ...prev, menu_order: order } : prev))
    },
    [mutateFlux],
  )

  const handleMenuOrderPersist = useCallback(
    (order: string[]) => patchFlux({ menu_order: order }),
    [patchFlux],
  )

  const {
    menuOrder,
    navItemMap,
    handleMenuDragEnd,
    isDefaultOrder,
    resetMenuOrder,
  } = useNavMenuOrder({
    enabled: menuUnlocked,
    items: navItems,
    storedOrder: flux?.menu_order,
    onOptimisticUpdate: handleMenuOrderOptimisticUpdate,
    onPersist: handleMenuOrderPersist,
  })

  const handleMenuContextMenu = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      event.preventDefault()
      event.stopPropagation()
      setMenuContextPosition({ top: event.clientY, left: event.clientX })
    },
    [],
  )

  const handleMenuContextClose = useCallback(() => {
    setMenuContextPosition(null)
  }, [])

  const handleResetMenuOrder = useCallback(() => {
    setMenuContextPosition(null)
    void resetMenuOrder()
  }, [resetMenuOrder])

  const handleUnlockMenu = useCallback(() => {
    setMenuUnlocked(true)
    setMenuContextPosition(null)
  }, [])

  const handleLockMenu = useCallback(() => {
    setMenuUnlocked(false)
    setMenuContextPosition(null)
  }, [])

  const handleToggleNavCollapsed = useCallback(() => {
    setMenuContextPosition(null)
    void patchFlux({ collapse_navbar: !isCollapsed })
  }, [isCollapsed, patchFlux])

  // Navigation menu items
  const showGroupedNav = !menuUnlocked && !isCollapsed && isDefaultOrder
  const ungroupedPaths = menuOrder.filter((path) => !GROUPED_PATH_SET.has(path))
  const navMenuItems = showGroupedNav
    ? [
        ...NAV_GROUPS.map((group, groupIndex) => (
          <Fragment key={group.id}>
            <ListSubheader
              component="li"
              disableSticky
              disableGutters
              sx={{
                bgcolor: 'transparent',
                px: 2.25,
                pt: groupIndex === 0 ? 0.25 : 1,
                pb: 0.25,
                lineHeight: 1.4,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'text.disabled',
              }}
            >
              {t(group.label)}
            </ListSubheader>
            {group.paths.map((path) => {
              const item = navItemMap.get(path)
              if (!item) return null
              return (
                <LayoutItem key={item.path} to={item.path} icon={item.icon}>
                  {t(item.label)}
                </LayoutItem>
              )
            })}
          </Fragment>
        )),
        ...ungroupedPaths.map((path) => {
          const item = navItemMap.get(path)
          if (!item) return null
          return (
            <LayoutItem key={item.path} to={item.path} icon={item.icon}>
              {t(item.label)}
            </LayoutItem>
          )
        }),
      ]
    : menuOrder.map((path, index) => {
        const item = navItemMap.get(path)
        if (!item) return null

        // A registered sortable, even a disabled one, gets the drag-and-drop ARIA
        // attributes, so screen readers announce every item as a disabled draggable.
        if (!menuUnlocked) {
          return (
            <LayoutItem key={item.path} to={item.path} icon={item.icon}>
              {t(item.label)}
            </LayoutItem>
          )
        }

        return (
          <SortableItem key={item.path} id={item.path} index={index}>
            {(sortable) => (
              <LayoutItem to={item.path} icon={item.icon} sortable={sortable}>
                {t(item.label)}
              </LayoutItem>
            )}
          </SortableItem>
        )
      })

  return (
    <div className="layout-content__left">
      {/* Logo */}
      <div className="the-logo" data-tauri-drag-region="false">
        <div
          data-tauri-drag-region="true"
          style={{
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <SvgIcon
            component={isDark ? iconDark : iconLight}
            style={{
              height: '30px',
              width: '30px',
              flexShrink: 0,
            }}
            inheritViewBox
          />
          <LogoSvg
            fill={isDark ? '#F8FAFC' : '#0F172A'}
            style={{ height: '22px', width: 'auto' }}
          />
        </div>
        <UpdateButton className="the-newbtn" />
      </div>

      {/* Quick command palette trigger */}
      <Box sx={{ px: 1.75, mb: 0.75 }}>
        <ButtonBase
          onClick={openCommandPalette}
          aria-label={t('layout.components.commandPalette.trigger')}
          sx={(theme) => ({
            width: '100%',
            px: 1.25,
            py: 0.65,
            borderRadius: 1.75,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            bgcolor:
              theme.palette.mode === 'dark'
                ? alpha('#131A2A', 0.9)
                : alpha(theme.palette.text.primary, 0.04),
            border: '1px solid',
            borderColor:
              theme.palette.mode === 'dark'
                ? 'rgba(148, 163, 184, 0.14)'
                : 'rgba(15, 23, 42, 0.08)',
            color: 'text.secondary',
            transition: 'border-color 0.15s ease, color 0.15s ease',
            '&:hover': {
              borderColor: alpha(theme.palette.primary.main, 0.45),
              color: 'text.primary',
            },
          })}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <SearchRounded sx={{ fontSize: 15 }} />
            <Typography variant="caption" sx={{ fontSize: 12 }}>
              {t('layout.components.commandPalette.trigger')}
            </Typography>
          </Box>
          <Box
            component="kbd"
            sx={{
              px: 0.6,
              py: 0.1,
              borderRadius: 0.75,
              fontSize: 10,
              fontFamily: 'inherit',
              fontWeight: 600,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            {OS === 'macos' ? '⌘K' : 'Ctrl K'}
          </Box>
        </ButtonBase>
      </Box>

      {/* Edit navigation menu badge */}
      {menuUnlocked && (
        <Box
          sx={(theme) => ({
            px: 1.5,
            py: 0.75,
            mx: 'auto',
            mb: 1,
            maxWidth: 250,
            borderRadius: 1.5,
            fontSize: 12,
            fontWeight: 600,
            textAlign: 'center',
            color: theme.palette.warning.contrastText,
            bgcolor:
              theme.palette.mode === 'light'
                ? theme.palette.warning.main
                : theme.palette.warning.dark,
          })}
        >
          {t('layout.components.navigation.menu.reorderMode')}
        </Box>
      )}

      {/* Navigation menu */}
      <List className="the-menu" onContextMenu={handleMenuContextMenu}>
        <DragDropProvider sensors={SENSORS} onDragEnd={handleMenuDragEnd}>
          {navMenuItems}
        </DragDropProvider>
      </List>

      {/* Context menu */}
      <Menu
        open={Boolean(menuContextPosition)}
        onClose={handleMenuContextClose}
        anchorReference="anchorPosition"
        anchorPosition={
          menuContextPosition
            ? {
                top: menuContextPosition.top,
                left: menuContextPosition.left,
              }
            : undefined
        }
        transitionDuration={200}
        slotProps={{
          list: {
            sx: { py: 0.5 },
          },
        }}
      >
        <MenuItem onClick={handleToggleNavCollapsed} dense>
          {isCollapsed
            ? t('layout.components.navigation.menu.expandNavBar')
            : t('layout.components.navigation.menu.collapseNavBar')}
        </MenuItem>
        <MenuItem
          onClick={menuUnlocked ? handleLockMenu : handleUnlockMenu}
          dense
        >
          {menuUnlocked
            ? t('layout.components.navigation.menu.lock')
            : t('layout.components.navigation.menu.unlock')}
        </MenuItem>
        <MenuItem
          onClick={handleResetMenuOrder}
          dense
          disabled={isDefaultOrder}
        >
          {t('layout.components.navigation.menu.restoreDefaultOrder')}
        </MenuItem>
      </Menu>

      {/* Status capsule & Traffic */}
      <div className="the-traffic">
        <Box sx={{ px: 1.75 }}>
          <SidebarStatusCapsule />
        </Box>
        <LayoutTraffic />
      </div>

      {/* Collapsed sidebar compact quick-jump & status dots */}
      <div className="the-collapsed-footer">
        <Tooltip
          title={`${t('layout.components.commandPalette.trigger')} (${OS === 'macos' ? '⌘K' : 'Ctrl K'})`}
          placement="right"
          arrow
        >
          <IconButton
            size="small"
            onClick={openCommandPalette}
            aria-label={t('layout.components.commandPalette.trigger')}
            sx={{ color: 'text.secondary' }}
          >
            <SearchRounded fontSize="small" />
          </IconButton>
        </Tooltip>
        <SidebarCollapsedStatusDots />
      </div>
    </div>
  )
}
