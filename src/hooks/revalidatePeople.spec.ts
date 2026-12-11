import { beforeEach, describe, expect, test, vi } from 'vitest'

vi.mock('next/cache.js', () => ({ revalidatePath: vi.fn() }))

import { revalidatePath } from 'next/cache.js'
import { peopleCollection } from '../fields/peopleCollection.js'
import { revalidatePeopleAfterChange, revalidatePeopleAfterDelete } from './revalidatePeople.js'

const doc = { id: 1, name: 'Alex Morgan' }
type Hook = (args: unknown) => Promise<unknown>

describe('revalidatePeople', () => {
  beforeEach(() => {
    vi.mocked(revalidatePath).mockReset()
  })

  test('a saved person revalidates the whole site', async () => {
    expect(await (revalidatePeopleAfterChange as Hook)({ doc, req: { context: {} } })).toBe(doc)
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  test('a deleted person revalidates the whole site', async () => {
    expect(await (revalidatePeopleAfterDelete as Hook)({ doc, req: { context: {} } })).toBe(doc)
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  test('skips when disableRevalidate is set', async () => {
    await (revalidatePeopleAfterChange as Hook)({ doc, req: { context: { disableRevalidate: true } } })
    await (revalidatePeopleAfterDelete as Hook)({ doc, req: { context: { disableRevalidate: true } } })
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  test('never throws', async () => {
    vi.mocked(revalidatePath).mockImplementation(() => {
      throw new Error('Invariant: static generation store missing')
    })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    expect(await (revalidatePeopleAfterChange as Hook)({ doc, req: { context: {} } })).toBe(doc)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('could not revalidate pages'))
    warn.mockRestore()
  })

  test('the People collection registers both hooks', () => {
    const collection = peopleCollection()
    expect(collection.hooks?.afterChange).toEqual([revalidatePeopleAfterChange])
    expect(collection.hooks?.afterDelete).toEqual([revalidatePeopleAfterDelete])
  })
})
