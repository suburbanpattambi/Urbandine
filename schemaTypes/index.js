import {defineType, defineField} from 'sanity'

// type: 'string' = one line, 'text' = paragraph
const TEXT = [
  ['hero_pill', 'Small tag above the title', 'string', 'hero'],
  ['hero_line1', 'Title, line 1', 'string', 'hero'],
  ['hero_line2', 'Title, line 2 (highlighted)', 'string', 'hero'],
  ['hero_lead', 'Intro paragraph', 'text', 'hero'],
  ['hero_chip1', 'Badge 1', 'string', 'hero'],
  ['hero_chip2', 'Badge 2', 'string', 'hero'],
  ['hero_chip3', 'Badge 3', 'string', 'hero'],
  ['about_p1', 'About - paragraph 1', 'text', 'about'],
  ['about_p2', 'About - paragraph 2', 'text', 'about'],
  ['about_cap', 'Caption on the about photo', 'string', 'about'],
  ['hours_main', 'Daily opening hours', 'string', 'hours'],
  ['hours_mandhi', 'Fresh Mandhi timings', 'string', 'hours'],
  ['cta_title', 'Banner title', 'string', 'hours'],
  ['cta_text', 'Banner text', 'text', 'hours'],
  ['phone_display', 'Phone number shown on the site (e.g. 081118 07554)', 'string', 'phone'],
  ['phone_intl', 'Phone / WhatsApp for buttons - digits only with country code (e.g. 918111807554)', 'string', 'phone'],
]

// Photo slots. Field name = img_ + file name with "-" replaced by "_"
const PHOTOS = [
  ['hero', 'Hero background (main photo)'],
  ['platter-1', 'Signature platter 1'],
  ['platter-2', 'Signature platter 2'],
  ['platter-3', 'Signature platter 3'],
  ['platter-4', 'Signature platter 4'],
  ['about', 'About section photo'],
  ['feature-1', 'Why choose us - panel 1'],
  ['feature-2', 'Why choose us - panel 2'],
  ['feature-3', 'Why choose us - panel 3'],
  ['feature-4', 'Why choose us - panel 4'],
  ['gallery-1', 'Gallery photo 1'],
  ['gallery-2', 'Gallery photo 2'],
  ['gallery-3', 'Gallery photo 3'],
  ['gallery-4', 'Gallery photo 4'],
  ['gallery-5', 'Gallery photo 5'],
  ['gallery-6', 'Gallery photo 6'],
  ['gallery-7', 'Gallery photo 7'],
  ['gallery-8', 'Gallery photo 8'],
]

const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Website text & photos',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Hero'},
    {name: 'about', title: 'About'},
    {name: 'hours', title: 'Hours & banner'},
    {name: 'phone', title: 'Phone & WhatsApp'},
    {name: 'photos', title: 'Photos'},
  ],
  fields: [
    ...TEXT.map(([name, title, type, group]) =>
      defineField({name, title, type, group, rows: type === 'text' ? 3 : undefined}),
    ),
    ...PHOTOS.map(([file, title]) =>
      defineField({
        name: 'img_' + file.replace(/-/g, '_'),
        title,
        type: 'image',
        group: 'photos',
        options: {hotspot: true},
        description: 'Leave empty to keep the original photo.',
      }),
    ),
  ],
  preview: {prepare: () => ({title: 'Website text & photos'})},
})

const menuItem = defineType({
  name: 'menuItem',
  title: 'Menu item',
  type: 'document',
  fields: [
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: [
          {title: "Alfaham's", value: 'alfaham'},
          {title: 'Mandhi Combo', value: 'mandhi'},
          {title: 'Rice & Specials', value: 'specials'},
          {title: 'Breads', value: 'breads'},
        ],
        layout: 'radio',
      },
      validation: (r) => r.required(),
    }),
    defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'tag', title: 'Small tag (e.g. Chef Special)', type: 'string'}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 3}),
    defineField({
      name: 'price',
      title: 'Price (₹) - for items with ONE price',
      type: 'number',
      description: 'Leave empty if you fill the portion prices below. Leave everything empty to show "Ask us for price".',
    }),
    defineField({name: 'quarter', title: 'Quarter price (₹)', type: 'number'}),
    defineField({name: 'half', title: 'Half price (₹)', type: 'number'}),
    defineField({name: 'full', title: 'Full price (₹)', type: 'number'}),
    defineField({
      name: 'available',
      title: 'Show on the menu',
      type: 'boolean',
      initialValue: true,
      description: 'Switch off to hide an item that is sold out.',
    }),
    defineField({
      name: 'sortOrder',
      title: 'Order in the list',
      type: 'number',
      description: 'Smaller numbers come first (10, 20, 30...). Use 15 to slot an item between 10 and 20.',
      initialValue: 1000,
    }),
  ],
  orderings: [
    {title: 'Category, then order', name: 'catOrder', by: [{field: 'category', direction: 'asc'}, {field: 'sortOrder', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'name', category: 'category', price: 'price', quarter: 'quarter', available: 'available'},
    prepare: ({title, category, price, quarter, available}) => ({
      title: (available === false ? '(hidden) ' : '') + title,
      subtitle: `${category || ''} · ${price ? '₹' + price : quarter ? 'from ₹' + quarter : 'ask us'}`,
    }),
  },
})

const review = defineType({
  name: 'review',
  title: 'Review',
  type: 'document',
  fields: [
    defineField({name: 'author', title: 'Guest name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'stars', title: 'Stars', type: 'number', initialValue: 5, validation: (r) => r.required().min(1).max(5).integer()}),
    defineField({name: 'body', title: 'Review', type: 'text', rows: 4, validation: (r) => r.required()}),
    defineField({name: 'sortOrder', title: 'Order (smaller comes first)', type: 'number', initialValue: 1000}),
  ],
  preview: {select: {title: 'author', subtitle: 'body'}},
})

const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  fields: [
    defineField({name: 'question', title: 'Question', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'answer', title: 'Answer', type: 'text', rows: 3, validation: (r) => r.required()}),
    defineField({name: 'sortOrder', title: 'Order (smaller comes first)', type: 'number', initialValue: 1000}),
  ],
  preview: {select: {title: 'question', subtitle: 'answer'}},
})

export const schemaTypes = [siteSettings, menuItem, review, faq]