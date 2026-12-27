import { lazy, Suspense, useEffect, useState } from 'react'
import { ErrorBoundary } from './components/ErrorBoundary'
import { AtlasPage } from './features/atlas/AtlasPage'
import { ExplorerPage } from './features/explorer/AirExplorer'

/** The Earth view brings its own map engine, so it loads only when its address is opened. */
const EarthPage = lazy(() => import('./features/earth/EarthPage'))

type Route = 'atlas' | 'earth' | 'explorer'

const currentRoute = (): Route => {
  const hash = window.location.hash.replace(/\/+$/, '')
  return hash === '#/atlas' ? 'atlas' : hash === '#/map' ? 'explorer' : 'earth'
}

/** The globe is the front page (`#/earth` also opens it). `#/atlas` opens the illustrated atlas, `#/map` the first tile-map version. */
export function App() {
  const [route, setRoute] = useState(currentRoute)
  useEffect(() => {
    const onChange = () => setRoute(currentRoute())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return (
    <ErrorBoundary>
      {route === 'earth' ? (
        <Suspense
          fallback={
            <div role="status" style={{ position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', background: '#020308', color: 'rgba(220, 230, 250, 0.7)', fontSize: 14 }}>
              Loading the Earth…
            </div>
          }
        >
          <EarthPage />
        </Suspense>
      ) : route === 'atlas' ? (
        <AtlasPage />
      ) : (
        <ExplorerPage />
      )}
    </ErrorBoundary>
  )
}
