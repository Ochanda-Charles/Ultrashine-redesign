import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'build',
  title: 'Build Project',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Build Title (e.g. B8.5A5)', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title' }, validation: (r) => r.required() }),
    defineField({ name: 'subtitle', title: 'Subtitle (e.g. Audi A5 Performance Sculpture)', type: 'string', validation: (r) => r.max(160) }),
    defineField({
      name: 'tag',
      title: 'Build Tag',
      description: 'Optional tag shown on the build card (e.g. Signature Build, Ongoing). Leave empty for no tag.',
      type: 'string',
      options: {
        list: [
          { title: 'Signature Build', value: 'Signature Build' },
          { title: 'Ongoing', value: 'Ongoing' },
          { title: 'Completed', value: 'Completed' },
          { title: 'Coming Soon', value: 'Coming Soon' },
        ],
      },
    }),
    defineField({ name: 'nickname', title: 'Nickname (e.g. Mutetezi)', type: 'string' }),
    defineField({ name: 'nicknameTranslation', title: 'Nickname Translation', type: 'string' }),
    defineField({
      name: 'heroImage',
      title: 'Hero Image',
      type: 'image',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', title: 'Alt Text', type: 'string', validation: (r) => r.required() })],
    }),
    defineField({ name: 'heroVideo', title: 'Hero Video (optional)', type: 'file', options: { accept: 'video/*' } }),
    defineField({ name: 'story', title: 'The Build Story (simple)', type: 'text', rows: 8 }),
    defineField({
      name: 'storyBlocks',
      title: 'Build Story Blocks',
      description: 'Structured story sections with highlighted phrases',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'label', title: 'Section Label (e.g. The Vision)', type: 'string' }),
          defineField({ name: 'paragraphs', title: 'Paragraphs', type: 'array', of: [{ type: 'text' }] }),
          defineField({ name: 'highlights', title: 'Highlighted Phrases', type: 'array', of: [{ type: 'string' }] }),
        ],
        preview: { select: { title: 'label' } },
      }],
    }),
    defineField({
      name: 'dynoStats',
      title: 'Dyno Results',
      description: 'Detailed dyno stats with stock comparisons',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'label', title: 'Label (e.g. Peak Horsepower)', type: 'string' }),
          defineField({ name: 'value', title: 'Value', type: 'number' }),
          defineField({ name: 'unit', title: 'Unit (BHP, NM, s)', type: 'string' }),
          defineField({ name: 'stockValue', title: 'Stock Value', type: 'number' }),
        ],
        preview: { select: { title: 'label' } },
      }],
    }),
    defineField({
      name: 'stats',
      title: 'Performance Stats',
      type: 'object',
      fields: [
        defineField({ name: 'bhp', title: 'BHP', type: 'number' }),
        defineField({ name: 'torque', title: 'Torque (NM)', type: 'number' }),
        defineField({ name: 'zeroToHundred', title: '0-100 kph (seconds)', type: 'number' }),
        defineField({ name: 'hundredToTwoHundred', title: '100-200 kph (seconds)', type: 'number' }),
      ],
    }),
    defineField({
      name: 'specTabs',
      title: 'Specification Tabs',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'tabName', title: 'Tab Name', type: 'string' }),
          defineField({ name: 'specs', title: 'Specifications', type: 'array', of: [{ type: 'string' }] }),
        ],
        preview: { select: { title: 'tabName' } },
      }],
    }),
    defineField({
      name: 'gallery',
      title: 'Build Gallery Images',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true } }],
    }),
    defineField({
      name: 'angleShowcase',
      title: 'Multi-Angle Showcase Images',
      description: 'Front, side, rear, detail — in order',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'image', title: 'Image', type: 'image', options: { hotspot: true } }),
          defineField({ name: 'label', title: 'Angle Label (e.g. Front 3/4)', type: 'string' }),
        ],
        preview: { select: { title: 'label', media: 'image' } },
      }],
    }),
    defineField({
      name: 'featuredVideoUrl',
      title: 'Featured YouTube Video URL',
      description: 'YouTube embed URL (e.g. https://www.youtube.com/embed/VIDEO_ID). Leave empty to hide the video section.',
      type: 'url',
    }),
    defineField({ name: 'buildDuration', title: 'Build Duration (e.g. 5 years)', type: 'string' }),
    defineField({ name: 'buildHours', title: 'Build Hours (e.g. 5000+)', type: 'string' }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'subtitle', media: 'heroImage' },
  },
})
