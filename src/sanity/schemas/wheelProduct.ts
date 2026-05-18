import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'wheelProduct',
  title: 'Velocity Forged Wheel',
  type: 'document',
  fields: [
    defineField({ name: 'model', title: 'Model Name (e.g. VF-302s)', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', options: { source: 'model' }, validation: (r) => r.required() }),
    defineField({ name: 'description', title: 'Description', type: 'text', rows: 3, validation: (r) => r.max(500) }),
    defineField({
      name: 'image',
      title: 'Product Image',
      type: 'image',
      options: { hotspot: true },
      validation: (r) => r.required(),
      fields: [defineField({ name: 'alt', title: 'Alt Text', type: 'string', validation: (r) => r.required() })],
    }),
    defineField({
      name: 'specs',
      title: 'Specifications',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'e.g. "20-22 inch diameters", "T6-6061 Aluminum"',
    }),
    defineField({
      name: 'availableSizes',
      title: 'Available Sizes (inches)',
      type: 'array',
      of: [{ type: 'number' }],
      description: 'Diameters this model is offered in (e.g. 19, 20, 21, 22). Used by the AI preview tool to render the wheel at each size.',
      options: { layout: 'tags' },
      validation: (r) =>
        r.custom((sizes?: number[]) => {
          if (!sizes || sizes.length === 0) return true
          const invalid = sizes.find((s) => s < 14 || s > 26 || !Number.isInteger(s))
          if (invalid !== undefined) return `Sizes must be whole numbers between 14 and 26 inches (got ${invalid}).`
          return true
        }),
    }),
    defineField({ name: 'order', title: 'Display Order', type: 'number' }),
  ],
  orderings: [{ title: 'Display Order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'model', media: 'image' },
  },
})
