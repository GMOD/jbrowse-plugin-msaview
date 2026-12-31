## [6.5.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.5.0...v6.5.1) (2026-12-31)

### Chores

- Take @gmod/bgzf-filehandle 6.8.7 ([ef7f7e8](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ef7f7e88b4c63641b10016b8896ac7692dfdec60))
- JBrowse 5.0.0-rc.4 and mobx-state-tree 7, and the unit tests run in parallel ([7042113](https://github.com/GMOD/jbrowse-plugin-msaview/commit/70421139c40ee712abd753206b34af892e536e58))
- Take @jbrowse/autogen 2.0.3, which reads an overridden member's default from the later model ([94bad63](https://github.com/GMOD/jbrowse-plugin-msaview/commit/94bad6366c6a12c0c1fceb49862770b98810d00f))

### Documentation

- Host-compat boots three hosts ([c16233e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c16233e57f151ad52850ef6c95fcab54a9991277))

### Tests

- The boot check runs on the oldest supported host, rc.4 and main, where it ran on main alone ([056c68c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/056c68ca82197663e638c4b7baa710bc3afbaa4a))
- The domain contract opens protein3d's current color grammar, where 5.0 stopped reading the one it wrote and every run since tested nothing ([75e9d2e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/75e9d2e58878524035096e76b21fe79d484b1919))

## [6.5.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.4.2...v6.5.0) (2026-12-27)

### Features

- An alignment of coding sequences links to the genome base by base, so a column lights its base on the gene and that base's residue on a structure, where each column was read as a codon and landed three times too far along ([f36d5e4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f36d5e4f331c5b3e5e41ae6898f6886e23e244ff))

## [6.4.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.4.1...v6.4.2) (2026-12-27)

### Bug Fixes

- In a connected view showing two genomes, a hover on the other one's chromosome of the same name lights no column, where it lit the one its coordinate falls on in the alignment's own genome ([ed75da9](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ed75da9c0cc850d13d8cd955bf0386f34d6d386f))
- A structure's residue beside a ribosomal slip lights its own column alone, where SARS-CoV-2's N4401 lit R4402's too, and a highlight on the base both read lights both ([dfd2180](https://github.com/GMOD/jbrowse-plugin-msaview/commit/dfd2180fc3dc7b8eac78d1a1e47b3b79f205af38))
- A clicked residue stays the clicked one when columns are hidden or rows move, where its pin and codon band passed to another residue, through react-msaview 13.6.6 ([514ebee](https://github.com/GMOD/jbrowse-plugin-msaview/commit/514ebeeeca3c3966fecf1298c6ddf23f6d40fd8a))

## [6.4.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.4.0...v6.4.1) (2026-12-26)

### Bug Fixes

- Settings in an alignment beside other views covers its right side, where it opened past the view's edge and the alignment went blank, through react-msaview 13.6.5 ([2d186b0](https://github.com/GMOD/jbrowse-plugin-msaview/commit/2d186b0301ab7d32fc0167a77eaf8965d068798f))

### Other Changes

- Show domains on the genome is listed, disabled with the reason, while the query row has no domains, where the item was missing for a predicted isoform NCBI annotates nothing on ([1da8115](https://github.com/GMOD/jbrowse-plugin-msaview/commit/1da8115341ac1f16e0034be0f30546ea4ac342c5))

## [6.4.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.3.1...v6.4.0) (2026-12-26)

### Other Changes

- Update to react-msaview 13.6.4, where a column track has no value before its start ([7d2acbe](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7d2acbeb64feeb08d6214e784e2bcbfe252cb5f4))
- Restore a screenshot a test run rewrote ([d915c8e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d915c8e8c9218a1e3e69d577e0b7cc71ed698ae7))
- Regenerate the schema for react-msaview 13.6.4, whose column values may be null ([d26c463](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d26c463e75efb4913c190a947e065f4e6d5f10ad))
- An alignment of proteins NCBI holds no record of, as most of UniProt's unreviewed ones are, opens without a warning that its domains failed to load; a mixed one warned each time it was reopened, when only those were left to ask for ([949cedd](https://github.com/GMOD/jbrowse-plugin-msaview/commit/949cedd47e852af67bd51f8fa50d6dc6ef956a7c))

## [6.3.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.3.0...v6.3.1) (2026-12-24)

### Other Changes

- A search hit's domains are drawn on the residues its row holds: BLAST and phmmer rows are the matched region, and NCBI numbers the whole protein, so each domain sat too far right or was lost past the row's end. A row that holds part of its protein without saying which draws none, and a notice counts them ([ca70090](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ca700904ffbdc9dd15dde2269ec3cb7675709627))
- An ortholog launch finds the gene it was asked for: UniProt's human ACAT1 was SOAT1, which lists it as a synonym, and human B4GAT1 a fruit fly's entry of that accession; PANTHER's IMP3 rows took in IGF2BP3's; and a GFF row number was read as an NCBI gene of any species. One species is enough to align ([56bcc20](https://github.com/GMOD/jbrowse-plugin-msaview/commit/56bcc2081b7b4d82ba96ed79106ee265b9adfc26))
- A gene whose CDS rows code for several proteins offers each, where SARS-CoV-2's ORF1ab was pp1ab and pp1a translated end to end, and a transcript asked for by isoform (AT1G01010.2) is that isoform, not the first of its gene ([a6e4185](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a6e41857bc65b8498a031f06820d2ff16a2fe46d))
- A trimmed row with a substitution is matched to the protein at the residue it starts from, and a row launched by its name alone is said not to match ([7da1504](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7da1504033e7906890631231fb44b8cbf6073b47))
- The view and the genome keep up with each other in six more cases: a click whose codon the genome view does not display goes there; a tree's spelling of the query row (hs_TP53 for hs:TP53) keeps its domains and link; a structure's highlight on another chromosome lights nothing; a search launched with a query row name uses it; an AlphaFold isoform's url names its row; and a reopened search whose alignment is gone offers Retry though its tree is not ([35ef476](https://github.com/GMOD/jbrowse-plugin-msaview/commit/35ef476cd6f345333ad7da57a21ea019e974a6a0))
- What a review of the last five commits found: an accession filed under another taxon of the query's species is that entry again (E. coli's under K-12, S. pombe's under its strain), and an old symbol such as p53 or HER2 finds the reviewed entry, not a fragment. A row that does not say which part of its protein it holds is placed by its residues, a transcript is not split by a ribosomal slip or a row listed twice, the version asked for is looked for in every open track, and a row picked by hand is matched to the protein like one found ([2f9d4a0](https://github.com/GMOD/jbrowse-plugin-msaview/commit/2f9d4a05dcf98eed9e393878d4cd49be21c8131f))
- What a second review found: a transcript lookup stops at the first track whose id differs by no more than a missing version, and a track that fails to load or holds a feature with no CDS costs it nothing where another has the transcript; isoforms that share whole exons stay apart where the file gives an ID to each; a half-pasted fragment is not taken for the query row; and a search says so when it renames a query row that has spaces ([7cc8aef](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7cc8aef7cc347a88339e3c0d01698576a8ccec38))

## [6.3.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.2.3...v6.3.0) (2026-12-23)

### Other Changes

- The query species is the assembly of that name, not NCBI's first text hit, which was Salmonella for mm39 and Klebsiella for dm6, and is the taxon its genes are filed under, so a dog gene finds its orthologs ([3952594](https://github.com/GMOD/jbrowse-plugin-msaview/commit/39525944c9e2993aba4187c60c20b715b0455c28))
- GRCg7b is found by the end of NCBI's longer name for it, and a name two species share resolves to neither ([23b534d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/23b534d78580a9a098f37fcf5ab79675e346b4d2))

## [6.2.3](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.2.2...v6.2.3) (2026-12-22)

### Chores

- React-msaview 13.6.0, whose gap threshold counts only the rows with a sequence, so collapsing clades no longer hides every column, and at 100, the default, hides the columns holding only gaps ([40fd383](https://github.com/GMOD/jbrowse-plugin-msaview/commit/40fd3838783081fe1707e81798ecb11cc99a8c45))

### Other Changes

- The transcript selector test waits for the view's settings button, which react-msaview's header keeps when embedded mode folds its four menus into one ([ed87e35](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ed87e35e1705169360a06ab5ba94251dd3c3e4bb))
- The embeddedMode docs call the default a short row of icons, which holds for the ten react-msaview 13.5 draws and the four its next release will ([ce56a81](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ce56a819dea35f2e7039cf3f312e9c38d05dc5f2))
- The EBI parameter check runs daily and not on push, and an EBI outage is a warning rather than a failure: only a database or tool EBI answers about and refuses fails it, where timeouts turned the Daily run red on December 16 and 19 ([6dac5aa](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6dac5aa020c647f34fe01197fea0b5ac7927ba34))
- A genome hover lights the alignment only from the connected view, where another view's chr1, of another assembly even, lit it too, and a view closed while it writes to browser storage is left alone ([cfcc0fa](https://github.com/GMOD/jbrowse-plugin-msaview/commit/cfcc0fadfaf146c285ae826ed6f5f6914019491c))

## [6.2.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.2.1...v6.2.2) (2026-12-14)

### Other Changes

- The launching guide finds an open MsaView in jb.session.views, since jb.view is gone from JBrowse 5's agent library ([855e5a7](https://github.com/GMOD/jbrowse-plugin-msaview/commit/855e5a763c696e0ee8f8a7eea685de50f40f50bc))
- Lint is oxlint alone and typescript moves to 7.1.1-rc: eslint, typescript-eslint, their plugins, lint:eslint and the typescript half of check-host-dep-pins go, with oxlint.config.mts taking the rules eslint had that oxlint has and oxlint.plugin.mjs running display-kit's selectors as local/no-restricted-syntax; build runs tsrs 7.1.0-rc.2 and dependencies are at their latest, jbrowse at 5.0.0-beta.25, whose FileSelector takes the root model and whose session tracks are found by getTrackById ([1938e93](https://github.com/GMOD/jbrowse-plugin-msaview/commit/1938e93c0eacd31581a328ab124e792a842bdf25))
- The model docs follow connectedView's type under jbrowse 5.0.0-beta.25 ([c3f0fb8](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c3f0fb889a3a921351f4f23b27a150933f3d3c9a))
- The launch dialog opens on the Pre-loaded MSA datasets tab where the site configures msa.datasets, and on Orthologs elsewhere: a site that lists its own alignments has chosen them, and orthologs may not resolve its genes. Suggested by a lab's local build, which made the same change ([39f3b84](https://github.com/GMOD/jbrowse-plugin-msaview/commit/39f3b84ed1c259f991e18d0a46e043344f3c8254))

## [6.2.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.2.0...v6.2.1) (2026-12-07)

### Chores

- React-msaview 13.5.0, whose tip labels cut distinctly across the whole set and whose TEM palettes read on a row wash ([ec1116a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ec1116a932cc3526e67779aeb687a16d57e7a27f))

## [6.2.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.1.0...v6.2.0) (2026-12-07)

### Chores

- React-msaview 13.4.0, whose clades and facet take labelDirection "up"; the schema lists it ([5ecc89a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/5ecc89a1b155a514f46ff91c8d750e184ae9c100))

### Other Changes

- @jbrowse/autogen moves to 2.0.1, whose schema and model-doc generators read the TypeScript 7.1 it depends on, while this repo keeps TypeScript 6 for typescript-eslint's display-kit rules. The regenerated schemas and model docs list union members and the members of mapped types in TypeScript 7's order; their content is unchanged ([8b2a8f5](https://github.com/GMOD/jbrowse-plugin-msaview/commit/8b2a8f508ad74dcfa156aecfd45f056d6aa055a8))

## [6.1.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v6.0.0...v6.1.0) (2026-12-05)

### Chores

- React-msaview 13.0.0, the contract reads a feature's field through react-msaview's featureField, so a mark that reads kind finds site or domain in fields where the feature gives none, and the schema carries legend and the one scrollZoom value, with highlightColumns gone from the snapshot ([2a76802](https://github.com/GMOD/jbrowse-plugin-msaview/commit/2a768023c342ea87df770834617bd347b9b29f3c))

## [6.0.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.24.0...v6.0.0) (2026-12-05)

### Bug Fixes

- QuerySeqName names the connected row alone again, as 5.24 read it, init reading it before query and a notice naming each where the two differ; connectedTranscript beside connectedFeature matches through the resolver's own id matching, a version on either side optional; and two spellings of a source compare by their members, in any key order ([3aef479](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3aef479f78729f78fffd7aebc900ee7dc4d94d97))
- The session spec schema marks highlightColumns and connectedFeature deprecated, the long forms a launch reads with a notice, so jbrowse validate agrees with the launch ([993cd6a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/993cd6a1541483dcce86ff0fc46d0678604c3487))

### Chores

- The schema takes its retired keys from react-msaview's shipped MsaView schema in place of parsing its source, leaves snapshotInput out, and says the model lifts a retired spelling and names any other unread key ([f80da29](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f80da29b904011f0c88a43b958e388215f9cfaa9))

### Documentation

- Docs/ holds four hand-written pages beside the generated docs/models, as the BLAST page joins the searches it explains in alignments-from-a-gene.md; DEVELOPERS.md is DEVELOPING.md and gains the SCREENSHOT_PHMMER suite its table left out; launching.md drops its note on react-msaview 11 spellings and its searchParams table names proteinSequence and selectedTranscript; two heading anchors that pointed nowhere resolve; and test/docs.test.ts fails when a parameter table names a key the session spec schema lacks, or an environment-gated suite has no row ([e539cf4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/e539cf4ba5aeb04a07f10abcb29842dbdf55afe9))
- DEVELOPING.md links the connectedDomains section under its new heading ([a291c41](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a291c41846247078f8271de9df58320055f76588))

### Features

- **BREAKING** ConnectedDomains is {features, colors}: colors.accession, always present, replaces color, and one ordinal color object per field an alignment mark colors by, pinned to the values and fills the alignment dealt on the query row, replaces the connectedMarks getter ([2dd589b](https://github.com/GMOD/jbrowse-plugin-msaview/commit/2dd589b12ca9f872d4514e46a43f69a84097ae7a))
- **BREAKING** A launch spells each source once, msa, tree, query, blastParams and connectedTranscript, reading msaFileLocation, data.msa, treeFileLocation, data.tree, querySeqName, searchParams and connectedFeature with a notice naming that spelling and refusing two that differ; each react-msaview spelling the view lifted is a notice read off liftedSpellings in place of guessing from snapshotInput's keys; highlightColumns is read as alignment-column highlights with a notice and nothing seeds from the view's own; the tree goes through expandSpec; and the spec type holds only the members a snapshot does not, or holds in another type ([99c7ad5](https://github.com/GMOD/jbrowse-plugin-msaview/commit/99c7ad556591421c6cdeca28e1c719ddb2cf3f52))

### Styling

- DEVELOPING.md as oxfmt prints it ([48a375b](https://github.com/GMOD/jbrowse-plugin-msaview/commit/48a375b877d6e472b00cbc5d5149baf9deeae09b))

## [5.24.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.23.0...v5.24.0) (2026-12-04)

### Chores

- Pnpm autogen writes schema/ and docs/models/ with @jbrowse/autogen 1.1.0, in place of the copied generators, and pnpm autogen --check replaces schema:check and statedocs:check in CI ([bf9fca1](https://github.com/GMOD/jbrowse-plugin-msaview/commit/bf9fca13a83e819a71d137bb7d3497020fbbcded))
- @jbrowse/autogen 1.2.1, whose generators stop on an import of the repo's source that does not resolve, where its types used to print as any ([0cdfa77](https://github.com/GMOD/jbrowse-plugin-msaview/commit/0cdfa776e10084eb76a5cbde332ab920fd7008b5))

### Documentation

- Each MsaView property a session can hold has a doc comment, so schema/MsaView.md and docs/models describe connectedViewId, connectedFeature, the launch params, init and the rest ([99d8651](https://github.com/GMOD/jbrowse-plugin-msaview/commit/99d8651942a05ce0daccebbd28c75d02f30ab85c))

### Features

- Schema/ holds a JSON Schema and a one-line-per-member reference for the MsaView view snapshot and the session spec, and docs/models/ the state model's members, generated from the source ([9c4c2e0](https://github.com/GMOD/jbrowse-plugin-msaview/commit/9c4c2e070aa76dfffa7e53ed2332a3bf3c163bfb))
- The schema generator can leave root members out and add constant ones, in step with react-msaview's copy ([dfec568](https://github.com/GMOD/jbrowse-plugin-msaview/commit/dfec5681fb74b1e246a44e706245cc2286f3b115))
- ConnectedFeature is typed as the plain JSON record a launch writes, so the schema reads it as Record<string, any>, and the generator reads a parameter's default ([f75501d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f75501df523c93ff64ccbdbac0a4ff136c17484b))
- LaunchCompleted and embeddedMode show their defaults, false and true, as the schema generator reads mobx-state-tree's shorthand defaults ([da5b18d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/da5b18de711903399c0c935549943d5711dd7e48))
- React-msaview 12.2.0, whose spec takes highlights, region and columnTracks in the shorthand or the snapshot's form, and whose unreadMembers lists each 11.x member a lift read ([06b15b6](https://github.com/GMOD/jbrowse-plugin-msaview/commit/06b15b6564f7f3dfc42cc5fb31bef7abd81b5e25))

## [5.23.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.22.0...v5.23.0) (2026-12-03)

### Bug Fixes

- A feature carries the fields the alignment's marks read in its own fields member, so a GFF kind or name keeps its value beside the contract's ([84875c4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/84875c4ce2553c55a792fd848716ca1e80c5ccc4))

### Documentation

- Linked-views spells connectedMarks and the fields a feature carries for the alignment's marks ([94fe83c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/94fe83c8912e504182f235e6663651ee773aed02))

### Features

- The structure contract gains connectedMarks, each alignment mark's filter and pinned color object, and each feature carries the fields the marks read ([a915934](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a915934c1bc15e9504c9bcb1104b5337b8e08cf8))

### Tests

- The domain contract reads His92's site from protein3d 3.1's alignmentSite column as an accession, and from 3.0's placed sites as an index while 3.0 is the store's latest ([39b1e9c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/39b1e9cc674e25da6944f7b62001dcacd3a20009))

## [5.22.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.21.0...v5.22.0) (2026-12-02)

### Documentation

- Launching.md and the README links spell react-msaview 12.0's parts ([8972a41](https://github.com/GMOD/jbrowse-plugin-msaview/commit/8972a4184c9748f816524499918267ca01f52f2f))

### Features

- Take react-msaview 12.0, the launch dialogs and the launch API writing its parts ([deca512](https://github.com/GMOD/jbrowse-plugin-msaview/commit/deca512693b6040238944e783bcf53c96356dab3))
- A launch in react-msaview 11's spelling opens, and its notices name each 11.x key ([4fefd4f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/4fefd4f2cf84caca107ee629e05faadba96baae0))

## [5.21.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.20.0...v5.21.0) (2026-12-02)

### Other Changes

- Take react-msaview 11.3.0 and send protein3d the domains the alignment's marks draw ([072b636](https://github.com/GMOD/jbrowse-plugin-msaview/commit/072b6360d8c53bf092fbd5572339782d73c80a1b))
- Read the features each mark draws, not its bands, so hidden columns keep a domain whole ([2d0d0c6](https://github.com/GMOD/jbrowse-plugin-msaview/commit/2d0d0c603750db392f712d565fd90002b09a7a29))

## [5.20.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.19.0...v5.20.0) (2026-11-25)

### Bug Fixes

- Declare @emotion/styled, which the dependency bump dropped from the lockfile and the build needs ([bddb2a6](https://github.com/GMOD/jbrowse-plugin-msaview/commit/bddb2a6d00d6fceffaf9eb4228e73c8cb87f404f))
- An alignment column lights the genome when the view's regions use an alias of the feature's refName ([d78abf3](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d78abf3c9d721196efc123a6bf89da4ecaf447b9))
- A session highlight spanning megabases no longer stalls the alignment ([21c549f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/21c549fc061b332ce3baeb37ae81eb30a3bdab1b))
- An indexed alignment cancelled or closed mid-load no longer appears afterwards ([b96a830](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b96a830b6b5f446d942ac51a6e4c1075dc94643e))
- A UniProt outage is reported as one, not as a missing entry ([15f9a00](https://github.com/GMOD/jbrowse-plugin-msaview/commit/15f9a00e4efc35af599ac58f0492e3911f7a0bd7))
- Search hit rows are named without the punctuation a Newick tree reads as structure ([5a4b70e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/5a4b70e436e65420c28a00676fded56993cd1472))
- An EBI alignment is kept when only its tree fails to download ([c1eb71f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c1eb71f0b6c7cb4d987f9c187cc35cd5e9b7bb2d))
- The launch dialog offers every child that carries a CDS as a transcript, whatever its type ([d938822](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d938822f13127311fb8b96726ac5798274e0c42c))
- An ortholog launch waits for the query species instead of submitting as human ([fb9a591](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fb9a591952bc6796df8c8e98f7a9b94f3bf50f21))
- Switching between automatic and manual BLAST keeps what was entered ([8153a5c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/8153a5caf45d7d983f6b6c3fd5d510c987362658))
- A hand-picked query row is dropped when the isoform changes ([42b39e1](https://github.com/GMOD/jbrowse-plugin-msaview/commit/42b39e158f51f4d8b334eb75214cd7e6faecca0b))
- A cached BLAST result launches once per click, and runs from a transcript with no parent gene are listed ([f052a4e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f052a4eb0cac2e928fa661fb61316071687ee863))
- A failed species lookup leaves the ortholog launch waiting for a species instead of submitting as human ([adf2200](https://github.com/GMOD/jbrowse-plugin-msaview/commit/adf2200e4ea5a48e75a0463b9813770239cf9b5c))
- BLAST history matches a run by transcript only when it recorded no gene ([19d05d7](https://github.com/GMOD/jbrowse-plugin-msaview/commit/19d05d759761b9fab0bdcd3c12b00a0ad49cfac7))
- The launch dialog waits for the translation before Submit, says why a tab cannot launch, and labels its fields and tabs ([5a594c6](https://github.com/GMOD/jbrowse-plugin-msaview/commit/5a594c61db98ed85e3c54abffb96e6640bde5390))
- A BgzipFasta dataset names an unknown alignment, keeps .fai row order, and retries an index that failed to load ([9fddf51](https://github.com/GMOD/jbrowse-plugin-msaview/commit/9fddf511ed4b6a633052b8fd7af282c9fbe21468))
- An OrthoFinder results folder given as a relative path resolves against the page ([b26b3a7](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b26b3a721fb702ceb9d171ae1c2119c93a272548))
- An EBI result download is retried on a server or network failure ([d1664a9](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d1664a98c79e2f0a6b14a8cc2016c5a4015e861e))
- An HTTP error names the host and path, not the whole query string ([e683d77](https://github.com/GMOD/jbrowse-plugin-msaview/commit/e683d77dd2f885b97ced43ad0e1a269861d0bac4))
- Search hit accessions are named without Newick punctuation too ([fb7c4e0](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fb7c4e0f17485455cef2169032833fd7fe0f6455))
- A gene name ending in .N is looked up whole, and orthologs left out for lack of a sequence are reported ([b458cdc](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b458cdc60517cbc960b8ca4ff82c84417204b897))
- A view warns when its alignment could not be saved to browser storage ([9b43196](https://github.com/GMOD/jbrowse-plugin-msaview/commit/9b43196d1df675f5116ebbdef8f6acb95435b103))
- Closing a view aborts its transcript lookup in the genome view ([b4adb52](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b4adb52800c8c14d1b7023bbb2dfd88bd3d366a3))
- Returning to the import form abandons a domain load still in flight for the old file ([094d7e3](https://github.com/GMOD/jbrowse-plugin-msaview/commit/094d7e3f9c219c86256eb8c9b2d831b18c794e7a))
- An .idx that failed to load stays unused for the session, so a dataset's list and its reads agree ([65ab772](https://github.com/GMOD/jbrowse-plugin-msaview/commit/65ab772b97fcdbc9165da4cdb26a0122158f4886))
- A versioned UniProt accession loses its version before a gene lookup ([b5c066d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b5c066d8f3fbf83dd150c8c943d29d8ca85cff5f))
- The optional EBI tree download is tried once, so it cannot hold up the alignment ([1d9d233](https://github.com/GMOD/jbrowse-plugin-msaview/commit/1d9d233c96cd269a37ff3552260413f075a95ca5))

### Features

- The isoform picked in one tab of the launch dialog is the choice in every tab, and is translated once ([af03bc1](https://github.com/GMOD/jbrowse-plugin-msaview/commit/af03bc1d3c6c4ab168f6608d8a0f646722e441a8))
- A phmmer search is cached like a BLAST one, so a relaunch does not repeat the job ([acacf2d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/acacf2d3616e75e9217e92ad25c83e777ddf0c95))

### Other Changes

- Typecheck with tsrs; bump oxlint and tsgolint ([08e457c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/08e457ce984794f01c22c473a5ee354e1d743051))
- Consolidations ([c1eec1a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c1eec1a8665838a24dc5b433f2c09accce1fff18))
- Bump deps ([476c3da](https://github.com/GMOD/jbrowse-plugin-msaview/commit/476c3da3818888348b0017740f5a8315b2408496))
- Updates ([30ce2bb](https://github.com/GMOD/jbrowse-plugin-msaview/commit/30ce2bb0fc5865b0951f81063eb376a0d726c684))
- Documentation list as one-line 'Short term: description' entries ([3646ad0](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3646ad0030f152f50490851232ac6ede0f708019))
- Leave DEVELOPERS.md out of the documentation list ([012ccff](https://github.com/GMOD/jbrowse-plugin-msaview/commit/012ccfff391e3aaa8750f66e91703e00c84f5611))
- Clearer one-line descriptions in the documentation list ([769522d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/769522d5636cdbc6a7618c62ff1e313bfe1c9a89))
- Keep every documentation entry on one line ([a96aa3d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a96aa3dbd769929f0970e157d99a3c9afeac9960))

### Refactoring

- DoLaunchBlast hands its params down rather than re-reading them off the view ([a2d9a3e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a2d9a3e80fd0de0837166d7455829a2ab3edfc41))
- The domain and taxonomy caches share their batch reads and writes ([b5c6174](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b5c61740dd2744f58f10c8ecc9e52990759beb0a))
- Type guards replace the casts in transcriptFields and isProteinView ([656b59c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/656b59c5b7196862736bcbd83e5fce9dd9d87cec))

### Tests

- ReadinessConformance narrows view types with instanceof, which the eslint bump requires ([e501fd7](https://github.com/GMOD/jbrowse-plugin-msaview/commit/e501fd7078e606835def424602e15933f82f01c9))
- BLAST history does not list another gene's run that shares a transcript id ([333231b](https://github.com/GMOD/jbrowse-plugin-msaview/commit/333231b343da6245da0f916b345f17b4183ad5d6))
- The test folder typechecks, pnpm typecheck covers it, and the test server's whole process group is stopped ([bf91aa8](https://github.com/GMOD/jbrowse-plugin-msaview/commit/bf91aa82758b87b2b5288bcdfda79444042efe15))

## [5.19.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.18.0...v5.19.0) (2026-11-20)

### Other Changes

- "MSA view..." joins the host's shared Launch submenu ([2af8082](https://github.com/GMOD/jbrowse-plugin-msaview/commit/2af8082412911ec2fc3261c7315de2c6ccefd6a5))

## [5.18.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.17.0...v5.18.0) (2026-11-12)

### Other Changes

- CLAUDE.md keeps four silent traps, and the host and CORS background moves to agent-docs ([d04eb47](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d04eb47104005751aec2b6901ea5be1bc4d7167d))
- React-msaview 11.0.0: residueColor names the cell fill, and the README demo's bars take their scale again ([b6d3939](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b6d3939580915fe52ba82e0a19938cda3be51391))

## [5.17.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.16.2...v5.17.0) (2026-11-06)

### Documentation

- An OrthoFinder run for MsaView needs -z, or trimmed rows lose residues ([4c89317](https://github.com/GMOD/jbrowse-plugin-msaview/commit/4c8931703ee6d4611422d12c20a9abd8e26d2b35))

### Other Changes

- React-msaview 10.0.0: channels nest their scale and legend, and a data setter drops its filehandle ([d520a80](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d520a805c26e439cc6906cd8a75b5c331c8686b8))

## [5.16.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.16.1...v5.16.2) (2026-11-05)

### Bug Fixes

- An OrthoFinder dataset reads the clicked assembly's own column and row ([ce2ac9a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ce2ac9a04f1c6e6beb9e8937f54498aa262d0d04))

## [5.16.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.16.0...v5.16.1) (2026-11-05)

### Bug Fixes

- A column click centers the connected view when its regions use an alias of the feature's refName ([3fa824b](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3fa824b7ca9ee58d390218cd16110b291a76472f))

### Features

- A Pre-loaded dataset reads an .idx beside its FASTA instead of the per-row .fai ([3cd2657](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3cd2657b375dd2579e2d00289889564313705109))
- A Pre-loaded dataset can be an OrthoFinder results folder ([fa8badd](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fa8baddac52937af10e06d43a1baff13335dfe12))
- A dataset keyed by gene or protein id offers the clicked gene ([70a6a30](https://github.com/GMOD/jbrowse-plugin-msaview/commit/70a6a300c59c0f3f1022f5b9c90ce10347463a95))

## [5.16.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.15.0...v5.16.0) (2026-11-04)

### Bug Fixes

- A failed genome link leaves the alignment up, and every wait settles ([d510151](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d510151611c98fa495f79d010f0238ee4713a618))
- A connectedViewId naming a non-genome view settles with an error ([da1b9ca](https://github.com/GMOD/jbrowse-plugin-msaview/commit/da1b9ca254e9a1bc54756798af34dfe139e51e8f))
- A stalled NCBI domain fetch times out instead of holding readiness ([e9ba1e6](https://github.com/GMOD/jbrowse-plugin-msaview/commit/e9ba1e679775fa706041d01e4ecf5a9de6294c65))
- Say why a spec lists the genome view before its MsaView ([209b89c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/209b89c540272657a752ad8171de98726ba035e3))

### Documentation

- Reading the view, and the launch keys the parameter list missed ([76d3a5f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/76d3a5f5ed03dedc3792b7fb106d66df3b9cb3d8))

### Features

- View.report, what a launch resolved to as plain JSON ([b05255f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b05255f9b6b8010848b17517bd5380725ce027d7))

### Tests

- The domain legs wait for the view to report ready, not a fixed sleep ([7f771d3](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7f771d37347ac67852988038af8706d75bc52d9b))

## [5.15.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.14.1...v5.15.0) (2026-10-31)

### Other Changes

- Build against @jbrowse 5.0.0-beta.19 ([d537b34](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d537b34eeecade2dd50345c2ff5b8dec13c5a093))
- Refresh nightly screenshot references on a beta.19 host ([bf8ae84](https://github.com/GMOD/jbrowse-plugin-msaview/commit/bf8ae84f3fa17a709cd512919d8b1df75a9e5147))
- Bind host imports through core's hostShim, floored at beta.18 ([212249c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/212249c9b1fe6c56b20ff965dfe2f2fc110ceca5))
- Tests fail on a reported contract violation ([f16503c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f16503cdc487736515bc4b146c4b99b0860a8461))
- Clear the eslint fallback's standing findings ([50f6827](https://github.com/GMOD/jbrowse-plugin-msaview/commit/50f6827c861f6a80a3d0b68807729a9306f84f4b))
- Transcript lookups pass an AbortSignal, and report their reads ([61ea615](https://github.com/GMOD/jbrowse-plugin-msaview/commit/61ea61532b65437bd401fbeeb2def55fc5309731))
- Lint src with display-kit's conformance rules ([5347d2a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/5347d2a8739c476104485143183a90aacd92ad04))

## [5.14.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.14.0...v5.14.1) (2026-10-30)

### Other Changes

- MsaView publishes showLoading, and a test holds every view type to it ([ba12766](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ba127661bdd20997e39c2bea18d924682c78a95e))

## [5.14.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.13.0...v5.14.0) (2026-10-28)

### Other Changes

- Domain color as a color channel: encoding.color with scale and legend ([23bb771](https://github.com/GMOD/jbrowse-plugin-msaview/commit/23bb771f2949875ea1d69a35cdce7bee546cc8e5))

## [5.13.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.12.0...v5.13.0) (2026-10-20)

### Other Changes

- React-msaview 9.8: a session highlight scrolled out of the alignment draws no label ([573fab2](https://github.com/GMOD/jbrowse-plugin-msaview/commit/573fab29ba6e9b5bc06ba9c7d1b0053734c7ceeb))

## [5.12.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.11.0...v5.12.0) (2026-10-20)

### Other Changes

- The session's highlights light and label the alignment's query row ([9eaf026](https://github.com/GMOD/jbrowse-plugin-msaview/commit/9eaf026787c5970ddd070e0e1f0dba3c28ae0dc7))

## [5.11.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.10.0...v5.11.0) (2026-10-20)

### Other Changes

- React-msaview 9.7.0: domains take mid-light fills ([2b5a170](https://github.com/GMOD/jbrowse-plugin-msaview/commit/2b5a170269242bd6a94c99248c7f2f7c6c34b431))

## [5.10.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.9.0...v5.10.0) (2026-10-20)

### Other Changes

- React-msaview 9.6.0: domains take light fills and sites dark ones; annotationKind reads its isSiteType ([c492ac1](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c492ac1b06b5078f6b357a5358fa6fd1f644f3b6))

## [5.9.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.8.0...v5.9.0) (2026-10-20)

### Other Changes

- React-msaview 9.5.0: a phylogram always draws its scale bar ([81a0922](https://github.com/GMOD/jbrowse-plugin-msaview/commit/81a0922f4651ef8c4c138df28fc29f23ca598e07))

## [5.8.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.7.0...v5.8.0) (2026-10-19)

### Other Changes

- CandidateServer can load other store plugins from latestUrl; buildPlugin leaves setupJBrowse ([97ff40a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/97ff40a5afe55a53682de009f0d9c1033ce173f2))
- Pin connectedDomains against protein3d's latest build on hosted main ([c0d49c8](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c0d49c8bb425358edcbd227395fce2c595323e71))
- React-msaview 9.4.0: CDD domains take palette colors before their sites ([6ffe2a2](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6ffe2a29da217df4045ffa05ce25ab895a653d87))

## [5.7.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.6.0...v5.7.0) (2026-10-19)

### Other Changes

- React-msaview 9.3: the File/View/Tools/Help menu bar ([30feed9](https://github.com/GMOD/jbrowse-plugin-msaview/commit/30feed90a8dd45f4ee6005094052a4650d9a1af4))

## [5.6.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.5.0...v5.6.0) (2026-10-19)

### Other Changes

- CDD annotations keep their GenPept key as featureType ([991606a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/991606ac53f990d7192c52632c35b6666e7e61d3))
- ConnectedDomains is data plus one color object ([92d9238](https://github.com/GMOD/jbrowse-plugin-msaview/commit/92d923855a98bcec33d3a6ebd6dce6b01bb9c7dc))
- Refresh domain screenshots from the SCREENSHOT_DOMAINS e2e ([8fcbd5d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/8fcbd5d4897cea35adfffd2c5990cc78054b96fe))

## [5.5.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.4.0...v5.5.0) (2026-10-19)

### Documentation

- ConnectedDomains contract and domainsOnGenome ([2c5402f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/2c5402fc74329c26834c178463ff882ebdc69b22))

### Other Changes

- ConnectedDomains getter and a domain track on the genome ([8266569](https://github.com/GMOD/jbrowse-plugin-msaview/commit/826656903b7643d9382c62d76cf03dbc94d13c74))
- HBB domains reach the genome from a launch and survive a reload ([6dbeba2](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6dbeba2b1aeccf276dd6e1d6d871bd2ec7288d14))
- The menu item replaces the domain track in place ([a99b0fc](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a99b0fc918ad7c6c382d99dc8a1b5b4c06a402ff))
- CDD sites keep their residues instead of one bounding span ([1b39ede](https://github.com/GMOD/jbrowse-plugin-msaview/commit/1b39ede2dfae9bf2f418edc7fad6a22b1271c691))
- One entry per accession, largest first ([78551ea](https://github.com/GMOD/jbrowse-plugin-msaview/commit/78551eabd7e298d2caef0bc6a667deb31d269be6))

## [5.4.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.3.0...v5.4.0) (2026-10-15)

### Other Changes

- Default embeddedMode on: icon-only toolbar in JBrowse ([1d7650a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/1d7650aa79d8a0eacfcc313d97f96448d936f882))

## [5.3.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.2.0...v5.3.0) (2026-10-15)

### Other Changes

- React-msaview 9.1.0: a region naming a row opens with that row in the middle ([b1027a7](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b1027a75f279daa071ab11bd9a5e98bf7b0de081))

## [5.2.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.1.1...v5.2.0) (2026-10-12)

### Other Changes

- Bump react-msaview and msa-parsers to 9.0.0 ([4ff4d71](https://github.com/GMOD/jbrowse-plugin-msaview/commit/4ff4d7184315cbba0be8e1c2ea037f39821bc31c))
- Let the preloaded MSA panel fit its tree area to the labels ([6d377c9](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6d377c91268aa2fc838c7865fa39270b818ad2e1))
- Refresh the launched-view screenshot for the fitted tree area ([534dc4a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/534dc4a34ce72c831c38405a06a9bb6d0c4b84c3))

## [5.1.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.1.0...v5.1.1) (2026-10-08)

### Other Changes

- Bump deps ([3f16177](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3f16177638e9f9102836ffc7f05fc1ada89de635))
- Normalize EBI BLAST hits straight into search hits ([736597a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/736597a42720f69423ccf201a05a1a405ff29fe9))
- Show the domain fetch in the view header and let it be cancelled ([6a03171](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6a031711790b8fb7fa710398effefc0b9953df54))
- Fix the launch dialog's stale and mismatched state ([f17516e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f17516ed3a98d2828e29c6624b0105d9ccf364f4))
- Scope two browser tests to a host whose workspace is always on ([a4d13a4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a4d13a4a36efd58ef14502a30b7c92f2e8e0d572))
- Say what a launch left out, and use the project mailbox for EBI and NCBI ([76fc5d8](https://github.com/GMOD/jbrowse-plugin-msaview/commit/76fc5d864a9c5816bdfe506cdf23832d2b65fa05))
- Pin the MsaView snapshot that session links carry ([3f3e013](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3f3e013a505f3421f9850be80057ecacb04c96bc))
- Test that a session link may carry an alignment past the snapshot limit ([dc62085](https://github.com/GMOD/jbrowse-plugin-msaview/commit/dc620858dab6af4a0d78f1ab14fc79a8228099b0))
- Report a refused species-name lookup instead of reading it as no name ([7d71ceb](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7d71ceb86a74df3782da569d133252083d585600))
- Resolve a gene symbol to the gene that owns it, not the first alias NCBI lists ([7ad8444](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7ad844494c8328868768b361d3262ae65af7f377))

## [5.1.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v5.0.0...v5.1.0) (2026-10-05)

### Other Changes

- Place a launched MSA view with the host's move actions where it has them ([22ec834](https://github.com/GMOD/jbrowse-plugin-msaview/commit/22ec834f766cfb909baf78b45fdfb3b33d9f718e))

## [5.0.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v4.0.0...v5.0.0) (2026-10-01)

### Other Changes

- Drop the code paths that only JBrowse 4.x hosts needed ([0e2ea1f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/0e2ea1f111da903677bebc6503ea2db8f39b13fd))

## [4.0.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.10.0...v4.0.0) (2026-10-01)

### Other Changes

- Ship as a code-split ES module for JBrowse 5, and stop building the UMD ([c6d2e88](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c6d2e880b538c0d0ff6b460c1d00f0a09f291a1e))

## [3.10.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.9.0...v3.10.0) (2026-09-25)

### Bug Fixes

- Update react-msaview to 8.4.0, which no longer calls createFilterOptions ([8d00ef5](https://github.com/GMOD/jbrowse-plugin-msaview/commit/8d00ef526510e9aec656d51b4b59039437dd20c2))
- Map the CDS rows translation reads ([cca2fec](https://github.com/GMOD/jbrowse-plugin-msaview/commit/cca2fecd5a56594b0ecf6feac10c82fadbea9538))
- Update react-msaview to 8.4.1, whose Go to box renders on MUI 7 hosts ([bbaeed4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/bbaeed4f34270290b7837d32cb64ce415ed703a8))

### Chores

- Check every bundled module's @mui/material imports, not just src's ([831bd37](https://github.com/GMOD/jbrowse-plugin-msaview/commit/831bd37dfff953efe8bd58765fce8151f4500247))
- Drop v3.7.0 support; the v4.3.0 leg covers the legacy context menu ([a7b6111](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a7b611152bcc7e712e1619e00f580f9a26f6aaac))
- Bump @jbrowse/core and plugin-linear-genome-view to 5.0.0-beta.9 ([46605bf](https://github.com/GMOD/jbrowse-plugin-msaview/commit/46605bf59b3178006f64892c5176ec5b52c3244d))

### Documentation

- The floor, not the ReExports list, is what bundles a deep core path ([e184562](https://github.com/GMOD/jbrowse-plugin-msaview/commit/e1845626a1af056083d13db105027c5a7d969514))

### Other Changes

- Bump deps ([a33c354](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a33c35461648f88984f09be39955eb7a039a0ca8))

### Refactoring

- Translate transcripts with core's translateTranscript ([a38e389](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a38e3898b0ccb5d0be43bb31c572f340a9e584c8))

### Tests

- Read the e2e server port from JBROWSE_PORT, so two sessions' runs stop killing each other's server ([111ed37](https://github.com/GMOD/jbrowse-plugin-msaview/commit/111ed375048693e205ff7df8cfe9463c3c3eb8e9))
- Fail the transcript e2e when the MSA view shows an error instead of its header ([97d9c19](https://github.com/GMOD/jbrowse-plugin-msaview/commit/97d9c199576d89092f8f728e3e1c6c26bf398549))
- Recapture the v4.3.0 final screenshot with the Go to box ([42f61c1](https://github.com/GMOD/jbrowse-plugin-msaview/commit/42f61c1db1c19d669eee5647f1a158858a8412c4))

## [3.9.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.8.0...v3.9.0) (2026-09-24)

### Bug Fixes

- A cancel or closed dialog aborts the NCBI and PANTHER lookups in flight ([6d9821d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6d9821db29220bb27ca9c5309d3875373f0bf464))
- The in-browser aligner refuses an alignment too big to run on the page ([208957e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/208957efcd3e86deed2888856389aa2831ab19ba))
- A malformed linked transcript unlinks the view instead of throwing ([2dba656](https://github.com/GMOD/jbrowse-plugin-msaview/commit/2dba65644a4c4191467997780038a2a44d99c8cc))
- A BLAST search survives an alignment that refuses or fails ([321d0f4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/321d0f4c1f7819906c924737b99414674bd2df52))
- A cancelled taxonomy lookup keeps the names it fetched, and frees its eutils slot ([ab129e8](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ab129e8089eb8010274b0090ae043718bb32df59))
- Saved BLAST hits expire after seven days, so a later relaunch searches afresh ([3db42da](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3db42da58a0c14e6d786d78d9b8d9638991675b6))
- Highlight codons from every MSA view linked to a genome view ([069ce48](https://github.com/GMOD/jbrowse-plugin-msaview/commit/069ce488648427401208668e502564e770bc96c5))
- Keep in IndexedDB exactly what a reload would lose ([6e6008c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6e6008c142c11ff629ca965d7b4c09370868f671))
- Never write or delete a stored row another view may share ([443aae4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/443aae497d030f1242497411d2ebf537d74e2174))
- Reset drops the stored id instead of deleting the row ([815a9fe](https://github.com/GMOD/jbrowse-plugin-msaview/commit/815a9febb05cbcb3f5fce8b31c6e233f7e4832d3))

### Documentation

- Note translateTranscript waits on a core release ([ebe3a9c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ebe3a9c849277dc620e4b5695445537a2218ee4f))
- Drop the finished robustness items from the todo list ([543002c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/543002ca2ec9f0c356cc9ecb7303e37e37508036))

### Refactoring

- One runEbiJob drives every EBI Job Dispatcher run ([03a80d7](https://github.com/GMOD/jbrowse-plugin-msaview/commit/03a80d72f131e8a00937a7096ebc17e6ff2561a2))
- Drop exports nothing imports, and the unused SeqState type ([24c0f3f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/24c0f3f6b2bd6bf9f50d427f71f0cc80121884c1))

### Styling

- Drop the new doc comments, and the non-null assertions in transcriptMap's tests ([b2a8b78](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b2a8b789573bd632d1878b3ee20616af95acf476))

## [3.8.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.7.1...v3.8.0) (2026-09-22)

### Bug Fixes

- Open the transcript picker on the isoform a canvas click landed on ([e4f044d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/e4f044db4ab30fe89b131b6fa39c0ecc8243bb66))

### Documentation

- The canvas context-menu API is JBrowse 5, not 4.3 ([bc72bfd](https://github.com/GMOD/jbrowse-plugin-msaview/commit/bc72bfd68576421d66052553d88004c06411c895))

### Refactoring

- Drop setMafRegion and setQuerySeqOffset, which nothing calls ([c659bef](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c659bef9474e1e97af369e81789e34794f8d1c40))

## [3.7.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.7.0...v3.7.1) (2026-09-18)

### Chores

- React-msaview and msa-parsers 8.2.0, which carry expandSpec ([4af193b](https://github.com/GMOD/jbrowse-plugin-msaview/commit/4af193b64aded201c7dca22c6c6b514d436c62c8))

### Documentation

- Capture the README figure from the demo link at every release ([22cc49f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/22cc49f404d17456b380d0cb801ced7ea2d1026d))
- Drop the ClinVar track from the demo's genome view ([6bda0cf](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6bda0cf3c5c18ab40116574fad4f242fcb2ae1c6))
- README as a portal; split DEVELOPERS.md into launching, parameters, alignments from a gene and linked views; add a guide for your own alignments ([4325447](https://github.com/GMOD/jbrowse-plugin-msaview/commit/432544703737bd4bbd900780b3fab4e9c03e351d))

### Features

- Session specs take react-msaview's short forms, and the demo link uses them ([65754d9](https://github.com/GMOD/jbrowse-plugin-msaview/commit/65754d975d04feb28a1f534cbfcd283e84b829e3))

## [3.7.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.6.0...v3.7.0) (2026-09-18)

### Bug Fixes

- Translate with the genetic code's initiators and transl_except, as core's feature panel does ([62808f9](https://github.com/GMOD/jbrowse-plugin-msaview/commit/62808f960035d8f61d152152c55aa3c1efcdc346))
- Keep one query residue per codon, so a partial first codon no longer shifts the genome link ([6f99a3d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6f99a3d3bd90a2da7d6156a762e18dbe2275c1bd))
- Validate the remembered ortholog source before the Orthologs tab indexes by it ([b4d7330](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b4d73303ca78733ff97acccf86bc357d15817455))
- A launch replaces the one holding the controller instead of orphaning it ([b17defd](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b17defdbb109d5c87e775e1d519f767bc22cbb48))
- The connectedTranscript lookup retries, searches feature tracks on screen first, and lets only the latest lookup write ([171b1aa](https://github.com/GMOD/jbrowse-plugin-msaview/commit/171b1aa32b7a2f4a84fde95a01ba16c7e8ffde0f))
- A collapsed query row still maps, and a MAF hover past the row's end lights nothing ([62dbfa6](https://github.com/GMOD/jbrowse-plugin-msaview/commit/62dbfa6a3451d3c0a56484fd29d93192847d4fc6))
- Keep a view's GFF in IndexedDB alongside its alignment ([9fc19cd](https://github.com/GMOD/jbrowse-plugin-msaview/commit/9fc19cd9560493eda09521117b02de1088fe339a))
- An IndexedDB open blocked by another tab rejects instead of hanging the launch ([ad650fd](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ad650fd53dee9b85ad15b2588ee68cdb39c84d8e))
- A cache the browser refuses no longer fails a finished search ([28ec22f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/28ec22f1f42a21566bf60a9e3a12ab6f0a8d601c))
- A UniProt isoform accession launches that isoform, not the canonical sequence ([20e3232](https://github.com/GMOD/jbrowse-plugin-msaview/commit/20e3232a66efb3d92024c3ec42f334f1f6145c29))
- The EBI poll rides out a long outage instead of quitting after 50 seconds ([c6bc2d3](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c6bc2d3929545f61f2c6adcd3ad010b6f869c9cb))
- BLAST history keeps runs with different hit counts apart and names the aligner that ran ([97d93dc](https://github.com/GMOD/jbrowse-plugin-msaview/commit/97d93dc9dc8215e958f7e664b9dbc08aa59cfe12))
- Eutils requests go out spaced under NCBI's rate limit, and their XML escapes are decoded ([5194493](https://github.com/GMOD/jbrowse-plugin-msaview/commit/51944939d5717ebaee0a57350523296c89fc4ae1))
- A failing Add-menu contribution no longer takes the app down ([9e20c66](https://github.com/GMOD/jbrowse-plugin-msaview/commit/9e20c66b405bcce2aa4c293d2b2d41f23e2ac183))

### Chores

- Delete the unused ucsc/ species table and its lint and ignore entries ([a6dce58](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a6dce58b38ea371b35493b00bb47d2f03378c517))

### Documentation

- A p53 demo linking genome, alignment and structure, and drop the removed structure-connection docs ([96d86d0](https://github.com/GMOD/jbrowse-plugin-msaview/commit/96d86d0ce9548baa6ce76035ea350977fd2612f0))

### Features

- A `region` spec key opens the view zoomed onto a residue range ([4f17a6e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/4f17a6e2d9176d36266b10f6fc4c1beecedaf513))

### Other Changes

- Update deps ([fe33e4c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fe33e4cf949bfc362c11bdfc5640a21d0125e3ec))
- Some todos ([cc0bd90](https://github.com/GMOD/jbrowse-plugin-msaview/commit/cc0bd9003ac0c3a6d0e4c7246da88da26676df01))

### Refactoring

- One launch helper for the dialog, handed its placement rather than reading it back from storage ([3f33c8a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3f33c8ad00b49f25eb6f2f58230c8fa0146128c7))

## [3.6.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.5.0...v3.6.0) (2026-09-16)

### Bug Fixes

- Keep a visited launch tab mounted so it does not lose its state ([fa28d0e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fa28d0e9628c0d2cb6aa1c7a12223c1302329903))
- Canonicalize the refName on both sides of a genome hover ([1af58b5](https://github.com/GMOD/jbrowse-plugin-msaview/commit/1af58b504e90a84ac92ee9df41fa64a94762b26f))
- Translate with the assembly's genetic code, and stop taking dedupe off the barrel ([d75a0b4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d75a0b4229fee3dd4638766311bf3efeb4b23a03))
- Write the placement choice on submit, not on the click ([aa9d078](https://github.com/GMOD/jbrowse-plugin-msaview/commit/aa9d07846bf5f9401645a7eedb479d6e346d5ce3))
- Offer the MSA launch only for features that code for a protein ([c2ed15b](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c2ed15b5bfc675acd095c684ab9eaa1bac29d300))
- Let an expired alignment run its own search again ([0ad884b](https://github.com/GMOD/jbrowse-plugin-msaview/commit/0ad884bdc4d2ab193cbfd87d5645da5672a12212))
- Find the pre-loaded dataset's query row by sequence ([166926e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/166926e35d9ecf82798fb5c88b17eece1b532c00))
- An indexed view's alignment is in the link, so stop warning that it is not ([b388690](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b3886905269d276d60de247c808895eba34ec9ec))
- Do not ask an assembly for aliases it has not loaded ([f8248b1](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f8248b1861fa2c9ee7795998dd41bc649c39bf22))
- Refuse a pre-loaded launch with no query row, and keep the old name as a fallback ([f9f96cb](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f9f96cbf2479141360c2844702eaf8594b0660b8))
- One placement answer per dialog, not per tab ([8b6d022](https://github.com/GMOD/jbrowse-plugin-msaview/commit/8b6d022554d9367768de2e147c6e1af20ddf92bb))
- An absent subfeature list is not an answer about coding ([65e36c8](https://github.com/GMOD/jbrowse-plugin-msaview/commit/65e36c8231d26bd2a44959fefed273563543a563))
- Keep the clicked isoform selected when the dialog opens on its gene ([9b980b2](https://github.com/GMOD/jbrowse-plugin-msaview/commit/9b980b28792f6158337513ca7fea5a9d62d5d6ba))
- The hostRestoresData override dropped the base answer ([7311d91](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7311d9122f8df824d2b146a41db60b5be5c0500e))

### Chores

- Read core 5's unwrapped MUI re-exports in check-mui-imports ([b0af125](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b0af125aa8b05dda597d6c93ebaa34ea3b1c5644))
- Build against @jbrowse/core 5.0.0-beta.8, keeping the calls v4 hosts need ([c5976da](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c5976da95525c1ff4c2de8bfb77402591bb5f09d))
- React-msaview 8, msa-parsers 8, and the routine dep bumps ([734babc](https://github.com/GMOD/jbrowse-plugin-msaview/commit/734babc8baea8eb3352e01c833fa42945a93f586))

### Features

- Say why Submit is grey while the query sequence loads ([c72661d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c72661d73fbb14bb2e4ab434a9a7100752dadd4f))
- Name things the way a reader would, and put the prose behind Help ([f353de2](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f353de282a521acee18ac94d54b0369c87d4c03b))

### Refactoring

- Mark a launch done rather than copying its request ([d315be9](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d315be95eb1bf75d6a9c994919886192d6e5428c))
- Translate with core's geneticCodes rather than a vendored copy ([0642391](https://github.com/GMOD/jbrowse-plugin-msaview/commit/0642391fc08e76da689117f8d16571595a67d843))

### Styling

- Satisfy oxlint on the tab panel and the hover-sync stubs ([7a49f12](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7a49f12a298d4ee9778dee23ebc3af69e230024c))

### Tests

- Give the hover-sync stub an assemblyManager ([d088eb2](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d088eb27a3ff26afa7fe2ba47f80299ee52632e9))
- Find Submit inside the visible tab panel ([859f38b](https://github.com/GMOD/jbrowse-plugin-msaview/commit/859f38b185b01e2f4e6a585d920999f97e60ad75))
- Refresh the context-menu capture, which had no plugin row in it ([74d1af5](https://github.com/GMOD/jbrowse-plugin-msaview/commit/74d1af59f9b39d72b97cec30be4fb55f1d8d6968))
- Refresh the v4.3.0 reference for react-msaview 8's cosmetics ([063b15c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/063b15c35fc91a560584a9d202f70bfc123a4c53))

## [3.5.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.4.1...v3.5.0) (2026-09-14)

### Bug Fixes

- Map the column the user clicked, not the one under it ([7c98cb7](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7c98cb7004f73b2be05b8400c45ad1a32cb70b18))
- Put the zoom-to-base-level toggle where the hamburger looks ([59dd164](https://github.com/GMOD/jbrowse-plugin-msaview/commit/59dd164dc8dccb48fada42ed36f9d98bbb554c63))
- Map a trimmed query row through its offset ([7ffaf2c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7ffaf2c482bdb0be8c5a4fe53691b67cb86a93d6))
- Store the launch transcript as JSON, not as a Feature ([4d84d39](https://github.com/GMOD/jbrowse-plugin-msaview/commit/4d84d39560eb968514366a71edd7019859174781))
- Keep the init an indexed alignment is the only record of ([91e3b9c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/91e3b9c942bdd3895c6820f7d91043c6e7c2a468))
- Make reset keep the view and drop the file ([f4c79ee](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f4c79eee7dab25a1580dd5c961a1fb930095d8ad))
- Don't lose a finished alignment to the tree step ([a7af43c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a7af43c13863aa35d899604566312cfa24602fbb))

### Chores

- Push HEAD and wait for Integration rather than refusing it ([4b4dff0](https://github.com/GMOD/jbrowse-plugin-msaview/commit/4b4dff018c09a71b4e5d455d70e1471673e79e08))
- Externalize only what the oldest supported host also re-exports ([ffc2a4e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ffc2a4e3f894dac0a1588aba591543a805834507))
- Sort the floor list through a comparator ([3e02cca](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3e02cca7e3d8978a5d94a82e396e619489caffa0))
- Take react-msaview 7.0.0, and run the test build with pnpm ([beb0873](https://github.com/GMOD/jbrowse-plugin-msaview/commit/beb0873ba2d45cdeb1366696d79c0ea2c6d1bc30))

### Features

- Homologs without a job, and searches from a URL ([a2dce0d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a2dce0d8b8a0d751f1690938ac8299c0a068a504))
- Retry or dismiss a failed launch ([bf69a5e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/bf69a5ee1306f36bc7a29f9e24e99d7c5d7a8717))

### Other Changes

- Update deps ([258a167](https://github.com/GMOD/jbrowse-plugin-msaview/commit/258a16737b9c22b36906a2c481dd1cc9f8979ba7))

### Refactoring

- Hand CDD annotations over as annotations ([32c66d0](https://github.com/GMOD/jbrowse-plugin-msaview/commit/32c66d0a3cc4ab3a6647ba1575a32b92cbca53c5))

## [3.4.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.4.0...v3.4.1) (2026-09-05)

### Bug Fixes

- Keep dedupeLabels from reusing a suffix a raw name already holds ([6070cc5](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6070cc5e4985dbc03b561242bd8fafc56f92d317))
- Omit init when the spec named nothing for it to resolve ([13e1e24](https://github.com/GMOD/jbrowse-plugin-msaview/commit/13e1e24677b513f2c93a8e08ca08469083c0b26b))
- Cap the BLAST result cache at 50 entries ([bdb6182](https://github.com/GMOD/jbrowse-plugin-msaview/commit/bdb6182ea22b553473df103c5001b846f292a83c))
- Keep IndexedDB in step with the view, and say when a row is gone ([fbdc269](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fbdc26923c39bb802d1d133879624c3cc42a0046))
- Release each sleep's abort listener when it resolves ([27712e4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/27712e4128a10c4652f733bac99d174158c4029b))
- Satisfy core@main's store-manifest SRI in the host-compat probe ([9803d06](https://github.com/GMOD/jbrowse-plugin-msaview/commit/9803d06d4b6150773a8e3d350b523cdb1d65aa33))

### Chores

- Run Integration on branches, not on the tag that repeats them ([27f0e96](https://github.com/GMOD/jbrowse-plugin-msaview/commit/27f0e96f297f62b45aa005c48e6295d00169d3fb))
- Name the branches Integration runs on, since ignoring tags alone matched nothing ([ec4f181](https://github.com/GMOD/jbrowse-plugin-msaview/commit/ec4f181ff031c26d43caf050db266d8fa314ae5d))

### Documentation

- Restore the v3.4.0 docs line that git-cliff truncated ([8c9a60f](https://github.com/GMOD/jbrowse-plugin-msaview/commit/8c9a60f0dd261212ece6f9b9f4e98e9eba6ba144))

### Features

- Reopen the panel on the last search program, database and aligner ([932ae93](https://github.com/GMOD/jbrowse-plugin-msaview/commit/932ae93f03b97e81f99ccbbb86c94e585ba2603d))
- Share the remembered aligner with the BLAST tab ([cf17337](https://github.com/GMOD/jbrowse-plugin-msaview/commit/cf1733754fd9ea11f4989dee5857f4199ee0aa96))
- Thread an abort signal through the EBI job pipeline ([fc951b5](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fc951b5d7dfbb32069d9d0f456aaf5867028e15e))
- Tie a launch to the view, and let the user cancel one ([fed56eb](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fed56ebeda1332e39c171b85b886c27b38f35deb))
- Take react-msaview 6.3.0's highlights and columnTracks in a session spec ([eeec2ce](https://github.com/GMOD/jbrowse-plugin-msaview/commit/eeec2ce07f2f993e02f59688470f218c9dfea8c5))

### Other Changes

- Updates ([d5ae347](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d5ae347563fddbee46cab42b8b8dab41cd3bfad5))
- Bump react-msaview ([0b5d028](https://github.com/GMOD/jbrowse-plugin-msaview/commit/0b5d02895e8bc47d188b9fff2ccff71beea769df))

### Refactoring

- One gene-candidate cleaner for both NCBI and PANTHER ([d1b8b2a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/d1b8b2ae8e39b915186a8befcab3c6f76e57b886))
- GetSequenceByRowName reuses getRowByName ([f274fb3](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f274fb3eb9323adbfd9c44573803f132bc672660))

## [3.4.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.3.0...v3.4.0) (2026-08-26)

### Bug Fixes

- Show progress and errors for an ortholog launch, not just BLAST ([32471f8](https://github.com/GMOD/jbrowse-plugin-msaview/commit/32471f8bc2b94bbaaa2c1ac1c867e9fb23575a87))
- A query row the alignment does not have maps to nothing, not column 0 ([2e4d6df](https://github.com/GMOD/jbrowse-plugin-msaview/commit/2e4d6df5f3a6d4ec27f3026f57c2e849659ddc56))
- A cached phmmer result no longer lists its aligner as "(undefined)" ([e816bde](https://github.com/GMOD/jbrowse-plugin-msaview/commit/e816bdeec3ce86cab71a493a21fced6c78b919e4))
- Widen the database field so its value is readable ([59b8492](https://github.com/GMOD/jbrowse-plugin-msaview/commit/59b8492272f73fd51a7624f7569fefe854340129))

### Chores

- Guard the deps the host supplies, and the typescript eslint can load ([8484ad6](https://github.com/GMOD/jbrowse-plugin-msaview/commit/8484ad63c4b6d41108f75ba0b13002f19c241362))
- Replace eslint and prettier with oxlint and oxfmt ([e2de8bf](https://github.com/GMOD/jbrowse-plugin-msaview/commit/e2de8bfc38af19eeb2f79a4f0dd02f0996ba2ec1))
- Format the captured metadata fixture ([cb6e7dd](https://github.com/GMOD/jbrowse-plugin-msaview/commit/cb6e7dd3261a0053380d91883cd16c2fb88c4940))
- Check phmmer's databases and the tree tool against EBI too ([6fd6b86](https://github.com/GMOD/jbrowse-plugin-msaview/commit/6fd6b86d9f4f1fb5daef02ab3e57f1cc8dcdc8bc))
- Drop defaultSearchProgram, which nothing reads ([290e3e1](https://github.com/GMOD/jbrowse-plugin-msaview/commit/290e3e150d68642a789c4dc095a1cbe259f14496))

### Documentation

- The phmmer query row must throw, and a real change can hide under the screenshot tolerance ([736bc67](https://github.com/GMOD/jbrowse-plugin-msaview/commit/736bc674a57249c23086953330c83cfbb2d48974))

### Features

- Add phmmer as a search program, and use its alignment as-is ([c36882d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c36882d935e55eed832f9a39d09ec3af82ef14e3))

### Performance Improvements

- Ask NCBI and EBI once for what they were asked twice for ([f15bdc7](https://github.com/GMOD/jbrowse-plugin-msaview/commit/f15bdc70a361000a5127b9bef67df58ca2a634b9))

### Refactoring

- Parse a pasted alignment once per keystroke, not twice ([4bde79a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/4bde79a6d41f187436071547323adfa1ea6e5cc1))
- Let the program decide the database's type, not a cast ([54579d5](https://github.com/GMOD/jbrowse-plugin-msaview/commit/54579d5104694136ebbed038e74ce0662ea03672))

### Tests

- Check the pipeline end to end against EBI, and measure it ([3db0b5b](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3db0b5b9918abd8f640ea465089376579f336fdf))
- Screenshot the rendered alignment and the launch dialog ([65088e4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/65088e435239f6cf770e11b606818ed93434c3fd))
- Cover the row naming without needing the network ([7446339](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7446339f737c3f2e2ca483fd0ca922894ac7a316))
- Recapture the references against the rebased panel ([eab3a34](https://github.com/GMOD/jbrowse-plugin-msaview/commit/eab3a349234ce10c8de8bbf63f1e5adba6b1c2ca))

## [3.3.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.2.0...v3.3.0) (2026-08-25)

### Documentation

- Every matrix leg runs the whole suite, so tests feature-detect too ([7d2bf39](https://github.com/GMOD/jbrowse-plugin-msaview/commit/7d2bf3966a84b3a3b5e8abf0a359ea075f9fb424))
- The source key, and what the CDD overlay does with UniProt accessions ([b735837](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b735837faa5321ba916631e606a3ed8cad77cd6b))
- Two live ortholog sources is the ceiling, new coverage is build-time data ([3aabcd3](https://github.com/GMOD/jbrowse-plugin-msaview/commit/3aabcd36af22889b37bb0b1039ea20ac9ee9b3cb))

### Features

- PANTHER as a second source, for the species NCBI's sets leave out ([380b512](https://github.com/GMOD/jbrowse-plugin-msaview/commit/380b5127c303b282bf0f686929b98f6642b59ffd))

### Tests

- Refresh the launch-dialog references for the Source select ([c4c94ce](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c4c94ce700d9645c80e99a02ea7ff83a89e715ec))

## [3.2.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.1.0...v3.2.0) (2026-08-25)

### Bug Fixes

- Stop the placement checkbox squeezing the dialog's buttons ([fb00406](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fb0040641d37c4eaf5fd67310ce18de0e96dbb5b))

### Documentation

- The placement key, and the spec that puts an alignment beside its genome ([0658e24](https://github.com/GMOD/jbrowse-plugin-msaview/commit/0658e24e503709af312c71a6a78d14bd8cbcfc3e))

### Features

- Say where a launched MSA view goes, instead of always stacking it ([92fa38a](https://github.com/GMOD/jbrowse-plugin-msaview/commit/92fa38a3f7233fad2e3bd4f0061af2445286d707))

### Tests

- Prove the split on a real host, not just on a stub session ([91bedc6](https://github.com/GMOD/jbrowse-plugin-msaview/commit/91bedc63a81d1771d81ac83d43919e6620604d6c))
- Cover the placement checkbox, in the two places it can be covered ([a0637e7](https://github.com/GMOD/jbrowse-plugin-msaview/commit/a0637e7f41232b2fb099d64f638820cf6324346c))
- The placement spec test has to survive hosts that cannot tile ([67617ad](https://github.com/GMOD/jbrowse-plugin-msaview/commit/67617ad54cd4a19172fdc970defe1d63a546d8cb))

## [3.1.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v3.0.0...v3.1.0) (2026-08-19)

### Bug Fixes

- Swap the dead uniprotkb_reference_proteomes option for pan_proteomes ([42b624c](https://github.com/GMOD/jbrowse-plugin-msaview/commit/42b624c6336fea8bb8d62b989060ded3cd1a34ab))

### Chores

- Check the panel's databases and tools against EBI's own lists ([300f948](https://github.com/GMOD/jbrowse-plugin-msaview/commit/300f948afd194bef0c7b391bbd589fdd28c8fb5b))

### Features

- Mirror the clicked domain onto the alignment, not just the hover ([b8d0d3e](https://github.com/GMOD/jbrowse-plugin-msaview/commit/b8d0d3e39efdef221d54ca4a63cb73b8d89efd5c))
- Finish the manual BLAST round trip in the panel, and find the query row by sequence ([fb8f049](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fb8f049672f5fbc46a08da6ea16b0aff0e66e329))

### Refactoring

- Say why the click channel is skipped mid-hover, unpick sameColumns ([1ff441b](https://github.com/GMOD/jbrowse-plugin-msaview/commit/1ff441b28f8883bc53a850fc723f4e03491641e3))

### Tests

- Recapture the v4.3.0 references for the new row selector ([0e11523](https://github.com/GMOD/jbrowse-plugin-msaview/commit/0e1152371f33112fb1857fc32231f593835ecf6a))

## [3.0.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.10.2...v3.0.0) (2026-08-18)

### Features

- **BREAKING** React-msaview 6.0.0 (#60) ([c43a060](https://github.com/GMOD/jbrowse-plugin-msaview/commit/c43a060503a95875bccd4c159b84b2809786fe6d))

## [2.10.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.10.1...v2.10.2) (2026-08-17)

### Bug Fixes

- Write the key separator as an escape, not a raw NUL byte ([cb705d6](https://github.com/GMOD/jbrowse-plugin-msaview/commit/cb705d631c05b75fdb2a0578ae07fd941c65b1c3))

### Chores

- Fail on the two things 2.10.1 shipped that nothing was watching ([632e654](https://github.com/GMOD/jbrowse-plugin-msaview/commit/632e654120bc5923e5e6c76465a0f79333c856d4))
- Generate the changelog with git-cliff, release from the tag ([bed4b8d](https://github.com/GMOD/jbrowse-plugin-msaview/commit/bed4b8d0ee5e6db36db63b72f687e1787476f095))

### Documentation

- Backfill every release, in git-cliff's heading shape ([cafe4a4](https://github.com/GMOD/jbrowse-plugin-msaview/commit/cafe4a42f3992adbb1e4613e26350619119bfaca))

### Tests

- Recapture the five dialog references after the throttle fix ([fc45237](https://github.com/GMOD/jbrowse-plugin-msaview/commit/fc45237b7b0d2b608d6a4064334620516d1127b9))
- Recapture the v4.3.0 dialog references after the throttle fix ([5c011c1](https://github.com/GMOD/jbrowse-plugin-msaview/commit/5c011c1e3c58172626e950d653fea970da803777))
- Keep committed references only for the gated hosts ([763a0e3](https://github.com/GMOD/jbrowse-plugin-msaview/commit/763a0e3ebd65d24bba6cd4eb47bc806b835a4ee1))

## [2.10.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.10.0...v2.10.1) (2026-08-17)

- Take the query species from the assembly instead of assuming human
- Do one eutils lookup for the query species rather than four, which the
  throttled endpoint reported as a CORS failure
- Replace swr with a vendored useFetch
- Call the display's super contextMenuItems with a receiver, so Launch MSA view
  works on both host shapes
- react-msaview and msa-parsers 5.10.0

## [2.10.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.9.0...v2.10.0) (2026-08-17)

- Align every species NCBI has an ortholog for, rather than a fixed list of 23
- Name the query row for its species
- Keep polling an EBI job through a transient status-check failure
- Gate Launch MSA view on the clicked item, not the host's getter
- react-msaview and msa-parsers 5.7.3

## [2.9.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.8.2...v2.9.0) (2026-08-11)

- Run BLAST searches on EBI's Job Dispatcher. The direct NCBI query path is gone
  entirely: Blast.cgi sends no `Access-Control-Allow-Origin` to third-party
  origins, so no browser can read it. Reaching `nr` now means the Manual panel,
  which links out to NCBI
- Let a deployment set its own contact email for EBI
- Share the Job Dispatcher transport between the MSA and BLAST paths
- Say what a "Failed to fetch" actually means

## [2.8.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.8.1...v2.8.2) (2026-08-09)

- Build an ortholog alignment from a session spec, not only from the dialog

## [2.8.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.8.0...v2.8.1) (2026-08-09)

- react-msaview 5.7.2, for the gappyness slider's testid

## [2.8.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.7.4...v2.8.0) (2026-08-09)

- Ten more species in the orthologs dialog, in less vertical space

## [2.7.4](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.7.3...v2.7.4) (2026-08-06)

- Build the MSA from NCBI orthologs instead of a BLAST search
- react-msaview and msa-parsers 5.7.1

## [2.7.3](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.7.2...v2.7.3) (2026-08-06)

- Correct the genome<->MSA coordinate conversions in both directions
- Type the IndexedDB stores and scope the cache clear
- react-msaview 5.7.0

## [2.7.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.7.1...v2.7.2) (2026-08-01)

- Restore the pre-4.3 context menu path, and stop importing `useLocalStorage`,
  which `@jbrowse/core/util` no longer exports on nightly
- Stop translating through the host's codon table
- Refuse to tag a release when Integration is red on HEAD

## [2.7.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.7.0...v2.7.1) (2026-07-30)

- Boot on released JBrowse hosts again: bundle `@mui/material/SvgIcon` rather
  than resolving it from the host, whose exported shape varies by MUI major

## [2.7.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.6.8...v2.7.0) (2026-07-24)

- Adapt Launch MSA view to the canvas-based LinearBasicDisplay
- Notify instead of silently failing when an MSA feature can't load
- Drop the legacy contextMenuFeature fallback

## [2.6.8](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.6.7...v2.6.8) (2026-07-04)

- Simplify the MSA launch flow, and reconnect cached BLAST results to the genome

## [2.6.7](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.6.6...v2.6.7) (2026-07-04)

- Fix cache bugs, drop dead code, memoize IndexedDB connections

## [2.6.6](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.6.5...v2.6.6) (2026-07-02)

- Keep the MSA click-selection genome band visible while hovering the LGV

## [2.6.5](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.6.4...v2.6.5) (2026-06-28)

- react-msaview and msa-parsers 5.5.0

## [2.6.4](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.6.3...v2.6.4) (2026-06-27)

- Drop the legacy MSA-driven structure-highlight path

## [2.6.3](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.6.2...v2.6.3) (2026-06-27)

- Connect a genome-linked MSA to its 3D structure without requiring a UniProt id
- Narrow the launch extension point to sources resolved at launch time

## [2.6.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.6.1...v2.6.2) (2026-06-27)

- Simplify the launch extension point init

## [2.6.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.6.0...v2.6.1) (2026-06-27)

- Replace the tabix-by-locus MSA launch with a name-indexed bgzip read

## [2.6.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.5.2...v2.6.0) (2026-06-27)

- Launch an alignment from a locus-keyed tabix file (msaTabixLocation + msaId)

## [2.5.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.5.1...v2.5.2) (2026-06-27)

- Fix observeProteinHighlights wiping the declarative highlightColumns seed

## [2.5.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.5.0...v2.5.1) (2026-06-26)

- Overlay NCBI CDD protein domain and site annotations on the alignment
- Support declarative highlightColumns
- react-msaview 5.4.1

## [2.5.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.4.5...v2.5.0) (2026-05-29)

- Fix the BLAST/MSA polling delay and CDS matching, and wire genome hover to the
  MSA highlight

## [2.4.5](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.4.4...v2.4.5) (2026-05-28)

- Fix the isoform combobox lookup for MUI 7's div-based InputLabel
- Simplify the highlight sync derived state
- Stop shipping source maps

## [2.4.4](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.4.3...v2.4.4) (2026-05-21)

- Dependency bumps

## [2.4.3](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.4.2...v2.4.3) (2026-05-21)

- Share scaffolding between the MSA launch panels

## [2.4.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.4.1...v2.4.2) (2026-05-21)

- Re-release

## [2.4.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.4.0...v2.4.1) (2026-05-21)

- Re-release

## [2.4.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.3.8...v2.4.0) (2026-05-14)

- Suppress the codon highlight in the LGV during genome hover
- Tighten BLAST types and dialog SWR keys, fixing silent bugs
- Batch taxonomy cache reads and trim dead code
- Remove the Ensembl gene tree panel
- Restore the version-based release pipeline

## [2.3.8](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.3.7...v2.3.8) (2026-05-06)

- Re-release

## [2.3.7](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.3.6...v2.3.7) (2026-05-06)

- Move the release steps into `scripts/release.mjs`

## [2.3.6](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.3.5...v2.3.6) (2026-05-06)

- Use ErrorMessage from `@jbrowse/core/ui` in ConnectStructureDialog
- Fix a handleClose bug and convert inline styles to makeStyles
- Type safety and code quality cleanups

## [2.3.5](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.3.4...v2.3.5) (2026-05-02)

- Fix the publish workflow

## [2.3.4](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.3.3...v2.3.4) (2026-05-02)

- Prevent stale async operations from overwriting state in data-fetching effects
- Migrate CI and the repo to pnpm, and ESLint to flat config with import-x
- Bump react-msaview

## [2.3.3](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.3.2...v2.3.3) (2026-04-16)

- Generate `src/version.ts` on release

## [2.3.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.3.1...v2.3.2) (2026-04-16)

- Publish from postversion

## [2.3.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.3.0...v2.3.1) (2026-04-16)

- Publish with --provenance

## [2.3.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.2.11...v2.3.0) (2026-04-15)

- Switch to pnpm, plus simplifications (#57)

## [2.2.11](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.2.8...v2.2.11) (2026-03-24)

- Run the snapshot tests on a nightly cron job

## [2.2.8](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.2.7...v2.2.8) (2026-01-30)

- Add a panel for resuming an existing NCBI BLAST RID
- Cache more of the BLAST results

## [2.2.7](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.2.5...v2.2.7) (2026-01-30)

- Read the version from a generated `version.ts` rather than package.json

## [2.2.5](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.2.4...v2.2.5) (2026-01-25)

- Dependency bumps

## [2.2.4](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.2.3...v2.2.4) (2026-01-25)

- Save NCBI BLAST results to IndexedDB (#55) and load an MSA from IndexedDB
  (#51)
- Connect the MSA view with the protein structure view (#49)
- Add an extension point for launching an MSA view from e.g. the URL bar (#47)
- Add MAF viewer integration (#52)
- Add puppeteer-based testing against multiple JBrowse versions (#53)

## [2.2.3](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.2.2...v2.2.3) (2025-10-14)

- Update g2p_mapper, fix tsc errors

## [2.2.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.2.1...v2.2.2) (2025-10-13)

- Create a general concept of an MSA data adapter (#43)
- Use a transcript's associated MSA dataset when it has one (#44)
- Fix the cache key

## [2.2.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.2.0...v2.2.1) (2025-05-29)

- Drop the msa root configuration schema, which broke plugin load

## [2.2.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.1.0...v2.2.0) (2025-05-29)

- Add a quick-blastp option to the in-app NCBI BLAST workflow (#41)

## [2.1.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.0.6...v2.1.0) (2025-05-23)

- Add the Ensembl GeneTree widget directly in the app (#39)

## [2.0.6](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.0.5...v2.0.6) (2025-05-19)

- Output distconfig.json
- Add lint to CI

## [2.0.5](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.0.4...v2.0.5) (2025-05-19)

- Split the watch script, and fix the plugin import

## [2.0.4](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.0.3...v2.0.4) (2024-08-31)

- Improve BLAST error handling and feature sequence fetching

## [2.0.3](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.0.2...v2.0.3) (2024-08-09)

- Dependency bumps

## [2.0.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.0.1...v2.0.2) (2024-07-16)

- Add MAFFT as an alignment option
- Add error handling to the BLAST job

## [2.0.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v2.0.0...v2.0.1) (2024-07-09)

- Dependency bumps

## [2.0.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.18...v2.0.0) (2024-07-08)

- Launch an MSA view for a gene by running an NCBI BLAST search from the
  browser, against nr or nr_clustered_seq
- Sync mouseover between the MSA and the linear genome view, and click to
  navigate to the genome (#29)
- Map genome<->protein coordinates with g2p_mapper
- Build with esbuild for both development and production (#37)
- Relicense as MIT

## [1.0.18](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.17...v1.0.18) (2022-01-10)

- Fix clicking on node labels

## [1.0.17](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.16...v1.0.17) (2021-11-04)

- Avoid Link redirection at react-msaview importform

## [1.0.16](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.15...v1.0.16) (2021-10-22)

- Update to latest react-msaview

## [1.0.15](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.14...v1.0.15) (2021-10-22)

- Change to add to 'Add' top level menu

## [1.0.14](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.13...v1.0.14) (2021-03-17)

- Fix session link loading from distconfig.json

## [1.0.13](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.12...v1.0.13) (2021-03-17)

- Factor out code into the react-msaview package on NPM, and make the plugin
  more of a wrapper around this module

## [1.0.12](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.11...v1.0.12) (2021-02-12)

- Avoid scrolling too far right

## [1.0.11](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.10...v1.0.11) (2021-02-12)

- Add version number from package.json to about panel

## [1.0.10](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.9...v1.0.10) (2021-02-11)

- Fix scrolling for large MSA that loads after tree

## [1.0.9](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.8...v1.0.9) (2021-02-11)

- Fix for MSA loading bar when tree only is displayed

## [1.0.8](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.7...v1.0.8) (2021-02-11)

- Fix for side scrolling half rendered letters in MSA
- drawNodeBubbles option

## [1.0.7](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.6...v1.0.7) (2021-02-10)

- Move yarn build script to prepare script in package.jsom

## [1.0.6](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.5...v1.0.6) (2021-02-10)

- Use postversion to run build so that the accurate version is encoded into the
  release binary

## [1.0.5](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.3...v1.0.5) (2021-02-10)

- Add prebuild clean

## [1.0.4](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.3...v1.0.5) (2021-02-10)

- Fix running build before release

## [1.0.3](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.2...v1.0.3) (2021-02-10)

- Re-release

## [1.0.2](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.1...v1.0.2) (2021-02-10)

- Ensure clean build with prebuild rm -rf dist

## [1.0.1](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.0...v1.0.1) (2021-02-10)

- Fix for making demo config on unpkg

## [1.0.0](https://github.com/GMOD/jbrowse-plugin-msaview/compare/v1.0.0...v1.0.0) (2021-02-10)

### Features

- Vertical virtualized scrolling of phylogenetic tree
- Vertical and horizontal virtualized scrolling of multiple sequence alignment
  as a newick tree embedded in stockholm metadata
- View metadata about alignment from MSA headers (e.g. stockholm)
- Collapse subtrees with click action on branches
- The collapse subtree action hides gaps that were introduced by that subtree in
  the rest of the alignment
- Allows "zooming out" by setting tiny rowHeight/colWidth settings
- Allows changing color schemes, with jalview, clustal, and other color schemes
- Allows toggling the branch length rendering for the phylogenetic tree
- Can share sessions with other users which will send relevant settings and
  links to files to automatically open your results
- The tree or the MSA panel can be loaded separately from each other

### File format supports

- FASTA formatted for MSA (e.g. gaps already inserted)
- Stockholm files (e.g. .stock file, with or without embedded newick tree, uses
  stockholm-js parser. also supports "multi-stockholm" files with multiple
  alignments embedded in a single file)
- Clustal files (e.g. .aln file, uses clustal-js parser)
- Newick (tree can be loaded separately as a .nh file)
