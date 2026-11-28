import { query } from './db';

// ── Books ────────────────────────────────────────────────────────────────────
export const BOOK_LIST_COLUMNS = `
  b.id, b.title, b.slug, b.author_name, b.format, b.cover_image, b.buy_price,
  b.rental_price_7, b.rental_price_14, b.rental_price_30, b.is_rentable,
  b.is_featured, b.is_available, c.name AS category_name,
  COALESCE((SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.book_id = b.id), 0) AS average_rating,
  (SELECT COUNT(*) FROM reviews r WHERE r.book_id = b.id) AS review_count`;

export const BOOK_LIST_FROM = `FROM books b LEFT JOIN categories c ON c.id = b.category_id`;

export function serializeBookList(r) {
  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    author_name: r.author_name,
    format: r.format,
    cover_image: r.cover_image || null,
    buy_price: r.buy_price,
    rental_price_7: r.rental_price_7,
    rental_price_14: r.rental_price_14,
    rental_price_30: r.rental_price_30,
    is_rentable: !!r.is_rentable,
    category_name: r.category_name ?? null,
    is_featured: !!r.is_featured,
    is_available: !!r.is_available,
    average_rating: Number(r.average_rating) || 0,
    review_count: Number(r.review_count) || 0,
  };
}

export const displayName = (u) => `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email;

export function serializeReview(r) {
  return {
    id: r.id,
    user_name: displayName({ first_name: r.first_name, last_name: r.last_name, email: r.email }),
    rating: r.rating,
    comment: r.comment,
    created_at: r.created_at,
  };
}

// ── Users ────────────────────────────────────────────────────────────────────
export async function getWishlist(userId) {
  const rows = await query(
    `SELECT ${BOOK_LIST_COLUMNS} ${BOOK_LIST_FROM}
     JOIN wishlist w ON w.book_id = b.id WHERE w.user_id = ? ORDER BY w.created_at DESC`,
    [userId]
  );
  return rows.map(serializeBookList);
}

export async function serializeUser(u) {
  return {
    id: u.id,
    username: u.username,
    email: u.email,
    first_name: u.first_name,
    last_name: u.last_name,
    phone: u.phone,
    address: u.address ?? '',
    city: u.city,
    country: u.country,
    avatar: u.avatar || null,
    is_admin: !!u.is_admin,
    wishlist: await getWishlist(u.id),
    created_at: u.created_at,
  };
}

// ── Orders ───────────────────────────────────────────────────────────────────
export function serializeOrderItem(i) {
  return {
    id: i.item_id,
    book: i.id, // the joined book row's id
    book_detail: serializeBookList(i),
    item_type: i.item_type,
    rental_duration: i.rental_duration,
    price: i.price,
    rental_start: i.rental_start,
    rental_end: i.rental_end,
    is_returned: !!i.is_returned,
  };
}

/** Load items (with book details) for the given order ids, grouped by order id. */
export async function loadOrderItems(orderIds) {
  if (!orderIds.length) return new Map();
  const rows = await query(
    `SELECT oi.id AS item_id, oi.order_id, oi.item_type, oi.rental_duration, oi.price,
            oi.rental_start, oi.rental_end, oi.is_returned, ${BOOK_LIST_COLUMNS}
     FROM order_items oi
     JOIN books b ON b.id = oi.book_id
     LEFT JOIN categories c ON c.id = b.category_id
     WHERE oi.order_id IN (?) ORDER BY oi.id`,
    [orderIds]
  );
  const map = new Map();
  for (const row of rows) {
    const item = serializeOrderItem(row);
    if (!map.has(row.order_id)) map.set(row.order_id, []);
    map.get(row.order_id).push(item);
  }
  return map;
}

export function serializeOrder(o, items = []) {
  return {
    id: o.id,
    status: o.status,
    total_amount: o.total_amount,
    shipping_name: o.shipping_name,
    shipping_address: o.shipping_address,
    shipping_city: o.shipping_city,
    shipping_country: o.shipping_country,
    shipping_phone: o.shipping_phone,
    paystack_reference: o.paystack_reference,
    paid_at: o.paid_at,
    items,
    created_at: o.created_at,
  };
}

// ── Blog ─────────────────────────────────────────────────────────────────────
export const POST_LIST_COLUMNS = `
  p.id, p.title, p.slug, p.cover_image, p.excerpt, p.tags, p.views, p.created_at,
  bc.name AS category_name, u.first_name AS author_first, u.last_name AS author_last, u.email AS author_email,
  (SELECT COUNT(*) FROM comments cm WHERE cm.post_id = p.id) AS comment_count`;

export const POST_LIST_FROM = `FROM posts p
  LEFT JOIN blog_categories bc ON bc.id = p.category_id
  LEFT JOIN users u ON u.id = p.author_id`;

export function serializePostList(p) {
  const hasAuthor = p.author_email != null;
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    author_name: hasAuthor
      ? displayName({ first_name: p.author_first, last_name: p.author_last, email: p.author_email })
      : 'The Shelf',
    category_name: p.category_name ?? null,
    cover_image: p.cover_image || null,
    excerpt: p.excerpt,
    tags: p.tags,
    views: p.views,
    comment_count: Number(p.comment_count) || 0,
    created_at: p.created_at,
  };
}

export function serializeComment(c) {
  return {
    id: c.id,
    user_name: displayName({ first_name: c.first_name, last_name: c.last_name, email: c.email }),
    content: c.content,
    created_at: c.created_at,
  };
}
