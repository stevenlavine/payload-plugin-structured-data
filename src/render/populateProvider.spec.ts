import type { Payload } from 'payload'
import { describe, expect, test } from 'vitest'
import { CUSTOM_KEY } from '../constants.js'
import { populateProvider } from './populateProvider.js'

// The shape of a Payload generated interface: no index signature
interface Page {
  id: number
  title: string
  structuredData?: { provider?: number | { id: number; name: string } | null } | null
}

const payloadWith = (person: unknown) =>
  ({
    config: { custom: { [CUSTOM_KEY]: { siteUrl: 'https://a.com', collections: {}, people: true } } },
    findByID: () => Promise.resolve(person),
  }) as unknown as Payload

describe('populateProvider', () => {
  test('accepts and returns a generated document type', async () => {
    const page: Page = { id: 1, title: 'Therapy', structuredData: { provider: 5 } }
    const filled: Page = await populateProvider(payloadWith({ id: 5, name: 'Alex Morgan' }), page)
    expect(filled.structuredData?.provider).toEqual({ id: 5, name: 'Alex Morgan' })
  })
})
