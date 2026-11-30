# REZZX MODS Store (Starter)

A starter project for a digital-key storefront with Netlify Functions and Neon Postgres.

## Included
- Responsive dark/red storefront
- Default packages
- Register/login API with password hashing
- JWT authentication
- Database schema for users, packages, keys, deposits, orders and wallet ledger
- API endpoints for wallet purchase, deposit requests, admin wallet credit, deposit approval, package/key management
- Netlify deployment configuration

## Important limitations
This is a starter, not a ready-to-operate payment platform. The front-end Admin UI and secure receipt-upload integration are not implemented. The API code is illustrative and requires security review, DB transaction improvements, and private receipt storage before handling real users or money. The example endpoints are not fully hardened; do not deploy to accept real payments as-is. Use only legitimate digital products and do not distribute unsafe or unauthorized software.

## Setup
1. Create a Neon Postgres database and copy its connection string.
2. Run `schema.sql` in the database SQL editor.
3. Upload this repository to GitHub.
4. Connect it to Netlify.
5. Set Netlify environment variables: `DATABASE_URL`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_PHONE`.
6. Deploy.
7. Run the one-time bootstrap endpoint only after configuring a strong admin password; then disable/remove the bootstrap function.
8. Review API security, atomic key claiming and receipt storage before live use.

## Local development
- Install Node.js.
- `npm install`
- `npm run dev`

## API
- `/.netlify/functions/auth` register/login
- `/.netlify/functions/store` packages, user details, deposits, purchases, admin actions

Receipt storage must be added with a private storage provider; this starter does not save uploaded receipt files.
