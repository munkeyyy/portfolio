# Portfolio

An animated portfolio site for a web developer, built with React and Vite.

**Live:** https://munkeyyy.github.io/portfolio/

## Features

- **Loading screen:** a large counter that waits for fonts and images, then lifts away in columns. Click or press a key to skip.
- **Scroll animations:** split-letter headings, image wipes and staggered reveals, with smooth scrolling.
- **Physics letters:** in the About section, letters fall and pile up when touched, and return as you scroll.
- **Fluid Work list:** on hover, a WebGL fluid simulation bends the project list and leaves black smoke behind the cursor.
- **Project pages:** card-style page transitions and a parallax cover image.

Most motion is reduced or switched off for visitors who have "reduce motion" turned on.

## Built with

React 19, Vite, Tailwind CSS 4, GSAP (ScrollTrigger and SplitText), Lenis, Matter.js, WebGL2 and Lucide icons.

## Getting started

You need Node.js 22 (the version used for deployment).

```bash
git clone https://github.com/munkeyyy/portfolio.git
cd portfolio
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Serve the built site locally |
| `npm run lint` | Lint the JavaScript files (`.ts` and `.tsx` are not covered) |

## Editing the content

Projects, services, social links, navigation and the contact email are in [`src/data/content.js`](src/data/content.js).

To add a project, add an entry to `PROJECTS`:

```js
{
  slug: "my-project",                        // page address: #/work/my-project
  title: "My Project",
  image: asset("projects/my-project.jpg"),   // file in public/projects/
  summary: "One line about the project.",    // the fields from here down are optional
  details: ["A paragraph.", "Another paragraph."],
  role: "Developer",
  year: "2026",
  tags: ["React", "Node"],
  url: "https://example.com",
}
```

Landscape images at about 3:2 work best. The edges of the cover image are cropped by the parallax effect.

Some text lives in the components:

| To change | Edit |
| --- | --- |
| Hero headline and intro | `src/components/hero.tsx` |
| About text | `src/components/about.tsx` |
| Name in the signature | `src/components/signature.tsx` |
| Page title and description | `index.html` |

The name "John Doe" also appears in the header, footer, loader and page transition. Search `src/` for it when replacing it.

## Project structure

```
public/              images and the tab icon
src/
  data/content.js    editable content
  components/        sections, loader and effects
  assets/            fonts
  App.jsx            page layout and smooth scrolling
  index.css          global styles and page transition
```

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). In a fork, set **Settings → Pages → Source** to **GitHub Actions**.

Project pages use `#/` addresses and asset paths are relative, so the site also works from a sub-folder or any static host.

## Placeholder content

The name, email, portrait, project artwork and the two "Sample" projects are placeholders. Replace them before using the site as your own.
