import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'brandLogo',
  title: 'Brand Logo (Ticker)',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Brand Name', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'logo',
      title: 'Logo (SVG or PNG, white on transparent preferred)',
      type: 'image',
      validation: (r) => r.required(),
      fields: [defineField({ name: 'alt', title: 'Alt Text', type: 'string', validation: (r) => r.required() })],
    }),
    defineField({ name: 'order', title: 'Display Order', type: 'number' }),
  ],
  orderings: [{ title: 'Display Order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'name', media: 'logo' },
  },
})
