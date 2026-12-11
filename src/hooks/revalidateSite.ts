import type { PayloadRequest } from 'payload'
import { logWarnings } from '../log.js'

/** Revalidates every page, so a change to site-wide data shows at once. Never throws. */
export async function revalidateSite(req: Pick<PayloadRequest, 'context'>, label: string): Promise<void> {
  if (req.context?.disableRevalidate) {return}
  try {
    const { revalidatePath } = await import('next/cache.js')
    revalidatePath('/', 'layout')
  } catch (error) {
    logWarnings([`${label}: could not revalidate pages: ${error instanceof Error ? error.message : String(error)}`])
  }
}
