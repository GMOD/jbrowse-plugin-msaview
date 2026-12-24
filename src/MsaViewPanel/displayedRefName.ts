interface Resolver {
  initialized?: boolean
  getCanonicalRefName: (refName: string) => string | undefined
}

/** Whether two spellings, `chr1` and `1`, name one chromosome. Only the names
 * themselves are compared until the assembly's aliases load. */
export function sameChromosome(
  assembly: Resolver | undefined,
  a: string,
  b: string,
) {
  const canonical = (name: string) =>
    (assembly?.initialized ? assembly.getCanonicalRefName(name) : undefined) ??
    name
  return canonical(a) === canonical(b)
}

/**
 * The name a view's displayed regions use for `refName`'s chromosome. core's
 * bpToPx, and so centerAt, matches region names exactly and does nothing when
 * the feature says `chr1` and the view displays `1`. The raw name is kept when
 * a region already carries it, and when no region resolves to the same
 * chromosome, so a view this cannot place behaves as it did before.
 */
export function displayedRefName({
  displayedRegions,
  assembly,
  refName,
}: {
  displayedRegions: readonly { refName: string }[]
  assembly?: Resolver
  refName: string
}) {
  const canonical = (name: string) =>
    assembly?.initialized ? assembly.getCanonicalRefName(name) : undefined
  const wanted = canonical(refName)
  return displayedRegions.some(r => r.refName === refName) ||
    wanted === undefined
    ? refName
    : (displayedRegions.find(r => canonical(r.refName) === wanted)?.refName ??
        refName)
}
