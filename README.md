# The Curiosity Project

A responsive academic portfolio for Zahra Baghirzade, bringing together Computer Science, mathematics, research, projects, and interactive adventures.

## Technology

- HTML5, CSS3, and vanilla JavaScript
- No build step or package installation required
- `localStorage` for portfolio XP and adventure progress

## Portfolio pages

- `index.html` — Home and Adventure 01, Launch Meadow
- `about.html` — Academic profile and a four-sector interactive journey
- `projects.html` — Logic Gates, Hour of AI, Robotics, and Adventure 02, The Inventor's Workshop
- `research.html` — Four research and experience entries, with Adventure 03's game above the classic page
- `resume.html` — CV and academic achievements, with the Adventure 04 games above the four-room map
- `thinking-room.html` — Interactive mathematical problems
- `adventure-04.html` — The Missing Researcher

## Adventures

1. **Launch Meadow** — Explore the meadow, complete project questions, and visit the Logic Gates, Hour of AI, and Robotics project sections.
2. **The Inventor's Workshop** — Explore logic-gate challenges and circuits connected to the portfolio projects.
3. **The Learning Lab** — Interactive research and learning challenges.
4. **The Missing Researcher** — Play the Shadow Archive (six academic keys), Research Laboratory (four projects), and Knowledge Lab (five collections) games, then open the Final Archive. On Resume, the games appear first, followed by the original four-room campus map and full CV.

Adventure 04 saves room, position, collected keys, and completed checklists across portfolio navigation and browser reloads. The Replay Adventure 04 control starts a fresh run; XP is stored separately.

The About page's interactive journey covers Zahra's profile, A-level results, admissions tests, and music and school awards. Use its controls to explore the four sectors, or choose **Skip game, read About** to go straight to the profile.

## Research and archive materials

The Research & Experience page includes:

- Tomorrow's Scientists 2025
- International Conference on Engineering and Natural Sciences
- Advanced Research Programme in Cambridge
- Research proposal on model vulnerability to data leakage

The repository includes the NOCN Research Skills for Academic Study certificate and a professor reference letter under `assets/`. The Cambridge programme topic table is available as a linked SVG image.

## Project media

Project photographs and research figures are stored under `assets/images/`. The Logic Gates, Hour of AI, and Robotics project sections link to their videos. Filenames in some image folders contain spaces; use URL-encoded paths such as `%20` in HTML.

## Run locally

From the repository root, start a static server:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## GitHub Pages

The site uses relative paths and has no build step. To deploy, enable GitHub Pages for the `main` branch and select the repository root as the publishing source.

## Editing content

- `index.html`, `about.html`, `projects.html`, `research.html`, and `resume.html` contain the corresponding portfolio content.
- `thinking-room.html` contains the Thinking Room interface.
- `adventure-03.html` and `adventure-04.html` contain standalone adventure interfaces; internal Adventure 03 links open its game embedded on `research.html`.
- Shared navigation and media behavior live in `js/site.js`; XP and portfolio progression are in `js/gamification.js`.
- Adventure logic and styles live under `game/`.
- Shared styles are in `css/base.css`, with page-specific styles in `css/`.
