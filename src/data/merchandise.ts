import { ProductItem } from '../types';

export const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    id: 'mv3000-apex-shell',
    name: 'Apex Carbon Track Shell',
    category: 'Apparel',
    price: 245,
    currency: 'USD',
    description:
      'Three-layer matte technical track jacket engineered with wind-sealed seam tape, articulated motorsport sleeves, and high-visibility lime contrast piping.',
    sizes: ['S', 'M', 'L', 'XL'],
    inStock: true,
    athleteRef: 'Max Verstappen · F1',
    visualKey: 'apex-shell',
    badge: 'Concept Drop 01',
    imageUrl: '/src/assets/images/merch_mv3000_capsule_1797326880753.jpg',
    specs: [
      '3L matte ripstop nylon (210 GSM)',
      'Sealed AquaGuard center zip',
      'Laser-perforated underarm vents',
      'Reflective MV3000 back spine print',
    ],
  },
  {
    id: 'mv3000-aero-cap',
    name: 'Carbon Weave Aero Cap',
    category: 'Headwear',
    price: 68,
    currency: 'USD',
    description:
      'Six-panel structured performance cap in embossed carbon-weave micro-twill with quad-stitched lime brim detailing and anodized magnetic clasp.',
    sizes: ['OS'],
    inStock: true,
    athleteRef: 'Max Verstappen · F1',
    visualKey: 'aero-cap',
    badge: 'Signature Edition',
    specs: [
      'Structured carbon-pattern micro-twill',
      'Moisture-wicking internal sweatband',
      'Quad-row neon lime brim stitch',
      'Matte alloy rear micro-buckle',
    ],
  },
  {
    id: 'mv3000-pitch-jersey',
    name: 'Nocturne 10 Match Jersey',
    category: 'Apparel',
    price: 135,
    currency: 'USD',
    description:
      'Featherweight breathable jacquard football jersey pairing obsidian knit panels with champagne-gold geometric cuff striping and heat-bonded crest.',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    inStock: true,
    athleteRef: 'Lionel Messi · Football',
    visualKey: 'pitch-jersey',
    badge: 'Limited Run',
    specs: [
      'Engineered mesh micro-jacquard (145 GSM)',
      'Zero-chafe bonded collar seam',
      'Champagne gold & lime tonal crest',
      'Athletic tapered cut',
    ],
  },
  {
    id: 'mv3000-crease-hoodie',
    name: 'Heavyweight Crease Hoodie',
    category: 'Apparel',
    price: 175,
    currency: 'USD',
    description:
      'Boxy 480 GSM brushed loopback fleece hoodie built for travel days and evening nets, featuring tonal back graphic coordinates and double-lined hood.',
    sizes: ['S', 'M', 'L', 'XL'],
    inStock: true,
    athleteRef: 'Virat Kohli · Cricket',
    visualKey: 'crease-hoodie',
    badge: 'Heavyweight 480G',
    specs: [
      '100% combed organic cotton (480 GSM)',
      'Dropped shoulder boxy silhouette',
      'Hidden zip kangaroo stash pocket',
      'High-density puff back blueprint',
    ],
  },
  {
    id: 'mv3000-shuttle-sling',
    name: 'Velocity Court Sling Pack',
    category: 'Accessories',
    price: 118,
    currency: 'USD',
    description:
      'Ballistic Cordura crossbody sling engineered for court essentials, featuring a quick-release Fidlock buckle and shock-padded gear compartment.',
    sizes: ['OS'],
    inStock: true,
    athleteRef: 'Saina Nehwal · Badminton',
    visualKey: 'shuttle-sling',
    badge: 'Court Utility',
    specs: [
      '1000D ballistic Cordura shell',
      'Magnetic quick-release strap clasp',
      'Dedicated ventilated accessory sleeve',
      'High-contrast lime interior liner',
    ],
  },
  {
    id: 'mv3000-turf-tee',
    name: 'Simdega Sprint Compression Tee',
    category: 'Limited Drops',
    price: 92,
    currency: 'USD',
    description:
      'High-output athletic training top honoring Indian women’s hockey speed, crafted with four-way stretch thermal regulation yarn and flatlock seams.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    inStock: true,
    athleteRef: "Salima Tete · Women's Hockey",
    visualKey: 'turf-tee',
    badge: 'Captain Series',
    specs: [
      'Four-way stretch technical jersey',
      'Ergonomic raglan sprint paneling',
      'Laser-cut back heat-release zones',
      'Reflective captain band sleeve graphic',
    ],
  },
];

export function formatPrice(price: number, currency: string): string {
  const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$';
  return `${symbol}${price.toLocaleString('en-US', {
    minimumFractionDigits: price % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
