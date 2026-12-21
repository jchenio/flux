import { FluxCoreWebSocket, type Memory } from 'tauri-plugin-flux-core-api'

import { useFluxCoreWsSubscription } from './use-flux_core-ws-subscription'

export interface IMemoryUsageItem {
  inuse: number
  oslimit?: number
}

const FALLBACK_MEMORY_USAGE: IMemoryUsageItem = { inuse: 0 }
const DUPLICATE_MEMORY_WINDOW_MS = 50

let lastMemorySignature = ''
let lastMemoryTimestamp = 0

const shouldSkipDuplicateMemory = (memory: IMemoryUsageItem) => {
  const now = Date.now()
  const signature = `${memory.inuse}:${memory.oslimit ?? ''}`

  if (
    signature === lastMemorySignature &&
    now - lastMemoryTimestamp <= DUPLICATE_MEMORY_WINDOW_MS
  ) {
    return true
  }

  lastMemorySignature = signature
  lastMemoryTimestamp = now
  return false
}

export const useMemoryData = (options?: { enabled?: boolean }) => {
  const enabled = options?.enabled ?? true

  const { response, refresh } = useFluxCoreWsSubscription<
    IMemoryUsageItem,
    Memory
  >({
    subscriptionKey: enabled ? 'getFluxMemory' : null,
    fallbackData: FALLBACK_MEMORY_USAGE,
    connect: () => FluxCoreWebSocket.connect_memory(),
    throttleMs: 500,
    setupHandlers: ({ next }) => ({
      handleMessage: (data) => {
        if (!shouldSkipDuplicateMemory(data)) next(data)
      },
    }),
  })

  return { response, refreshGetFluxMemory: refresh }
}
