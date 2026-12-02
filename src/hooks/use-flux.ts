import { useCallback } from 'react'

import { getFluxConfig, patchFluxConfig } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { getPreloadConfig, setPreloadConfig } from '@/services/preload'
import {
  revalidateQuery,
  setCacheData,
  useQuery,
} from '@/services/query-client'

export const useFlux = () => {
  const initialFluxConfig = getPreloadConfig()

  const { data: flux } = useQuery({
    queryKey: ['getFluxConfig'],
    queryFn: async () => {
      const config = await getFluxConfig()
      setPreloadConfig(config)
      return config
    },
    initialData: initialFluxConfig ?? undefined,
    revalidateOnMount: initialFluxConfig ? false : undefined,
    staleTime: 5000,
  })

  // Stable identity: many consumers list mutateFlux in their own callback
  // deps, so a per-render closure here would churn their memoization too.
  // The updater receives the live cache value (preload snapshot when the
  // cache is still empty) instead of a render-time snapshot, so an older
  // render cannot clobber a newer cache write.
  const mutateFlux = useCallback(
    (
      updater?: (prev: IFluxConfig | undefined) => IFluxConfig | undefined,
    ) => {
      if (updater === undefined) {
        void revalidateQuery(['getFluxConfig'])
        return
      }
      void setCacheData<IFluxConfig>(['getFluxConfig'], (current) =>
        updater(current ?? getPreloadConfig() ?? undefined),
      )
    },
    [],
  )

  // Callers own the error toast (GuardState onCatch / page onError), so the
  // funnel must not add a second one.
  const patchFlux = useCallback(async (value: Partial<IFluxConfig>) => {
    await mutate(() => patchFluxConfig(value), {
      id: 'patch-flux-config',
      revalidate: [['getFluxConfig']],
      errorNotice: false,
    })
  }, [])

  return {
    flux,
    mutateFlux,
    patchFlux,
  }
}
