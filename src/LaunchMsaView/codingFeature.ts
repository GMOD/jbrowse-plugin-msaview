import { SimpleFeature } from '@jbrowse/core/util'

import type { Feature } from '@jbrowse/core/util'

export function isCDS(feature: Feature) {
  return feature.get('type')?.toLowerCase() === 'cds'
}

// The feature itself counts: a viral polyprotein hangs its cleavage products
// off its CDS rather than off further CDSs.
export function isCodingFeature(feature: Feature): boolean {
  return isCDS(feature) || !!feature.get('subfeatures')?.some(isCodingFeature)
}

function cdsRows(feature: Feature) {
  return feature.get('subfeatures')?.filter(isCDS) ?? []
}

/** Rows of one protein as the transcript they are, for a file that writes none:
 * the first row's attributes, among them its accession, over all their bases */
function transcriptOfRows(rows: readonly Feature[]) {
  const [first] = rows
  return first
    ? [
        new SimpleFeature({
          ...first.toJSON(),
          start: Math.min(...rows.map(r => r.get('start'))),
          end: Math.max(...rows.map(r => r.get('end'))),
          subfeatures: rows.map((r, i) => ({
            ...r.toJSON(),
            uniqueId: `${r.id()}-${i}`,
          })),
        }),
      ]
    : []
}

/** bases a ribosome slips back over, which one protein's rows then share */
const SLIP = 2

/** bases two rows share, none or fewer where they are apart */
function shared(a: Feature, b: Feature) {
  return (
    Math.min(a.get('end'), b.get('end')) -
    Math.max(a.get('start'), b.get('start'))
  )
}

function sameSpan(a: Feature, b: Feature) {
  return a.get('start') === b.get('start') && a.get('end') === b.get('end')
}

/**
 * CDS rows by the protein they code for. A `protein_id` says which; without
 * one an ID does, but only where rows of two IDs overlap, as no protein's own
 * exons do: some files give every exon's row an ID of its own. In such a file,
 * where no ID has two rows, a slip or a row listed twice is an overlap too.
 */
function rowsByProtein(rows: readonly Feature[]) {
  const by = (attribute: string) => {
    const groups = new Map<string, Feature[]>()
    for (const row of rows) {
      // an attribute with two values is an array of its own on each row
      const key = String(row.get(attribute))
      groups.set(key, [...(groups.get(key) ?? []), row])
    }
    return [...groups.values()]
  }
  if (rows.every(r => r.get('protein_id') !== undefined)) {
    return by('protein_id')
  }
  const groups = by('id')
  const idPerRow = groups.every(g => g.length === 1)
  const clash = (x: Feature, y: Feature) =>
    idPerRow ? shared(x, y) > SLIP && !sameSpan(x, y) : shared(x, y) > 0
  const apart = groups.every((a, i) =>
    groups.slice(i + 1).every(b => !a.some(x => b.some(y => clash(x, y)))),
  )
  return apart ? [[...rows]] : groups
}

/**
 * The transcript of each protein the CDS rows directly under `feature` code
 * for: itself when they code for one, as an mRNA's or a bacterial gene's do.
 * NCBI hangs several proteins off one viral or bacterial gene, and a CDS it
 * lists cleavage products for arrives with its segments nested under it when
 * the ribosome slips between them, as in HIV's gag-pol. The same rule as
 * jbrowse-plugin-protein3d's codingFeature.ts.
 */
export function transcriptsUnder(feature: Feature) {
  const rows = cdsRows(feature)
  const nested = rows.filter(r => cdsRows(r).length > 0)
  const groups = rowsByProtein(rows.filter(r => !nested.includes(r)))
  return nested.length === 0 && groups.length <= 1
    ? rows.length > 0
      ? [feature]
      : []
    : [...nested, ...groups.flatMap(transcriptOfRows)]
}
