import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const orderStatusEnum = pgEnum('order_status', [
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'SHIPPED',
  'CANCELLED',
]);

export const deliveryTypeEnum = pgEnum('delivery_type', ['envio_domicilio', 'retiro_local']);

export const paymentMethodEnum = pgEnum('payment_method', [
  'transferencia',
  'efectivo',
  'mercadopago',
  'tarjeta',
]);

export const userRoleEnum = pgEnum('user_role', ['admin', 'customer']);

export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull(),
  fullName: text('full_name'),
  role: userRoleEnum('role').notNull().default('customer'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  imageUrl: text('image_url'),
  imagePublicId: text('image_public_id'),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  categoryId: uuid('category_id').references(() => categories.id),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  price: integer('price').notNull(),
  originalPrice: integer('original_price'),
  badge: text('badge'),
  isNew: boolean('is_new').notNull().default(false),
  isTrending: boolean('is_trending').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  imageUrl: text('image_url'),
  imagePublicId: text('image_public_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const inventory = pgTable('inventory', {
  id: uuid('id').primaryKey().defaultRandom(),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' })
    .unique(),
  sku: text('sku').notNull().unique(),
  stock: integer('stock').notNull().default(0),
  reservedStock: integer('reserved_stock').notNull().default(0),
});

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderNumber: integer('order_number')
    .notNull()
    .unique()
    .generatedAlwaysAsIdentity({ startWith: 1001, increment: 1 }),
  orderHash: text('order_hash').notNull().unique(),
  status: orderStatusEnum('status').notNull().default('PENDING_CONFIRMATION'),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  customerEmail: text('customer_email'),
  deliveryType: deliveryTypeEnum('delivery_type').notNull(),
  deliveryAddress: text('delivery_address').notNull(),
  notes: text('notes'),
  paymentMethod: paymentMethodEnum('payment_method').notNull(),
  couponCode: text('coupon_code'),
  couponDiscount: integer('coupon_discount').notNull().default(0),
  paymentDiscount: integer('payment_discount').notNull().default(0),
  cashTendered: integer('cash_tendered'),
  subtotal: integer('subtotal').notNull(),
  shippingCost: integer('shipping_cost').notNull().default(0),
  total: integer('total').notNull(),
  isUnderReview: boolean('is_under_review').notNull().default(false),
  reservationExpiresAt: timestamp('reservation_expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable('order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: text('product_id').references(() => products.id),
  productTitle: text('product_title').notNull(),
  unitPrice: integer('unit_price').notNull(),
  quantity: integer('quantity').notNull(),
  variantDetails: jsonb('variant_details'),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const appSettings = pgTable('app_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
