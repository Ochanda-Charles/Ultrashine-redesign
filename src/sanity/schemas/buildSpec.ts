import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'buildSpec',
  title: 'Build Spec Category',
  type: 'object',
  fields: [
    defineField({ name: 'category', title: 'Category Name', type: 'string', validation: (r) => r.required().max(100) }),
    defineField({ name: 'items', title: 'Spec Items', type: 'array', of: [{ type: 'string' }] }),
  ],
})
