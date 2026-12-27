import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'

vi.mock('./features/earth/EarthPage', () => ({ default: () => <p>globe</p> }))
vi.mock('./features/atlas/AtlasPage', () => ({ AtlasPage: () => <p>atlas</p> }))
vi.mock('./features/explorer/AirExplorer', () => ({ ExplorerPage: () => <p>tile map</p> }))

describe('addresses', () => {
  afterEach(() => {
    cleanup()
    window.location.hash = ''
  })

  it.each([
    ['', 'globe'],
    ['#/', 'globe'],
    ['#/earth', 'globe'],
    ['#/atlas', 'atlas'],
    ['#/map', 'tile map'],
  ])('"%s" opens the %s', async (hash, page) => {
    window.location.hash = hash
    render(<App />)
    expect(await screen.findByText(page)).toBeInTheDocument()
  })
})
