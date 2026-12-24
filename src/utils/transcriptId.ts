// the accessions whose trailing number is a version of one sequence. Elsewhere
// it may be an isoform (`AT1G01010.2`, `Smp_131110.2`) or part of another gene's
// name (`Y74C9A.3`)
const ACCESSIONS = [
  // Ensembl, its mouse strains, and Havana
  String.raw`(?:ENS|OTT)[A-Z]*\d{11}(?:_PAR_Y)?`,
  String.raw`MGP_[A-Za-z0-9]+_[A-Z]\d{7}`,
  // RefSeq
  String.raw`[A-Z]{2}_\d{6,}`,
  // INSDC nucleotide, protein and whole-genome records
  String.raw`[A-Z]\d{5}|[A-Z]{2}(?:\d{6}|\d{8})|[A-Z]{3}(?:\d{5}|\d{7})`,
  String.raw`[A-Z]{4}\d{8,}|[A-Z]{6}\d{9,}`,
  // UCSC and CCDS
  String.raw`uc\d{3}[a-z]{3}`,
  String.raw`CCDS\d+`,
  // UniProt
  String.raw`[OPQ]\d[A-Z0-9]{3}\d|[A-NR-Z]\d(?:[A-Z][A-Z0-9]{2}\d){1,2}`,
]

/** an accession, under the `rna-` or `transcript:` a GFF3 ID may put before it */
const VERSIONED = new RegExp(`^(?:[A-Za-z]+[-:])?(?:${ACCESSIONS.join('|')})$`)

function splitVersion(id: string) {
  const [, base = id, version] = /^(.*)\.(\d+)$/.exec(id) ?? []
  return { base, version }
}

/** How nearly two ids name one transcript, nearest first */
const SAME_ID = 0
const NO_VERSION = 1
export const OTHER_VERSION = 2

/**
 * How two ids name one transcript: the same id, the same but for a version one
 * side lacks, or on an accession the same but for a version that differs.
 * Undefined for two transcripts.
 */
function nearness(a: string, b: string) {
  const left = splitVersion(a)
  const right = splitVersion(b)
  return a === b
    ? SAME_ID
    : left.base !== right.base
      ? undefined
      : left.version === undefined || right.version === undefined
        ? NO_VERSION
        : VERSIONED.test(left.base)
          ? OTHER_VERSION
          : undefined
}

/** the nearest of a transcript's ids to `id`, undefined when none names it */
export function idNearness(candidates: unknown[], id: string) {
  const found = candidates
    .map(c => (typeof c === 'string' ? nearness(c, id) : undefined))
    .filter(n => n !== undefined)
  return found.length > 0 ? Math.min(...found) : undefined
}

/** whether one of a transcript's ids names `id`, a version on either side optional */
export function transcriptIdMatches(candidates: unknown[], id: string) {
  return idNearness(candidates, id) !== undefined
}

/** The item one of whose ids is nearest to `id`: that very id, else one without
 * the version, else another version of it. */
export function findByTranscriptId<T>(
  items: readonly T[],
  idsOf: (item: T) => unknown[],
  id: string,
) {
  let best: { item: T; distance: number } | undefined
  for (const item of items) {
    const distance = idNearness(idsOf(item), id)
    if (distance !== undefined && (!best || distance < best.distance)) {
      best = { item, distance }
    }
  }
  return best?.item
}
