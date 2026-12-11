import type { CollectionConfig } from 'payload'
import { PEOPLE_SLUG } from '../constants.js'
import { revalidatePeopleAfterChange, revalidatePeopleAfterDelete } from '../hooks/revalidatePeople.js'

/**
 * People who can be picked as a page's provider. Default access (signed-in users only) on purpose:
 * the render path reads it through the Local API, so contact details stay off the public API.
 */
export function peopleCollection(): CollectionConfig {
  return {
    slug: PEOPLE_SLUG,
    labels: { singular: 'Person', plural: 'People' },
    admin: {
      group: 'Settings',
      useAsTitle: 'name',
      description: 'People who give your services. Pick one as the provider in a page’s structured data.',
    },
    hooks: { afterChange: [revalidatePeopleAfterChange], afterDelete: [revalidatePeopleAfterDelete] },
    fields: [
      { name: 'name', type: 'text', required: true },
      { name: 'jobTitle', type: 'text' },
      { name: 'email', type: 'email' },
      { name: 'telephone', type: 'text', admin: { description: 'International format, e.g. +441234567890' } },
      {
        name: 'address',
        type: 'group',
        fields: [
          { name: 'addressLocality', type: 'text', label: 'Town or city' },
          { name: 'addressRegion', type: 'text', label: 'County or region' },
          { name: 'addressCountry', type: 'text', label: 'Country', admin: { description: 'Two-letter code, e.g. GB' } },
        ],
      },
      {
        name: 'channels',
        type: 'group',
        label: 'How clients can see them',
        fields: [
          { name: 'online', type: 'checkbox', label: 'Offers this online' },
          { name: 'inPerson', type: 'checkbox', label: 'Offers this in person' },
        ],
      },
      { name: 'profilePath', type: 'text', admin: { description: 'Page about this person, e.g. /about-us. Optional.' } },
    ],
  }
}
