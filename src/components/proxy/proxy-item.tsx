import {
  CheckCircleOutlineRounded,
  StarBorderRounded,
  StarRounded,
} from '@mui/icons-material'
import {
  alpha,
  Box,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  styled,
  type SxProps,
  type Theme,
} from '@mui/material'
import { useTranslation } from 'react-i18next'

import { BaseLoading } from '@/components/base'
import { useProxyDelayState } from '@/hooks/use-proxy-delay-state'
import delayManager from '@/services/delay'
import {
  memberDetails,
  type ProxyGroupView,
  type ResolvedProxyMember,
} from '@/types/proxy-view'

interface Props {
  group: ProxyGroupView
  member: ResolvedProxyMember
  selected: boolean
  pinned?: boolean
  showType?: boolean
  sx?: SxProps<Theme>
  onClick?: (member: ResolvedProxyMember) => void
  onTogglePin?: (groupName: string, member: ResolvedProxyMember) => void
}

const Widget = styled(Box)(() => ({
  padding: '3px 6px',
  fontSize: 14,
  borderRadius: '4px',
  fontVariantNumeric: 'tabular-nums',
}))

const TypeBox = styled('span')(({ theme }) => ({
  display: 'inline-block',
  border: '1px solid #ccc',
  borderColor: alpha(theme.palette.text.secondary, 0.36),
  color: alpha(theme.palette.text.secondary, 0.42),
  borderRadius: 4,
  fontSize: 10,
  marginRight: '4px',
  padding: '0 2px',
  lineHeight: 1.25,
}))

export const ProxyItem = (props: Props) => {
  const { t } = useTranslation()
  const {
    group,
    member,
    selected,
    pinned = false,
    showType = true,
    sx,
    onClick,
    onTogglePin,
  } = props
  const details = memberDetails(member)
  const unresolved = member.kind === 'unresolved'
  const name = member.ref.name
  const type = unresolved ? member.ref.reason : (details?.type ?? '')
  const now = member.kind === 'group' ? member.group.now : undefined

  // -1/<=0 为不显示，-2 为 loading
  const { delayValue, isPreset, timeout, onDelay } = useProxyDelayState(
    member,
    group.name,
  )

  return (
    <ListItem sx={sx}>
      <ListItemButton
        dense
        disabled={unresolved}
        selected={!unresolved && selected}
        onClick={unresolved ? undefined : () => onClick?.(member)}
        sx={[
          { borderRadius: 1.5 },
          ({ palette: { mode, primary } }) => {
            const bgcolor = mode === 'light' ? '#ffffff' : '#131A2A'
            const borderColor =
              mode === 'light'
                ? 'rgba(15, 23, 42, 0.08)'
                : 'rgba(148, 163, 184, 0.14)'
            const selectColor = mode === 'light' ? primary.main : primary.light
            const showDelay = delayValue > 0

            return {
              border: `1px solid ${borderColor}`,
              '&:hover .the-check': { display: !showDelay ? 'block' : 'none' },
              '&:hover .the-delay': { display: showDelay ? 'block' : 'none' },
              '&:hover .the-icon': { display: 'none' },
              '&:hover .the-pin-btn, &:focus-within .the-pin-btn': {
                opacity: 1,
                width: 'auto',
                p: 0.35,
                mr: 0.5,
              },
              '&.Mui-selected': {
                width: `calc(100% + 3px)`,
                marginLeft: `-3px`,
                borderColor: alpha(
                  primary.main,
                  mode === 'light' ? 0.35 : 0.45,
                ),
                borderLeft: `3px solid ${selectColor}`,
                bgcolor:
                  mode === 'light'
                    ? alpha(primary.main, 0.12)
                    : alpha(primary.main, 0.22),
              },
              backgroundColor: bgcolor,
              marginBottom: '8px',
              height: '42px',
            }
          },
        ]}
      >
        <ListItemText
          title={name}
          secondary={
            <>
              <Box
                sx={{
                  display: 'inline-block',
                  marginRight: '8px',
                  fontSize: '14px',
                  color: 'text.primary',
                }}
              >
                {name}
                {showType && now && ` - ${now}`}
              </Box>
              {showType && <TypeBox>{type}</TypeBox>}
              {!unresolved && showType && details?.udp && (
                <TypeBox>UDP</TypeBox>
              )}
              {!unresolved && showType && details?.xudp && (
                <TypeBox>XUDP</TypeBox>
              )}
              {!unresolved && showType && details?.tfo && (
                <TypeBox>TFO</TypeBox>
              )}
              {!unresolved && showType && details?.mptcp && (
                <TypeBox>MPTCP</TypeBox>
              )}
              {!unresolved && showType && details?.smux && (
                <TypeBox>SMUX</TypeBox>
              )}
            </>
          }
        />

        {!unresolved && !isPreset && onTogglePin && (
          <IconButton
            size="small"
            className="the-pin-btn"
            aria-pressed={pinned}
            aria-label={
              pinned
                ? t('proxies.page.tooltips.unpinNode')
                : t('proxies.page.tooltips.pinNode')
            }
            title={
              pinned
                ? t('proxies.page.tooltips.unpinNode')
                : t('proxies.page.tooltips.pinNode')
            }
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onTogglePin(group.name, member)
            }}
            sx={{
              p: pinned ? 0.35 : 0,
              mr: pinned ? 0.5 : 0,
              width: pinned ? 'auto' : 0,
              minWidth: 0,
              overflow: 'hidden',
              opacity: pinned ? 1 : 0,
              color: pinned ? 'warning.main' : 'text.disabled',
              transition: 'opacity 0.15s ease',
              '&:focus-visible': {
                opacity: 1,
                width: 'auto',
                p: 0.35,
                mr: 0.5,
              },
              '@media (hover: none)': {
                opacity: 1,
                width: 'auto',
                p: 0.35,
                mr: 0.5,
              },
              '&:hover': { color: 'warning.main' },
            }}
          >
            {pinned ? (
              <StarRounded sx={{ fontSize: 16 }} />
            ) : (
              <StarBorderRounded sx={{ fontSize: 16 }} />
            )}
          </IconButton>
        )}

        <ListItemIcon
          sx={{
            justifyContent: 'flex-end',
            color: 'primary.main',
            display: isPreset ? 'none' : '',
          }}
        >
          {!unresolved && delayValue === -2 && (
            <Widget>
              <BaseLoading />
            </Widget>
          )}

          {!unresolved && delayValue !== -2 && (
            <Widget
              className="the-check"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                void onDelay()
              }}
              sx={({ palette }) => ({
                display: 'none', // hover 时显示
                ':hover': { bgcolor: alpha(palette.primary.main, 0.15) },
              })}
            >
              {t('shared.actions.check')}
            </Widget>
          )}

          {!unresolved && delayValue > 0 && (
            // 显示延迟
            <Widget
              className="the-delay"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                void onDelay()
              }}
              sx={({ palette }) => ({
                color: delayManager.formatDelayColor(delayValue, timeout),
                ':hover': { bgcolor: alpha(palette.primary.main, 0.15) },
              })}
            >
              {delayManager.formatDelay(delayValue, timeout)}
            </Widget>
          )}

          {!unresolved && delayValue !== -2 && delayValue <= 0 && selected && (
            // 展示已选择的 icon
            <CheckCircleOutlineRounded
              className="the-icon"
              sx={{ fontSize: 16 }}
            />
          )}
        </ListItemIcon>
      </ListItemButton>
    </ListItem>
  )
}
