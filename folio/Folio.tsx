import { useCallback, useEffect } from 'react'
import { content } from '../shared/content'
import { useGitHubActivity, useLocalTime, useMalFavorites, useWeather } from '../shared/hooks'
import { CHAPTER_IDS } from './chapters'
import { ActivitySpread } from './components/ActivitySpread'
import { BasedSpread } from './components/BasedSpread'
import { ChapterIndex } from './components/ChapterIndex'
import { CoverSpread } from './components/CoverSpread'
import { ElsewhereSpread } from './components/ElsewhereSpread'
import { ListeningSpread } from './components/ListeningSpread'
import { ReadingSpread } from './components/ReadingSpread'
import { ShelfSpread } from './components/ShelfSpread'
import { StackSpread } from './components/StackSpread'
import { TopBar } from './components/TopBar'
import { WorkSpread } from './components/WorkSpread'
import { scrollToChapter } from './navigation'
import { useActiveChapter } from './useActiveChapter'

export function Folio() {
  const profile = content
  const sample = profile.sample === true
  const activity = useGitHubActivity(profile.identity.github.username, sample)
  const favorites = useMalFavorites(profile.favorites.mal.username, sample)
  const weather = useWeather(profile.location)
  const localTime = useLocalTime(profile.location.timezone)
  const [active] = useActiveChapter(CHAPTER_IDS)

  const navigate = useCallback((id: string) => {
    scrollToChapter(id)
  }, [])

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '')
    if (!hash || !CHAPTER_IDS.includes(hash)) return
    const timer = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ block: 'start' })
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className="fl">
      <a className="fl-skip" href="#fl-main">
        Skip to spreads
      </a>

      <TopBar sample={sample} />
      <ChapterIndex active={active} onSelect={navigate} />

      <main id="fl-main" className="fl-main" tabIndex={-1}>
        <CoverSpread profile={profile} onNavigate={navigate} />
        <WorkSpread items={profile.work ?? []} />
        <ActivitySpread state={activity.state} retry={activity.retry} />
        <StackSpread groups={profile.stack ?? []} />
        <BasedSpread
          profile={profile}
          localTime={localTime}
          weather={weather.state}
          onRetryWeather={weather.retry}
        />
        <ListeningSpread song={profile.favorites.song} />
        <ReadingSpread items={profile.favorites.reads ?? []} />
        <ShelfSpread
          id="fl-anime"
          number="07"
          kind="anime"
          titleId="fl-anime-title"
          state={favorites.state}
          retry={favorites.retry}
        />
        <ShelfSpread
          id="fl-manga"
          number="08"
          kind="manga"
          titleId="fl-manga-title"
          state={favorites.state}
          retry={favorites.retry}
        />
        <ElsewhereSpread profile={profile} onNavigate={navigate} />
      </main>
    </div>
  )
}
