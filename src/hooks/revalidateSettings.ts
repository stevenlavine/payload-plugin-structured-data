import type { GlobalAfterChangeHook } from 'payload'
import { revalidateSite } from './revalidateSite.js'

export const revalidateSettings: GlobalAfterChangeHook = async ({ doc, req }) => {
  await revalidateSite(req, 'settings')
  return doc
}
