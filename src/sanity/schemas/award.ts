import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'award',
  title: 'Award',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Award Title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'year', title: 'Year', type: 'number', validation: (r) => r.required() }),
    defineField({
      name: 'image',
      title: 'Award Image',
      type: 'image',
      options: { hotspot: true },
      validation: (r) => r.required(),
      fields: [defineField({ name: 'alt', title: 'Alt Text', type: 'string', validation: (r) => r.required() })],
    }),
    defineField({ name: 'order', title: 'Display Order', type: 'number' }),
  ],
  orderings: [{ title: 'Year', name: 'yearDesc', by: [{ field: 'year', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', subtitle: 'year', media: 'image' },
  },
})
