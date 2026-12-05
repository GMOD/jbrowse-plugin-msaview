function stripVersion(id: string) {
  return id.replace(/\.\d+$/, '')
}

/** whether one of a transcript's ids names `id`, a version on either side optional */
export function transcriptIdMatches(candidates: unknown[], id: string) {
  const target = stripVersion(id)
  return candidates.some(
    c => typeof c === 'string' && (c === id || stripVersion(c) === target),
  )
}
