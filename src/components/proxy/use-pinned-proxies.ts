import { useCallback, useMemo } from 'react'

import { useLocalStorage } from '@/hooks/use-local-storage'
import { useProfiles } from '@/hooks/use-profiles'
import type { ResolvedProxyMember } from '@/types/proxy-view'

type PinnedProxyStorage = Record<string, string[]>

const PINNED_PROXIES_KEY = 'flux-pinned-proxies'
const EMPTY_STORAGE: PinnedProxyStorage = {}
const EMPTY_SET: ReadonlySet<string> = new Set()

export const proxyPinKey = (member: ResolvedProxyMember): string => {
  if (member.kind === 'node' && member.node.source.kind === 'provider') {
    const proxyName = member.node.source.proxyName ?? member.ref.name
    return JSON.stringify([
      'provider',
      member.node.source.providerName,
      proxyName,
    ])
  }
  return JSON.stringify([member.kind, member.ref.name])
}

export const isMemberPinned = (
  pinnedSet: ReadonlySet<string> | undefined,
  member: ResolvedProxyMember,
): boolean => {
  if (!pinnedSet || pinnedSet.size === 0) return false
  return pinnedSet.has(proxyPinKey(member))
}

const parsePinnedStorage = (raw: string): PinnedProxyStorage => {
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return EMPTY_STORAGE
    }
    const result: PinnedProxyStorage = {}
    for (const [key, value] of Object.entries(parsed)) {
      if (Array.isArray(value)) {
        const names = value.filter(
          (item): item is string => typeof item === 'string' && item.length > 0,
        )
        if (names.length > 0) {
          result[key] = names
        }
      }
    }
    return result
  } catch {
    return EMPTY_STORAGE
  }
}

export function usePinnedProxies() {
  const { profiles } = useProfiles()
  const profileId = profiles?.current || 'default'

  const [storage, setStorage] = useLocalStorage(
    PINNED_PROXIES_KEY,
    EMPTY_STORAGE,
    parsePinnedStorage,
  )

  const prefix = `${profileId}::`

  const pinnedByGroup = useMemo(() => {
    const map = new Map<string, ReadonlySet<string>>()
    for (const [key, names] of Object.entries(storage)) {
      if (!key.startsWith(prefix) || names.length === 0) continue
      const groupName = key.slice(prefix.length)
      map.set(groupName, new Set(names))
    }
    return map
  }, [prefix, storage])

  const getPinnedSet = useCallback(
    (groupName: string): ReadonlySet<string> =>
      pinnedByGroup.get(groupName) ?? EMPTY_SET,
    [pinnedByGroup],
  )

  const togglePin = useCallback(
    (groupName: string, member: ResolvedProxyMember) => {
      const storageKey = `${profileId}::${groupName}`
      const key = proxyPinKey(member)
      setStorage((previous) => {
        const existing = previous[storageKey] ?? []
        const has = existing.includes(key)
        const nextList = has
          ? existing.filter((item) => item !== key)
          : [...existing, key]

        if (nextList.length === 0) {
          if (!(storageKey in previous)) return previous
          const { [storageKey]: _, ...rest } = previous
          return rest
        }

        return {
          ...previous,
          [storageKey]: nextList,
        }
      })
    },
    [profileId, setStorage],
  )

  return {
    getPinnedSet,
    togglePin,
  }
}
