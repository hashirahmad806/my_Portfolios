# Hashir Ahmad logo

An HA monogram: the two letters share one link, the orange bar.

| Use | File |
| --- | --- |
| Website header, CV, email signature | `svg/logo-horizontal-*` or `png/logo-horizontal-*` |
| Business card, cover page, certificate | `svg/logo-stacked-*` |
| LinkedIn, GitHub, WhatsApp photo | `png/profile-picture-1024.png` |
| Browser tab, app icon | `svg/app-icon.svg`, `png/app-icon-*.png` |
| One-colour print, stamp, embroidery | `*-black`, `*-white` |
| Video intro, LinkedIn post, slides | `video/logo-intro.mp4` (or `.gif`) |
| Animated on a web page | `svg/logo-animated-*.svg` |

Colours: orange `#ff5a2c`, ink `#0f1424`, night `#090b0e`, paper `#eeefea`.

Rules: keep clear space of one stem width around the logo, do not stretch, rotate or
recolour it, and use the monogram alone below about 120 px wide.

## Signature for projects you build

Add this to the footer of a project (use `built-by-light.svg` on light pages):

```html
<a href="https://my-portfolios-sandy.vercel.app" target="_blank" rel="noopener">
  <img src="/built-by-dark.svg" alt="Built by Hashir Ahmad" height="40">
</a>
```

Copy the SVG from `brand/svg/` into the project's public folder, so it does not depend on the portfolio being online.
