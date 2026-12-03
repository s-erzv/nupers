import { StrictMode, Suspense, lazy, useEffect, useReducer } from 'react'
import { createRoot } from 'react-dom/client'
import DaySwitcher from './DaySwitcher'
import { refreshPortfolio } from './portfolio'
import { refreshPublications } from './publications'
import { resolveTheme } from './themes'

const { theme, isToday } = resolveTheme()
const Theme = lazy(theme.load)

document.documentElement.dataset.week = theme.id

function Root() {
  const [, rerender] = useReducer((count: number) => count + 1, 0)

  useEffect(() => {
    let alive = true
    void Promise.allSettled([refreshPublications(), refreshPortfolio()]).finally(() => {
      if (alive) rerender()
    })
    return () => {
      alive = false
    }
  }, [])

  return (
    <Suspense fallback={<div className="wk-loading" aria-label="Loading" />}>
      <Theme />
    </Suspense>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
    <DaySwitcher current={theme} isToday={isToday} />
  </StrictMode>,
)
