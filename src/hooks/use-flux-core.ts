import { useLockFn } from 'ahooks'
import i18n from 'i18next'
import { useCallback } from 'react'
import { getVersion } from 'tauri-plugin-flux-core-api'

import {
  getFluxInfo,
  getFluxMode,
  getRuntimeConfig,
  patchFluxCoreConfig,
} from '@/services/cmds'
import { mutate } from '@/services/mutate'
import {
  revalidateQuery,
  setCacheData,
  useQuery,
} from '@/services/query-client'

type MutateFluxUpdater =
  | ((old: IConfigData | undefined) => IConfigData | undefined)
  | IConfigData
  | undefined

const PORT_KEYS = [
  'port',
  'socks-port',
  'mixed-port',
  'redir-port',
  'tproxy-port',
] as const

type FluxInfoPatch = Partial<
  Pick<
    IConfigData,
    | 'port'
    | 'socks-port'
    | 'mixed-port'
    | 'redir-port'
    | 'tproxy-port'
    | 'external-controller'
    | 'secret'
  >
>

const hasFluxInfoPayload = (patch: FluxInfoPatch) =>
  PORT_KEYS.some((key) => patch[key] != null) ||
  patch['external-controller'] != null ||
  patch.secret != null

const validatePortRange = (port: number) => {
  if (port < 1000) {
    throw new Error(
      i18n.t(($) => $.settings.modals.fluxPort.messages.portTooLow),
    )
  }
  if (port > 65535) {
    throw new Error(
      i18n.t(($) => $.settings.modals.fluxPort.messages.portTooHigh),
    )
  }
}

const validatePorts = (patch: FluxInfoPatch) => {
  PORT_KEYS.forEach((key) => {
    const port = patch[key]
    if (!port) return
    validatePortRange(port)
  })
}

export const useRuntimeConfig = (shouldFetch: boolean = true) => {
  return useQuery({
    queryKey: ['getRuntimeConfig'],
    queryFn: getRuntimeConfig,
    enabled: shouldFetch,
  })
}

// Fault-tolerant fallback for the current proxy mode, read straight from the
// saved flux core config on the backend (bypasses the strict BaseConfig path).
export const useFluxMode = (shouldFetch: boolean = true) => {
  return useQuery({
    queryKey: ['getFluxMode'],
    queryFn: getFluxMode,
    enabled: shouldFetch,
  })
}

export const useFluxCore = () => {
  const { data: flux } = useRuntimeConfig()

  const { data: versionData, refetch: mutateVersion } = useQuery({
    queryKey: ['getVersion'],
    queryFn: getVersion,
  })

  // Stable identity: consumers pass mutateFluxCore into their own callbacks.
  // revalidateQuery hits the same cache key refetch would, without capturing
  // the per-render refetch closure.
  const mutateFluxCore = useCallback(
    (updater?: MutateFluxUpdater, revalidate?: boolean) => {
      if (updater === undefined) {
        return revalidateQuery(['getRuntimeConfig'])
      }
      void setCacheData<IConfigData>(['getRuntimeConfig'], updater)
      if (revalidate !== false) {
        return revalidateQuery(['getRuntimeConfig'])
      }
      return Promise.resolve()
    },
    [],
  )

  const patchFluxCore = useLockFn(async (patch: Partial<IConfigData>) => {
    await mutate(() => patchFluxCoreConfig(patch), {
      id: 'patch-flux-core-config',
      revalidate: [['getRuntimeConfig']],
      errorNotice: false,
    })
  })

  const version = versionData?.meta
    ? `${versionData.version} mihomo`
    : versionData?.version || '-'

  return {
    flux,
    version,
    mutateFluxCore,
    mutateVersion,
    patchFluxCore,
  }
}

export const useFluxInfo = () => {
  const { data: fluxInfo, refetch: mutateInfo } = useQuery({
    queryKey: ['getFluxInfo'],
    queryFn: getFluxInfo,
  })

  const patchInfo = useLockFn(async (patch: FluxInfoPatch) => {
    if (!hasFluxInfoPayload(patch)) return

    validatePorts(patch)

    await mutate(() => patchFluxCoreConfig(patch), {
      id: 'patch-flux-info',
      revalidate: [['getFluxInfo'], ['getFluxConfig']],
      errorNotice: false,
    })
  })

  const invalidateFluxCoreConfig = useCallback(
    () => revalidateQuery(['getFluxConfig']),
    [],
  )

  return {
    fluxInfo,
    mutateInfo,
    patchInfo,
    invalidateFluxCoreConfig,
  }
}
