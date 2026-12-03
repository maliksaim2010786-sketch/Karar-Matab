export type CategoryId =
  | 'all'
  | 'piles-gut'
  | 'joint-pain'
  | 'mens-vitality'
  | 'immunity-stamina'
  | 'raw-herbs'
  | 'herbal-oils';

export type VisualStyle =
  | 'qurs'
  | 'majoon'
  | 'jawarish'
  | 'oil'
  | 'tonic'
  | 'husk'
  | 'pouch-dark'
  | 'pouch-sage'
  | 'pouch-kraft'
  | 'pouch-ochre'
  | 'shilajit'
  | 'basket-gut'
  | 'basket-immunity'
  | 'basket-vitality';

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  rating: number;
  soldCount: number;
  packSize: string;
  visual: VisualStyle;
  customImage?: string;
  section?: 'bundle' | 'bulk' | 'refill' | 'bestseller';
  badge?: string;
  benefits: string;
  ingredients: string[];
  dosage: string;
}

export interface HeroSlide {
  id: string;
  title: string;
  badgeTop: string;
  badgeMain: string;
  badgeBottom: string;
  primaryCta: string;
  secondaryCta: string;
}

export interface StoreSettings {
  brandName: string;
  announcementText: string;
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
  expressDeliveryFee: number;
  whatsappPhone: string;
  gateEnabled: boolean;
  strictPrivateStorefront: boolean;
}

export interface ConsultationRecord {
  id: string;
  name: string;
  phone: string;
  concern: string;
  notes: string;
  createdAt: string;
  status: 'Pending' | 'Reviewed';
}

export interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
}

export interface StorefrontData {
  products: Product[];
  categories: { id: Exclude<CategoryId, 'all'>; name: string }[];
  presets: CustomBasketPreset[];
  upcoming: { id: string; name: string; visual: VisualStyle }[];
  blogArticles: BlogArticle[];
  heroSlides: HeroSlide[];
  settings: StoreSettings;
  reviews: Record<string, ProductReview[]>;
}

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'hikmat',
    title: 'Pure Hikmat,\nProven Relief',
    badgeTop: 'Flat',
    badgeMain: '25%',
    badgeBottom: 'Off',
    primaryCta: 'Shop Herbal Deals',
    secondaryCta: 'Book Your Remedy Session',
  },
  {
    id: 'herbs',
    title: 'Sun-Dried Pure\nJari Bootiyan',
    badgeTop: 'Bulk',
    badgeMain: '500g',
    badgeBottom: 'Save',
    primaryCta: 'Explore Raw Herbs',
    secondaryCta: 'Build Your Remedy Basket',
  },
  {
    id: 'baskets',
    title: 'Custom Herbal\nRemedy Baskets',
    badgeTop: 'Save',
    badgeMain: '30%',
    badgeBottom: 'Now',
    primaryCta: 'Customize Basket',
    secondaryCta: 'View Remedies',
  },
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  brandName: 'Karar Matab',
  announcementText: 'Free Delivery Over Rs. 2000 | 100% Pure Unani Herbal Care',
  freeDeliveryThreshold: 2000,
  standardDeliveryFee: 200,
  expressDeliveryFee: 350,
  whatsappPhone: '+92 300 1234567',
  gateEnabled: false,
  strictPrivateStorefront: false,
};

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  verified: boolean;
  comment: string;
}

export interface OrderRecord {
  orderRef: string;
  createdAt: string;
  status: 'Order Placed' | 'Hakeem Verified & Packed' | 'Dispatched via Courier' | 'Delivered';
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  postalCode?: string;
  address: string;
  deliveryMethod: 'standard' | 'express';
  paymentMethod: 'cod' | 'wallet' | 'bank' | 'card';
  notes?: string;
  items: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    visual: VisualStyle;
    subtitle?: string;
  }[];
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  estimatedDelivery: string;
  paymentStatus?: 'Paid' | 'Pending';
  trackingLocation?: string;
  trackingUpdatedAt?: string;
}

export interface CustomBasketPreset {
  id: string;
  name: string;
  price: number;
  visual: VisualStyle;
  defaultProductIds: string[];
}

export interface BlogArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  body: string[];
  recommendedProductId: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  multiplier: number;
  discountExtraPercent: number;
}

export const CATEGORIES: { id: Exclude<CategoryId, 'all'>; name: string }[] = [
  { id: 'piles-gut', name: 'Piles & Gut Care' },
  { id: 'joint-pain', name: 'Joint & Pain Relief' },
  { id: 'mens-vitality', name: "Men's Vitality" },
  { id: 'immunity-stamina', name: 'Immunity & Stamina' },
  { id: 'raw-herbs', name: 'Pure Raw Herbs' },
  { id: 'herbal-oils', name: 'Herbal Oils' },
];

export const PRODUCTS: Product[] = [
  // Bestselling Herbal Products & Flash Offers (6 items)
  {
    id: 'qurs-bawaseer-khas',
    name: 'Qurs Bawaseer Khas (60 Tabs)',
    subtitle: 'Gentle Unani herbal relief for piles, fissure & digestive comfort',
    category: 'piles-gut',
    categoryLabel: 'Piles & Gut Care',
    price: 850,
    originalPrice: 1700,
    discountPercent: 50,
    rating: 4.9,
    soldCount: 412,
    packSize: '60 Tablets',
    visual: 'qurs',
    section: 'bestseller',
    benefits:
      'Formulated with classical cooling and astringent botanicals to soothe inflammation, ease bowel movement, and support natural tissue recovery without harsh laxatives.',
    ingredients: ['Rasaut', 'Neem Seed (Maghz-e-Nim)', 'Halela Kabuli', 'Reetha Peel'],
    dosage: 'Take 2 tablets morning and evening with lukewarm water after meals.',
  },
  {
    id: 'majoon-e-arad-khurma',
    name: 'Majoon-e-Arad Khurma (250g)',
    subtitle: 'Traditional strength, stamina & bone-nourishing date electuary',
    category: 'mens-vitality',
    categoryLabel: "Men's Vitality",
    price: 1450,
    originalPrice: 2450,
    discountPercent: 40,
    rating: 4.8,
    soldCount: 329,
    packSize: '250g Jar',
    visual: 'majoon',
    section: 'bestseller',
    benefits:
      'Rich in slow-simmered dates, almonds, and restorative Unani herbs to rebuild daily vitality, physical endurance, and musculoskeletal strength.',
    ingredients: ['Khurma (Dates)', 'Badam Shirin', 'Singhara Khushk', 'Safed Musli'],
    dosage: '1 teaspoon (10g) every morning on an empty stomach with warm milk.',
  },
  {
    id: 'roghani-pain-relief-oil',
    name: 'Roghani Pain Relief Oil (500ml)',
    subtitle: 'Deep-penetrating warm Unani massage oil for joints & knees',
    category: 'joint-pain',
    categoryLabel: 'Joint & Pain Relief',
    price: 990,
    originalPrice: 1520,
    discountPercent: 35,
    rating: 4.9,
    soldCount: 518,
    packSize: '500ml Bottle',
    visual: 'oil',
    section: 'bestseller',
    benefits:
      'Cold-infused with warming roots and pure sesame oil to calm joint stiffness, lower back tension, and age-related knee discomfort.',
    ingredients: ['Roghan-e-Kunjad', 'Suranjan Shirin', 'Zanjabil (Ginger)', 'Qaranful (Clove)'],
    dosage: 'Warm slightly and massage gently onto affected joints twice daily.',
  },
  {
    id: 'arq-e-kasni-liver-tonic',
    name: 'Arq-e-Kasni Liver Tonic (500ml)',
    subtitle: 'Pure distilled chicory botanical tonic for liver & stomach cooling',
    category: 'piles-gut',
    categoryLabel: 'Piles & Gut Care',
    price: 750,
    originalPrice: 1500,
    discountPercent: 50,
    rating: 4.8,
    soldCount: 287,
    packSize: '500ml Bottle',
    visual: 'tonic',
    section: 'bestseller',
    benefits:
      'Steam-distilled Kasni seeds and soothing herbs help reduce excess body heat, support healthy liver function, and relieve acidity.',
    ingredients: ['Tukhm-e-Kasni', 'Mako Dana', 'Badyan (Fennel)', 'Gul-e-Surkh'],
    dosage: 'Mix 50ml in half a glass of fresh water before breakfast and dinner.',
  },
  {
    id: 'organic-ispaghul-husk',
    name: 'Organic Ispaghul Husk Pack (200g)',
    subtitle: 'Triple-sifted pure psyllium husk for smooth daily digestion',
    category: 'piles-gut',
    categoryLabel: 'Piles & Gut Care',
    price: 550,
    originalPrice: 920,
    discountPercent: 40,
    rating: 4.9,
    soldCount: 640,
    packSize: '200g Pack',
    visual: 'husk',
    section: 'bestseller',
    benefits:
      'High-purity natural soluble fiber that gently regulates bowel movement, relieves constipation, and supports gut flora balance.',
    ingredients: ['100% Pure Plantago Ovata Husk (Ispaghul)'],
    dosage: 'Stir 1 to 2 teaspoons into a full glass of water or warm milk at bedtime.',
  },
  {
    id: 'jawarish-jalinoos',
    name: 'Jawarish Jalinoos Stomach Care (200g)',
    subtitle: 'Classical Unani digestive tonic for gas, bloating & weak appetite',
    category: 'piles-gut',
    categoryLabel: 'Piles & Gut Care',
    price: 1150,
    originalPrice: 2875,
    discountPercent: 60,
    rating: 4.9,
    soldCount: 394,
    packSize: '200g Jar',
    visual: 'jawarish',
    section: 'bestseller',
    benefits:
      'A revered Galen-inspired Unani formulation that strengthens the stomach lining, eliminates post-meal heaviness, and improves nutrient absorption.',
    ingredients: ['Mastagi Rumi', 'Darchini (Cinnamon)', 'Ilaichi Khurd', 'Zafran (Saffron)'],
    dosage: 'Half to 1 teaspoon (5g) after meals with plain water.',
  },

  // Bundle Deals (3 items)
  {
    id: 'bundle-gut-relief',
    name: 'Complete Gut & Liver Care Bundle',
    subtitle: 'Arq-e-Kasni + Jawarish Jalinoos + Ispaghul Trio',
    category: 'piles-gut',
    categoryLabel: 'Piles & Gut Care',
    price: 1499,
    originalPrice: 2450,
    discountPercent: 39,
    rating: 4.9,
    soldCount: 184,
    packSize: '3-Item Combo',
    visual: 'basket-gut',
    section: 'bundle',
    benefits:
      'Complete 30-day Unani digestive reset targeting acidity, sluggish liver heat, bloating, and morning regularity.',
    ingredients: ['Arq-e-Kasni 500ml', 'Jawarish Jalinoos 200g', 'Ispaghul Husk 200g'],
    dosage: 'Follow individual pack instructions morning, post-meal, and bedtime.',
  },
  {
    id: 'bundle-joint-pain',
    name: 'Joint & Nerve Comfort Bundle',
    subtitle: 'Roghani Pain Oil + Majoon Suranjan + Haldi Root',
    category: 'joint-pain',
    categoryLabel: 'Joint & Pain Relief',
    price: 1499,
    originalPrice: 2350,
    discountPercent: 36,
    rating: 4.8,
    soldCount: 152,
    packSize: '3-Item Combo',
    visual: 'basket-immunity',
    section: 'bundle',
    benefits:
      'Dual-action internal and topical joint care for stiff knees, morning backache, and muscular fatigue.',
    ingredients: ['Roghani Pain Oil', 'Suranjan Compound', 'Pure Turmeric Root'],
    dosage: 'Massage oil externally twice daily and take internal dose after dinner.',
  },
  {
    id: 'bundle-vitality-pack',
    name: 'Daily Vitality & Immunity Bundle',
    subtitle: 'Majoon-e-Arad Khurma + Qurs Kushta + Kalonji Pack',
    category: 'mens-vitality',
    categoryLabel: "Men's Vitality",
    price: 1499,
    originalPrice: 2500,
    discountPercent: 40,
    rating: 4.9,
    soldCount: 219,
    packSize: '3-Item Combo',
    visual: 'basket-vitality',
    section: 'bundle',
    benefits:
      'Restorative herbal pack designed to uplift daily energy, immunity, and stamina naturally.',
    ingredients: ['Majoon-e-Arad Khurma', 'Herbal Vitality Tablets', 'Pure Kalonji'],
    dosage: 'Take morning spoonful of Majoon with warm milk and evening tablet after meal.',
  },

  // Bulk Saver Herbs Hub (4 items)
  {
    id: 'bulk-kalonji-seeds',
    name: 'Pure Kalonji Seeds (500g)',
    subtitle: 'Cold-cleaned Nigella Sativa black seeds',
    category: 'raw-herbs',
    categoryLabel: 'Pure Raw Herbs',
    price: 1490,
    originalPrice: 1850,
    discountPercent: 19,
    rating: 4.9,
    soldCount: 245,
    packSize: '500g Pouch',
    visual: 'pouch-dark',
    section: 'bulk',
    benefits:
      'Sun-cured aromatic Kalonji seeds rich in thymoquinone to support immunity, metabolism, and respiratory health.',
    ingredients: ['100% Pure Nigella Sativa (Kalonji) Seeds'],
    dosage: 'Chew 7–10 seeds or mix half teaspoon with pure honey every morning.',
  },
  {
    id: 'bulk-unani-blend',
    name: 'Organic Herbal Unani Blend (500g)',
    subtitle: 'Handpicked cooling & digestive raw herb blend',
    category: 'raw-herbs',
    categoryLabel: 'Pure Raw Herbs',
    price: 1490,
    originalPrice: 1800,
    discountPercent: 17,
    rating: 4.8,
    soldCount: 190,
    packSize: '500g Pouch',
    visual: 'pouch-sage',
    section: 'bulk',
    benefits:
      'Balanced whole-herb infusion of fennel, chamomile, and mint for soothing Joshanda and daily gut comfort.',
    ingredients: ['Badyan', 'Babuna', 'Pudina Khushk', 'Gul-e-Banafsha'],
    dosage: 'Steep 1 tablespoon in 2 cups boiling water for 5 minutes; strain and sip warm.',
  },
  {
    id: 'bulk-ashwagandha-root',
    name: 'Nagori Asgandh Root (500g)',
    subtitle: 'Sun-dried Ashwagandha roots for nerve & joint vigor',
    category: 'raw-herbs',
    categoryLabel: 'Pure Raw Herbs',
    price: 1490,
    originalPrice: 1900,
    discountPercent: 22,
    rating: 4.9,
    soldCount: 274,
    packSize: '500g Pouch',
    visual: 'pouch-kraft',
    section: 'bulk',
    benefits:
      'Authentic Nagori Asgandh prized in Unani Tibb for calming stress, strengthening nerves, and restoring restful sleep.',
    ingredients: ['100% Pure Withania Somnifera (Asgandh Nagori) Root'],
    dosage: 'Take 3g powder with warm milk and honey before bedtime.',
  },
  {
    id: 'bulk-triphala-powder',
    name: 'Triple-Fruit Triphala Blend (500g)',
    subtitle: 'Amla, Bahera & Harar in classical 1:2:4 ratio',
    category: 'raw-herbs',
    categoryLabel: 'Pure Raw Herbs',
    price: 1490,
    originalPrice: 1790,
    discountPercent: 17,
    rating: 4.8,
    soldCount: 168,
    packSize: '500g Pouch',
    visual: 'pouch-ochre',
    section: 'bulk',
    benefits:
      'Gentle daily colon cleanser and antioxidant tonic supporting clear skin, digestion, and eye comfort.',
    ingredients: ['Amla', 'Bahera', 'Halela Zard'],
    dosage: '1 teaspoon with lukewarm water at bedtime.',
  },

  // Monthly Refills (4 items)
  {
    id: 'refill-roghan-pain-oil',
    name: 'Roghan Pain Oil Refill',
    subtitle: 'Monthly 200ml joint & muscle massage oil',
    category: 'herbal-oils',
    categoryLabel: 'Herbal Oils',
    price: 890,
    originalPrice: 1150,
    discountPercent: 23,
    rating: 4.9,
    soldCount: 310,
    packSize: '200ml Refill',
    visual: 'oil',
    section: 'refill',
    badge: 'Viewed before',
    benefits:
      'Convenient monthly refill pack of our signature warming Roghan for uninterrupted joint care.',
    ingredients: ['Sesame Oil', 'Suranjan', 'Wintergreen', 'Eucalyptus'],
    dosage: 'Apply 5–10 drops onto sore joints and massage gently for 5 minutes.',
  },
  {
    id: 'refill-triphala-tonic',
    name: 'Triphala Digestive Tonic',
    subtitle: 'Liquid herbal gut & metabolism support',
    category: 'piles-gut',
    categoryLabel: 'Piles & Gut Care',
    price: 1090,
    originalPrice: 1390,
    discountPercent: 22,
    rating: 4.8,
    soldCount: 205,
    packSize: '300ml Jar',
    visual: 'jawarish',
    section: 'refill',
    badge: 'Viewed before',
    benefits:
      'Concentrated three-myrobalan paste for effortless morning regularity without cramping.',
    ingredients: ['Amla', 'Harar', 'Bahera', 'Pure Honey'],
    dosage: 'Take 1 teaspoon after dinner with warm water.',
  },
  {
    id: 'refill-shilajit-resin',
    name: 'Pure Shilajit Resin Refill',
    subtitle: 'Purified Himalayan mineral pitch for energy',
    category: 'immunity-stamina',
    categoryLabel: 'Immunity & Stamina',
    price: 1890,
    originalPrice: 2490,
    discountPercent: 24,
    rating: 4.9,
    soldCount: 278,
    packSize: '20g Jar',
    visual: 'shilajit',
    section: 'refill',
    badge: 'Viewed before',
    benefits:
      'Slowly purified using Triphala decoction to replenish trace minerals, focus, and daily stamina.',
    ingredients: ['100% Purified Himalayan Salajeet (Shilajit) Resin'],
    dosage: 'Dissolve a pea-sized portion (250mg) in warm milk or water once daily.',
  },
  {
    id: 'refill-digestive-tonic',
    name: 'Digestive Arq Refill',
    subtitle: 'Herbal cooling distillate for acidity & gut ease',
    category: 'herbal-oils',
    categoryLabel: 'Herbal Oils',
    price: 720,
    originalPrice: 950,
    discountPercent: 24,
    rating: 4.8,
    soldCount: 196,
    packSize: '300ml Bottle',
    visual: 'tonic',
    section: 'refill',
    badge: 'Viewed before',
    benefits:
      'Refreshing herbal distillate prepared from mint, ajwain, and fennel for instant post-meal lightness.',
    ingredients: ['Pudina', 'Ajwain Desi', 'Badyan', 'Elaichi'],
    dosage: '30ml diluted in water after lunch and dinner.',
  },
];

export const CUSTOM_BASKET_PRESETS: CustomBasketPreset[] = [
  {
    id: 'preset-digestive-piles',
    name: 'Digestive & Piles Care Basket (3 Items)',
    price: 2499,
    visual: 'basket-gut',
    defaultProductIds: ['qurs-bawaseer-khas', 'organic-ispaghul-husk', 'jawarish-jalinoos'],
  },
  {
    id: 'preset-family-immunity',
    name: 'Complete Family Immunity Basket (4 Items)',
    price: 3199,
    visual: 'basket-immunity',
    defaultProductIds: [
      'arq-e-kasni-liver-tonic',
      'bulk-kalonji-seeds',
      'bulk-unani-blend',
      'organic-ispaghul-husk',
    ],
  },
  {
    id: 'preset-mens-vitality',
    name: "Men's Vitality & Stamina Basket (3 Items)",
    price: 2899,
    visual: 'basket-vitality',
    defaultProductIds: ['majoon-e-arad-khurma', 'refill-shilajit-resin', 'bulk-ashwagandha-root'],
  },
];

export const UPCOMING_FORMULATIONS: { id: string; name: string; visual: VisualStyle }[] = [
  {
    id: 'upcoming-brain-majoon',
    name: 'Shahi Brain & Memory Majoon',
    visual: 'majoon',
  },
  {
    id: 'upcoming-sugar-qurs',
    name: 'Herbal Sugar Control Qurs',
    visual: 'qurs',
  },
  {
    id: 'upcoming-shilajit-gold',
    name: 'Pure Shilajit Gold Resin',
    visual: 'shilajit',
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'hikmat-gut-balance',
    title: 'How Classical Unani Tibb Restores Gut Balance & Prevents Piles',
    category: 'Digestive Hikmat',
    readTime: '4 min read',
    body: [
      'In Unani medicine, chronic constipation and internal heat (Hararat) in the digestive tract are the primary root causes of hemorrhoidal discomfort and sluggish metabolism.',
      'Rather than relying on harsh stimulant laxatives that weaken intestinal tone over time, classical Hakeems combine cooling distillates like Arq-e-Kasni with gentle soluble fiber from Ispaghul and soothing Qurs formulations.',
      'Supporting your digestive fire (Quwwat-e-Hazima) with warm water in the morning, fiber at bedtime, and timely herbal support keeps bowel movements effortless and prevents recurring flare-ups.',
    ],
    recommendedProductId: 'qurs-bawaseer-khas',
  },
  {
    id: 'hikmat-joint-care',
    title: 'Warming Herbs & Roghaniat: Natural Relief for Winter Joint Stiffness',
    category: 'Joint & Pain Care',
    readTime: '3 min read',
    body: [
      'Cold weather and excess moisture (Rutubat) often aggravate knee pain, lower back stiffness, and muscular fatigue.',
      'Applying warm herbal oils infused with Suranjan Shirin, Zanjabil, and Clove opens local circulation and relaxes tight ligaments around the knee joint.',
      'Pair external oil massage with wholesome nutrition and light daily movement to preserve joint mobility naturally.',
    ],
    recommendedProductId: 'roghani-pain-relief-oil',
  },
  {
    id: 'hikmat-vitality-asgandh',
    title: 'Nagori Asgandh & Majoon-e-Arad Khurma for Lasting Daily Stamina',
    category: "Men's Vitality",
    readTime: '5 min read',
    body: [
      'True physical stamina in Unani Tibb comes from nourishing the core organs (Aza-e-Raisa) rather than quick artificial stimulants.',
      'Date-based electuaries such as Majoon-e-Arad Khurma paired with sun-dried Nagori Asgandh replenish mineral stores, steady the nervous system, and improve recovery after demanding workdays.',
    ],
    recommendedProductId: 'majoon-e-arad-khurma',
  },
];

export const PAKISTAN_CITIES: { name: string; etaDays: string }[] = [
  { name: 'Lahore', etaDays: '1–2 working days' },
  { name: 'Karachi', etaDays: '2–3 working days' },
  { name: 'Islamabad', etaDays: '1–2 working days' },
  { name: 'Rawalpindi', etaDays: '1–2 working days' },
  { name: 'Faisalabad', etaDays: '2–3 working days' },
  { name: 'Multan', etaDays: '2–3 working days' },
  { name: 'Peshawar', etaDays: '2–4 working days' },
  { name: 'Quetta', etaDays: '3–5 working days' },
  { name: 'Sialkot', etaDays: '2–3 working days' },
  { name: 'Gujranwala', etaDays: '1–2 working days' },
];

export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function searchProducts(products: Product[], query: string): Product[] {
  const qClean = query.trim().toLowerCase();
  const qTokens = qClean.split(/\s+/).filter(Boolean);
  if (qTokens.length === 0) return products;

  return products.filter((p) => {
    const haystack = [
      p.name,
      p.subtitle,
      p.categoryLabel,
      p.category,
      p.section,
      p.benefits,
      p.packSize,
      ...(p.ingredients || []),
    ]
      .join(' ')
      .toLowerCase();

    const isBundleQuery = qClean.includes('bundle') || qClean.includes('deal') || qClean.includes('combo');
    if (isBundleQuery && (p.section === 'bundle' || (p.discountPercent || 0) >= 20)) {
      return true;
    }

    const isHerbQuery = qClean.includes('jari') || qClean.includes('herb') || qClean.includes('raw');
    if (isHerbQuery && p.category === 'raw-herbs') {
      return true;
    }

    const isOilQuery = qClean.includes('oil') || qClean.includes('roghan');
    if (isOilQuery && p.category === 'herbal-oils') {
      return true;
    }

    return qTokens.every((token) => haystack.includes(token));
  });
}

export function getProductVariants(product: Product): ProductVariant[] {
  return [
    {
      id: 'single',
      label: `1 Pack (${product.packSize})`,
      multiplier: 1,
      discountExtraPercent: 0,
    },
    {
      id: 'course-2',
      label: '2-Pack Course (Save 10%)',
      multiplier: 2,
      discountExtraPercent: 10,
    },
    {
      id: 'course-3',
      label: '3-Pack Full Course (Save 15%)',
      multiplier: 3,
      discountExtraPercent: 15,
    },
  ];
}

export function getVariantPrice(basePrice: number, variant: ProductVariant): number {
  const raw = basePrice * variant.multiplier;
  return Math.round(raw * (1 - variant.discountExtraPercent / 100));
}

export function getCityDeliveryEstimate(city: string): string {
  const match = PAKISTAN_CITIES.find(
    (c) => c.name.toLowerCase() === city.trim().toLowerCase()
  );
  return match ? match.etaDays : '2–4 working days';
}

const DEFAULT_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    author: 'Haji Muhammad Akram',
    city: 'Lahore',
    rating: 5,
    date: '14 Nov 2026',
    verified: true,
    comment:
      'Authentic Unani preparation just like traditional Matabs. Packaging was discreet and delivery reached Lahore the next day.',
  },
  {
    id: 'rev-2',
    author: 'Sadia Farooq',
    city: 'Islamabad',
    rating: 5,
    date: '09 Nov 2026',
    verified: true,
    comment:
      'Ordered for my parents after consulting the Hakeem on WhatsApp. Pure quality with zero harsh side effects.',
  },
  {
    id: 'rev-3',
    author: 'Kamran Qureshi',
    city: 'Karachi',
    rating: 4,
    date: '02 Nov 2026',
    verified: true,
    comment:
      'Very fresh batch and sealed properly. Saw steady improvement within two weeks of regular dosage.',
  },
];

export function getProductReviews(_productId: string): ProductReview[] {
  return DEFAULT_REVIEWS;
}

export function getPaymentMethodLabel(method: OrderRecord['paymentMethod']): string {
  switch (method) {
    case 'cod':
      return 'Cash on Delivery (COD)';
    case 'wallet':
      return 'JazzCash / EasyPaisa';
    case 'bank':
      return 'Bank Transfer (IBAN)';
    case 'card':
      return 'VISA / Mastercard';
    default:
      return 'Cash on Delivery';
  }
}

export function getOrderPaymentStatus(
  order: Pick<OrderRecord, 'paymentMethod' | 'paymentStatus'>
): 'Paid' | 'Pending' {
  if (order.paymentStatus === 'Paid' || order.paymentStatus === 'Pending') {
    return order.paymentStatus;
  }
  return order.paymentMethod === 'card' ? 'Paid' : 'Pending';
}

export function getDefaultTrackingLocation(
  status: OrderRecord['status'],
  city: string
): string {
  const safeCity = city?.trim() || 'your city';
  switch (status) {
    case 'Order Placed':
      return 'Received at Karar Matab Dispensary, Lahore';
    case 'Hakeem Verified & Packed':
      return 'Hakeem Quality Checked & Sealed at Karar Matab Pharmacy';
    case 'Dispatched via Courier':
      return `In Transit to ${safeCity} Distribution Hub`;
    case 'Delivered':
      return `Delivered to Customer in ${safeCity}`;
    default:
      return 'Karar Matab Dispensary, Lahore';
  }
}
