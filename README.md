# The Shelf — Next.js + MySQL

A book platform for buying and renting physical books, audiobooks and video books, with a blog and Paystack payments.
This is the Next.js (App Router) version of the original Django + React project: one app serves both the pages and the API, and everything is stored in MySQL.

## Quick start

You need Node 20+ and a MySQL 8 (or MariaDB 10.5+) server.

```bash
# 1. Create an empty database
mysql -u root -p -e "CREATE DATABASE theshelf CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Configure
cp .env.example .env.local        # then edit DATABASE_URL, JWT_SECRET, PAYSTACK_SECRET_KEY

# 3. Install, create tables, add sample data
npm install
npm run db:migrate
npm run db:seed

# 4. Run
npm run dev                       # http://localhost:3000
```

Sample logins created by the seed: `admin@theshelf.com / admin1234` (an admin) and `amaka@example.com / password123`.
Change or delete these before going live.

## Admin area

Sign in with an admin account and open **/admin** (an "Admin" link also appears in the navbar). From there you can manage:

| Section | What you can do |
|---|---|
| Dashboard | Revenue, order counts, active rentals, recent orders |
| Books | Add, edit, delete; upload covers; set prices, rental prices, stock, featured/available |
| Categories | Add, edit, delete book categories |
| Orders | Search and filter; change status (pending → delivered); mark rentals as returned |
| Users | Search; grant or remove admin access; delete users with no orders |
| Reviews / Comments | Moderate (delete) |
| Blog posts | Write, edit, publish or unpublish, delete; upload cover images |
| Blog categories | Add, edit, delete |

To make an existing account an admin: `npm run make-admin -- someone@example.com` (add `--remove` to undo). Admins can also promote other users from **Admin → Users**.

Uploaded images are saved in `UPLOAD_DIR` (default `./uploads`) and served from `/media/...`. In production, point it at a persistent folder or volume so uploads survive deploys.
All admin API calls are checked on the server, so hiding the link isn't what protects it.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js dev server / production build / production server |
| `npm run db:migrate` | Creates any missing tables from `db/schema.sql` (safe to re-run) |
| `npm run db:seed` | Loads sample books, posts, users and orders (refuses to run if users already exist) |
| `npm run db:reset` | Drops every table, recreates it and re-seeds. **Deletes all data.** |
| `npm run make-admin -- email` | Gives an existing account admin access |

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | `mysql://USER:PASSWORD@HOST:PORT/DATABASE` |
| `JWT_SECRET` | Signs login tokens. Use a long random string (`openssl rand -hex 32`) |
| `PAYSTACK_SECRET_KEY` | Paystack secret key (server only) |
| `APP_URL` | Public URL of the site; Paystack sends customers back to `APP_URL/payment/verify` |
| `UPLOAD_DIR` | Folder for admin image uploads (default `./uploads`) |

In the Paystack dashboard, set the callback URL to `https://your-domain/payment/verify`.

## Project layout

```
db/
  schema.sql            MySQL tables
  seed-data.json        Books, categories and blog posts used by the seed
scripts/                migrate.mjs, seed.mjs
src/
  app/                  Pages (one folder per route), the admin area (app/admin) and the API (app/api)
  components/           Navbar, Footer, BookCard, RequireAuth, Providers, admin/ (admin screens)
  context/              AuthContext, CartContext
  lib/                  db.js (MySQL pool), auth.js (JWT), paystack.js, serializers.js, api.js (browser client),
                        adminConfig.js + adminCrud.js (what the admin manages and how it is validated)
public/                 Favicon, logos, manifest
uploads/                Images uploaded through the admin (created on first upload, git-ignored)
```

## API

Same endpoints and JSON shapes as the Django version, minus the trailing slashes (`/api/auth/login`, not `/api/auth/login/`).
Authenticated calls send `Authorization: Bearer <access token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Log in (returns access + refresh tokens) |
| POST | `/api/auth/logout` | Log out |
| GET / PATCH | `/api/auth/profile` | Profile |
| POST | `/api/auth/wishlist/{bookId}` | Toggle wishlist |
| POST | `/api/token/refresh` | Get a new access token |
| GET | `/api/store/books` | List books (`format`, `category`, `featured`, `rentable`, `search`, `ordering`, `page`, `page_size`) |
| GET | `/api/store/books/{slug}` | Book detail with reviews |
| POST | `/api/store/books/{slug}/reviews` | Add a review |
| GET | `/api/store/categories`, `/api/store/featured` | Categories, featured books |
| GET | `/api/orders` | My orders |
| GET | `/api/orders/{id}` | One of my orders |
| POST | `/api/orders/create` | Create an order and start a Paystack payment |
| POST | `/api/orders/verify` | Verify a payment |
| GET | `/api/orders/rentals` | My active rentals |
| GET | `/api/blog/posts`, `/api/blog/posts/{slug}` | Blog posts |
| POST | `/api/blog/posts/{slug}/comments` | Add a comment |
| GET | `/api/blog/categories` | Blog categories |
| * | `/api/admin/...` | Admin only: `books`, `categories`, `posts`, `blog-categories` (list, create, `/{id}` get/update/delete), `orders`, `users`, `reviews`, `comments`, `stats`, `upload` |

## Differences from the Django version

- **Django's `/admin` is replaced by the built-in admin area** described above. Profile pictures and the digital-file fields (`sample_file`, `main_file`) from the old models aren't managed there; nothing in the original shop used them.
- **Cover images** are uploaded in the admin (or you can paste a URL / path such as `/covers/my-book.jpg` from `public/`).
- **Passwords** are hashed with bcrypt, so Django password hashes can't be imported; users would need to reset or re-register.
- **Prices are always calculated on the server** from the database, and a rental needs a valid duration (7, 14 or 30) with a price set for it.
- Payment verification also checks that the amount Paystack received matches the order total.
- The catalog and rent pages request up to 100 books at a time (the Django version showed only the first 12).
- Login redirects back to the page you came from (`/login?from=/checkout`).

## Production notes

- Set a strong `JWT_SECRET` and your live Paystack key, run `npm run build && npm start`, and point `APP_URL` at your domain.
- The contact form on `/contact` only shows a confirmation message; it doesn't send anything yet (same as the original).
- The login tokens live in the browser's localStorage, as in the original.
