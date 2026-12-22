// @vitest-environment jsdom
import React from 'react'

import { render } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import GenomeMouseoverHighlight from './GenomeMouseoverHighlight'

const session = vi.hoisted(() => ({ hovered: undefined as unknown }))

vi.mock('@jbrowse/core/util', () => ({ getSession: () => session }))

const model = {
  id: 'lgv1',
  offsetPx: 0,
  bpToPx: ({ coord }: { coord: number }) => ({ offsetPx: coord }),
} as any

function bands(viewId: string) {
  session.hovered = { hoverPosition: { coord: 5, refName: 'chr1' }, viewId }
  return render(<GenomeMouseoverHighlight model={model} />).container
    .childElementCount
}

test('marks a hover in its own view and none in another', () => {
  expect(bands('lgv1')).toBe(1)
  expect(bands('lgv2')).toBe(0)
})
