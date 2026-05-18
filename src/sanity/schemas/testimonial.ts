import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({ name: 'quote', title: 'Quote', type: 'text', rows: 3, validation: (r) => r.required().max(500) }),
    defineField({ name: 'clientName', title: 'Client Name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'carModel', title: 'Car Model (optional)', type: 'string' }),
    defineField({
      name: 'rating',
      title: 'Rating (1–5)',
      type: 'number',
      initialValue: 5,
      validation: (r) => r.min(1).max(5).integer(),
    }),
    defineField({ name: 'featured', title: 'Show on Home Page', type: 'boolean', initialValue: true }),
  ],
  preview: {
    select: { title: 'clientName', subtitle: 'quote' },
  },
})
