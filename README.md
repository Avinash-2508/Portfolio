# Avinash Ponneboina | Portfolio

My interactive one-page portfolio, focused on cloud, DevOps and full-stack development.

![Hero section of the portfolio](client/public/images/portfolio-hero.webp)

## Features

- **Infrastructure lab:** simulated Podman and Azure deployments, plus an incident drill where you recover a failing API
- **Cloud learning:** what I've learned about Azure, containers and automation, and what I'm studying now
- **Project demos:** a live queue simulation for WaitLess and flashcards for StuHub
- **Contact form:** saves messages to PostgreSQL, with validation, rate limiting and a honeypot against spam
- **Light and dark themes**, a mobile layout and support for reduced motion

The lab demos run entirely in the browser. They don't create any real cloud resources.

## Tech stack

| Part | Tools |
| --- | --- |
| Front end | React 18, Vite, Tailwind CSS 4, Framer Motion, Lenis |
| Back end | Node.js, Express, Helmet |
| Database | PostgreSQL (optional) |

## Run it locally

You need [Node.js](https://nodejs.org) 22.9 or newer.

```bash
npm run setup   # first time only: installs the root, client and server packages
npm run dev     # site on http://localhost:5173, API on http://localhost:5050
```

If port 5173 is busy, Vite prints the address it used instead.

## Environment variables

Both files are optional for local development. Never commit a real `.env` file.

| Copy this | To this | What it sets |
| --- | --- | --- |
| `client/.env.example` | `client/.env` | `VITE_SITE_URL`: the live site address, used for link previews |
| `server/.env.example` | `server/.env` | `PORT`, `DATABASE_URL`, `PGSSL`, `CORS_ORIGIN` |

## Contact form database

1. Create the database: `psql -U postgres -c "CREATE DATABASE portfolio;"`
2. Copy `server/.env.example` to `server/.env` and set your PostgreSQL password in `DATABASE_URL`.
3. Restart `npm run dev`. The `contact_messages` table is created automatically.

Without a database the site still works. The form says it couldn't save the message and offers to send it by email.

To read messages:

```bash
psql -U postgres -d portfolio -c "SELECT * FROM contact_messages ORDER BY created_at DESC;"
```

## Project structure

```text
client/
  public/           Images, résumé PDF and favicon
  originals/        Editable résumé (resume.html)
  src/
    components/     Page sections and shared UI
    data/content.js Text, projects, skills and certifications
    index.css       Colours and fonts
server/
  index.js          Contact API; also serves the built site
```

## Edit the content

| What | Where |
| --- | --- |
| Text, projects, skills, certifications, timeline | `client/src/data/content.js` |
| Infrastructure lab | `client/src/components/InfrastructureLab.jsx` and `IncidentDrill.jsx` |
| Photos | `client/public/images/` |
| Résumé | Edit `client/originals/resume.html`, then save it as `client/public/Avinash_Ponneboina_Resume.pdf` |
| Colours and fonts | `client/src/index.css` (`:root` is light, `.dark` is dark) |

## Deploy

```bash
npm run build   # builds client/dist
npm start       # Express serves the site and the API on one port
```

- **Site and API together:** host it as one Node service (for example Render or Railway) with a hosted PostgreSQL database, and set `PGSSL=true` if the database needs SSL.
- **Site only:** deploy `client/` to Vercel or Netlify. The contact form then uses its email fallback.

Set `VITE_SITE_URL` to the live address before building, so link previews show the right image.

## Contact

- GitHub: [Avinash-2508](https://github.com/Avinash-2508)
- LinkedIn: [avinash-ponneboina](https://www.linkedin.com/in/avinash-ponneboina-742408350/)
- Email: [avinash.ponneboina@gmail.com](mailto:avinash.ponneboina@gmail.com)
