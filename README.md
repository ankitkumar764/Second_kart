# SecondCart

A student-to-student marketplace for buying and selling second-hand essentials on campus. Built with Next.js, MongoDB and Cloudinary.

## Features

- **Accounts** — signup, login, logout with hashed passwords and JWT sessions in an HTTP-only cookie.
- **Marketplace** — browse listings from the database with category, price, condition, location and verified-seller filters, plus search, sorting and grid/list views.
- **Selling** — create listings with up to 5 photos (uploaded to Cloudinary), pricing, condition and campus location.
- **My Listings** — edit and delete listings, mark them sold or active, and see when an accepted request has reserved an item.
- **Buy requests** — buyers can request an item; sellers can accept or decline, then either party can cancel or mark an accepted campus exchange complete.
- **Offline exchange** — SecondCart does not collect payment; buyers and sellers arrange payment directly after the seller accepts.
- **Wishlist** — save items for later; synced to your account when logged in.
- **Recently Viewed** — stored in `localStorage` for guests and in MongoDB for logged-in users, with per-item removal and clear history.
- **Contact Seller** — reach a seller by email from any listing (login required).
- **Profile** — account overview with listing/wishlist stats and quick links.
- **Static pages** — categories, how it works, privacy policy and terms.

## Tech Stack

| Layer | Tech |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT (`jose`) + `bcryptjs` |
| Images | Cloudinary |
| Validation | Hand-written server-side validation in API routes |

## Getting Started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
JWT_SECRET=<at least 32 random characters>
CLOUDINARY_CLOUD_NAME=<your cloud name>
CLOUDINARY_API_KEY=<your API key>
CLOUDINARY_API_SECRET=<your API secret>
```

Generate a JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> Image uploads require Cloudinary credentials. Listings without uploaded images are rejected.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |

There is currently no automated test script or test suite configured.

## Project Structure

```
src/
├── app/                 # Pages + API routes (App Router)
│   ├── api/             # auth, products, orders, wishlist, recently-viewed, upload, my-listings
│   ├── products/[id]/   # Product detail
│   ├── orders/          # Buyer requests and seller responses
│   ├── sell/            # Create listing
│   ├── my-listings/     # Seller dashboard
│   ├── wishlist/        # Saved items
│   ├── recently-viewed/ # Viewing history
│   └── ...              # login, signup, profile, categories, how-it-works, privacy, terms
├── components/          # UI components (layout, products)
├── context/             # Auth, Wishlist, RecentlyViewed providers
├── lib/                 # MongoDB, auth token helpers, Cloudinary, product mapping
├── models/              # Mongoose models: User, Product, Order, Wishlist, RecentlyViewed
├── types/               # Shared TypeScript types
└── proxy.ts             # Route protection (Next.js proxy/middleware)
```

## Notes

- The marketplace shows real database listings; sample products are only used as a fallback when the database is empty.
- Listings and wishlist entries are scoped to the authenticated user; ownership is checked on every edit/delete.
- There is no online checkout or payment gateway — buyers and sellers arrange payment directly after an accepted request.
