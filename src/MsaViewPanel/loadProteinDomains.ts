import { getUngappedSequence } from 'msa-parsers'

import { REGION_FIELD } from '../utils/msaRows'
import { fetchProteinDomains } from '../utils/ncbiDomains'
import { errorMessage } from './util'

import type { Annotation } from 'react-msaview'

// structural subset of the MSA model: the full model type can't be used here
// because it references this very action, creating a self-referential cycle
interface DomainModel {
  rowData: Record<string, Record<string, string> | undefined>
  rowSequence: (rowName: string) => string | undefined
  setAnnotations: (annotations: Annotation[]) => void
}

/**
 * The residue of its protein a row starts at, 1-based: what its row data says,
 * else where in the protein its residues are found, which is all that places a
 * row of a search saved before the row data said it; the first place, where the
 * protein repeats them. A row as long as the protein is the protein with
 * substitutions. Undefined for any other.
 */
function rowStart(
  region: string | undefined,
  row: string,
  protein: string | undefined,
) {
  const from = /^(\d+)-\d+$/.exec(region ?? '')?.[1]
  if (from !== undefined) {
    return Number(from)
  }
  if (protein === undefined || protein.length === row.length) {
    return 1
  }
  const at = protein.indexOf(row)
  return at === -1 ? undefined : at + 1
}

/**
 * Overlay protein domains on the alignment using NCBI's pre-computed CDD
 * annotations. Each launch stores a row's accession in its row data, so those
 * are looked up via efetch and keyed by MSA row name, which is what
 * react-msaview matches annotations against.
 *
 * Throws when NCBI answered for none of the rows. When it answered for some,
 * their domains are drawn and the returned notice names what is missing. A
 * set of proteins with no CDD annotation leaves the overlay as it was.
 *
 * NCBI numbers a domain on the whole protein, and a search hit's row holds the
 * matched region alone, so each location is moved to the row's own residues and
 * cut to them.
 */
export async function loadProteinDomains(
  self: DomainModel,
  signal?: AbortSignal,
) {
  const rowAccessions = Object.entries(self.rowData).flatMap(([rowName, row]) =>
    row?.Accession ? [{ rowName, accession: row.Accession }] : [],
  )
  if (rowAccessions.length === 0) {
    throw new Error('No NCBI accessions found in alignment rows')
  }

  const asked = new Set(rowAccessions.map(r => r.accession))
  const { byAccession, failure } = await fetchProteinDomains([...asked], signal)
  const answered = [...asked].filter(a => byAccession.has(a)).length
  if (failure !== undefined && answered === 0) {
    throw new Error(errorMessage(failure), { cause: failure })
  }

  let unplaced = 0
  const annotations = rowAccessions.flatMap(({ rowName, accession }) => {
    const { matches = [], sequence } = byAccession.get(accession) ?? {}
    const row = getUngappedSequence(self.rowSequence(rowName) ?? '')
      .toUpperCase()
      .replace(/\*$/, '')
    // row data may name a row the alignment does not have
    if (matches.length === 0 || row === '') {
      return []
    }
    const first = rowStart(self.rowData[rowName]?.[REGION_FIELD], row, sequence)
    if (first === undefined) {
      unplaced++
      return []
    }
    return matches.flatMap(({ signature: { entry }, locations, featureType }) =>
      entry
        ? locations.flatMap(location => {
            const start = Math.max(location.start - first + 1, 1)
            const end = Math.min(location.end - first + 1, row.length)
            return start <= end
              ? [
                  {
                    id: rowName,
                    accession: entry.accession,
                    name: entry.name,
                    description: entry.description,
                    featureType,
                    start,
                    end,
                  },
                ]
              : []
          })
        : [],
    )
  })
  if (annotations.length > 0) {
    self.setAnnotations(annotations)
  }
  const notices = [
    ...(failure === undefined
      ? []
      : [
          `Protein domains loaded for ${answered} of ${asked.size} proteins; NCBI failed on the rest: ${errorMessage(failure)}`,
        ]),
    ...(unplaced > 0
      ? [
          `Protein domains are left off ${unplaced} row(s) whose residues are not one stretch of the protein their Accession names`,
        ]
      : []),
  ]
  return notices.length > 0 ? notices.join('. ') : undefined
}
