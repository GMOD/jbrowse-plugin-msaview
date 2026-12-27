---
id: msaviewplugin
title: MsaViewPlugin
---

Note: this document is automatically generated from @jbrowse/mobx-state-tree
objects in our source code.

## Links

- [Source code](https://github.com/GMOD/jbrowse-plugin-msaview/blob/main/src/MsaViewPanel/model.ts)
- [Launching](../launching.md) — every parameter a session spec or the launch
  dialog takes
- [react-msaview's MsaView](https://github.com/GMOD/react-msaview/blob/main/packages/lib/apidocs/MsaView.md)
  — the members this view inherits
- [Snapshot schema](../../schema/MsaView.md) — every snapshot member with its
  type and default

## Overview

### MsaViewPlugin - Properties

#### property: blastParams

the blastp or phmmer search that builds this view's alignment, which a session
spec writes as `searchParams`; `launchCompleted` records that it has run

```ts
blastParams: types.frozen<BlastParams | undefined>()
```

#### property: connectedFeature

the transcript feature, as plain JSON, that columns map to the genome through. A
launch from a gene feature writes it; a session spec can name
`connectedTranscript` instead

```ts
connectedFeature: types.frozen<Record<string, unknown> | undefined>()
```

#### property: connectedTranscript

the short form of `connectedFeature`: a transcript id (NM_000546.6) looked up in
the connected genome view's tracks at launch, so a session spec can name the
transcript instead of carrying its whole exon model. Resolved once into
`connectedFeature` and left in place.

```ts
connectedTranscript: types.maybe(types.string)
```

#### property: connectedViewId

id of the LinearGenomeView this view is linked to: hovers, highlights and column
clicks pass between the two

```ts
connectedViewId: types.maybe(types.string)
```

#### property: dataStoreId

the key of the browser-storage row holding the alignment data this view keeps
out of the session, read back on restore

```ts
dataStoreId: types.maybe(types.string)
```

#### property: domainsOnGenome

a launch asking for the domains on the genome: once the connected view and the
query row's domains are both there, the view adds the domain track and clears
this

```ts
domainsOnGenome: types.stripDefault(types.boolean, false)
```

#### property: embeddedMode

react-msaview draws its short toolbar of icons, since a JBrowse view shares its
row with other panels. A session spec sets it false for the labeled toolbar.

```ts
embeddedMode: true
```

#### property: init

an alignment source resolved at launch: a url (`msaUrl`), or one entry
(`msaName`) of a bgzip-indexed FASTA (`msaIndexedLocation`). The extension point
fills it in from a session spec's flat keys, so a spec never writes it

```ts
init: types.frozen<MsaViewInitState | undefined>()
```

#### property: launchCompleted

whether the request above has already produced this view's alignment.

The params used to be cleared to mark that, which threw away the only statement
of what the view is: browser storage expires an alignment after 7 days, and the
view could then only tell the user to start over from the gene. A flag says the
same thing and duplicates nothing, where a kept copy of the request put a second
protein sequence and a second exon model in every saved session.

A snapshot property rather than a volatile, because the case it exists for is by
construction a later session: expiry is discovered by `loadStoredData` on
restore, and a volatile would be false there and refire the whole search
unasked.

```ts
launchCompleted: false
```

#### property: mafRegion

the genome bases a MAF query row spans; columns map to them base for base, in
place of a transcript

```ts
mafRegion: types.frozen<MafRegion | undefined>()
```

#### property: orthologParams

the NCBI, PANTHER or UniRef homolog set that builds this view's alignment;
`launchCompleted` records that it has run

```ts
orthologParams: types.frozen<OrthologParams | undefined>()
```

#### property: querySeqName

the row holding the connected transcript's protein, which columns map to the
genome through. A session spec can write it as `query`

```ts
querySeqName: types.stripDefault(types.string, 'QUERY')
```

#### property: querySeqOffset

transcript residues before the query row's first residue, so a transcript
position is a row position plus this. A pasted alignment often carries only the
aligned region of the query -- BLAST reports what it aligned -- and mapping that
row's first residue to the transcript's first residue put every click off by the
trimmed amount. Negative when the row runs past the transcript's start.

```ts
querySeqOffset: types.stripDefault(types.number, 0)
```

#### property: uniprotId

the query's UniProt accession, for the view's report; an AlphaFold alignment url
sets it

```ts
uniprotId: types.maybe(types.string)
```

#### property: zoomToBaseLevel

a column click zooms the connected genome view to the codon, where by default it
only centers the view there

```ts
zoomToBaseLevel: types.stripDefault(types.boolean, false)
```

### MsaViewPlugin - Volatiles

#### volatile: connectionError

why `connectedTranscript` could not be resolved: the lookup missed, or the
genome view it needs is absent or has no feature tracks. It is also the view's
`error` when a launch was waiting on the transcript, and a notice otherwise

```ts
connectionError: undefined
```

#### volatile: domainsRequested

guards the one-shot auto-fetch of protein domains so it doesn't refire when NCBI
returns no domains (leaving the annotation list empty)

```ts
domainsRequested: false
```

#### volatile: isStoringData

```ts
isStoringData: false
```

#### volatile: lastStoredData

what IndexedDB was last known to hold for this view, so an edit made after the
first write (react-msaview replacing data.tree with a neighbor-joining tree,
say) is recognized as needing a new one

```ts
lastStoredData: undefined
```

#### volatile: launchController

aborts the launch currently in flight -- from the Cancel button, and from the
disposer afterCreate registers, so a closed view stops polling EBI instead of
running to completion and writing to a node that is gone

```ts
launchController: undefined
```

#### volatile: loadingDomains

the protein domain auto-load is in flight

```ts
loadingDomains: false
```

#### volatile: loadingStoredData

```ts
loadingStoredData: false
```

#### volatile: ownsDataStoreRow

whether this view wrote the row `dataStoreId` names, this session; a restored
row may be shared with a copied view or a duplicated session, so a write to one
the view did not create takes a fresh id

```ts
ownsDataStoreRow: false
```

#### volatile: progress

```ts
progress: ''
```

#### volatile: rid

```ts
rid: undefined
```

### MsaViewPlugin - Getters

#### getter: connectedClickHighlights

Genome regions under the persistent MSA click selection. Shown regardless of LGV
hover, so hovering the genome doesn't hide it.

```ts
connectedClickHighlights: IRegion[]
```

#### getter: connectedDomains

cross-plugin contract: the query row's domains on the genome, with `colors`, the
color object of `accession` and of each field an alignment mark colors by, which
every surface paints them through. jbrowse-plugin-protein3d reads it to draw
them on the structure

```ts
connectedDomains: ConnectedDomains
```

#### getter: connectedHighlights

cross-plugin contract: jbrowse-plugin-mafviewer reads this off the view to draw
the same highlights in its own display

```ts
connectedHighlights: IRegion[]
```

#### getter: connectedHoverHighlights

Genome regions under the current MSA hover column. Suppressed on the LGV while
it's being hovered (GenomeMouseoverHighlight shows the crisp 1bp marker there
instead of this wider codon band).

```ts
connectedHoverHighlights: IRegion[]
```

#### getter: connectedView

the view `connectedViewId` names, when it is a genome view

```ts
connectedView: (ModelInstanceTypeProps<…> & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & IStateTreeNode<…>) | …
```

#### getter: hostRestoresData

overrides base

react-msaview drops any snapshot document over 50kb and warns that a link to the
view opens without it. True for an alignment this browser is holding in
IndexedDB; wrong for an indexed view, whose kept `init` names a bgzip block over
HTTP that processInit refetches wherever the session is opened -- so that one
showed "Not in the link" about an alignment the link does carry.

```ts
hostRestoresData: boolean
```

#### getter: linkNotices

what is wrong with the link to the genome, derived from the view's state so each
clears when its cause does. A connection failure that is already the view's
`error` is not repeated here.

```ts
linkNotices: string[]
```

#### getter: notices

what failed and left the view working: the messages the header's warning chip
lists. A notice does not end `showLoading`.

```ts
notices: string[]
```

#### getter: queryRowUnit

what a position of the query row is. A protein alignment's row counts residues,
so a column maps to a codon. A nucleotide alignment's row, when it is longer
than the linked transcript's protein, is the coding sequence, so a column maps
to one base

```ts
queryRowUnit: RowUnit
```

#### getter: report

what the view resolved to, as plain JSON. See docs/launching.md

```ts
report: {…}
```

#### getter: showLoading

true while a launch, stored data, a file, the transcript lookup or the protein
domains are still loading and no error has ended it. Every term settles on
failure. jb.waitReady, the app's ready marker and screenshot tools read it for a
view.

```ts
showLoading: boolean
```

#### getter: transcriptMapping

the linked transcript's genome mapping, counted in `queryRowUnit`, or why it has
none

```ts
transcriptMapping: { reason: string; } | { map: { g2p: Record<…>; p2g: Record<…>; p2gCodon: Record<number, number[]>; refName: string; strand: number; codingPositions: number[]; }; } | undefined
```

#### getter: transcriptToMsaMap

```ts
transcriptToMsaMap: { g2p: Record<number, number>; p2g: Record<number, number>; p2gCodon: Record<number, number[]>; refName: string; strand: number; codingPositions: number[]; } | undefined
```

#### getter: unsavedDocuments

the documents a reload would lose: too big for react-msaview to keep in the
snapshot, and with no filehandle or kept init to refetch them from. IndexedDB
holds exactly these.

```ts
unsavedDocuments: MsaDataPayload
```

#### getter: viewNamedByConnectedViewId

whatever view `connectedViewId` names, genome view or not

```ts
viewNamedByConnectedViewId: AbstractViewModel | undefined
```

#### getter: warnings

overrides base

react-msaview's load and data warnings, plus the plugin's link notices, which
the header's warning chip lists and dismisses alike

```ts
warnings: string[]
```

### MsaViewPlugin - Methods

#### method: menuItems

overrides base

```ts
menuItems: () => MenuItem[]
```

### MsaViewPlugin - Actions

#### action: cancelLaunch

Abandon the launch, in flight or failed. The EBI job keeps running on their side
— nothing here can recall it, and its JobLink stays valid — so this only stops
the polling and the writes it would make. Dropping the request (the params, or
the init) is what keeps it from refiring on the next reload; the view falls back
to the import form, which is where react-msaview's own cancel leaves it too.

```ts
cancelLaunch: () => void
```

#### action: clearConnectionFailure

```ts
clearConnectionFailure: () => void
```

#### action: clearWarnings

overrides base, so dismissing the warning chip hides the link notices too until
their cause changes

```ts
clearWarnings: () => void
```

#### action: failConnection

`connectedTranscript` could not be resolved. A launch waiting on it cannot run,
so for one that is the view's error; an alignment from anywhere else is still
worth showing, so then it is a notice.

```ts
failConnection: (e: unknown) => void
```

#### action: handleMsaClick

Move the connected genome view to the codon under a visible column: where its
displayed regions hold the codon, else on the codon's chromosome, which the view
then displays.

```ts
handleMsaClick: (coord: number) => void
```

#### action: reset

overrides base

react-msaview's reset applies a snapshot filtered to its own `preservedOnReset`
list, and a downstream property is never on it: returning to the import form
dropped the view's name, un-minimized it, and forgot the zoom-on-click
preference. The volatiles fail the other way -- applySnapshot cannot reach them,
so the last file's state carried into the next one and the domain auto-load,
which fires once per view, never fired again.

```ts
reset: () => void
```

#### action: retryLaunch

Run the request again. The request IS the params, so re-stating them is the
whole retry: each is a frozen property, and a fresh object is a change the
launch autoruns wake on.

A launch that already succeeded keeps its params and is marked
`launchCompleted`, so clearing that mark is the whole retry for a view whose
stored alignment expired.

```ts
retryLaunch: () => void
```

#### action: setBlastParams

```ts
setBlastParams: (args?: BlastParams | undefined) => void
```

#### action: setConnectedFeature

```ts
setConnectedFeature: (arg?: Record<string, unknown> | undefined) => void
```

#### action: setDataStoreId

```ts
setDataStoreId: (arg?: string | undefined) => void
```

#### action: setDomainsOnGenome

```ts
setDomainsOnGenome: (arg: boolean) => void
```

#### action: setDomainsRequested

```ts
setDomainsRequested: (arg: boolean) => void
```

#### action: setInit

```ts
setInit: (arg?: MsaViewInitState | undefined) => void
```

#### action: setIsStoringData

```ts
setIsStoringData: (arg: boolean) => void
```

#### action: setLastStoredData

```ts
setLastStoredData: (arg?: MsaDataPayload | undefined) => void
```

#### action: setLaunchCompleted

```ts
setLaunchCompleted: (arg: boolean) => void
```

#### action: setLaunchController

```ts
setLaunchController: (arg?: AbortController | undefined) => void
```

#### action: setLoadingDomains

```ts
setLoadingDomains: (arg: boolean) => void
```

#### action: setLoadingStoredData

```ts
setLoadingStoredData: (arg: boolean) => void
```

#### action: setMouseClickPos

```ts
setMouseClickPos: (col?: number | undefined, row?: number | undefined) => void
```

#### action: setOrthologParams

```ts
setOrthologParams: (args?: OrthologParams | undefined) => void
```

#### action: setOwnsDataStoreRow

```ts
setOwnsDataStoreRow: (arg: boolean) => void
```

#### action: setProgress

```ts
setProgress: (arg: string) => void
```

#### action: setQuerySeqName

```ts
setQuerySeqName: (arg: string) => void
```

#### action: setRid

```ts
setRid: (arg: string) => void
```

#### action: setUniprotId

```ts
setUniprotId: (arg?: string | undefined) => void
```

#### action: setZoomToBaseLevel

```ts
setZoomToBaseLevel: (arg: boolean) => void
```

#### action: showDomainsOnGenome

Add the query row's domains to the connected genome view as a session track,
replacing the one an earlier call added.

```ts
showDomainsOnGenome: () => void
```
