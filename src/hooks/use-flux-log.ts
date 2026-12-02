import { useLocalStorage } from './use-local-storage'

const defaultFluxLog: IFluxLog = {
  enable: true,
  logLevel: 'INFO',
  logFilter: 'all',
  logOrder: 'asc',
}

export const useFluxLog = () =>
  useLocalStorage<IFluxLog>('flux-log', defaultFluxLog)
