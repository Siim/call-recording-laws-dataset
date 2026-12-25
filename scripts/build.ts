// node scripts/build.ts          writes data/*.json and data/*.csv from data/jurisdictions/*.json
// node scripts/build.ts --check  fails when a record is invalid or a generated file is out of date
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

interface Source { title: string; url: string; kind: string }
interface Opener { lang: string; language: string; text: string }
interface Jurisdiction {
  slug: string; name: string; kind: string; code: string; region: string; phoneConsent: string; inPersonConsent?: string
  summary: string; phoneCalls: string; inPerson?: string; business: string; disclosure: string; penalties: string
  statuteRef: string; openers?: Opener[]; notes?: string[]; sources: Source[]; confidence: string; lastChecked: string
}

const root = join(import.meta.dirname, '..')
const folder = join(root, 'data', 'jurisdictions')
const check = process.argv.includes('--check')
const problems: string[] = []

const allowed: Record<string, readonly string[]> = {
  kind: ['us-state', 'country'],
  region: ['us', 'eu', 'europe', 'americas', 'oceania'],
  phoneConsent: ['one-party', 'all-party'],
  confidence: ['high', 'medium', 'low'],
}
const required = ['slug', 'name', 'code', 'summary', 'phoneCalls', 'business', 'disclosure', 'penalties', 'statuteRef', 'lastChecked'] as const

const records = readdirSync(folder)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .map((file): Jurisdiction => {
    const record = JSON.parse(readFileSync(join(folder, file), 'utf8')) as Jurisdiction
    const fail = (text: string): number => problems.push(`${file}: ${text}`)
    if (`${record.slug}.json` !== file) fail('slug does not match the file name')
    for (const field of required) if (!record[field]) fail(`${field} is missing`)
    for (const [field, values] of Object.entries(allowed)) {
      if (!values.includes(String(record[field as keyof Jurisdiction]))) fail(`${field} has an unknown value`)
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(record.lastChecked)) fail('lastChecked is not a date')
    if (!record.sources.some((source) => source.kind !== 'secondary')) fail('no statute, regulator or court source')
    for (const source of record.sources) if (!URL.canParse(source.url)) fail(`bad source URL ${source.url}`)
    return record
  })
if (new Set(records.map((record) => record.slug)).size !== records.length) problems.push('two records share a slug')

const cell = (value: unknown): string => {
  const text = value === undefined ? '' : String(value)
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}
const csv = (header: readonly string[], rows: readonly (readonly unknown[])[]): string =>
  [header, ...rows].map((row) => row.map(cell).join(',')).join('\n') + '\n'

const columns = [
  'slug', 'name', 'kind', 'code', 'region', 'phoneConsent', 'inPersonConsent', 'summary', 'phoneCalls', 'inPerson', 'business',
  'disclosure', 'penalties', 'statuteRef', 'confidence', 'lastChecked',
] as const

const outputs: Record<string, string> = {
  'jurisdictions.json': JSON.stringify(records, null, 2) + '\n',
  'jurisdictions.csv': csv([...columns, 'notes'], records.map((r) => [...columns.map((c) => r[c]), (r.notes ?? []).join(' ')])),
  'sources.csv': csv(['jurisdiction', 'title', 'url', 'kind'], records.flatMap((r) => r.sources.map((s) => [r.slug, s.title, s.url, s.kind]))),
  'openers.csv': csv(['jurisdiction', 'lang', 'language', 'text'], records.flatMap((r) => (r.openers ?? []).map((o) => [r.slug, o.lang, o.language, o.text]))),
}

for (const [name, text] of Object.entries(outputs)) {
  const file = join(root, 'data', name)
  if (!check) writeFileSync(file, text)
  else if (!existsSync(file) || readFileSync(file, 'utf8') !== text) problems.push(`data/${name} is out of date: run node scripts/build.ts`)
}

const sources = records.reduce((sum, record) => sum + record.sources.length, 0)
console.log(`${records.length} places, ${sources} sources`)
for (const problem of problems) console.error(problem)
if (problems.length > 0) process.exitCode = 1
