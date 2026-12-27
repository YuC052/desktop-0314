import { readdirSync } from 'node:fs'
export function soundIndex() {
  const files = readdirSync(new URL('../public/sfx/', import.meta.url))
  return JSON.stringify(files.filter(name => /^[a-z]+\.(?:wav|mp3|ogg|m4a)$/i.test(name)).sort())
}
