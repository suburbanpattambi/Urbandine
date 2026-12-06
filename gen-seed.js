// Creates seed.ndjson from your website's main.js (the menu) + the text below.
// Reads the menu from ../website/main.js (or a main.js placed next to this file), then run:  node gen-seed.js
const fs = require('fs')
const mainPath = fs.existsSync('../website/main.js') ? '../website/main.js' : 'main.js'
const lines = fs.readFileSync(mainPath, 'utf8').split('\n')
const start = lines.findIndex((l) => l.startsWith('const Q3'))
const end = lines.findIndex((l) => l.startsWith('const MENU_NOTES'))
if (start < 0 || end < 0) throw new Error('main.js was not found or is not the UrbanDine main.js')
const MENU = new Function(lines.slice(start, end).join('\n') + '; return MENU;')()

const TEXT = {
  "hero_pill": "Pattambi's charcoal-fired kitchen",
  "hero_line1": "Smoky. Juicy.",
  "hero_line2": "Unforgettable.",
  "hero_lead": "Where the fire meets flavour. Discover authentic Yemeni Kuzhi Mandhi and charcoal-grilled Arabian favorites, made to bring everyone together.",
  "hero_chip1": "Open 12 PM – 11:55 PM",
  "hero_chip2": "Fresh Mandhi twice daily",
  "hero_chip3": "Family dining",
  "about_p1": "At UrbanDine, every meal begins with fire. Our Yemeni-style mandhi is sealed in the pit until the rice absorbs every drop of flavour, while our Alfaham is slow-grilled over glowing charcoal.",
  "about_p2": "We bring the warmth of Arabian hospitality to Pattambi, with bold spices, generous platters, and a place for everyone around the table.",
  "about_cap": "Charcoal-fired. Made with heart.",
  "hours_main": "12:00 PM – 11:55 PM",
  "hours_mandhi": "12:30 PM & 7:30 PM",
  "cta_title": "Come hungry. Leave happy.",
  "cta_text": "Join us for lunch, a family dinner, or a late-night charcoal feast.",
  "phone_display": "081118 07554",
  "phone_intl": "918111807554"
}

const REVIEWS = [
  {
    "author": "Rahul K.",
    "stars": 5,
    "body": "The Cheese Cream Alfaham is out of this world! Super tender meat with the best Mandhi rice in Pattambi. The staff is polite and food comes hot even during peak hours."
  },
  {
    "author": "Fathima S.",
    "stars": 5,
    "body": "Best late-night food spot after long drives. We ordered the Alfaham Pollichath and Garlic Naan. 10/10 flavor, tender charred masala, and genuine charcoal aroma!"
  },
  {
    "author": "Anand V.",
    "stars": 5,
    "body": "Unbeatable portions, reasonable prices, and authentic Yemeni spice fragrance. UrbanDine never disappoints. Their Peri Peri Mandhi is simply addictive."
  }
]

const FAQS = [
  {
    "question": "Do you have private dining cabins for families?",
    "answer": "Yes. Family cabins and booths are available. Reserve using the booking form above or call us so we can hold the space for you."
  },
  {
    "question": "Is parking space easily available at the premises?",
    "answer": "Parking is available near the restaurant. Call us on 081118 07554 and we will guide you to the easiest spot."
  },
  {
    "question": "Can we pre-order for big parties or family gatherings?",
    "answer": "Absolutely. Use the pre-order form or WhatsApp us a day ahead with your guest count and preferred platters."
  },
  {
    "question": "Are digital payments and credit cards accepted?",
    "answer": "Yes, UPI and major cards are accepted along with cash."
  }
]

const docs = [{_id: 'siteSettings', _type: 'siteSettings', ...TEXT}]
for (const [cat, items] of Object.entries(MENU)) {
  items.forEach((it, i) => {
    const portions = {}
    ;(it.options || []).forEach((x) => { if (x.price) portions[x.size.toLowerCase()] = x.price })
    const d = {_id: 'menu-' + cat + '-' + String(i + 1).padStart(2, '0'), _type: 'menuItem', category: cat, name: it.name, tag: it.tag, available: true, sortOrder: (i + 1) * 10}
    if (it.desc) d.description = it.desc
    if (Object.keys(portions).length) Object.assign(d, portions)
    else if (it.price) d.price = it.price
    docs.push(d)
  })
}
REVIEWS.forEach((r, i) => docs.push({_id: 'review-' + (i + 1), _type: 'review', ...r, sortOrder: (i + 1) * 10}))
FAQS.forEach((r, i) => docs.push({_id: 'faq-' + (i + 1), _type: 'faq', ...r, sortOrder: (i + 1) * 10}))
fs.writeFileSync('seed.ndjson', docs.map((d) => JSON.stringify(d)).join('\n') + '\n')
console.log('Created seed.ndjson with ' + docs.length + ' documents')