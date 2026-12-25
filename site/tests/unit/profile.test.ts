import { expect, test } from 'vitest'
import { getContent } from '../../src/lib/content'

test('without Sanity the local portrait is used and no CV is offered', async () => {
  const { profile } = await getContent(async () => [])
  expect(profile).toEqual({ photo: '/me.webp', cv: undefined })
})

test('a photo and CV uploaded in Sanity replace them, cropped around the chosen point', async () => {
  const { profile } = await getContent(async (groq) => groq.includes('"profile"')
    ? [{ photo: 'https://cdn.sanity.io/images/x/y/a.jpg', focus: { x: 0.5, y: 0.25 }, cv: 'https://cdn.sanity.io/files/x/y/cv.pdf' }]
    : [])
  expect(profile.photo).toBe('https://cdn.sanity.io/images/x/y/a.jpg?w=720&h=900&fit=crop&crop=focalpoint&fp-x=0.5&fp-y=0.25&auto=format')
  expect(profile.cv).toBe('https://cdn.sanity.io/files/x/y/cv.pdf')
})
