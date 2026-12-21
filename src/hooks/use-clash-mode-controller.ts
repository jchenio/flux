import { useState } from 'react'
import type { BaseConfig } from 'tauri-plugin-flux-core-api'

import {
  useAppRefreshers,
  useFluxConfigData,
} from '@/providers/app-data-context'
import { patchFluxMode } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { setCacheData } from '@/services/query-client'

import { type ClashMode, resolveClashMode } from './clash-mode'
import { useFluxMode, useRuntimeConfig } from './use-flux-core'

export const useClashModeController = () => {
  const { fluxConfig, isFluxConfigPending } = useFluxConfigData()
  const { refreshFluxConfig } = useAppRefreshers()
  const live = resolveClashMode(fluxConfig?.mode)
  const saved = useFluxMode(!live)
  const runtime = useRuntimeConfig(!live)
  const [optimistic, setOptimistic] = useState<{ mode: ClashMode }>()

  const onChangeMode = async (mode: ClashMode) => {
    const intent = { mode }
    setOptimistic(intent)
    try {
      await mutate(() => patchFluxMode(mode), {
        id: 'patch-flux-mode',
        onFulfilled: () => {
          void setCacheData(['getFluxMode'], mode)
          void setCacheData<BaseConfig>(['getFluxCoreConfig'], (old) =>
            old ? { ...old, mode } : old,
          )
        },
      })
    } catch {
      // mutate already reported the failed command.
      return
    } finally {
      setOptimistic((current) => (current === intent ? undefined : current))
    }
    await Promise.allSettled([refreshFluxConfig(), saved.refetch()])
  }

  return {
    currentMode:
      optimistic?.mode ??
      resolveClashMode(live, saved.data, runtime.data?.mode),
    isPending: isFluxConfigPending || saved.isPending || runtime.isPending,
    onChangeMode,
  }
}
