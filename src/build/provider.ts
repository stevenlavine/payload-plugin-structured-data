import type { PersonLeaf } from 'schema-dts'
import { GROUP_NAME } from '../constants.js'
import type { Doc, JsonLdNode, PersonDoc, ResolvedOptions } from '../types.js'
import { compact, organizationId } from './siteNodes.js'
import { absoluteUrl } from './values.js'

export type ProviderInput = {
  /** The stored provider: a populated person, an ID, or nothing */
  person: unknown
  /** Absolute page URL */
  url: string
  /** e.g. 'pages/25', used in warnings */
  ref: string
  siteUrl: string
  hasOrganization: boolean
}

export type ProviderResult = { provider: JsonLdNode; availableChannel?: JsonLdNode[] }

const clean = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)

/** "Zoë O'Brien" → "zoe-o-brien". Empty when the name has no letters or digits */
export function personSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** The document's stored provider, only when the people option is on */
export function readProvider(doc: Doc, options: ResolvedOptions): unknown {
  if (options.people !== true) {return undefined}
  const group = doc[GROUP_NAME]
  return group && typeof group === 'object' ? (group as { provider?: unknown }).provider : undefined
}

/** A Person provider and the channels the service is offered through. Null when there is no usable person */
export function buildProvider(input: ProviderInput, warnings: string[]): ProviderResult | null {
  const { person, url, ref, siteUrl, hasOrganization } = input
  if (!person || typeof person !== 'object') {
    warnings.push(
      `${ref}: provider skipped, not populated (call populateProvider first, or read the document with depth 1+ and overrideAccess)`,
    )
    return null
  }
  const doc = person as PersonDoc
  const name = clean(doc.name)
  if (!name) {
    warnings.push(`${ref}: provider skipped, no name`)
    return null
  }

  let profilePath = clean(doc.profilePath)
  if (profilePath && !profilePath.startsWith('/')) {
    warnings.push(`${ref}: provider profile path ignored, must start with "/"`)
    profilePath = undefined
  }
  const profileUrl = profilePath ? absoluteUrl(siteUrl, profilePath) : undefined
  const slug = personSlug(name)
  const id = slug ? (profileUrl ? `${profileUrl}#${slug}` : `${absoluteUrl(siteUrl, '/')}#person-${slug}`) : undefined

  const parts = {
    addressLocality: clean(doc.address?.addressLocality),
    addressRegion: clean(doc.address?.addressRegion),
    addressCountry: clean(doc.address?.addressCountry),
  }
  const address = Object.values(parts).some(Boolean) ? compact({ '@type': 'PostalAddress' as const, ...parts }) : undefined

  // Typed object literal: a misspelt property name fails typecheck (excess property check)
  const props: Omit<Partial<PersonLeaf>, '@type' | '@id'> = {
    name,
    url: profileUrl,
    jobTitle: clean(doc.jobTitle),
    email: clean(doc.email),
    telephone: clean(doc.telephone),
    address,
    worksFor: hasOrganization ? { '@id': organizationId(siteUrl) } : undefined,
  }
  const provider = compact({ '@type': 'Person', '@id': id, ...props })

  const channels: JsonLdNode[] = []
  if (doc.channels?.online === true) {
    channels.push({ '@type': 'ServiceChannel', name: 'Online', serviceUrl: url })
  }
  if (doc.channels?.inPerson === true) {
    channels.push(
      compact({
        '@type': 'ServiceChannel',
        name: 'In person',
        serviceLocation: address ? { '@type': 'Place', address } : undefined,
      }),
    )
  }

  return channels.length ? { provider, availableChannel: channels } : { provider }
}
