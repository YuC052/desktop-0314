import type { Episode } from '../../engine/types'
import { ep01 } from './ep01'
import { ep02 } from './ep02'

export const episodes: readonly Episode[] = [ep01, ep02]

export function findEpisode(id?: string | null): Episode {
  if (!id) return episodes[0]
  const key = id.trim().toLowerCase()
  return episodes.find(ep => ep.id.toLowerCase() === key || ep.code.toLowerCase() === key) ?? episodes[0]
}
