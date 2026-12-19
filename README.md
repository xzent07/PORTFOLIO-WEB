# Rahul Sharma - Portfolio

My personal portfolio site. Plain HTML, CSS and JavaScript, no build step, no dependencies.

I'm a 2nd-year B.Tech CSE student specializing in cybersecurity at Central University of Jammu. The site covers my internships, projects and the things I'm learning.

The layout and feel are inspired by [itsvg.in](https://itsvg.in).

## What's in it

- Large name hero with staggered mask reveal, 3D mouse-tilt, and letter hover pop
- Surname in Hindi that smoothly fades and blurs through other languages (Japanese, Chinese, Urdu, Telugu, Tamil and more)
- Skills scrolling along a wavy path behind the name
- Interactive dot-grid canvas, click line-bursts, and custom dual-ring cursor with contextual labels (`VIEW`, `COPY`, `DRAG`, `OPEN`)
- Live clock/date, scroll progress hairline, and persistent light/dark theme toggle
- Frosted floating dock navigation with sliding scroll-spy active pill
- Command palette (`Ctrl+K` / `⌘K`) for instant navigation, project preview, copy email, and theme switching
- Interactive terminal card where visitors can run commands (`help`, `whoami`, `ls projects/`, `cat skills.txt`, `theme`, `sudo hire rahul`)
- Filterable project list (`All`, `Security`, `AI & Dev`, `Products`) with hover spotlight and spring-animated detail modal
- Animated stat counters and Focus Area cards with cursor-tracking spotlight glow
- Swipeable / draggable internship cards with 3D tilt, metallic sheen, and arrow controls
- One-click copy email with toast feedback and opposing pause-on-hover marquee strips
- Responsive, zero-build setup with full `prefers-reduced-motion` support

## Tech

Plain HTML, CSS and JavaScript — no build step, no framework. Google Fonts used: `Inter`, `Instrument Serif` (italic accent), and `JetBrains Mono`.

## Project structure

```
rahul-portfolio/
├── index.html      page markup
├── css/style.css   all styles
├── js/main.js      animations, background dots, cursor, clock
├── README.md
├── LICENSE
└── .gitignore
```

## Run locally

```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
```

Open `index.html` in a browser. Or serve it locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy

**GitHub Pages**

1. Push the repo to GitHub.
2. Go to Settings, then Pages.
3. Set the source to the `main` branch and the root folder.
4. Save. The site will be live at `https://<your-username>.github.io/<repo-name>/`.

It also works on Netlify or Vercel by dropping the folder in.

## Customize

Content is in `index.html`, styles are in `css/style.css` and behaviour is in `js/main.js`.

| What | Where |
| --- | --- |
| Name and Hindi/other-language spellings | `<h1 class="nm">`, `<p class="hi">` and the `L` array in `js/main.js` |
| Skills on the wavy path | the `s` array at the top of `js/main.js` |
| Projects | the `.proj` rows in the Projects section |
| Internship cards | the `.cc` cards in the Experience section |
| Email and LinkedIn | the top bar, the footer and the `mailto:` links |
| Colours and fonts | the CSS variables in `:root` and the `.nm` and `.hi` rules in `css/style.css` |

The project rows currently link to the contact section. Replace each `href="#contact"` with your GitHub or live project link.

## Contact

- Email: sharmarahul0725@gmail.com
- LinkedIn: [linkedin.com/in/rahulsharmacuj](https://linkedin.com/in/rahulsharmacuj)

## License

All rights reserved. See `LICENSE`.
