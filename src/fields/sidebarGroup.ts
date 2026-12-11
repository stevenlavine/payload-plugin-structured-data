import type { Field } from 'payload'
import { GROUP_NAME, PAGE_TYPES, PEOPLE_SLUG } from '../constants.js'
import type { DocumentType } from '../types.js'

export function sidebarGroup(types: readonly DocumentType[] = PAGE_TYPES, people = false): Field {
  const provider: Field[] = people
    ? [
        {
          name: 'provider',
          type: 'relationship',
          relationTo: PEOPLE_SLUG,
          hasMany: false,
          label: 'Provider',
          admin: { description: 'The person who gives this service. Used only when the type is Service.' },
        },
      ]
    : []
  return {
    name: GROUP_NAME,
    type: 'group',
    label: 'Structured data',
    admin: { position: 'sidebar' },
    fields: [
      {
        name: 'type',
        type: 'select',
        options: types.map((value) => ({ label: value, value })),
        admin: { description: 'Leave empty to use the default for this collection.' },
      },
      { name: 'disabled', type: 'checkbox', label: 'Off for this page' },
      ...provider,
      {
        name: 'preview',
        type: 'ui',
        admin: {
          components: {
            Field: '@lavinedev/payload-plugin-structured-data/rsc#StructuredDataPreview',
          },
        },
      },
    ],
  }
}
