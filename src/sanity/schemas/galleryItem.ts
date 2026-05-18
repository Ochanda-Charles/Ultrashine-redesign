import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'galleryItem',
  title: 'Gallery Item',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Car / Project Name', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          description: 'Describe what the image shows (for accessibility and SEO).',
          type: 'string',
          validation: (r) => r.required().max(150),
        }),
      ],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: [
          'Custom Paint', 'Leather Coating', 'Paint Protection', 'Ceramic Coating',
          'Custom Design', 'Window Works', 'Auto Detailing', 'Interior',
          'Chameleon Tint', 'Vinyl Wrap', 'Face-lift',
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'description', title: 'Description', type: 'text', rows: 2, validation: (r) => r.max(300) }),
    defineField({ name: 'date', title: 'Date Completed', type: 'date' }),
    defineField({ name: 'featured', title: 'Featured on Home Page', type: 'boolean', initialValue: false }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'category', media: 'image' },
  },
})
