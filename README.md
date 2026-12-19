# Tushar Sharma · SDET Portfolio

A dark, 3D, scroll-driven portfolio for an SDET / QA automation engineer.

**Live:** https://tushar-portfolio-7988.netlify.app/

## Highlights

- **Hero:** giant "EXPLORE MY PORTFOLIO" type behind an interactive halftone particle portrait. It reacts to the mouse, tilts in 3D and disperses on scroll.
- **Warp starfield** background that speeds up with scroll velocity, plus a light-beam intro.
- **Experience:** a pinned 3D drum that rotates through roles, education and certifications.
- **Projects:** a curved 3D carousel (scroll or drag) of public repos and company work.
- **Skills:** animated rings and flip-in cards. Scroll-triggered motion in every section.
- **Command palette** (Ctrl/⌘ + K), copy-email button, magnetic buttons.
- Respects `prefers-reduced-motion` and works on mobile.

## Tech stack

Plain HTML, CSS and JavaScript with [GSAP](https://gsap.com/) + ScrollTrigger (vendored in `vendor/`). Canvas 2D for the portrait and starfield, CSS 3D transforms for the drum and carousel. No build step.

## Project structure

```
index.html            page markup
mypage.css            styles, 3D layouts, responsive rules
script.js             animations, canvas effects, command palette
vendor/               gsap.min.js, ScrollTrigger.min.js
tushar-portrait.webp  cut-out photo used by the particle portrait
tushar.webp           social preview image
Tushar-SDET.pdf       resume
```

## Run locally

Any static server works:

```bash
python -m http.server 5500
# then open http://localhost:5500
```

## Deploy

Netlify deploys `main` automatically. Pull requests get a deploy preview.

## Contact

- GitHub: [TUSHAR7988](https://github.com/TUSHAR7988)
- Resume: [Tushar-SDET.pdf](Tushar-SDET.pdf)
