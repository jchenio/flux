import { useFluxInfo, useRuntimeConfig } from '@/hooks/use-flux-core'
import { useFlux } from '@/hooks/use-flux'
import { useFluxConfigData } from '@/providers/app-data-context'
import { resolveDisplayedMixedPort } from '@/utils/mixed-port'

export const useDisplayedMixedPort = () => {
  const { fluxConfig } = useFluxConfigData()
  const { data: runtimeConfig } = useRuntimeConfig()
  const { fluxInfo } = useFluxInfo()
  const { flux } = useFlux()

  return resolveDisplayedMixedPort({
    live: fluxConfig?.mixedPort,
    runtime: runtimeConfig?.['mixed-port'],
    selected: flux?.flux_mixed_port,
    merge: fluxInfo?.mixed_port,
  })
}
