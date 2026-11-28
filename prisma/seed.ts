/**
 * Database seed — E-Commerce Order Management Platform
 *
 * Idempotent: every write is an upsert keyed on a stable unique column, so
 * this can be re-run any number of times without duplicate-key errors.
 *
 *   npm run seed
 */
import { PrismaClient, OrderStatusType } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

// ---------------------------------------------------------------------------
// Env loading (mirrors prisma.config.ts so the script runs standalone)
// ---------------------------------------------------------------------------
for (const file of ['.env.local', '.env']) {
  const full = path.resolve(process.cwd(), file);
  if (!fs.existsSync(full)) continue;
  for (const line of fs.readFileSync(full, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (!process.env[k]) process.env[k] = v;
  }
}

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL || '';
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

// ---------------------------------------------------------------------------
// Stable IDs — categories, brands and warehouses have no unique name
// constraint, so fixed UUIDs are what make re-running this safe.
// ---------------------------------------------------------------------------
const CAT = {
  APPAREL: '11111111-0000-4000-8000-000000000001',
  FOOTWEAR: '11111111-0000-4000-8000-000000000002',
  ACCESSORIES: '11111111-0000-4000-8000-000000000003',
  OUTERWEAR: '11111111-0000-4000-8000-000000000004',
  OBJECTS: '11111111-0000-4000-8000-000000000005',
} as const;

const BRAND = {
  HELLOHELLO: '22222222-0000-4000-8000-000000000001',
  PORTO: '22222222-0000-4000-8000-000000000002',
  OSAKA: '22222222-0000-4000-8000-000000000003',
  BERLIN: '22222222-0000-4000-8000-000000000004',
} as const;

const WAREHOUSE = {
  PORTO: '33333333-0000-4000-8000-000000000001',
  BERLIN: '33333333-0000-4000-8000-000000000002',
  OSAKA: '33333333-0000-4000-8000-000000000003',
} as const;

type SeedProduct = {
  sku: string;
  specimenNo: string;
  name: string;
  price: number;
  originalPrice?: number;
  categoryId: string;
  brandId: string;
  description: string;
  details: string[];
  images: string[];
  stockQty: number;
  sizes?: string[];
  colors?: { name: string; hex: string }[];
  isFeatured?: boolean;
  isNew?: boolean;
  isSale?: boolean;
  heroSpan?: string;
};

const PRODUCTS: SeedProduct[] = [
  {
    sku: 'hh-01',
    specimenNo: 'Specimen No. HH01',
    name: 'HEAVYWEIGHT OVERSIZED HOODIE',
    price: 195,
    categoryId: CAT.APPAREL,
    brandId: BRAND.PORTO,
    description:
      'Constructed from 480GSM loopback cotton jersey. Engineered with drop shoulders and a double-layered rigid hood. Built for extreme winters or indifferent social settings.',
    details: [
      '480GSM 100% Organic Loopback Cotton',
      'Preshrunk with garment dye finish',
      'Ribbed hem and cuffs with thumb insertion',
      'Crafted in Porto, Portugal',
    ],
    images: ['/images/products/hh-01-1.jpg', '/images/products/hh-01-2.jpg'],
    stockQty: 25,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Ink Black', hex: '#161412' },
      { name: 'Bone White', hex: '#EFE7DC' },
      { name: 'Signal Red', hex: '#F0301A' },
    ],
    isFeatured: true,
    isNew: true,
    heroSpan: 'half',
  },
  {
    sku: 'hh-02',
    specimenNo: 'Specimen No. HH02',
    name: 'TACTICAL STRUCTURED TOTE',
    price: 240,
    categoryId: CAT.ACCESSORIES,
    brandId: BRAND.HELLOHELLO,
    description:
      'Ballistic Cordura nylon tote with modular webbing and custom anodized aluminum hardware. Waterproof interior lining designed to transport prototypes or daily paraphernalia.',
    details: [
      '1000D Cordura Ballistic Nylon',
      'Anodized Matte Aluminum Buckles',
      'Internal 16" Padded Laptop Sleeve',
      'Waterproof YKK AquaGuard Zippers',
    ],
    images: ['/images/products/hh-02-1.jpg', '/images/products/hh-02-2.jpg'],
    stockQty: 9,
    colors: [
      { name: 'Obsidian', hex: '#161412' },
      { name: 'Cement', hex: '#8C857B' },
    ],
    isFeatured: true,
    heroSpan: 'half',
  },
  {
    sku: 'hh-03',
    specimenNo: 'Specimen No. HH03',
    name: 'MONOLITH DERBY BOOT',
    price: 380,
    categoryId: CAT.FOOTWEAR,
    brandId: BRAND.HELLOHELLO,
    description:
      'Full-grain calfskin leather derby featuring an exaggerated lug sole. Hand-welted structure providing aggressive traction with minimal aesthetic compromise.',
    details: [
      'Vegetable-Tanned Italian Calfskin',
      'Vibram Extreme Rubber Outsole',
      'Goodyear Welt Construction',
      'Includes spare Signal Red waxed laces',
    ],
    images: ['/images/products/hh-03-1.jpg', '/images/products/hh-03-2.jpg'],
    stockQty: 8,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    colors: [{ name: 'Deep Ink', hex: '#161412' }],
    isFeatured: true,
    isNew: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-04',
    specimenNo: 'Specimen No. HH04',
    name: 'MODULAR RIGID PARKA',
    price: 520,
    originalPrice: 650,
    categoryId: CAT.OUTERWEAR,
    brandId: BRAND.HELLOHELLO,
    description:
      '3-layer laminated shell fabric engineered for windproofing and torrential resistance. Features magnetic neck closure and storm hood.',
    details: [
      '3L Waterproof Breathable Nylon Shell',
      'Fidlock Magnetic Fasteners',
      'Seam-Sealed Internal Construction',
      'Temperature range: -10°C to +15°C',
    ],
    images: ['/images/products/hh-04-1.jpg', '/images/products/hh-04-2.jpg'],
    stockQty: 4,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'Concrete', hex: '#A39B8F' },
      { name: 'Pitch Black', hex: '#0A0A0A' },
    ],
    isFeatured: true,
    isSale: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-05',
    specimenNo: 'Specimen No. HH05',
    name: 'RAW EDGE CARGO TROUSER',
    price: 210,
    categoryId: CAT.APPAREL,
    brandId: BRAND.OSAKA,
    description:
      'High-density cotton twill trousers with 6 ergonomic utility pockets and articulated knee darts. Unfinished raw hem detailing.',
    details: [
      '100% High-Density Cotton Twill',
      'YKK Heavy-Duty Metal Zippers',
      'Adjustable Waist Tabs & Hem Drawstrings',
      'Made in Japan',
    ],
    images: ['/images/products/hh-05-1.jpg', '/images/products/hh-05-2.jpg'],
    stockQty: 19,
    sizes: ['28', '30', '32', '34', '36'],
    colors: [
      { name: 'Black Ink', hex: '#161412' },
      { name: 'Signal Red', hex: '#F0301A' },
    ],
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-06',
    specimenNo: 'Specimen No. HH06',
    name: 'INDUSTRIAL CERAMIC VESSEL',
    price: 120,
    categoryId: CAT.OBJECTS,
    brandId: BRAND.BERLIN,
    description:
      'Hand-cast matte porcelain object. Designed as a brutalist table centerpiece or functional vessel. Finished with raw mineral slip.',
    details: [
      'High-fired Matte Porcelain',
      'Raw Mineral Slip Exterior',
      'Volume: 1.2 Liters',
      'Dimensions: 22cm x 18cm x 18cm',
    ],
    images: ['/images/products/hh-06-1.jpg', '/images/products/hh-06-2.jpg'],
    stockQty: 7,
    colors: [{ name: 'Raw Bone', hex: '#EFE7DC' }],
    isFeatured: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-07',
    specimenNo: 'Specimen No. HH07',
    name: 'MONO ARCHITECTURAL SUNGLASSES',
    price: 165,
    categoryId: CAT.ACCESSORIES,
    brandId: BRAND.OSAKA,
    description:
      'Thick 8mm Japanese acetate frame with flat 100% UV protection lenses. Beveled edges with laser-engraved specimen branding.',
    details: [
      '8mm Custom Takiron Japanese Acetate',
      'Carl Zeiss Vision Lenses (Category 3)',
      '7-Barrel Stainless Steel Hinges',
      'Includes custom protective leather case',
    ],
    images: ['/images/products/hh-07-1.jpg', '/images/products/hh-07-2.jpg'],
    stockQty: 11,
    colors: [
      { name: 'Pitch Black', hex: '#0A0A0A' },
      { name: 'Transparent Ivory', hex: '#EFE7DC' },
    ],
    isFeatured: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-08',
    specimenNo: 'Specimen No. HH08',
    name: 'HEAVY GAUGE CHORE JACKET',
    price: 280,
    categoryId: CAT.OUTERWEAR,
    brandId: BRAND.OSAKA,
    description:
      '16oz Japanese selvedge duck canvas coat. Triple-stitched main seams with reinforced patch pockets and internal chest compartment.',
    details: [
      '16oz Japanese Selvedge Cotton Canvas',
      'Custom Engraved Steel Tack Buttons',
      'Reinforced Elbow Patches',
      'Unlined Interior with Bound Seams',
    ],
    images: ['/images/products/hh-08-1.jpg'],
    stockQty: 4,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Tobacco Brown', hex: '#594433' }],
    isNew: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-09',
    specimenNo: 'Specimen No. HH09',
    name: 'PADDED RUNNER V1',
    price: 290,
    categoryId: CAT.FOOTWEAR,
    brandId: BRAND.HELLOHELLO,
    description:
      'Sculpted neoprene and suede low-top sneaker. Thick padded collar with dual-density foam footbed and custom traction geometric tread.',
    details: [
      'Italian Calf Suede & Neoprene',
      'Dual-Density OrthoLite Footbed',
      'Reflective Specimen Accents',
      'Hand-finished outsole edge',
    ],
    images: ['/images/products/hh-09-1.jpg'],
    stockQty: 15,
    sizes: ['EU 41', 'EU 42', 'EU 43', 'EU 44'],
    colors: [
      { name: 'Bone & Multi', hex: '#EFE7DC' },
      { name: 'Signal Red', hex: '#F0301A' },
    ],
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-10',
    specimenNo: 'Specimen No. HH10',
    name: 'SEAMLESS MERINO ROLLNECK',
    price: 175,
    categoryId: CAT.APPAREL,
    brandId: BRAND.PORTO,
    description:
      'Spun from 100% Extra-fine 19.5 micron Australian Merino Wool. 3D WholeGarment knitted without side seams for unrestricted movement.',
    details: [
      '100% Extra-fine Merino Wool (19.5 Micron)',
      '3D WholeGarment Seamless Construction',
      'Naturally Odor-Resistant & Thermo-Regulating',
      'Dry Clean or Hand Wash Cold',
    ],
    images: ['/images/products/hh-10-1.jpg', '/images/products/hh-10-2.jpg'],
    stockQty: 10,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Deep Ink', hex: '#161412' }],
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-11',
    specimenNo: 'Specimen No. HH11',
    name: 'HEAVY METAL KEY CARABINER',
    price: 65,
    categoryId: CAT.ACCESSORIES,
    brandId: BRAND.HELLOHELLO,
    description:
      'Precision-forged locking alloy carabiner engineered for daily belt-loop carry. Spring-loaded twist-lock gate with brushed steel finish.',
    details: [
      'Forged High-Tensile Aluminum Alloy',
      'Positive Twist-Lock Safety Gate',
      'Brushed Raw Metal Finish',
      'Weight: 48g',
    ],
    images: ['/images/products/hh-11-1.jpg'],
    stockQty: 25,
    colors: [{ name: 'Raw Titanium', hex: '#8C857B' }],
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-12',
    specimenNo: 'Specimen No. HH12',
    name: 'ARCHITECTURAL STONEWARE VASE',
    price: 145,
    categoryId: CAT.OBJECTS,
    brandId: BRAND.BERLIN,
    description:
      'Wheel-thrown and slip-cast stoneware sculptural vessel finished in raw mineral sand glaze. Designed to anchor minimalist shelving and studio tables.',
    details: [
      'High-Density Mineral Stoneware Clay',
      'Unsealed Raw Matte Exterior Glaze',
      'Watertight Glazed Interior Chamber',
      'Hand-numbered Studio Edition',
    ],
    images: ['/images/products/hh-12-1.jpg', '/images/products/hh-12-2.jpg'],
    stockQty: 5,
    colors: [
      { name: 'Raw Limestone', hex: '#D8CFC2' },
      { name: 'Bone Clay', hex: '#EFE7DC' },
    ],
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-13',
    specimenNo: 'Specimen No. HH13',
    name: 'BOX-FIT HEAVY JERSEY TEE',
    price: 85,
    categoryId: CAT.APPAREL,
    brandId: BRAND.PORTO,
    description:
      '320GSM dry-hand Portuguese cotton jersey t-shirt cut with a boxy architectural block, dropped shoulders, and dense 1x1 ribbed collar.',
    details: [
      '320GSM Combed Organic Cotton Jersey',
      'Pre-shrunk Enzyme Wash',
      'Twin-Needle Reinforced Hem',
      'Made in Porto, Portugal',
    ],
    images: ['/images/products/hh-13-1.jpg', '/images/products/hh-13-2.jpg'],
    stockQty: 22,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Pitch Black', hex: '#161412' },
      { name: 'Bone White', hex: '#EFE7DC' },
    ],
    isNew: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-14',
    specimenNo: 'Specimen No. HH14',
    name: 'TACTICAL CROSSBODY SLING',
    price: 185,
    categoryId: CAT.ACCESSORIES,
    brandId: BRAND.OSAKA,
    description:
      'Compact technical utility sling engineered in ripstop Cordura with external daisy-chain webbing, quick-release snap hooks, and weatherproof front zip.',
    details: [
      'Water-Repellent 500D Cordura Nylon',
      'External Modular Webbing Strip',
      'Detachable Adjustable Crossbody Strap',
      'Internal Ripstop Organizer Pockets',
    ],
    images: ['/images/products/hh-14-1.jpg', '/images/products/hh-14-2.jpg'],
    stockQty: 12,
    colors: [{ name: 'Obsidian Olive', hex: '#161412' }],
    isNew: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-15',
    specimenNo: 'Specimen No. HH15',
    name: 'VULCANIZED CANVAS HIGH-TOP',
    price: 225,
    categoryId: CAT.FOOTWEAR,
    brandId: BRAND.HELLOHELLO,
    description:
      'Heavyweight 14oz black duck canvas high-top sneaker mounted on elevated foxing tape and a high-grip vulcanized rubber outsole.',
    details: [
      '14oz Dyed Heavy Duck Canvas Upper',
      'Reinforced Rubber Toe Cap',
      'Nickel-Plated Lace Eyelets',
      'Vulcanized High-Wall Gum Sole',
    ],
    images: ['/images/products/hh-15-1.jpg', '/images/products/hh-15-2.jpg'],
    stockQty: 14,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    colors: [{ name: 'Ink / Bone', hex: '#161412' }],
    isNew: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-16',
    specimenNo: 'Specimen No. HH16',
    name: 'CRAFTED CHELSEA LEATHER BOOT',
    price: 340,
    originalPrice: 410,
    categoryId: CAT.FOOTWEAR,
    brandId: BRAND.PORTO,
    description:
      'Whole-cut black box-calf Chelsea boot shaped on a sleek chisel last with high-density elastic side gussets and stacked leather heel.',
    details: [
      'Single-Piece Full-Grain Box Calfskin',
      'Goodyear Storm-Welted Leather Sole',
      'Woven Pull Tabs Front & Rear',
      'Hand-lasted in Northern Portugal',
    ],
    images: ['/images/products/hh-16-1.jpg', '/images/products/hh-16-2.jpg'],
    stockQty: 6,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    colors: [{ name: 'Polished Black', hex: '#0A0A0A' }],
    isSale: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-17',
    specimenNo: 'Specimen No. HH17',
    name: 'TECHNICAL FLIGHT BOMBER',
    price: 310,
    categoryId: CAT.OUTERWEAR,
    brandId: BRAND.OSAKA,
    description:
      'Water-repellent Japanese nylon twill MA-1 silhouette finished in matte rust-clay pigment with sleeve utility pocket and tonal rib trim.',
    details: [
      'High-Density Japanese Nylon Twill',
      'Two-Way Brushed Metal Front Zipper',
      'Sleeve Utility Zip Compartment',
      'Lightweight Breathable Cupro Lining',
    ],
    images: ['/images/products/hh-17-1.jpg'],
    stockQty: 9,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Rust Clay', hex: '#A45B41' }],
    isNew: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-18',
    specimenNo: 'Specimen No. HH18',
    name: 'DISTRESSED ARCHIVE MOTO JACKET',
    price: 680,
    categoryId: CAT.OUTERWEAR,
    brandId: BRAND.BERLIN,
    description:
      'Heavyweight full-grain cowhide moto jacket with hand-burnished seams, asymmetric storm zip closure, and vintage-milled nickel hardware.',
    details: [
      '1.4mm Full-Grain Drum-Dyed Cowhide',
      'Heavy-Gauge Asymmetric Brass Zippers',
      'Articulated Gusseted Shoulders',
      'Quilted Viscose Interior Lining',
    ],
    images: ['/images/products/hh-18-1.jpg', '/images/products/hh-18-2.jpg'],
    stockQty: 3,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Worn Black', hex: '#161412' }],
    isFeatured: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-19',
    specimenNo: 'Specimen No. HH19',
    name: 'ARCHITECTURAL TASK LAMP 1227',
    price: 260,
    categoryId: CAT.OBJECTS,
    brandId: BRAND.BERLIN,
    description:
      'Cantilevered studio desk lamp featuring constant-tension steel springs, spun aluminum shade, and heavy cast-iron pyramid base.',
    details: [
      'Spun Brushed Aluminum Reflector Shade',
      'Triple Constant-Tension Steel Springs',
      'Weighted Cast-Iron Base Plate',
      'Braided Textile Power Cord (2.2m)',
    ],
    images: ['/images/products/hh-19-1.jpg', '/images/products/hh-19-2.jpg'],
    stockQty: 5,
    colors: [{ name: 'Brushed Chrome', hex: '#A8A9AD' }],
    isNew: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-20',
    specimenNo: 'Specimen No. HH20',
    name: 'MATTE STONEWARE ESPRESSO SET',
    price: 95,
    categoryId: CAT.OBJECTS,
    brandId: BRAND.PORTO,
    description:
      'Four-piece studio-thrown stoneware vessel and espresso tumbler set featuring unglazed raw clay bases and speckled mineral glaze.',
    details: [
      'Set of 4 Hand-Thrown Stoneware Vessels',
      'Raw Unglazed Foot & Speckled Glaze',
      'Kiln-Fired at 1280°C',
      'Dishwasher Safe Matte Finish',
    ],
    images: ['/images/products/hh-20-1.jpg'],
    stockQty: 16,
    colors: [{ name: 'Speckled Bone', hex: '#EFE7DC' }],
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-21',
    specimenNo: 'Specimen No. HH21',
    name: 'MONOLITH FIELD TIMEPIECE',
    price: 295,
    categoryId: CAT.ACCESSORIES,
    brandId: BRAND.BERLIN,
    description:
      '39mm PVD matte-black stainless steel field watch with minimalist baton indices, sapphire crystal lens, and full-grain calfskin strap.',
    details: [
      '39mm 316L Matte PVD Steel Case',
      'Scratch-Resistant Sapphire Crystal',
      '5 ATM Water Resistance',
      'Full-Grain Italian Black Leather Strap',
    ],
    images: ['/images/products/hh-21-1.jpg'],
    stockQty: 8,
    colors: [{ name: 'Stealth Black', hex: '#0A0A0A' }],
    isNew: true,
    heroSpan: 'quarter',
  },
  {
    sku: 'hh-22',
    specimenNo: 'Specimen No. HH22',
    name: 'QUILTED THERMAL LINER COAT',
    price: 295,
    originalPrice: 360,
    categoryId: CAT.OUTERWEAR,
    brandId: BRAND.OSAKA,
    description:
      'Lightweight wave-quilted ripstop nylon insulated liner coat engineered for layering under storm shells or standalone autumn wear.',
    details: [
      'Recycled Ripstop Nylon Outer Shell',
      '100g PrimaLoft Thermal Insulation',
      'Drop-Shoulder Relaxed Layering Fit',
      'Hidden Side-Seam Handwarmer Pockets',
    ],
    images: ['/images/products/hh-22-1.jpg', '/images/products/hh-22-2.jpg'],
    stockQty: 11,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Burnt Umber', hex: '#7A3E1D' }],
    isSale: true,
    heroSpan: 'quarter',
  },
];

async function main() {
  console.log('\nSeeding database...\n');

  // --- Roles -------------------------------------------------------------
  const roleNames = ['CUSTOMER', 'ADMIN', 'VENDOR'];
  for (const name of roleNames) {
    await prisma.role.upsert({ where: { name }, update: {}, create: { name } });
  }
  const stray = await prisma.role.findMany({
    where: { name: { notIn: roleNames } },
    include: { _count: { select: { users: true } } },
  });
  for (const r of stray) {
    if (r._count.users === 0) {
      await prisma.role.delete({ where: { id: r.id } });
    }
  }
  console.log(`  roles          ${roleNames.length}`);

  // --- Categories --------------------------------------------------------
  for (const [name, id] of Object.entries(CAT)) {
    await prisma.category.upsert({ where: { id }, update: { name }, create: { id, name } });
  }
  console.log(`  categories     ${Object.keys(CAT).length}`);

  // --- Brands ------------------------------------------------------------
  const brandNames: Record<string, string> = {
    [BRAND.HELLOHELLO]: 'HELLOHELLO',
    [BRAND.PORTO]: 'PORTO WORKS',
    [BRAND.OSAKA]: 'OSAKA DIVISION',
    [BRAND.BERLIN]: 'BERLIN CONCRETE',
  };
  for (const [id, name] of Object.entries(brandNames)) {
    await prisma.brand.upsert({ where: { id }, update: { name }, create: { id, name } });
  }
  console.log(`  brands         ${Object.keys(brandNames).length}`);

  // --- Warehouses --------------------------------------------------------
  const warehouseData = [
    { id: WAREHOUSE.PORTO, name: 'PORTO CENTRAL', location: 'Rua dos Clerigos 88, Porto, Portugal' },
    { id: WAREHOUSE.BERLIN, name: 'BERLIN NORTH HUB', location: 'Brunnenstraße 45, Berlin, Germany' },
    { id: WAREHOUSE.OSAKA, name: 'OSAKA LOGISTICS DEPOT', location: 'Minami-ku 12-4, Osaka, Japan' },
  ];
  for (const w of warehouseData) {
    await prisma.warehouse.upsert({
      where: { id: w.id },
      update: { name: w.name, location: w.location },
      create: w,
    });
  }
  console.log(`  warehouses     ${warehouseData.length}`);

  // --- Products + inventory ---------------------------------------------
  const productBySku = new Map<string, { id: string; price: number; name: string }>();
  let inventoryCount = 0;
  for (const p of PRODUCTS) {
    const data = {
      sku: p.sku,
      specimenNo: p.specimenNo,
      name: p.name,
      description: p.description,
      details: p.details,
      images: p.images,
      price: p.price,
      originalPrice: p.originalPrice ?? null,
      sizes: p.sizes ?? [],
      colors: p.colors ?? undefined,
      isFeatured: p.isFeatured ?? false,
      isNew: p.isNew ?? false,
      isSale: p.isSale ?? false,
      heroSpan: p.heroSpan ?? null,
      stockQty: p.stockQty,
      categoryId: p.categoryId,
      brandId: p.brandId,
    };
    const product = await prisma.product.upsert({
      where: { sku: p.sku },
      update: data,
      create: data,
    });
    productBySku.set(p.sku, { id: product.id, price: p.price, name: p.name });

    const portoQty = Math.floor(p.stockQty * 0.7);
    const berlinQty = Math.floor(p.stockQty * 0.2);
    const osakaQty = p.stockQty - portoQty - berlinQty;

    const allocations = [
      { warehouseId: WAREHOUSE.PORTO, qty: portoQty },
      { warehouseId: WAREHOUSE.BERLIN, qty: berlinQty },
      { warehouseId: WAREHOUSE.OSAKA, qty: osakaQty },
    ];

    for (const alloc of allocations) {
      await prisma.inventory.upsert({
        where: { productId_warehouseId: { productId: product.id, warehouseId: alloc.warehouseId } },
        update: { quantityAvailable: alloc.qty },
        create: { productId: product.id, warehouseId: alloc.warehouseId, quantityAvailable: alloc.qty },
      });
      inventoryCount++;
    }
  }
  console.log(`  products       ${PRODUCTS.length}`);
  console.log(`  inventories    ${inventoryCount}`);

  // --- Demo & collector accounts ----------------------------------------
  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: 'ADMIN' } });
  const customerRole = await prisma.role.findUniqueOrThrow({ where: { name: 'CUSTOMER' } });
  const vendorRole = await prisma.role.findUniqueOrThrow({ where: { name: 'VENDOR' } });
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@hellohello.studio' },
    update: { passwordHash, roleId: adminRole.id },
    create: { email: 'admin@hellohello.studio', passwordHash, roleId: adminRole.id },
  });

  await prisma.user.upsert({
    where: { email: 'vendor@hellohello.studio' },
    update: { passwordHash, roleId: vendorRole.id },
    create: { email: 'vendor@hellohello.studio', passwordHash, roleId: vendorRole.id },
  });

  const customerAccounts = [
    {
      email: 'customer@hellohello.studio',
      firstName: 'SPECIMEN',
      lastName: 'COLLECTOR',
      phone: '+351 912 345 678',
      address: 'RUA DOS CLERIGOS 88, 3RD FLOOR',
      city: 'PORTO',
      postalCode: '4050-204',
      country: 'PORTUGAL',
    },
    {
      email: 'elena.k@studioarchive.eu',
      firstName: 'ELENA',
      lastName: 'KOVACS',
      phone: '+49 30 901820',
      address: 'TORSTRASSE 112',
      city: 'BERLIN',
      postalCode: '10119',
      country: 'GERMANY',
    },
    {
      email: 'kenji.m@osakaform.jp',
      firstName: 'KENJI',
      lastName: 'MORI',
      phone: '+81 6-6123-4567',
      address: '2-4-11 SHINSAIBASHI',
      city: 'OSAKA',
      postalCode: '542-0085',
      country: 'JAPAN',
    },
    {
      email: 'lucas.b@berlincast.de',
      firstName: 'LUCAS',
      lastName: 'BRENNER',
      phone: '+41 44 580 1234',
      address: 'LIMMATSTRASSE 214',
      city: 'ZURICH',
      postalCode: '8005',
      country: 'SWITZERLAND',
    },
  ];

  const customerIds: Record<string, { userId: string; customerId: string }> = {};
  for (const acc of customerAccounts) {
    const user = await prisma.user.upsert({
      where: { email: acc.email },
      update: { passwordHash, roleId: customerRole.id },
      create: { email: acc.email, passwordHash, roleId: customerRole.id },
    });
    const cust = await prisma.customer.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        firstName: acc.firstName,
        lastName: acc.lastName,
        phone: acc.phone,
        address: acc.address,
        city: acc.city,
        postalCode: acc.postalCode,
        country: acc.country,
      },
    });
    customerIds[acc.email] = { userId: user.id, customerId: cust.id };
  }
  console.log(`  users          ${customerAccounts.length + 2}`);
  console.log(`  customers      ${customerAccounts.length}`);

  // --- Verified buyer reviews (never leaves product review sections bare) --
  const seedReviews = [
    {
      sku: 'hh-01',
      email: 'elena.k@studioarchive.eu',
      rating: 5,
      comment: 'Dense 480GSM cotton holds its boxy drape all day. The double-layered hood stands cleanly without sagging.',
    },
    {
      sku: 'hh-01',
      email: 'kenji.m@osakaform.jp',
      rating: 5,
      comment: 'Best heavyweight blank in my rotation. Garment-dyed Ink Black has zero shrinkage after cold wash.',
    },
    {
      sku: 'hh-02',
      email: 'lucas.b@berlincast.de',
      rating: 5,
      comment: '1000D Cordura shrugs off heavy rain on my bike commute and the aluminum buckle locks effortlessly.',
    },
    {
      sku: 'hh-03',
      email: 'elena.k@studioarchive.eu',
      rating: 5,
      comment: 'Substantial lug outsole and thick Italian calfskin. Took two wears to break in and feels indestructible.',
    },
    {
      sku: 'hh-04',
      email: 'kenji.m@osakaform.jp',
      rating: 5,
      comment: 'Taped seams and Fidlock storm collar kept me completely dry in torrential Osaka wind.',
    },
    {
      sku: 'hh-05',
      email: 'lucas.b@berlincast.de',
      rating: 4,
      comment: 'Articulated knees and deep cargo pockets actually hold a phone and notebook without bulging.',
    },
    {
      sku: 'hh-06',
      email: 'elena.k@studioarchive.eu',
      rating: 5,
      comment: 'Raw mineral exterior looks like a gallery sculpture on our concrete credenza.',
    },
    {
      sku: 'hh-07',
      email: 'kenji.m@osakaform.jp',
      rating: 5,
      comment: '8mm Japanese acetate feels substantial and the Zeiss lenses are crystal clear in harsh glare.',
    },
    {
      sku: 'hh-08',
      email: 'lucas.b@berlincast.de',
      rating: 5,
      comment: '16oz tobacco canvas stands up on its own. Triple stitching on the pockets is rock solid.',
    },
    {
      sku: 'hh-09',
      email: 'elena.k@studioarchive.eu',
      rating: 4,
      comment: 'Sculpted sole is super cushioned for all-day walking. True to European sizing.',
    },
    {
      sku: 'hh-10',
      email: 'lucas.b@berlincast.de',
      rating: 5,
      comment: 'Zero side seams makes layering under a parka completely frictionless. Warm yet breathable.',
    },
    {
      sku: 'hh-12',
      email: 'elena.k@studioarchive.eu',
      rating: 5,
      comment: 'Timeless silhouette and gorgeous matte stoneware grain.',
    },
    {
      sku: 'hh-13',
      email: 'kenji.m@osakaform.jp',
      rating: 5,
      comment: '320GSM jersey has a crisp dry hand and the thick neck rib sits flat.',
    },
    {
      sku: 'hh-14',
      email: 'lucas.b@berlincast.de',
      rating: 5,
      comment: 'Ideal size for a mirrorless camera, passport, and daily essentials.',
    },
    {
      sku: 'hh-15',
      email: 'elena.k@studioarchive.eu',
      rating: 5,
      comment: 'Heavy 14oz canvas and thick foxing tape elevate this way above standard high-tops.',
    },
    {
      sku: 'hh-18',
      email: 'kenji.m@osakaform.jp',
      rating: 5,
      comment: 'Museum-grade cowhide patina straight out of the archive box. Heavy zippers glide cleanly.',
    },
    {
      sku: 'hh-19',
      email: 'lucas.b@berlincast.de',
      rating: 5,
      comment: 'Weighted cast-iron base never tips even at full cantilever extension.',
    },
    {
      sku: 'hh-21',
      email: 'elena.k@studioarchive.eu',
      rating: 5,
      comment: 'Clean matte PVD dial with zero visual clutter. Strap molds to the wrist quickly.',
    },
  ];

  let reviewCount = 0;
  for (const r of seedReviews) {
    const prod = productBySku.get(r.sku);
    const cust = customerIds[r.email];
    if (!prod || !cust) continue;
    await prisma.productReview.upsert({
      where: { productId_customerId: { productId: prod.id, customerId: cust.customerId } },
      update: { rating: r.rating, comment: r.comment },
      create: {
        productId: prod.id,
        customerId: cust.customerId,
        rating: r.rating,
        comment: r.comment,
      },
    });
    reviewCount++;
  }
  console.log(`  reviews        ${reviewCount}`);

  // --- Wishlist items for demo customer (leave hh-01 unsaved for live demo) ---
  const mainCustomer = customerIds['customer@hellohello.studio'];
  const wishlistSkus = ['hh-04', 'hh-14', 'hh-18', 'hh-21'];
  for (const sku of wishlistSkus) {
    const prod = productBySku.get(sku);
    if (!prod) continue;
    await prisma.wishlist.upsert({
      where: { customerId_productId: { customerId: mainCustomer.customerId, productId: prod.id } },
      update: {},
      create: { customerId: mainCustomer.customerId, productId: prod.id },
    });
  }
  console.log(`  wishlists      ${wishlistSkus.length}`);

  // --- Historical orders, payments & invoices (populates Orders & Reports) ---
  const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000);
  const seedOrders: {
    id: string;
    invoiceNo: string;
    email: string;
    status: OrderStatusType;
    daysAgo: number;
    shippingMethod: string;
    shippingCost: number;
    items: { sku: string; qty: number; size: string; color: string }[];
  }[] = [
    {
      id: '44444444-0000-4000-8000-000000000001',
      invoiceNo: 'HH-2026-SEED0001',
      email: 'customer@hellohello.studio',
      status: 'DELIVERED',
      daysAgo: 6,
      shippingMethod: 'standard',
      shippingCost: 12,
      items: [
        { sku: 'hh-05', qty: 1, size: '32', color: 'Black Ink' },
        { sku: 'hh-13', qty: 2, size: 'L', color: 'Pitch Black' },
      ],
    },
    {
      id: '44444444-0000-4000-8000-000000000002',
      invoiceNo: 'HH-2026-SEED0002',
      email: 'customer@hellohello.studio',
      status: 'SHIPPED',
      daysAgo: 2,
      shippingMethod: 'express',
      shippingCost: 25,
      items: [{ sku: 'hh-07', qty: 1, size: '', color: 'Pitch Black' }],
    },
    {
      id: '44444444-0000-4000-8000-000000000003',
      invoiceNo: 'HH-2026-SEED0003',
      email: 'elena.k@studioarchive.eu',
      status: 'DELIVERED',
      daysAgo: 4,
      shippingMethod: 'express',
      shippingCost: 25,
      items: [
        { sku: 'hh-04', qty: 1, size: 'M', color: 'Concrete' },
        { sku: 'hh-06', qty: 1, size: '', color: 'Raw Bone' },
      ],
    },
    {
      id: '44444444-0000-4000-8000-000000000004',
      invoiceNo: 'HH-2026-SEED0004',
      email: 'kenji.m@osakaform.jp',
      status: 'CONFIRMED',
      daysAgo: 1,
      shippingMethod: 'standard',
      shippingCost: 12,
      items: [
        { sku: 'hh-18', qty: 1, size: 'L', color: 'Worn Black' },
        { sku: 'hh-21', qty: 1, size: '', color: 'Stealth Black' },
      ],
    },
  ];

  let seededOrderCount = 0;
  for (const o of seedOrders) {
    const existing = await prisma.order.findUnique({ where: { id: o.id } });
    if (existing) continue;

    const acc = customerAccounts.find((a) => a.email === o.email)!;
    const cust = customerIds[o.email];
    const resolvedItems = o.items
      .map((i) => {
        const p = productBySku.get(i.sku);
        return p ? { ...i, productId: p.id, unitPrice: p.price } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const subtotal = resolvedItems.reduce((s, i) => s + i.unitPrice * i.qty, 0);
    const totalAmount = subtotal + o.shippingCost;
    const createdAt = daysAgo(o.daysAgo);

    const trail: OrderStatusType[] =
      o.status === 'DELIVERED'
        ? ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED']
        : o.status === 'SHIPPED'
          ? ['PENDING', 'CONFIRMED', 'SHIPPED']
          : ['PENDING', 'CONFIRMED'];

    await prisma.order.create({
      data: {
        id: o.id,
        customerId: cust.customerId,
        totalAmount,
        status: o.status,
        shippingName: `${acc.firstName} ${acc.lastName}`,
        shippingAddress: acc.address,
        shippingCity: acc.city,
        shippingPostalCode: acc.postalCode,
        shippingCountry: acc.country,
        shippingPhone: acc.phone,
        shippingMethod: o.shippingMethod,
        shippingCost: o.shippingCost,
        createdAt,
        orderItems: {
          create: resolvedItems.map((i) => ({
            productId: i.productId,
            quantity: i.qty,
            unitPrice: i.unitPrice,
            selectedSize: i.size,
            selectedColor: i.color,
          })),
        },
        orderStatuses: {
          create: trail.map((st, idx) => ({
            status: st,
            changedAt: new Date(createdAt.getTime() + idx * 3_600_000),
          })),
        },
        invoice: {
          create: {
            invoiceNo: o.invoiceNo,
            totalAmount,
            issuedAt: createdAt,
          },
        },
        payments: {
          create: {
            amount: totalAmount,
            status: 'COMPLETED',
            gatewayTxnId: `SEED_TXN_${o.invoiceNo}`,
            createdAt,
            transactions: {
              create: {
                type: 'PAYMENT',
                amount: totalAmount,
                status: 'SUCCESS',
                createdAt,
              },
            },
          },
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: cust.userId,
        action: 'CREATE',
        entity: 'Order',
        entityId: o.id,
        createdAt,
      },
    });
    seededOrderCount++;
  }
  console.log(`  orders seeded  ${seededOrderCount} new`);

  // --- Initial notifications & audit log if empty --------------------------
  const existingNotifs = await prisma.notification.count({
    where: { userId: mainCustomer.userId },
  });
  if (existingNotifs === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: mainCustomer.userId,
          message: 'Order HH-2026-SEED0002 has been dispatched via Priority Express.',
          read: false,
        },
        {
          userId: mainCustomer.userId,
          message: 'Order HH-2026-SEED0001 delivered to Porto, Portugal.',
          read: true,
        },
      ],
    });
  }

  const existingAudits = await prisma.auditLog.count();
  if (existingAudits === 0) {
    await prisma.auditLog.create({
      data: {
        userId: adminUser.id,
        action: 'CREATE',
        entity: 'Catalog',
        entityId: BRAND.HELLOHELLO,
      },
    });
  }

  console.log('\nDemo accounts (password for all: Password123!)');
  console.log('  admin@hellohello.studio      ADMIN');
  console.log('  vendor@hellohello.studio     VENDOR');
  console.log('  customer@hellohello.studio   CUSTOMER');
  console.log('\nSeed complete.\n');
}

main()
  .catch((e) => {
    console.error('\nSeed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
