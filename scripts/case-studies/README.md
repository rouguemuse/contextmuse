# Product case-study pages

Add or edit a product entry in `products.mjs`, then run
`node scripts/build-product-case-studies.mjs` from the repository root and
commit the generated `work/<slug>/index.html` file.

Each entry supplies a role, platform, short editorial headline, proof, problem,
design decision, three workflow steps, status and one product destination.
Proof may be a real app screenshot or an aligned source/cutout pair. Keep
evidence captions clear about what was captured vs. what the case study
demonstrates, and only report usage or business results if supported.

The shared stylesheet and comparison script live in `assets/css` and
`assets/js`. If you feature the project in the Work room, link the card to
its dedicated route and rebuild the SPA with `npm run build:spa`. Add its
canonical route to the sitemap.
