/**
 * An accession whose trailing number is a version of one sequence: Ensembl's,
 * RefSeq's, INSDC's, UCSC's and CCDS's, a run of letters and then of digits.
 * Elsewhere that number may be an isoform (`AT1G01010.2`) or part of another
 * gene's name (`Y74C9A.3`).
 */
const VERSIONED = /^(?:[A-Za-z]+_?\d{5,}(?:_PAR_Y)?|uc\d{3}[a-z]{3}|CCDS\d+)$/

function splitVersion(id: string) {
  const [, base = id, version] = /^(.*)\.(\d+)$/.exec(id) ?? []
  return { base, version }
}

/**
 * Whether two ids name one transcript: the same id, or the same but for a
 * version, which one side may lack or, on an accession, may differ.
 */
function sameTranscript(a: string, b: string) {
  const left = splitVersion(a)
  const right = splitVersion(b)
  return (
    a === b ||
    (left.base === right.base &&
      (left.version === undefined ||
        right.version === undefined ||
        VERSIONED.test(left.base)))
  )
}

/** whether one of a transcript's ids names `id`, a version on either side optional */
export function transcriptIdMatches(candidates: unknown[], id: string) {
  return candidates.some(c => typeof c === 'string' && sameTranscript(c, id))
}

/** The item one of whose ids is `id`, else one that is another version of it. */
export function findByTranscriptId<T>(
  items: readonly T[],
  idsOf: (item: T) => unknown[],
  id: string,
) {
  return (
    items.find(item => idsOf(item).includes(id)) ??
    items.find(item => transcriptIdMatches(idsOf(item), id))
  )
}
