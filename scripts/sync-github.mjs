import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const contentPath = resolve(root, 'shared/content/portfolio.json')
const outputPath = resolve(root, 'shared/public/data/github-activity.json')

const emptySnapshot = {
  username: '',
  generatedAt: '',
  total: 0,
  from: '',
  to: '',
  weeks: [],
}

const levelMap = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch {
    return null
  }
}

async function writeSnapshot(snapshot) {
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`)
}

const content = await readJson(contentPath)
if (content?.sample === true) {
  console.log('GitHub activity: sample content is enabled; keeping the sample snapshot separate.')
  process.exit(0)
}

const rawUsername = content?.identity?.github?.username
const username = typeof rawUsername === 'string' ? rawUsername.trim().replace(/^@/, '') : ''

if (!username) {
  await writeSnapshot(emptySnapshot)
  console.log('GitHub activity: no username configured; wrote an empty snapshot.')
  process.exit(0)
}

const existing = await readJson(outputPath)
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN

if (!token) {
  console.warn('GitHub activity: GITHUB_TOKEN/GH_TOKEN is not set; skipping refresh.')
  if (existing?.username !== username) await writeSnapshot(emptySnapshot)
  process.exit(0)
}

const query = `
  query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          startsAt
          endsAt
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`

try {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'fastdemo-main-portfolio',
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  })

  if (!response.ok) throw new Error(`GitHub GraphQL responded with ${response.status}`)

  const payload = await response.json()
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    throw new Error(payload.errors.map((error) => error.message).join('; '))
  }

  const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar
  if (!calendar || !Array.isArray(calendar.weeks)) throw new Error('GitHub returned no contribution calendar')

  const snapshot = {
    username,
    generatedAt: new Date().toISOString(),
    total: Number(calendar.totalContributions) || 0,
    from: String(calendar.startsAt || '').slice(0, 10),
    to: String(calendar.endsAt || '').slice(0, 10),
    weeks: calendar.weeks.map((week) =>
      (Array.isArray(week.contributionDays) ? week.contributionDays : []).map((day) => ({
        date: String(day.date || ''),
        count: Number(day.contributionCount) || 0,
        level: levelMap[day.contributionLevel] ?? 0,
      })),
    ),
  }

  await writeSnapshot(snapshot)
  console.log(`GitHub activity: wrote ${snapshot.total} contributions for ${username}.`)
} catch (error) {
  console.warn(`GitHub activity: refresh failed (${error instanceof Error ? error.message : String(error)}).`)
  if (existing?.username !== username) await writeSnapshot(emptySnapshot)
}
