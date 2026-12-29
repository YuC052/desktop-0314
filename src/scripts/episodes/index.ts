import type { Episode } from '../../engine/types'
import { ep01 } from './ep01'
import { ep02 } from './ep02'
import { ep03 } from './ep03'
import { ep04 } from './ep04'
import { ep05 } from './ep05'
import { ep06 } from './ep06'
import { ep07 } from './ep07'
import { ep08 } from './ep08'
import { ep09 } from './ep09'
import { ep10 } from './ep10'
import { ep11 } from './ep11'
import { ep12 } from './ep12'
import { ep13 } from './ep13'
import { ep14 } from './ep14'
import { ep15 } from './ep15'
import { ep16 } from './ep16'
import { ep17 } from './ep17'
import { ep18 } from './ep18'
import { ep19 } from './ep19'
import { ep20 } from './ep20'
import { ep21 } from './ep21'
import { ep22 } from './ep22'
import { ep23 } from './ep23'

export const episodes: readonly Episode[] = [
  ep01, ep02, ep03, ep04,
  ep05, ep06, ep07, ep08,
  ep09, ep10, ep11, ep12,
  ep13, ep14, ep15, ep16,
  ep17, ep18, ep19, ep20,
  ep21, ep22, ep23
]

export interface SeasonMeta {
  season: number
  title: string
  era: string
  episodes: readonly Episode[]
}

export const seasons: readonly SeasonMeta[] = Array.from(new Set(episodes.map(ep => ep.season))).map(num => {
  const list = episodes.filter(ep => ep.season === num)
  return {
    season: num,
    title: list[0].seasonTitle,
    era: list[0].era,
    episodes: list
  }
})

export function findEpisode(id?: string | null): Episode {
  if (!id) return episodes[0]
  const key = id.trim().toLowerCase()
  return (
    episodes.find(
      ep =>
        ep.id.toLowerCase() === key ||
        ep.code.toLowerCase() === key ||
        (ep.aliases?.some(alias => alias.toLowerCase() === key) ?? false)
    ) ?? episodes[0]
  )
}
