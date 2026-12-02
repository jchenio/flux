import {
  CheckCircleOutlineRounded,
  StarBorderRounded,
  StarRounded,
} from '@mui/icons-material'
import {
  alpha,
  Box,
  IconButton,
  ListItemButton,
  styled,
  Typography,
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
  onClick?: (member: ResolvedProxyMember) => void
  onTogglePin?: (groupName: string, member: ResolvedProxyMember) => void
}

// 多列布局
export const ProxyItemMini = (props: Props) => {
  const {
    group,
    member,
    selected,
    pinned = false,
    showType = true,
    onClick,
    onTogglePin,
  } = props
  const details = memberDetails(member)
  const unresolved = member.kind === 'unresolved'
  const name = member.ref.name
  const type = unresolved ? member.ref.reason : (details?.type ?? '')
  const now = member.kind === 'group' ? member.group.now : undefined

  const { t } = useTranslation()

  // -1/<=0 为不显示，-2 为 loading
  const { delayValue, isPreset, timeout, onDelay } = useProxyDelayState(
    member,
    group.name,
  )

  return (
    <ListItemButton
      dense
      disabled={unresolved}
      selected={!unresolved && selected}
      onClick={unresolved ? undefined : () => onClick?.(member)}
      sx={[
        {
          height: 56,
          borderRadius: 1.5,
          pl: 1.5,
          pr: 1,
          justifyContent: 'space-between',
          alignItems: 'center',
        },
        ({ palette: { mode, primary } }) => {
          const bgcolor = mode === 'light' ? '#ffffff' : '#131A2A'
          const borderColor =
            mode === 'light'
              ? 'rgba(15, 23, 42, 0.08)'
              : 'rgba(148, 163, 184, 0.14)'
          const showDelay = delayValue > 0
          const selectColor = mode === 'light' ? primary.main : primary.light

          return {
            border: `1px solid ${borderColor}`,
            '&:hover .the-check': { display: !showDelay ? 'block' : 'none' },
            '&:hover .the-delay': { display: showDelay ? 'block' : 'none' },
            '&:hover .the-icon': { display: 'none' },
            '&:hover .the-pin-btn, &:focus-within .the-pin-btn': {
              opacity: 1,
              width: 'auto',
              p: 0.25,
            },
            '& .the-pin, & .the-unpin': {
              position: 'absolute',
              fontSize: '12px',
              top: '-6px',
              right: '2px',
            },
            '& .the-unpin': { filter: 'grayscale(1)' },
            '&.Mui-selected': {
              width: `calc(100% + 3px)`,
              marginLeft: `-3px`,
              borderColor: alpha(primary.main, mode === 'light' ? 0.35 : 0.45),
              borderLeft: `3px solid ${selectColor}`,
              bgcolor:
                mode === 'light'
                  ? alpha(primary.main, 0.12)
                  : alpha(primary.main, 0.22),
            },
            backgroundColor: bgcolor,
          }
        },
      ]}
    >
      <Box title={`${name}\n${now ?? ''}`} sx={{ overflow: 'hidden' }}>
        <Typography
          variant="body2"
          component="div"
          color="text.primary"
          sx={{
            display: 'block',
            textOverflow: 'ellipsis',
            wordBreak: 'break-all',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
          }}
        >
          {name}
        </Typography>

        {showType && (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'nowrap',
              flex: 'none',
              marginTop: '4px',
            }}
          >
            {now && (
              <Typography
                variant="body2"
                component="div"
                color="text.secondary"
                sx={{
                  display: 'block',
                  textOverflow: 'ellipsis',
                  wordBreak: 'break-all',
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                  marginRight: '8px',
                }}
              >
                {now}
              </Typography>
            )}
            <TypeBox color="text.secondary" component="span">
              {type}
            </TypeBox>
            {!unresolved && details?.udp && (
              <TypeBox color="text.secondary" component="span">
                UDP
              </TypeBox>
            )}
            {!unresolved && details?.xudp && (
              <TypeBox color="text.secondary" component="span">
                XUDP
              </TypeBox>
            )}
            {!unresolved && details?.tfo && (
              <TypeBox color="text.secondary" component="span">
                TFO
              </TypeBox>
            )}
            {!unresolved && details?.mptcp && (
              <TypeBox color="text.secondary" component="span">
                MPTCP
              </TypeBox>
            )}
            {!unresolved && details?.smux && (
              <TypeBox color="text.secondary" component="span">
                SMUX
              </TypeBox>
            )}
          </Box>
        )}
      </Box>
      <Box
        sx={{
          ml: 0.5,
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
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
              p: pinned ? 0.25 : 0,
              width: pinned ? 'auto' : 0,
              minWidth: 0,
              overflow: 'hidden',
              opacity: pinned ? 1 : 0,
              color: pinned ? 'warning.main' : 'text.disabled',
              transition: 'opacity 0.15s ease',
              '&:focus-visible': {
                opacity: 1,
                width: 'auto',
                p: 0.25,
              },
              '@media (hover: none)': {
                opacity: 1,
                width: 'auto',
                p: 0.25,
              },
              '&:hover': { color: 'warning.main' },
            }}
          >
            {pinned ? (
              <StarRounded sx={{ fontSize: 15 }} />
            ) : (
              <StarBorderRounded sx={{ fontSize: 15 }} />
            )}
          </IconButton>
        )}
        <Box sx={{ color: 'primary.main', display: isPreset ? 'none' : '' }}>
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

          {!unresolved && delayValue >= 0 && (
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
          {!unresolved &&
            type !== 'Direct' &&
            delayValue !== -2 &&
            delayValue < 0 &&
            selected && (
              // 展示已选择的 icon
              <CheckCircleOutlineRounded
                className="the-icon"
                sx={{ fontSize: 16, mr: 0.5, display: 'block' }}
              />
            )}
        </Box>
      </Box>
      {!unresolved && group.fixed && group.fixed === name && (
        // 展示 fixed 状态
        <span
          className={name === group.now ? 'the-pin' : 'the-unpin'}
          title={
            group.type === 'URLTest'
              ? t('proxies.page.labels.delayCheckReset')
              : ''
          }
        >
          📌
        </span>
      )}
    </ListItemButton>
  )
}

const Widget = styled(Box)(({ theme: { typography } }) => ({
  padding: '2px 4px',
  fontSize: 14,
  fontFamily: typography.fontFamily,
  borderRadius: '4px',
  fontVariantNumeric: 'tabular-nums',
}))

const TypeBox = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'component',
})<{ component?: React.ElementType }>(({ theme: { typography } }) => ({
  display: 'inline-block',
  border: '1px solid #ccc',
  borderColor: 'text.secondary',
  color: 'text.secondary',
  borderRadius: 4,
  fontSize: 10,
  fontFamily: typography.fontFamily,
  marginRight: '4px',
  marginTop: 'auto',
  padding: '0 4px',
  lineHeight: 1.5,
}))
