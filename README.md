# Tick Tock

A concept watch store that runs on the visitor's own time. Built with TanStack Start, React 19 and
Tailwind v4, and deployed to Vercel from `main`.

## How it works

- **The watch is live.** `src/components/Watch.tsx` stacks separate renders (strap, dial, balance,
  case, hands). Only the hands and balance wheel move, and they only rotate, so nothing repaints.
- **Day and night.** Every part has a daylight render and a dark one. `src/lib/light.ts` picks one
  from the visitor's local hour before the first paint, and the light switch changes it.
- **Taking it apart** is a CSS scroll timeline. The parts were rendered through an orthographic
  camera, so sliding them along one line looks exactly like lifting them off in 3D.
- **The watches are original.** They are modelled in Python with Blender. `renders/` holds the
  source, and `src/assets/watch/` holds the packed results.
- **Nothing is sold.** The bag lives in `localStorage` and checkout sends nothing anywhere.

```bash
npm install
npm run dev
```

## The original brief

The first version of the site was designed against the brief below. It is kept for reference; the
current design replaces its look.

You are an award-winning Creative Director, Senior UI/UX Designer, Framer Motion expert, Three.js artist, GSAP animator, React engineer, and luxury brand designer.



Your task is to build a COMPLETE production-ready ecommerce website for a premium watch brand called



Tick Tock



Do NOT create a normal ecommerce website.



This should feel like an NFT launch, Apple keynote, luxury automotive website, and Awwwards Site of the Day combined.



The goal is for visitors to immediately think



> "This company spent over $200,000 building this website."







Everything should feel futuristic, premium, interactive and insanely polished.





---



Design Style



Use



• Deep blacks • Glassmorphism • Frosted glass • Metallic gradients • Soft glowing accents • Liquid blur • Aurora lighting • Floating particles • Noise texture • Ambient lighting • High contrast typography • Massive whitespace • Premium minimalism



The aesthetic should combine



Apple



Nothing



Tesla



Richard Mille



Audemars Piguet



Cyberpunk



Luxury NFT Websites



Awwwards winners



with modern ecommerce UX.



Never look generic.



Never look like Shopify.



Never use template-looking sections.





---



Color Palette



Background



#060606



Secondary



#0F1117



Accent



Electric Blue



Chrome Silver



Pure White



Subtle Purple Glow



Use gradients sparingly.



Everything should feel expensive.





---



Typography



Huge bold typography.



Very clean.



Modern.



Editorial.



Oversized headlines.



Massive spacing.



Perfect alignment.



No generic fonts.



Use



Space Grotesk



Satoshi



General Sans



Clash Display



Inter



depending on hierarchy.





---



Hero Section



This must be one of the coolest hero sections ever made.



Full viewport.



Centerpiece:



A floating luxury watch rendered in realistic 3D.



The watch should slowly rotate.



As the mouse moves



the watch subtly follows.



Background contains



animated volumetric light



moving particles



floating dust



gradient glow



glass reflections



parallax layers



Behind the watch should be



animated glowing rings



like an NFT website.



Text fades in beautifully.



Headline:



TIME REDEFINED.



Subheading:



Luxury engineered for the next generation.



CTA buttons:



Explore Collection



Watch Experience



Buttons should have



liquid hover effects



glow



magnetic hover



smooth morphing animation.





---



Hero Animations



Everything should animate.



Nothing should appear instantly.



Use



Framer Motion



GSAP



CSS transforms



Spring animations



Mouse parallax



3D tilt



Text reveal



Fade



Scale



Blur



Stagger



Mask reveals



Magnetic buttons



Hover distortion



Cursor follower



Page transitions



Scroll progress



Momentum scrolling



Parallax images



Floating cards



Glass reflections



Liquid hover



Elastic interactions



Every animation should feel smooth.



Never gimmicky.



Never laggy.





---



Navigation



Transparent floating navbar.



Glass effect.



Blur background.



Animated logo.



Nav links have underline animations.



Buttons have magnetic hover.



Navbar hides while scrolling down.



Appears when scrolling up.





---



Cursor



Replace default cursor.



Create



large glowing cursor



with magnetic interaction.



Hovering products expands cursor.



Hovering buttons creates ripple.



Hovering images creates glow.





---



Collection Section



Display luxury watches as floating cards.



Each card has



glassmorphism



animated border



depth



soft shadow



hover tilt



hover lighting



image zoom



background glow



Hovering reveals



Quick View



Specifications



Add to Cart



Wishlist



Everything animated.





---



Product Page



Full cinematic experience.



Large rotating watch.



360° interaction.



Zoom.



Exploded view animation.



Specification animations.



Selectable straps.



Color switching.



Animated pricing.



Interactive size guide.



Shipping estimator.



Reviews animate into view.



Sticky purchase panel.





---



Story Section



Use cinematic split layout.



Large typography.



Luxury imagery.



Parallax scrolling.



Animated masks.



Reveal sections.



Timeline animation.



Glass cards.





---



Featured Technologies



Interactive Bento Grid.



Cards animate on hover.



Glow.



Morphing borders.



Icons rotate.



Background shifts.





---



Scroll Experience



The entire website should tell a story.



Every section should transition naturally.



Nothing should suddenly appear.



Use



mask reveals



fade



scale



blur



stagger



pinning



horizontal scrolling



layered parallax



sticky storytelling



like Apple product pages.





---



Ecommerce Features



Fully functional.



Include



Authentication



Wishlist



Shopping Cart



Checkout



Product Filtering



Search



Sorting



Discount Codes



Recently Viewed



Inventory



Variants



Reviews



Shipping calculator



Order Tracking



Secure Payments



Account Dashboard



Invoices



Responsive cart drawer



Toast notifications



Smooth loading states





---



Performance



Animations must remain at 60 FPS.



Lazy load images.



Code split pages.



Optimize bundle.



GPU accelerated animations.



Minimal layout shifts.





---



Micro Interactions



Every button responds beautifully.



Every hover feels premium.



Every card lifts.



Every image subtly moves.



Every click feels satisfying.



Every transition is smooth.



No default browser behaviour.





---



Footer



Large cinematic footer.



Animated background.



Newsletter signup.



Floating social icons.



Company links.



Policies.



Interactive map.



Luxury finish.





---



Mobile Experience



Do NOT simply stack elements.



Redesign layouts specifically for mobile.



Maintain premium feel.



Animations simplified but still impressive.



Large touch targets.



Responsive typography.





---



Technical Stack



React



TypeScript



Vite



TailwindCSS



shadcn/ui



Framer Motion



GSAP



Three.js



React Three Fiber



Drei



Lenis smooth scrolling



Lucide Icons



React Router



Context API



Local Storage



Responsive Design



Dark Mode



SEO Optimized



Accessibility compliant



Production-ready folder structure.





---



Image Style



Ultra realistic luxury watches.



Studio lighting.



Black reflective surfaces.



Metal textures.



Glass reflections.



Depth of field.



Floating.



Minimal backgrounds.



Apple-level product photography.





---



Overall Feeling



The website should feel like a hybrid between



Apple Product Launch



Richard Mille



Audemars Piguet



Cybertruck reveal



Nothing.tech



Awwwards Site of the Day



Luxury NFT Marketplace



Modern Cyberpunk



The experience should leave visitors saying:



> "I've never seen an ecommerce website like this before."







Prioritize emotion over decoration, elegance over clutter, and premium interaction over excessive effects. Every animation should support the shopping experience while making the brand feel unforgettable.

## Tech stack

- [TanStack Start](https://tanstack.com/start) (React 19, file-based routing via TanStack Router)
- [Vite](https://vite.dev) + [Nitro](https://nitro.build) for the build/deploy pipeline
- Tailwind CSS v4, shadcn/ui (`new-york` style), Framer Motion, Lenis smooth scroll
- Client-side cart persisted to `localStorage`; product catalog is static data in `src/lib/products.ts`

## Development

You need Node.js 20+ and a package manager (npm, pnpm, or bun).

```sh
git clone <this-repository-url>
cd <repository-name>
npm install
npm run dev
```

The dev server runs at `http://localhost:3000` by default.

## Building

```sh
npm run build
```

This runs `vite build`, which uses the Nitro plugin (configured in `vite.config.ts`) to produce
a deployable server + client bundle. The Nitro preset is set to `vercel`, which emits output in
the [Vercel Build Output API](https://vercel.com/docs/build-output-api/v3) format.

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import it at [vercel.com/new](https://vercel.com/new). Vercel auto-detects TanStack Start —
   confirm the framework preset reads "TanStack Start" and deploy.
3. Every push to your production branch triggers a new deployment; other branches get preview
   deployments automatically.

If you ever see 404s on routes other than `/` after deploying, check that the `nitro()` plugin
is still present in `vite.config.ts` with `preset: "vercel"` — that's what tells the build to
emit Vercel-shaped output instead of a generic Node/Cloudflare bundle.

To deploy elsewhere (Node server, Bun, Cloudflare Workers, Netlify, etc.), change the `nitro()`
preset in `vite.config.ts` — see the [TanStack Start hosting docs](https://tanstack.com/start/latest/docs/framework/react/guide/hosting)
for the options.
