import type { Payload } from 'payload'
import { GROUP_NAME, PEOPLE_SLUG } from '../constants.js'
import { getPluginOptions } from '../plugin.js'
import { readProvider } from '../build/provider.js'
import type { Doc } from '../types.js'

/**
 * Reads the document's provider when it arrived as an ID. Public reads (overrideAccess: false) cannot
 * see the People list, so on a public page this is the normal case. Never throws: on any failure the
 * document comes back unchanged, and the builder warns and falls back to the organisation.
 */
export async function populateProvider(payload: Payload, doc: Doc): Promise<Doc> {
  try {
    const options = getPluginOptions(payload.config)
    if (!options) {return doc}
    const id = readProvider(doc, options)
    if (typeof id !== 'number' && typeof id !== 'string') {return doc}
    const person = await payload.findByID({ collection: PEOPLE_SLUG as never, id, depth: 0, overrideAccess: true })
    if (!person) {return doc}
    const group = (doc[GROUP_NAME] ?? {}) as Record<string, unknown>
    return { ...doc, [GROUP_NAME]: { ...group, provider: person } }
  } catch {
    return doc
  }
}
