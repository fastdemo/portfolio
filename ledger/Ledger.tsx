import { useState } from 'react'
import { content } from '../shared/content'
import { spotifyTrackId, tidy, withBase } from '../shared/data'
import { useGitHubActivity, useLocalTime, useMalFavorites, useWeather } from '../shared/hooks'
import { ThemeToggle } from '../shared/ThemeToggle'
import { Chapter } from './components/Chapter'
import { ContributionChart } from './components/ContributionChart'
import { ListeningChapter } from './components/ListeningChapter'
import { MalChapter } from './components/MalChapter'
import { ReadingChapter } from './components/ReadingChapter'
import { Spine } from './components/Spine'
import { WorkChapter } from './components/WorkChapter'

type ChapterId = 'work' | 'activity' | 'listening' | 'reading' | 'anime' | 'manga'

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function Kicker({ label, count }: { label: string; count: string }) {
  return (
    <>
      <span>{label}</span>
      <span className="ldg-kicker-dot" aria-hidden="true">
        ·
      </span>
      <span className="ldg-chapter-count">{count}</span>
    </>
  )
}

export function Ledger() {
  const profile = content
  const [openChapter, setOpenChapter] = useState<ChapterId | null>('work')

  const sample = profile.sample === true
  const activity = useGitHubActivity(profile.identity.github.username, sample)
  const favorites = useMalFavorites(profile.favorites.mal.username, sample)
  const weather = useWeather(profile.location)
  const localTime = useLocalTime(profile.location.timezone)

  const workCount = profile.work.length ? pad(profile.work.length) : '—'
  const activityCount =
    activity.state.status === 'ready' ? new Intl.NumberFormat('en-GB').format(activity.state.data.total) : '—'
  const readingCount = profile.favorites.reads.length ? pad(profile.favorites.reads.length) : '—'
  const song = profile.favorites.song
  const songCount =
    spotifyTrackId(song.spotifyUrl) || tidy(song.title) || tidy(song.artist) || tidy(song.spotifyUrl) ? '01' : '—'
  const animeCount = favorites.state.status === 'ready' ? pad(favorites.state.data.anime.length) : '—'
  const mangaCount = favorites.state.status === 'ready' ? pad(favorites.state.data.manga.length) : '—'

  function toggleChapter(id: ChapterId) {
    setOpenChapter((current) => (current === id ? null : id))
  }

  return (
    <div className="ldg">
      <a className="ldg-skip" href="#ldg-main">
        Skip to chapters
      </a>
      <h1 className="sr-only">Portfolio</h1>

      <header className="ldg-topbar">
        <div className="ldg-topbar-left">
          <a className="ldg-brand" href={withBase('')}>
            Main
          </a>
          <span className="ldg-slash" aria-hidden="true">
            /
          </span>
          <span className="ldg-current">Ledger</span>
          <span className="ldg-current-num">01</span>
          {sample ? (
            <span
              className="ldg-sample"
              title="Placeholder content. Replace it in shared/content/portfolio.json."
            >
              Sample content
            </span>
          ) : null}
        </div>
        <ThemeToggle className="ldg-theme" />
      </header>

      <div className="ldg-layout">
        <aside className="ldg-spine" aria-label="Profile and details">
          <Spine profile={profile} localTime={localTime} weather={weather.state} onRetryWeather={weather.retry} />
        </aside>

        <main className="ldg-chapters" id="ldg-main" tabIndex={-1}>
          <Chapter
            id="work"
            number="01"
            title="Work"
            kicker={<Kicker label="Apps, extensions, websites" count={workCount} />}
            open={openChapter === 'work'}
            onToggle={() => toggleChapter('work')}
          >
            <WorkChapter items={profile.work ?? []} />
          </Chapter>

          <Chapter
            id="activity"
            number="02"
            title="Activity"
            kicker={<Kicker label="GitHub contributions" count={activityCount} />}
            open={openChapter === 'activity'}
            onToggle={() => toggleChapter('activity')}
          >
            <ContributionChart state={activity.state} retry={activity.retry} />
          </Chapter>

          <Chapter
            id="listening"
            number="03"
            title="Listening"
            kicker={<Kicker label="Favorite song · Spotify" count={songCount} />}
            open={openChapter === 'listening'}
            onToggle={() => toggleChapter('listening')}
          >
            <ListeningChapter song={profile.favorites.song} />
          </Chapter>

          <Chapter
            id="reading"
            number="04"
            title="Reading"
            kicker={<Kicker label="Books, articles, biographies" count={readingCount} />}
            open={openChapter === 'reading'}
            onToggle={() => toggleChapter('reading')}
          >
            <ReadingChapter items={profile.favorites.reads ?? []} />
          </Chapter>

          <Chapter
            id="anime"
            number="05"
            title="Anime"
            kicker={<Kicker label="MyAnimeList" count={animeCount} />}
            open={openChapter === 'anime'}
            onToggle={() => toggleChapter('anime')}
          >
            <MalChapter kind="anime" state={favorites.state} retry={favorites.retry} />
          </Chapter>

          <Chapter
            id="manga"
            number="06"
            title="Manga"
            kicker={<Kicker label="MyAnimeList" count={mangaCount} />}
            open={openChapter === 'manga'}
            onToggle={() => toggleChapter('manga')}
          >
            <MalChapter kind="manga" state={favorites.state} retry={favorites.retry} />
          </Chapter>
        </main>
      </div>
    </div>
  )
}
