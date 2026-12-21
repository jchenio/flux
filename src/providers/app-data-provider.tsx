import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getBaseConfig,
  getRuleProviders,
  getRules,
} from 'tauri-plugin-flux-core-api'

import { resolveClashMode } from '@/hooks/clash-mode'
import { useFlux } from '@/hooks/use-flux'
import { useFluxInfo, useRuntimeConfig } from '@/hooks/use-flux-core'
import { getProxyView, getSystemProxy } from '@/services/cmds'
import { useQuery } from '@/services/query-client'
import { useRunState } from '@/store/app-store-context'
import { resolveDisplayedMixedPort } from '@/utils/mixed-port'

import {
  FluxConfigContext,
  CoreDataStatusContext,
  ProxiesContext,
  RefreshersContext,
  RulesContext,
  SystemContext,
} from './app-data-context'

const TQ_FLUX_CORE = {
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  staleTime: 1500,
  retry: 3,
  // SWR's default retry waits about 2^retryCount * errorRetryInterval with
  // jitter, so 100 reproduces the previous 200 * 2^attempt backoff.
  retryDelay: 100,
} as const

const TQ_DEFAULTS = {
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
  staleTime: 5000,
  retry: 2,
} as const

function useStableFn<T extends (...args: any[]) => any>(fn: T): T {
  const ref = useRef(fn)
  ref.current = fn
  return useCallback((...args: Parameters<T>) => ref.current(...args), []) as T
}

// 全局数据提供者组件
export const AppDataProvider = ({
  children,
}: {
  children: React.ReactNode
}) => {
  const { flux } = useFlux()
  const { data: runtimeConfig } = useRuntimeConfig()
  const { fluxInfo } = useFluxInfo()
  const [proxyViewConsumers, setProxyViewConsumers] = useState(0)
  const registerProxyViewConsumer = useCallback(() => {
    setProxyViewConsumers((count) => count + 1)
    return () => setProxyViewConsumers((count) => count - 1)
  }, [])

  const {
    data: proxyView,
    error: proxyViewError,
    isPending: isProxyViewPending,
    refetch: _refetchProxyView,
  } = useQuery({
    queryKey: ['getProxyView'],
    queryFn: getProxyView,
    refetchInterval: proxyViewConsumers > 0 ? 15000 : false,
    refetchIntervalInBackground: false,
    ...TQ_FLUX_CORE,
  })

  const {
    data: fluxConfig,
    isPending: isFluxConfigPending,
    refetch: _refetchFluxConfig,
  } = useQuery({
    queryKey: ['getFluxCoreConfig'],
    queryFn: getBaseConfig,
    ...TQ_FLUX_CORE,
  })

  const { data: ruleProviders, refetch: _refetchRuleProviders } = useQuery({
    queryKey: ['getRuleProviders'],
    queryFn: getRuleProviders,
    ...TQ_FLUX_CORE,
    revalidateOnMount: false,
  })

  const { data: rulesData, refetch: _refetchRules } = useQuery({
    queryKey: ['getRules'],
    queryFn: getRules,
    ...TQ_FLUX_CORE,
  })

  const { data: sysproxy, refetch: _refetchSysproxy } = useQuery({
    queryKey: ['getSystemProxy'],
    queryFn: getSystemProxy,
    ...TQ_DEFAULTS,
  })

  // Store-owned run state; the event bus and the store's safety net write it.
  const runState = useRunState()
  const isRunningModePending = runState == null
  const runningMode = runState?.mode

  const refreshProxy = useStableFn(_refetchProxyView)
  const refreshFluxConfig = useStableFn(_refetchFluxConfig)
  const refreshRules = useStableFn(_refetchRules)
  const refreshSysproxy = useStableFn(_refetchSysproxy)
  const refreshRuleProviders = useStableFn(_refetchRuleProviders)

  const retriedConfigRef = useRef(false)
  useEffect(() => {
    if (runningMode === 'NotRunning') {
      retriedConfigRef.current = false
      return
    }
    if (!runningMode || isFluxConfigPending || retriedConfigRef.current) return
    if (resolveClashMode(fluxConfig?.mode)) return

    // SWR may exhaust its retries before the core starts accepting requests.
    retriedConfigRef.current = true
    void refreshFluxConfig()
  }, [runningMode, isFluxConfigPending, fluxConfig?.mode, refreshFluxConfig])

  const refreshAll = useCallback(async () => {
    await Promise.all([
      refreshProxy(),
      refreshFluxConfig(),
      refreshRules(),
      refreshSysproxy(),
      refreshRuleProviders(),
    ])
  }, [
    refreshProxy,
    refreshFluxConfig,
    refreshRules,
    refreshSysproxy,
    refreshRuleProviders,
  ])

  const proxiesValue = useMemo(
    () => ({
      proxyView,
      isProxyViewPending,
      isProxyViewError: Boolean(proxyViewError),
      registerConsumer: registerProxyViewConsumer,
    }),
    [proxyView, isProxyViewPending, proxyViewError, registerProxyViewConsumer],
  )

  const rulesValue = useMemo(
    () => ({
      rules: rulesData?.rules ?? [],
      ruleProviders: ruleProviders?.providers || {},
    }),
    [rulesData, ruleProviders],
  )

  const fluxConfigValue = useMemo(
    () => ({
      fluxConfig,
      isFluxConfigPending,
    }),
    [fluxConfig, isFluxConfigPending],
  )

  // Resolved from local sources rather than via useDisplayedMixedPort: that hook reads the
  // FluxConfig context, and this component is the one providing it.
  const displayedMixedPort = resolveDisplayedMixedPort({
    live: fluxConfig?.mixedPort,
    runtime: runtimeConfig?.['mixed-port'],
    selected: flux?.flux_mixed_port,
    merge: fluxInfo?.mixed_port,
  })

  const systemValue = useMemo(() => {
    const calculateSystemProxyAddress = () => {
      if (!flux) return '-'

      const isPacMode = flux.proxy_auto_config ?? false

      if (isPacMode) {
        // PAC模式：显示我们期望设置的代理地址
        const proxyHost = flux.proxy_host || '127.0.0.1'
        return `${proxyHost}:${displayedMixedPort}`
      } else {
        // HTTP代理模式：优先使用系统地址，但如果格式不正确则使用期望地址
        const systemServer = sysproxy?.server
        if (
          systemServer &&
          systemServer !== '-' &&
          !systemServer.startsWith(':')
        ) {
          return systemServer
        } else {
          // 系统地址无效，返回期望的代理地址
          const proxyHost = flux.proxy_host || '127.0.0.1'
          return `${proxyHost}:${displayedMixedPort}`
        }
      }
    }

    return {
      sysproxy,
      runningMode,
      isRunningModePending,
      systemProxyAddress: calculateSystemProxyAddress(),
    }
  }, [sysproxy, runningMode, isRunningModePending, flux, displayedMixedPort])

  const coreDataStatusValue = useMemo(
    () => ({
      isCoreDataPending: isProxyViewPending || isFluxConfigPending,
    }),
    [isProxyViewPending, isFluxConfigPending],
  )

  const refreshersValue = useMemo(
    () => ({
      refreshProxy,
      refreshFluxConfig,
      refreshRules,
      refreshSysproxy,
      refreshRuleProviders,
      refreshAll,
    }),
    [
      refreshProxy,
      refreshFluxConfig,
      refreshRules,
      refreshSysproxy,
      refreshRuleProviders,
      refreshAll,
    ],
  )

  return (
    <ProxiesContext value={proxiesValue}>
      <RulesContext value={rulesValue}>
        <FluxConfigContext value={fluxConfigValue}>
          <SystemContext value={systemValue}>
            <CoreDataStatusContext value={coreDataStatusValue}>
              <RefreshersContext value={refreshersValue}>
                {children}
              </RefreshersContext>
            </CoreDataStatusContext>
          </SystemContext>
        </FluxConfigContext>
      </RulesContext>
    </ProxiesContext>
  )
}
