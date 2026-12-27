import { getSession } from '@jbrowse/core/util'

import {
  hasQueryRow,
  isHoverInView,
  querySeqPosToVisibleCol,
  transcriptPosToVisibleCol,
} from './util'

import type { JBrowsePluginMsaViewModel } from './model'

export function genomeToMSA({ model }: { model: JBrowsePluginMsaViewModel }) {
  const { assemblyManager, hovered } = getSession(model)
  const { transcriptToMsaMap, connectedView, mafRegion } = model

  if (
    !connectedView?.initialized ||
    !isHoverInView(hovered, connectedView.id) ||
    !hasQueryRow(model)
  ) {
    return undefined
  }

  const { coord, refName, assemblyName } = hovered.hoverPosition

  // hoverPosition.coord is a 1-based display coordinate (core's pxToBp adds the
  // +1), while g2p and mafRegion are keyed by 0-based genome position
  const genomePos = coord - 1

  // The two sides name the chromosome differently. A hover carries the
  // assembly's canonical name -- `1` on jbrowse.org's hg38 -- while mafRegion
  // and the transcript's g2p map carry the feature's, straight out of the
  // annotation file, which is `chr1` in GENCODE. Compared raw they agree only
  // where a config happens to pair files that agree, and everywhere else
  // hovering a codon lit nothing at all, with no throw and no console line.
  //
  // `initialized` is the gate rather than a try/catch: getCanonicalRefName
  // throws until the assembly's aliases load, and this runs from a hover
  // autorun over an assembly nothing here waited for -- mafRegion names its own
  // on a frozen spec, which need not be one the connected view loaded. Until
  // the aliases arrive the raw name is the whole answer, and the hover lights
  // nothing for those frames rather than throwing out of the autorun.
  const assembly = assemblyManager.get(
    mafRegion?.assemblyName ?? connectedView.assemblyNames[0] ?? '',
  )
  // a view can show two genomes side by side, and the other one's chr17 is
  // another chromosome of the same name
  if (
    assemblyName !== undefined &&
    assemblyManager.get(assemblyName) !== assembly
  ) {
    return undefined
  }
  const canonical = (name: string) =>
    (assembly?.initialized ? assembly.getCanonicalRefName(name) : undefined) ??
    name
  const hoveredRefName = canonical(refName)

  if (mafRegion) {
    if (
      hoveredRefName !== canonical(mafRegion.refName) ||
      !connectedView.assemblyNames.includes(mafRegion.assemblyName) ||
      genomePos < mafRegion.start ||
      genomePos >= mafRegion.end
    ) {
      return undefined
    }
    return querySeqPosToVisibleCol(model, genomePos - mafRegion.start)
  }

  // the connected view can show any chromosome, and the same coordinate on
  // another one would match a g2p key and light a column for a different locus
  if (
    transcriptToMsaMap &&
    hoveredRefName === canonical(transcriptToMsaMap.refName)
  ) {
    const proteinPos = transcriptToMsaMap.g2p[genomePos]
    if (proteinPos !== undefined) {
      return transcriptPosToVisibleCol(model, proteinPos)
    }
  }

  return undefined
}
