# Portfolio website – feature map

Open the folder in VS Code and run `index.html` with the **Live Server** extension.

## Things to personalise first
| What | Where |
| --- | --- |
| Form that really sends email | `js/home.js` → `FORM_ENDPOINT` (Formspree / Web3Forms URL) |
| WhatsApp number | `index.html` → search `wa.me` (international format, no `+`) |
| "Book a call" link | `index.html` → search `calendly.com` |
| Your time zone / city | `js/home.js` → `TIMEZONE`, and the word "Lagos" in `index.html` |
| Domain, SEO, share image | `<head>` of each page → replace `yourdomain.com`; replace `images/og.png` |
| Analytics | `index.html` `<head>` → un-comment the Plausible line |
| Your CV | replace `cv.pdf` (keep the same file name) |
| Project pages | `js/projects.js` (all case-study text lives here) |
| Colours / light theme | top of `css/style.css` |

## Where each feature lives
| # | Feature | Files |
| --- | --- | --- |
| 1 | Dark / light theme toggle (saved) | `main.js` §1, `style.css` tokens, `<head>` script |
| 2 | Mobile hamburger menu | `main.js` §2, `style.css` §5 |
| 3 | Active nav link highlight | `home.js` §5 |
| 4 | Scroll progress bar | `main.js` §4 |
| 5 | Back-to-top button | `main.js` §4 |
| 6 | Preloader + hero intro | `style.css` §4, `main.js` §8 |
| 7 | Custom cursor | `main.js` §5 |
| 8 | Magnetic buttons (`data-magnetic`) | `main.js` §6 |
| 9 | 3D tilt on cards (`data-tilt`) | `main.js` §6, `style.css` §9 |
| 10 | Spotlight hover (`data-spotlight`) | `main.js` §6, `style.css` §9 |
| 11 | Headline word reveal (`data-split`) | `home.js` §3, `style.css` §6 |
| 12 | Smooth inertial scrolling (Lenis, CDN) | `main.js` §3 |
| 13 | Parallax (`data-parallax`) | `home.js` §10 |
| 14 | Project filter tabs | `home.js` §7 |
| 15 | Case-study pages | `case-study.html`, `js/projects.js`, `js/case-study.js` |
| 16 | Image lightbox | `js/case-study.js` |
| 17 | Before / after slider | `home.js` §8, `style.css` §10 |
| 18 | CV download + timeline | `index.html` #experience |
| 19 | Skills bars | `index.html` #skills |
| 20 | Services / pricing | `index.html` #services |
| 21 | Blog | `blog.html` (sample posts, expandable) |
| 22 | Working contact form + spinner + spam trap | `home.js` §10 |
| 23 | WhatsApp + Book a call buttons | `index.html` |
| 24 | Live local time | `home.js` §4 |
| 25 | SEO + social tags | `<head>` of every page |
| 26 | Performance (lazy images, sizes) | `loading="lazy"`, `width`/`height` on images |
| 27 | Accessibility (skip link, focus rings, reduced motion, aria) | `style.css`, HTML |
| 28 | Analytics (optional) | `index.html` `<head>` |
| 29 | 404 page + favicon | `404.html`, `images/favicon.svg` |
| 31 | Animated particle-network hero background | `home.js` §6 |
| 33 | English / French toggle | `home.js` §2, `js/i18n.js` |

## Not included (and why)
* **#30 Three.js 3D hero** – replaced by #31, a lighter particle network in plain canvas. Three.js needs a larger library and 3D assets.
* **#32 AI chat assistant** – needs a server to keep an API key secret; it cannot be done safely in front-end-only code.
* **Pinned (sticky-scroll) sections** – part of #13; needs GSAP ScrollTrigger. Basic parallax is included instead.

## Notes
* Smooth scrolling loads Lenis from a CDN. If the CDN is blocked the site falls back to normal scrolling.
* Netlify and GitHub Pages serve `404.html` automatically.
* Text and numbers in the case studies, pricing, timeline and blog are **sample content** – replace them.
