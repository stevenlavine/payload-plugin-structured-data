import { describe, expect, test } from 'vitest'
import type { ResolvedOptions } from '../types.js'
import { buildProvider, personSlug, readProvider } from './provider.js'

const alex = {
  id: 1,
  name: 'Alex Morgan',
  jobTitle: 'Integrative Therapist',
  email: ' alex@example.com ',
  telephone: '+441234567890',
  address: { addressLocality: 'Ashford', addressRegion: 'Kent', addressCountry: 'GB' },
  channels: { online: true, inPerson: true },
  profilePath: '/about-us',
}

const postal = {
  '@type': 'PostalAddress',
  addressLocality: 'Ashford',
  addressRegion: 'Kent',
  addressCountry: 'GB',
}

const base = { url: 'https://a.com/therapy', ref: 'pages/25', siteUrl: 'https://a.com', hasOrganization: true }
const run = (person: unknown, extra: Partial<typeof base> = {}) => {
  const warnings: string[] = []
  return { result: buildProvider({ ...base, ...extra, person }, warnings), warnings }
}

describe('personSlug', () => {
  test('lower-cases and joins words with hyphens', () => {
    expect(personSlug('Alex Morgan')).toBe('alex-morgan')
  })
  test('strips accents and punctuation', () => {
    expect(personSlug("Zoë O'Brien")).toBe('zoe-o-brien')
  })
  test('a name with no letters or digits gives an empty slug', () => {
    expect(personSlug('!!!')).toBe('')
  })
})

describe('buildProvider', () => {
  test('full person', () => {
    const { result, warnings } = run(alex)
    expect(warnings).toEqual([])
    expect(result).toEqual({
      provider: {
        '@type': 'Person',
        '@id': 'https://a.com/about-us#alex-morgan',
        name: 'Alex Morgan',
        url: 'https://a.com/about-us',
        jobTitle: 'Integrative Therapist',
        email: 'alex@example.com',
        telephone: '+441234567890',
        address: postal,
        worksFor: { '@id': 'https://a.com/#organization' },
      },
      availableChannel: [
        { '@type': 'ServiceChannel', name: 'Online', serviceUrl: 'https://a.com/therapy' },
        { '@type': 'ServiceChannel', name: 'In person', serviceLocation: { '@type': 'Place', address: postal } },
      ],
    })
  })

  test('no profilePath gives a site-level @id and no url', () => {
    const { result } = run({ ...alex, profilePath: null })
    expect(result?.provider['@id']).toBe('https://a.com/#person-alex-morgan')
    expect(result?.provider).not.toHaveProperty('url')
  })

  test.each(['about-us', 'https://x.com/about'])('profilePath %s is ignored with a warning', (profilePath) => {
    const { result, warnings } = run({ ...alex, profilePath })
    expect(result?.provider['@id']).toBe('https://a.com/#person-alex-morgan')
    expect(result?.provider).not.toHaveProperty('url')
    expect(warnings).toEqual(['pages/25: provider profile path ignored, must start with "/"'])
  })

  test('no organisation means no worksFor', () => {
    const { result } = run(alex, { hasOrganization: false })
    expect(result?.provider).not.toHaveProperty('worksFor')
  })

  test('no address: no address and a plain in-person channel', () => {
    const { result } = run({ ...alex, address: { addressLocality: ' ', addressRegion: null } })
    expect(result?.provider).not.toHaveProperty('address')
    expect(result?.availableChannel?.[1]).toEqual({ '@type': 'ServiceChannel', name: 'In person' })
  })

  test('no channels ticked leaves availableChannel out', () => {
    const { result } = run({ ...alex, channels: { online: false, inPerson: null } })
    expect(result).not.toHaveProperty('availableChannel')
  })

  test('a name that slugs to nothing keeps the Person without an @id', () => {
    const { result } = run({ ...alex, name: '!!!' })
    expect(result?.provider.name).toBe('!!!')
    expect(result?.provider).not.toHaveProperty('@id')
  })

  test('an ID is not populated: null with a warning', () => {
    const { result, warnings } = run(7)
    expect(result).toBeNull()
    expect(warnings).toEqual([
      'pages/25: provider skipped, not populated (call populateProvider first, or read the document with depth 1+ and overrideAccess)',
    ])
  })

  test('no name: null with a warning', () => {
    const { result, warnings } = run({ ...alex, name: '  ' })
    expect(result).toBeNull()
    expect(warnings).toEqual(['pages/25: provider skipped, no name'])
  })
})

describe('readProvider', () => {
  const doc = { structuredData: { provider: alex } }
  const options: ResolvedOptions = { siteUrl: 'https://a.com', collections: {} }

  test('returns the provider when people is on', () => {
    expect(readProvider(doc, { ...options, people: true })).toBe(alex)
  })
  test('ignores a stored provider when people is off', () => {
    expect(readProvider(doc, options)).toBeUndefined()
  })
})
