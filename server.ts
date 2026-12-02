import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  CATEGORIES,
  PRODUCTS,
  CUSTOM_BASKET_PRESETS,
  UPCOMING_FORMULATIONS,
  BLOG_ARTICLES,
  DEFAULT_HERO_SLIDES,
  DEFAULT_STORE_SETTINGS,
  getCityDeliveryEstimate,
  getDefaultTrackingLocation,
} from './src/data/catalog.ts';
import type {
  BlogArticle,
  CategoryId,
  ConsultationRecord,
  CustomBasketPreset,
  HeroSlide,
  NewsletterSubscriber,
  OrderRecord,
  Product,
  ProductReview,
  StoreSettings,
  VisualStyle,
} from './src/data/catalog.ts';

interface AdminCredential {
  salt: string;
  hash: string;
}

interface PersistedStore {
  adminCredential: AdminCredential | null;
  products: Product[];
  categories: { id: Exclude<CategoryId, 'all'>; name: string }[];
  presets: CustomBasketPreset[];
  upcoming: { id: string; name: string; visual: VisualStyle }[];
  blogArticles: BlogArticle[];
  heroSlides: HeroSlide[];
  settings: StoreSettings;
  reviews: Record<string, ProductReview[]>;
  orders: OrderRecord[];
  consultations: ConsultationRecord[];
  newsletter: NewsletterSubscriber[];
}

const IS_VERCEL = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
const REPO_STORE_PATH = path.resolve(process.cwd(), 'data', 'store.json');
const DATA_DIR = IS_VERCEL
  ? path.resolve('/tmp', 'karar-matab-data')
  : path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

const VALID_VISUALS: VisualStyle[] = [
  'qurs',
  'majoon',
  'jawarish',
  'oil',
  'tonic',
  'husk',
  'pouch-dark',
  'pouch-sage',
  'pouch-kraft',
  'pouch-ochre',
  'shilajit',
  'basket-gut',
  'basket-immunity',
  'basket-vitality',
];

const VALID_CATEGORIES: Exclude<CategoryId, 'all'>[] = [
  'piles-gut',
  'joint-pain',
  'mens-vitality',
  'immunity-stamina',
  'raw-herbs',
  'herbal-oils',
];

const VALID_ORDER_STATUSES: OrderRecord['status'][] = [
  'Order Placed',
  'Hakeem Verified & Packed',
  'Dispatched via Courier',
  'Delivered',
];

function createDefaultStore(): PersistedStore {
  return {
    adminCredential: null,
    products: PRODUCTS,
    categories: CATEGORIES,
    presets: CUSTOM_BASKET_PRESETS,
    upcoming: UPCOMING_FORMULATIONS,
    blogArticles: BLOG_ARTICLES,
    heroSlides: DEFAULT_HERO_SLIDES,
    settings: DEFAULT_STORE_SETTINGS,
    reviews: {},
    orders: [],
    consultations: [],
    newsletter: [],
  };
}

function loadStore(): PersistedStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    if (IS_VERCEL && fs.existsSync(REPO_STORE_PATH)) {
      try {
        fs.copyFileSync(REPO_STORE_PATH, STORE_PATH);
      } catch {
        // fall through to defaults
      }
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial = createDefaultStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const defaults = createDefaultStore();
    return {
      adminCredential: parsed.adminCredential ?? null,
      products: Array.isArray(parsed.products) ? parsed.products : defaults.products,
      categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
      presets: Array.isArray(parsed.presets) ? parsed.presets : defaults.presets,
      upcoming: Array.isArray(parsed.upcoming) ? parsed.upcoming : defaults.upcoming,
      blogArticles: Array.isArray(parsed.blogArticles) ? parsed.blogArticles : defaults.blogArticles,
      heroSlides: Array.isArray(parsed.heroSlides) ? parsed.heroSlides : defaults.heroSlides,
      settings: parsed.settings ? { ...defaults.settings, ...parsed.settings } : defaults.settings,
      reviews: parsed.reviews && typeof parsed.reviews === 'object' ? parsed.reviews : {},
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      consultations: Array.isArray(parsed.consultations) ? parsed.consultations : [],
      newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
    };
  } catch {
    const fallback = createDefaultStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function saveStore(store: PersistedStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store: PersistedStore = loadStore();

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function hashPasswordWithSalt(password: string, saltHex?: string): AdminCredential {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyScryptPassword(password: string, cred: AdminCredential): boolean {
  const derived = crypto.scryptSync(password, cred.salt, 64);
  const storedBuf = Buffer.from(cred.hash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function verifyEnvPasscode(submitted: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(submitted).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function verifyAdminPassword(submitted: string): boolean {
  const envPass = getEnvPasscode();
  if (envPass) {
    return verifyEnvPasscode(submitted, envPass);
  }
  if (store.adminCredential) {
    return verifyScryptPassword(submitted, store.adminCredential);
  }
  return false;
}

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET) {
    return process.env.SESSION_SECRET;
  }
  const envPass = getEnvPasscode();
  if (IS_VERCEL && envPass) {
    return crypto.createHmac('sha256', 'karar-matab-vercel-session').update(envPass).digest('hex');
  }
  if (IS_VERCEL && store.adminCredential?.salt) {
    return crypto
      .createHmac('sha256', 'karar-matab-vercel-session')
      .update(`${store.adminCredential.salt}:${store.adminCredential.hash}`)
      .digest('hex');
  }
  return EPHEMERAL_FALLBACK_SECRET;
}

function issueSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice('Bearer '.length).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Unauthorized. Admin sign-in required.' });
    return;
  }
  next();
}

// Simple rate limiter for login attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 15) {
    return false;
  }
  entry.count += 1;
  return true;
}

function sanitizeImageUrl(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function sanitizeText(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function buildPublicStorefront() {
  return {
    products: store.products,
    categories: store.categories,
    presets: store.presets,
    upcoming: store.upcoming,
    blogArticles: store.blogArticles,
    heroSlides: store.heroSlides,
    settings: store.settings,
    reviews: store.reviews,
  };
}

async function createExpressApp(): Promise<express.Express> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Health Check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public Admin Gateway Status (never exposes secrets)
  app.get('/api/admin/status', (req, res) => {
    const envPass = getEnvPasscode();
    const requiresSetup = !envPass && !store.adminCredential;
    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifySessionToken(token));
    res.json({
      requiresSetup,
      usingEnvPasscode: Boolean(envPass),
      authenticated,
      gateEnabled: store.settings.gateEnabled,
      strictPrivateStorefront: store.settings.strictPrivateStorefront,
    });
  });

  // First-run one-time admin password setup (locked once claimed or env set)
  app.post('/api/admin/setup', (req, res) => {
    const envPass = getEnvPasscode();
    if (envPass || store.adminCredential) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 4 and 128 characters.' });
      return;
    }
    store.adminCredential = hashPasswordWithSalt(password);
    saveStore(store);
    const token = issueSessionToken();
    res.status(201).json({ token });
  });

  // Admin Login
  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }
    const envPass = getEnvPasscode();
    if (!envPass && !store.adminCredential) {
      res.status(400).json({ error: 'Admin password not initialized yet.', requiresSetup: true });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password || !verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    const token = issueSessionToken();
    res.json({ token });
  });

  // Public Storefront Data
  app.get('/api/storefront', (req, res) => {
    const token = extractBearerToken(req);
    const isAdmin = Boolean(token && verifySessionToken(token));
    if (store.settings.strictPrivateStorefront && !isAdmin) {
      res.json({
        locked: true,
        settings: {
          brandName: store.settings.brandName,
          gateEnabled: store.settings.gateEnabled,
          strictPrivateStorefront: store.settings.strictPrivateStorefront,
        },
      });
      return;
    }
    res.json({
      locked: false,
      ...buildPublicStorefront(),
    });
  });

  // Public Order Creation
  app.post('/api/orders', (req, res) => {
    const customerName = sanitizeText(req.body?.customerName, 120);
    const phone = sanitizeText(req.body?.phone, 40);
    const email = sanitizeText(req.body?.email, 120);
    const city = sanitizeText(req.body?.city, 80);
    const postalCode = sanitizeText(req.body?.postalCode, 20);
    const address = sanitizeText(req.body?.address, 400);
    const notes = sanitizeText(req.body?.notes, 300);
    const deliveryMethod = req.body?.deliveryMethod === 'express' ? 'express' : 'standard';
    const paymentMethod = ['cod', 'wallet', 'bank', 'card'].includes(req.body?.paymentMethod)
      ? (req.body.paymentMethod as OrderRecord['paymentMethod'])
      : 'cod';
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (!customerName || !phone || !city || !address || rawItems.length === 0) {
      res.status(400).json({ error: 'Please provide complete contact, address, and cart items.' });
      return;
    }

    const sanitizedItems: OrderRecord['items'] = [];
    for (const item of rawItems.slice(0, 50)) {
      const id = sanitizeText(item?.id, 120);
      const name = sanitizeText(item?.name, 160);
      const price = Number(item?.price);
      const quantity = Math.floor(Number(item?.quantity));
      const visual = VALID_VISUALS.includes(item?.visual) ? (item.visual as VisualStyle) : 'majoon';
      const subtitle = sanitizeText(item?.subtitle, 120);
      if (!id || !name || !Number.isFinite(price) || price <= 0 || !Number.isFinite(quantity) || quantity <= 0) {
        continue;
      }
      sanitizedItems.push({
        id,
        name,
        price: Math.round(price),
        quantity: Math.min(quantity, 99),
        visual,
        subtitle: subtitle || undefined,
      });
    }

    if (sanitizedItems.length === 0) {
      res.status(400).json({ error: 'No valid cart items supplied.' });
      return;
    }

    const subtotal = sanitizedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const discountAmount = Math.max(0, Math.min(subtotal, Math.round(Number(req.body?.discountAmount) || 0)));
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const deliveryFee =
      deliveryMethod === 'express'
        ? store.settings.expressDeliveryFee
        : afterDiscount >= store.settings.freeDeliveryThreshold
          ? 0
          : store.settings.standardDeliveryFee;

    const paymentConfirmed = Boolean(req.body?.paymentConfirmed);
    const paymentStatus: 'Paid' | 'Pending' =
      paymentMethod === 'card' || paymentConfirmed ? 'Paid' : 'Pending';
    const orderRef = `KM-${Math.floor(1040 + Math.random() * 8900)}`;
    const newOrder: OrderRecord = {
      orderRef,
      createdAt: new Date().toLocaleDateString('en-PK', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: 'Order Placed',
      customerName,
      phone,
      email: email || undefined,
      city,
      postalCode: postalCode || undefined,
      address,
      deliveryMethod,
      paymentMethod,
      paymentStatus,
      trackingLocation: getDefaultTrackingLocation('Order Placed', city),
      trackingUpdatedAt: new Date().toISOString(),
      notes: notes || undefined,
      items: sanitizedItems,
      subtotal,
      discountAmount,
      deliveryFee,
      total: afterDiscount + deliveryFee,
      estimatedDelivery:
        deliveryMethod === 'express'
          ? 'Next working day (Priority Express)'
          : getCityDeliveryEstimate(city),
    };

    store.orders.unshift(newOrder);
    saveStore(store);
    res.status(201).json(newOrder);
  });

  // Public Order Lookup by exact OrderRef + phone
  app.get('/api/orders/lookup', (req, res) => {
    const orderRef = sanitizeText(req.query.orderRef, 40).toUpperCase();
    const phone = sanitizeText(req.query.phone, 30).replace(/\D/g, '');
    if (!orderRef || phone.length < 4) {
      res.status(400).json({ error: 'Enter both Order Reference and phone number.' });
      return;
    }
    const found = store.orders.find((o) => {
      const storedDigits = o.phone.replace(/\D/g, '');
      return (
        o.orderRef.toUpperCase() === orderRef &&
        (storedDigits === phone || storedDigits.endsWith(phone.slice(-4)))
      );
    });
    if (!found) {
      res.status(404).json({ error: 'Order not found for those details.' });
      return;
    }
    res.json(found);
  });

  // Public Hakeem Consultation Submission
  app.post('/api/consultations', (req, res) => {
    const name = sanitizeText(req.body?.name, 100);
    const phone = sanitizeText(req.body?.phone, 40);
    const concern = sanitizeText(req.body?.concern, 80);
    const notes = sanitizeText(req.body?.notes, 1000);
    if (!name || !phone) {
      res.status(400).json({ error: 'Name and WhatsApp/Phone are required.' });
      return;
    }
    const record: ConsultationRecord = {
      id: `CON-${Date.now()}`,
      name,
      phone,
      concern: concern || 'piles-gut',
      notes,
      createdAt: new Date().toLocaleString('en-PK'),
      status: 'Pending',
    };
    store.consultations.unshift(record);
    saveStore(store);
    res.status(201).json(record);
  });

  // Public Newsletter Subscription
  app.post('/api/newsletter', (req, res) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Valid email address is required.' });
      return;
    }
    if (!store.newsletter.some((n) => n.email === email)) {
      store.newsletter.unshift({
        email,
        subscribedAt: new Date().toLocaleDateString('en-PK', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      });
      saveStore(store);
    }
    res.status(201).json({ ok: true });
  });

  // Public Product Review Submission
  app.post('/api/reviews', (req, res) => {
    const productId = sanitizeText(req.body?.productId, 120);
    const author = sanitizeText(req.body?.author, 80);
    const city = sanitizeText(req.body?.city, 60) || 'Pakistan';
    const comment = sanitizeText(req.body?.comment, 800);
    const rating = Math.min(5, Math.max(1, Math.round(Number(req.body?.rating) || 5)));

    if (!productId || !author || !comment) {
      res.status(400).json({ error: 'Author and comment are required.' });
      return;
    }

    const review: ProductReview = {
      id: `rev-${Date.now()}`,
      author,
      city,
      rating,
      date: new Date().toLocaleDateString('en-PK', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      verified: true,
      comment,
    };

    const existing = store.reviews[productId] || [];
    store.reviews[productId] = [review, ...existing];
    saveStore(store);
    res.status(201).json(review);
  });

  /* ---------------- PROTECTED ADMIN BACKEND ROUTES ---------------- */

  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    res.json({
      storefront: buildPublicStorefront(),
      orders: store.orders,
      consultations: store.consultations,
      newsletter: store.newsletter,
      usingEnvPasscode: Boolean(getEnvPasscode()),
    });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const name = sanitizeText(req.body?.name, 140);
    const subtitle = sanitizeText(req.body?.subtitle, 200);
    const category = VALID_CATEGORIES.includes(req.body?.category)
      ? (req.body.category as Exclude<CategoryId, 'all'>)
      : 'piles-gut';
    const catObj = store.categories.find((c) => c.id === category);
    const price = Math.round(Number(req.body?.price));
    const originalPrice = req.body?.originalPrice ? Math.round(Number(req.body.originalPrice)) : undefined;
    const packSize = sanitizeText(req.body?.packSize, 60) || 'Standard Pack';
    const visual = VALID_VISUALS.includes(req.body?.visual) ? (req.body.visual as VisualStyle) : 'majoon';
    const customImage = sanitizeImageUrl(req.body?.customImage);
    const section = ['bundle', 'bulk', 'refill', 'bestseller'].includes(req.body?.section)
      ? (req.body.section as Product['section'])
      : undefined;
    const benefits = sanitizeText(req.body?.benefits, 800);
    const dosage = sanitizeText(req.body?.dosage, 400);
    const ingredients = Array.isArray(req.body?.ingredients)
      ? req.body.ingredients.map((i: unknown) => sanitizeText(i, 80)).filter(Boolean)
      : sanitizeText(req.body?.ingredientsText, 400)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    if (!name || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Valid product name and positive price are required.' });
      return;
    }

    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const id = `${slugBase || 'remedy'}-${Date.now().toString(36)}`;
    const discountPercent =
      originalPrice && originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : undefined;

    const created: Product = {
      id,
      name,
      subtitle: subtitle || 'Authentic Unani herbal formulation',
      category,
      categoryLabel: catObj?.name || 'Herbal Remedies',
      price,
      originalPrice: originalPrice && originalPrice > price ? originalPrice : undefined,
      discountPercent,
      rating: 4.9,
      soldCount: 0,
      packSize,
      visual,
      customImage,
      section,
      benefits: benefits || 'Classical Unani formulation prepared with pure Jari Bootiyan.',
      ingredients: ingredients.length > 0 ? ingredients : ['Pure Unani Botanicals'],
      dosage: dosage || 'Use as directed by Hakeem.',
    };

    store.products.unshift(created);
    saveStore(store);
    res.status(201).json(created);
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 120);
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const current = store.products[idx];
    const name = sanitizeText(req.body?.name, 140) || current.name;
    const subtitle = sanitizeText(req.body?.subtitle, 200) || current.subtitle;
    const category = VALID_CATEGORIES.includes(req.body?.category)
      ? (req.body.category as Exclude<CategoryId, 'all'>)
      : current.category;
    const catObj = store.categories.find((c) => c.id === category);
    const price = req.body?.price !== undefined ? Math.round(Number(req.body.price)) : current.price;
    const originalPrice =
      req.body?.originalPrice !== undefined
        ? req.body.originalPrice
          ? Math.round(Number(req.body.originalPrice))
          : undefined
        : current.originalPrice;

    if (!Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Price must be a positive number.' });
      return;
    }

    const discountPercent =
      originalPrice && originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : undefined;

    const visual = VALID_VISUALS.includes(req.body?.visual)
      ? (req.body.visual as VisualStyle)
      : current.visual;
    const customImage =
      req.body?.customImage !== undefined ? sanitizeImageUrl(req.body.customImage) : current.customImage;
    const section =
      req.body?.section !== undefined
        ? ['bundle', 'bulk', 'refill', 'bestseller'].includes(req.body.section)
          ? (req.body.section as Product['section'])
          : undefined
        : current.section;

    const ingredients = Array.isArray(req.body?.ingredients)
      ? req.body.ingredients.map((i: unknown) => sanitizeText(i, 80)).filter(Boolean)
      : typeof req.body?.ingredientsText === 'string'
        ? req.body.ingredientsText
            .split(',')
            .map((s: string) => s.trim())
            .filter(Boolean)
        : current.ingredients;

    const updated: Product = {
      ...current,
      name,
      subtitle,
      category,
      categoryLabel: catObj?.name || current.categoryLabel,
      price,
      originalPrice: originalPrice && originalPrice > price ? originalPrice : undefined,
      discountPercent,
      packSize: sanitizeText(req.body?.packSize, 60) || current.packSize,
      visual,
      customImage,
      section,
      benefits: sanitizeText(req.body?.benefits, 800) || current.benefits,
      dosage: sanitizeText(req.body?.dosage, 400) || current.dosage,
      ingredients: ingredients.length > 0 ? ingredients : current.ingredients,
    };

    store.products[idx] = updated;
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 120);
    const before = store.products.length;
    store.products = store.products.filter((p) => p.id !== id);
    if (store.products.length === before) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  app.put('/api/admin/hero', requireAdmin, (req, res) => {
    const slides = Array.isArray(req.body?.heroSlides) ? req.body.heroSlides : [];
    const cleaned: HeroSlide[] = slides
      .slice(0, 6)
      .map((s: Record<string, unknown>, idx: number) => ({
        id: sanitizeText(s?.id, 40) || `slide-${idx + 1}`,
        title: sanitizeText(s?.title, 120) || 'Pure Hikmat,\nProven Relief',
        badgeTop: sanitizeText(s?.badgeTop, 20) || 'Flat',
        badgeMain: sanitizeText(s?.badgeMain, 20) || '25%',
        badgeBottom: sanitizeText(s?.badgeBottom, 20) || 'Off',
        primaryCta: sanitizeText(s?.primaryCta, 50) || 'Shop Herbal Deals',
        secondaryCta: sanitizeText(s?.secondaryCta, 50) || 'Book Your Remedy Session',
      }));
    if (cleaned.length === 0) {
      res.status(400).json({ error: 'At least one hero slide is required.' });
      return;
    }
    store.heroSlides = cleaned;
    saveStore(store);
    res.json(store.heroSlides);
  });

  app.put('/api/admin/presets', requireAdmin, (req, res) => {
    const presets = Array.isArray(req.body?.presets) ? req.body.presets : [];
    const cleaned: CustomBasketPreset[] = presets
      .slice(0, 6)
      .map((p: Record<string, unknown>, idx: number) => ({
        id: sanitizeText(p?.id, 60) || `preset-${idx + 1}`,
        name: sanitizeText(p?.name, 120) || 'Custom Herbal Basket',
        price: Math.max(100, Math.round(Number(p?.price) || 2499)),
        visual: VALID_VISUALS.includes(p?.visual as VisualStyle)
          ? (p.visual as VisualStyle)
          : 'basket-gut',
        defaultProductIds: Array.isArray(p?.defaultProductIds)
          ? p.defaultProductIds.map((id) => sanitizeText(id, 120)).filter(Boolean)
          : [],
      }));
    if (cleaned.length === 0) {
      res.status(400).json({ error: 'At least one basket preset is required.' });
      return;
    }
    store.presets = cleaned;
    saveStore(store);
    res.json(store.presets);
  });

  app.put('/api/admin/upcoming', requireAdmin, (req, res) => {
    const upcoming = Array.isArray(req.body?.upcoming) ? req.body.upcoming : [];
    const cleaned = upcoming.slice(0, 6).map((u: Record<string, unknown>, idx: number) => ({
      id: sanitizeText(u?.id, 60) || `upcoming-${idx + 1}`,
      name: sanitizeText(u?.name, 120) || 'New Unani Formulation',
      visual: VALID_VISUALS.includes(u?.visual as VisualStyle) ? (u.visual as VisualStyle) : 'majoon',
    }));
    store.upcoming = cleaned;
    saveStore(store);
    res.json(store.upcoming);
  });

  app.put('/api/admin/blog', requireAdmin, (req, res) => {
    const articles = Array.isArray(req.body?.blogArticles) ? req.body.blogArticles : [];
    const cleaned: BlogArticle[] = articles
      .slice(0, 20)
      .map((a: Record<string, unknown>, idx: number) => ({
        id: sanitizeText(a?.id, 80) || `article-${idx + 1}`,
        title: sanitizeText(a?.title, 180) || 'Unani Hikmat Guide',
        category: sanitizeText(a?.category, 60) || 'Hikmat',
        readTime: sanitizeText(a?.readTime, 30) || '3 min read',
        body: Array.isArray(a?.body)
          ? a.body.map((p) => sanitizeText(p, 2000)).filter(Boolean)
          : [sanitizeText(a?.body, 2000)].filter(Boolean),
        recommendedProductId: sanitizeText(a?.recommendedProductId, 120) || (store.products[0]?.id ?? ''),
      }));
    store.blogArticles = cleaned;
    saveStore(store);
    res.json(store.blogArticles);
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body || {};
    const updated: StoreSettings = {
      brandName: sanitizeText(body.brandName, 80) || store.settings.brandName,
      announcementText: sanitizeText(body.announcementText, 180) || store.settings.announcementText,
      freeDeliveryThreshold:
        body.freeDeliveryThreshold !== undefined
          ? Math.max(0, Math.round(Number(body.freeDeliveryThreshold) || 0))
          : store.settings.freeDeliveryThreshold,
      standardDeliveryFee:
        body.standardDeliveryFee !== undefined
          ? Math.max(0, Math.round(Number(body.standardDeliveryFee) || 0))
          : store.settings.standardDeliveryFee,
      expressDeliveryFee:
        body.expressDeliveryFee !== undefined
          ? Math.max(0, Math.round(Number(body.expressDeliveryFee) || 0))
          : store.settings.expressDeliveryFee,
      whatsappPhone: sanitizeText(body.whatsappPhone, 40) || store.settings.whatsappPhone,
      gateEnabled:
        typeof body.gateEnabled === 'boolean' ? body.gateEnabled : store.settings.gateEnabled,
      strictPrivateStorefront:
        typeof body.strictPrivateStorefront === 'boolean'
          ? body.strictPrivateStorefront
          : store.settings.strictPrivateStorefront,
    };
    store.settings = updated;
    saveStore(store);
    res.json(store.settings);
  });

  app.patch('/api/admin/orders/:orderRef', requireAdmin, (req, res) => {
    const orderRef = sanitizeText(req.params.orderRef, 40);
    const order = store.orders.find((o) => o.orderRef === orderRef);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const rawStatus = req.body?.status as OrderRecord['status'] | undefined;
    const rawPaymentStatus = req.body?.paymentStatus as 'Paid' | 'Pending' | undefined;
    const hasTrackingLocation = typeof req.body?.trackingLocation === 'string';
    const nextTrackingLocation = hasTrackingLocation
      ? sanitizeText(req.body.trackingLocation, 160)
      : '';

    if (rawStatus !== undefined && !VALID_ORDER_STATUSES.includes(rawStatus)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    if (
      rawPaymentStatus !== undefined &&
      rawPaymentStatus !== 'Paid' &&
      rawPaymentStatus !== 'Pending'
    ) {
      res.status(400).json({ error: 'Invalid payment status.' });
      return;
    }
    if (
      rawStatus === undefined &&
      rawPaymentStatus === undefined &&
      !hasTrackingLocation
    ) {
      res.status(400).json({ error: 'No valid order updates provided.' });
      return;
    }

    if (rawStatus !== undefined) {
      order.status = rawStatus;
      if (!hasTrackingLocation) {
        order.trackingLocation = getDefaultTrackingLocation(rawStatus, order.city);
      }
    }
    if (hasTrackingLocation) {
      order.trackingLocation =
        nextTrackingLocation || getDefaultTrackingLocation(order.status, order.city);
    }
    if (rawPaymentStatus !== undefined) {
      order.paymentStatus = rawPaymentStatus;
    }
    order.trackingUpdatedAt = new Date().toISOString();

    saveStore(store);
    res.json({ order });
  });

  app.patch('/api/admin/consultations/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 60);
    const status = req.body?.status === 'Reviewed' ? 'Reviewed' : 'Pending';
    const rec = store.consultations.find((c) => c.id === id);
    if (!rec) {
      res.status(404).json({ error: 'Consultation not found.' });
      return;
    }
    rec.status = status;
    saveStore(store);
    res.json({ consultation: rec });
  });

  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    if (getEnvPasscode()) {
      res.status(400).json({
        error: 'Password is managed via ADMIN_PASSCODE environment secret. Update it in Secrets.',
      });
      return;
    }
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword.trim() : '';
    if (store.adminCredential && (!currentPassword || !verifyAdminPassword(currentPassword))) {
      res.status(401).json({ error: 'Current admin password is incorrect.' });
      return;
    }
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';
    if (newPassword.length < 4 || newPassword.length > 128) {
      res.status(400).json({ error: 'Password must be between 4 and 128 characters.' });
      return;
    }
    store.adminCredential = hashPasswordWithSalt(newPassword);
    saveStore(store);
    res.json({ ok: true });
  });

  return app;
}

let appInstancePromise: Promise<express.Express> | null = null;

export function getApp(): Promise<express.Express> {
  if (!appInstancePromise) {
    appInstancePromise = createExpressApp();
  }
  return appInstancePromise;
}

async function startServer() {
  const app = await getApp();

  // Mount Vite middleware in dev or serve dist/ in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Karar Matab server running on http://0.0.0.0:${port}`);
  });
}

if (!IS_VERCEL) {
  startServer();
}
