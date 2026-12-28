import type { Episode } from '../../engine/types'
import { ep01 } from './ep01'
import { ep02 } from './ep02'
import { ep03 } from './ep03'
import { ep04 } from './ep04'

export const episodes: readonly Episode[] = [ep01, ep02, ep03, ep04]

export function findEpisode(id?: string | null): Episode {
  if (!id) return episodes[0]
  const key = id.trim().toLowerCase()
  return episodes.find(ep => ep.id.toLowerCase() === key || ep.code.toLowerCase() === key) ?? episodes[0]
}
