# Rahul Sharma - Portfolio

My personal portfolio site. Plain HTML, CSS and JavaScript, no build step, no dependencies.

I'm a final-year B.Tech CSE student specializing in cybersecurity at Central University of Jammu. The site covers my internships, projects and the things I'm learning.

The layout and feel are inspired by [itsvg.in](https://itsvg.in).

## What's in it

- Large name hero with a 3D tilt that follows the mouse
- Letters change colour on hover and blink once on load
- Surname in Hindi that slowly fades through other languages (Japanese, Chinese, Urdu, Telugu, Tamil and more)
- Skills scrolling along a wavy path behind the name
- Line burst from the cursor on every click
- Live clock and date in the top bar
- Floating dock navigation at the bottom
- Terminal card, project list, stats and swipeable internship cards
- Responsive, with reduced-motion support

## Tech

Plain HTML, CSS and JavaScript. The only external resource is the Inter font from Google Fonts.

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
