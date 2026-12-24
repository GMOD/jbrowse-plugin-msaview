import { isRecord } from './util'

// Structurally typed against jbrowse-plugin-protein3d rather than imported from
// it: the two plugins ship independently, so a field the installed protein3d
// lacks reads as undefined instead of failing to resolve. Both highlight
// channels have been on its structure model since v0.4.0.
interface GenomeHighlight {
  refName?: string
  start: number
  end: number
}

export interface ProteinViewStructure {
  url?: string
  connectedViewId?: string
  uniprotId?: string
  structureSequences?: string[]
  /** the residue under the pointer, transient */
  hoverGenomeHighlights?: GenomeHighlight[]
  /** the clicked domain, persistent; also what `initialSelection` lights */
  clickGenomeHighlights?: GenomeHighlight[]
}

export interface ProteinView {
  type: 'ProteinView'
  id: string
  displayName?: string
  structures: ProteinViewStructure[]
}

export function isProteinView(view: unknown): view is ProteinView {
  return (
    isRecord(view) &&
    view.type === 'ProteinView' &&
    Array.isArray(view.structures)
  )
}

/**
 * Extract all ProteinView instances from a session's views array.
 */
export function getProteinViews(views: { type: string }[]): ProteinView[] {
  return views.filter(isProteinView)
}
