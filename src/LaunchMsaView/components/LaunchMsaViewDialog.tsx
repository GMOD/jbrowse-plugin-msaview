import React, { useId, useState } from 'react'

import { Dialog } from '@jbrowse/core/ui'
import { getSession } from '@jbrowse/core/util'
import { Tab, Tabs } from '@mui/material'
import { observer } from 'mobx-react'

import { getLinearGenomeView } from '../util'
import BlastPanel from './BlastQuery/BlastPanel'
import HelpButton from './HelpButton'
import ManualMSALoader from './ManualMSALoader/ManualMSALoader'
import OrthologPanel from './OrthologQuery/OrthologPanel'
import PreLoadedMSA from './PreLoadedMSA/PreLoadedMSADataPanel'
import { readMsaDatasets } from './PreLoadedMSA/types'
import TabPanel, { tabProps } from './TabPanel'
import { LaunchPlacementProvider } from './launchPlacement'
import { TranscriptChoiceProvider } from './transcriptChoice'

import type { AbstractTrackModel, Feature } from '@jbrowse/core/util'

const LaunchMsaViewDialog = observer(function LaunchMsaViewDialog({
  handleClose,
  feature,
  model,
  preferredTranscriptId,
}: {
  handleClose: () => void
  feature: Feature
  model: AbstractTrackModel
  /** the isoform the right-click landed on, when this opened on its gene */
  preferredTranscriptId?: string
}) {
  const session = getSession(model)
  const datasets = readMsaDatasets(session.jbrowse)
  const hasPreloadedDatasets = !!datasets?.length
  const tabsId = useId()

  // a site's own datasets win where it has them; elsewhere orthologs answer
  // in ~10s what BLAST takes 10+ minutes to answer worse
  // (see utils/ncbiOrthologs.ts)
  const [value, setValue] = useState<
    'orthologs' | 'ncbi_blast' | 'preloaded_msa' | 'manual_msa'
  >(hasPreloadedDatasets ? 'preloaded_msa' : 'orthologs')

  return (
    <Dialog maxWidth="xl" title="Launch MSA view" open onClose={handleClose}>
      {/* one placement answer for every tab: they all stay mounted once
          visited, so a per-panel one is a per-tab one */}
      <LaunchPlacementProvider>
        <TranscriptChoiceProvider
          feature={feature}
          view={getLinearGenomeView(model)}
          preferredTranscriptId={preferredTranscriptId}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Tabs
              value={value}
              onChange={(_event, newValue) => {
                setValue(newValue)
              }}
            >
              <Tab
                label="Orthologs"
                value="orthologs"
                {...tabProps(tabsId, 'orthologs')}
              />
              {/* the tab value stays 'ncbi_blast' — it is only local state, and
              renaming it buys nothing */}
              <Tab
                label="BLAST query"
                value="ncbi_blast"
                {...tabProps(tabsId, 'ncbi_blast')}
              />
              {hasPreloadedDatasets ? (
                <Tab
                  label="Pre-loaded MSA datasets"
                  value="preloaded_msa"
                  {...tabProps(tabsId, 'preloaded_msa')}
                />
              ) : null}
              <Tab
                label="Manual upload"
                value="manual_msa"
                {...tabProps(tabsId, 'manual_msa')}
              />
            </Tabs>
            <HelpButton />
          </div>
          <TabPanel value={value} index="orthologs" tabsId={tabsId}>
            <OrthologPanel
              handleClose={handleClose}
              feature={feature}
              model={model}
              preferredTranscriptId={preferredTranscriptId}
            />
          </TabPanel>
          <TabPanel value={value} index="ncbi_blast" tabsId={tabsId}>
            <BlastPanel
              handleClose={handleClose}
              feature={feature}
              model={model}
              preferredTranscriptId={preferredTranscriptId}
            />
          </TabPanel>
          {hasPreloadedDatasets ? (
            <TabPanel value={value} index="preloaded_msa" tabsId={tabsId}>
              <PreLoadedMSA
                model={model}
                feature={feature}
                handleClose={handleClose}
                preferredTranscriptId={preferredTranscriptId}
              />
            </TabPanel>
          ) : null}
          <TabPanel value={value} index="manual_msa" tabsId={tabsId}>
            <ManualMSALoader
              model={model}
              feature={feature}
              handleClose={handleClose}
              preferredTranscriptId={preferredTranscriptId}
            />
          </TabPanel>
        </TranscriptChoiceProvider>
      </LaunchPlacementProvider>
    </Dialog>
  )
})

export default LaunchMsaViewDialog
