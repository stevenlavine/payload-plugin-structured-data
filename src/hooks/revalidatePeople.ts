import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidateSite } from './revalidateSite.js'

export const revalidatePeopleAfterChange: CollectionAfterChangeHook = async ({ doc, req }) => {
  await revalidateSite(req, 'people')
  return doc
}

export const revalidatePeopleAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await revalidateSite(req, 'people')
  return doc
}
