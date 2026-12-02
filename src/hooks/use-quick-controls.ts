import { useCallback, useSyncExternalStore } from 'react'
import type { BaseConfig } from 'tauri-plugin-flux-core-api'

import { useFlux } from '@/hooks/use-flux'
import { useFluxMode, useRuntimeConfig } from '@/hooks/use-flux-core'
import { useSystemProxyState } from '@/hooks/use-system-proxy-state'
import { useSystemState } from '@/hooks/use-system-state'
import {
  useAppRefreshers,
  useFluxConfigData,
} from '@/providers/app-data-context'
import { patchFluxMode } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { showNotice } from '@/services/notice-service'
import { setCacheData } from '@/services/query-client'
import { requestService } from '@/services/service-request'

export const FLUX_MODES = ['rule', 'global', 'direct'] as const
export type FluxMode = (typeof FLUX_MODES)[number]

const isFluxMode = (mode: string): mode is FluxMode =>
  (FLUX_MODES as readonly string[]).includes(mode)

const toFluxMode = (mode?: string | null): FluxMode | undefined => {
  const normalized = mode?.toLowerCase()
  return normalized && isFluxMode(normalized) ? normalized : undefined
}

interface PendingState {
  mode: FluxMode | null
  sysProxy: boolean | null
  tun: boolean | null
}

let pendingState: PendingState = {
  mode: null,
  sysProxy: null,
  tun: null,
}

const listeners = new Set<() => void>()

const subscribePending = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getPendingSnapshot = () => pendingState

const updatePending = (patch: Partial<PendingState>) => {
  pendingState = { ...pendingState, ...patch }
  for (const listener of listeners) listener()
}

export function useQuickControls() {
  const pending = useSyncExternalStore(subscribePending, getPendingSnapshot)
  const { flux, patchFlux } = useFlux()
  const { indicator: systemProxyIndicator, toggleSystemProxy } =
    useSystemProxyState()
  const {
    runState,
    isTunModeAvailable,
    isLoading: isSystemStateLoading,
  } = useSystemState()
  const { fluxConfig } = useFluxConfigData()
  const { refreshFluxConfig } = useAppRefreshers()

  const controllerMode = toFluxMode(fluxConfig?.mode)
  const needFallback = !controllerMode
  const { data: runtimeConfig } = useRuntimeConfig(needFallback)
  const { data: backendMode, refetch: refetchBackendMode } =
    useFluxMode(needFallback)

  const resolvedMode =
    controllerMode ?? toFluxMode(backendMode) ?? toFluxMode(runtimeConfig?.mode)
  const currentMode = pending.mode ?? resolvedMode

  const effectiveSysProxy = pending.sysProxy ?? systemProxyIndicator
  const tunEnabledFlag = Boolean(flux?.enable_tun_mode)
  const tunActive =
    pending.tun !== null
      ? pending.tun && isTunModeAvailable
      : tunEnabledFlag && isTunModeAvailable
  const coreStopped = !isSystemStateLoading && runState.mode === 'NotRunning'

  const switchMode = useCallback(
    async (mode: FluxMode) => {
      if (pendingState.mode !== null) return
      if (mode === resolvedMode) return
      updatePending({ mode })
      try {
        await mutate(() => patchFluxMode(mode), {
          id: 'patch-flux-mode',
          errorNotice: false,
        })
        setCacheData<BaseConfig>(['getFluxCoreConfig'], (old) =>
          old ? { ...old, mode } : old,
        )
        await Promise.allSettled([refreshFluxConfig(), refetchBackendMode()])
      } catch (error) {
        showNotice.error(error)
      } finally {
        updatePending({ mode: null })
      }
    },
    [refetchBackendMode, refreshFluxConfig, resolvedMode],
  )

  const toggleSysProxy = useCallback(async () => {
    if (pendingState.sysProxy !== null) return
    const next = !systemProxyIndicator
    if (next && coreStopped) {
      showNotice.error('settings.feedback.errors.sysproxy.coreNotReady')
      return
    }
    updatePending({ sysProxy: next })
    try {
      await toggleSystemProxy(next)
    } catch (err) {
      showNotice.error(err)
    } finally {
      updatePending({ sysProxy: null })
    }
  }, [coreStopped, systemProxyIndicator, toggleSystemProxy])

  const toggleTun = useCallback(async () => {
    if (pendingState.tun !== null) return
    const next = !tunEnabledFlag
    if (next && !isTunModeAvailable) {
      requestService({
        reason: 'tunNeedsService',
        restore: { enable_tun_mode: true },
      })
      return
    }
    updatePending({ tun: next })
    try {
      await patchFlux({ enable_tun_mode: next })
    } catch (err) {
      showNotice.error(err)
    } finally {
      updatePending({ tun: null })
    }
  }, [isTunModeAvailable, patchFlux, tunEnabledFlag])

  return {
    currentMode,
    resolvedMode,
    effectiveSysProxy,
    tunActive,
    tunEnabledFlag,
    isTunModeAvailable,
    coreStopped,
    isModePending: pending.mode !== null,
    isSysProxyPending: pending.sysProxy !== null,
    isTunPending: pending.tun !== null,
    switchMode,
    toggleSysProxy,
    toggleTun,
  }
}
