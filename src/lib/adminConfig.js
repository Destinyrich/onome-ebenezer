// Describes every admin section. Used by the API (validation) and by the admin UI (lists and forms).
const STATUS_OPTIONS = [
  ['pending', 'Pending'], ['paid', 'Paid'], ['processing', 'Processing'],
  ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled'],
];

export const ORDER_STATUSES = STATUS_OPTIONS;

export const RESOURCES = {
  books: {
    label: 'Books', singular: 'Book', table: 'books', canCreate: true, canEdit: true, canDelete: true,
    searchHint: 'Search title or author…',
    filters: [{ param: 'format', label: 'All formats', options: [['physical', 'Physical'], ['audio', 'Audio'], ['video', 'Video']] }],
    columns: [
      { key: 'cover_image', label: '', type: 'thumb' },
      { key: 'title', label: 'Title' }, { key: 'format', label: 'Format' },
      { key: 'category_name', label: 'Category' }, { key: 'buy_price', label: 'Price', type: 'money' },
      { key: 'stock', label: 'Stock' }, { key: 'is_available', label: 'Available', type: 'bool' },
      { key: 'is_featured', label: 'Featured', type: 'bool' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'string', required: true, max: 255 },
      { name: 'slug', label: 'Slug (URL)', type: 'slug', from: 'title', required: true, max: 255 },
      { name: 'author_name', label: 'Author', type: 'string', max: 200, default: 'The Shelf Author', half: true },
      { name: 'category_id', label: 'Category', type: 'fk', resource: 'categories', labelKey: 'name', half: true },
      { name: 'format', label: 'Format', type: 'enum', options: [['physical', 'Physical book'], ['audio', 'Audiobook'], ['video', 'Video book']], default: 'physical', half: true },
      { name: 'language', label: 'Language', type: 'string', max: 50, default: 'English', half: true },
      { name: 'description', label: 'Description', type: 'text', required: true, rows: 6 },
      { name: 'cover_image', label: 'Cover image', type: 'image' },
      { name: 'buy_price', label: 'Buy price (₦)', type: 'decimal', required: true, half: true },
      { name: 'stock', label: 'Stock', type: 'int', default: 0, half: true },
      { name: 'rental_price_7', label: '7-day rental (₦)', type: 'decimal', half: true },
      { name: 'rental_price_14', label: '14-day rental (₦)', type: 'decimal', half: true },
      { name: 'rental_price_30', label: '30-day rental (₦)', type: 'decimal', half: true },
      { name: 'pages', label: 'Pages', type: 'int', half: true },
      { name: 'duration_minutes', label: 'Duration (minutes)', type: 'int', half: true },
      { name: 'isbn', label: 'ISBN', type: 'string', max: 20, half: true },
      { name: 'published_date', label: 'Published date', type: 'date', half: true },
      { name: 'is_rentable', label: 'Can be rented', type: 'bool', default: true },
      { name: 'is_featured', label: 'Featured on the home page', type: 'bool' },
      { name: 'is_available', label: 'Available in the shop', type: 'bool', default: true },
    ],
  },
  categories: {
    label: 'Categories', singular: 'Category', table: 'categories', canCreate: true, canEdit: true, canDelete: true,
    searchHint: 'Search categories…',
    columns: [{ key: 'name', label: 'Name' }, { key: 'slug', label: 'Slug' }, { key: 'book_count', label: 'Books' }],
    fields: [
      { name: 'name', label: 'Name', type: 'string', required: true, max: 100 },
      { name: 'slug', label: 'Slug (URL)', type: 'slug', from: 'name', required: true, max: 100 },
      { name: 'description', label: 'Description', type: 'text', rows: 3 },
    ],
  },
  orders: {
    label: 'Orders', singular: 'Order', table: 'orders', canCreate: false, canEdit: true, canDelete: false, viewLabel: 'View',
    searchHint: 'Search order #, email, name or reference…',
    filters: [{ param: 'status', label: 'All statuses', options: STATUS_OPTIONS }],
    columns: [
      { key: 'id', label: 'Order', type: 'orderno' }, { key: 'customer', label: 'Customer' },
      { key: 'total_amount', label: 'Total', type: 'money' }, { key: 'status', label: 'Status', type: 'status' },
      { key: 'item_count', label: 'Items' }, { key: 'created_at', label: 'Placed', type: 'date' },
    ],
    fields: [],
  },
  users: {
    label: 'Users', singular: 'User', table: 'users', canCreate: false, canEdit: false, canDelete: true,
    searchHint: 'Search name, email or username…', actions: ['toggle_admin'],
    columns: [
      { key: 'full_name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'city', label: 'City' },
      { key: 'order_count', label: 'Orders' }, { key: 'is_admin', label: 'Admin', type: 'bool' },
      { key: 'created_at', label: 'Joined', type: 'date' },
    ],
    fields: [],
  },
  reviews: {
    label: 'Reviews', singular: 'Review', table: 'reviews', canCreate: false, canEdit: false, canDelete: true,
    searchHint: 'Search book, reviewer or comment…',
    columns: [
      { key: 'book_title', label: 'Book' }, { key: 'user_email', label: 'Reviewer' },
      { key: 'rating', label: 'Rating', type: 'rating' }, { key: 'comment', label: 'Comment', type: 'text' },
      { key: 'created_at', label: 'Date', type: 'date' },
    ],
    fields: [],
  },
  posts: {
    label: 'Blog posts', singular: 'Post', table: 'posts', canCreate: true, canEdit: true, canDelete: true,
    searchHint: 'Search title or tags…',
    filters: [{ param: 'is_published', label: 'All posts', options: [['1', 'Published'], ['0', 'Drafts']] }],
    columns: [
      { key: 'cover_image', label: '', type: 'thumb' }, { key: 'title', label: 'Title' },
      { key: 'category_name', label: 'Category' }, { key: 'is_published', label: 'Published', type: 'bool' },
      { key: 'views', label: 'Views' }, { key: 'created_at', label: 'Created', type: 'date' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'string', required: true, max: 300 },
      { name: 'slug', label: 'Slug (URL)', type: 'slug', from: 'title', required: true, max: 300 },
      { name: 'category_id', label: 'Category', type: 'fk', resource: 'blog-categories', labelKey: 'name', half: true },
      { name: 'tags', label: 'Tags (comma separated)', type: 'string', max: 300, half: true },
      { name: 'cover_image', label: 'Cover image', type: 'image' },
      { name: 'excerpt', label: 'Excerpt (max 300 characters)', type: 'text', required: true, max: 300, rows: 3 },
      { name: 'content', label: 'Content', type: 'text', required: true, rows: 18, max: 16000000 },
      { name: 'is_published', label: 'Published', type: 'bool' },
    ],
  },
  'blog-categories': {
    label: 'Blog categories', singular: 'Blog category', table: 'blog_categories', canCreate: true, canEdit: true, canDelete: true,
    searchHint: 'Search categories…',
    columns: [{ key: 'name', label: 'Name' }, { key: 'slug', label: 'Slug' }, { key: 'post_count', label: 'Posts' }],
    fields: [
      { name: 'name', label: 'Name', type: 'string', required: true, max: 100 },
      { name: 'slug', label: 'Slug (URL)', type: 'slug', from: 'name', required: true, max: 100 },
    ],
  },
  comments: {
    label: 'Comments', singular: 'Comment', table: 'comments', canCreate: false, canEdit: false, canDelete: true,
    searchHint: 'Search post, author or comment…',
    columns: [
      { key: 'post_title', label: 'Post' }, { key: 'user_email', label: 'Author' },
      { key: 'content', label: 'Comment', type: 'text' }, { key: 'created_at', label: 'Date', type: 'date' },
    ],
    fields: [],
  },
};

export const NAV = ['books', 'categories', 'orders', 'users', 'reviews', 'posts', 'blog-categories', 'comments'];
