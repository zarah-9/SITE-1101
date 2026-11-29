# The Curiosity Project

A responsive academic portfolio for Zahra Baghirzade, built around mathematics, Computer Science, research and continuous learning.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript

## Features

- Six-page responsive portfolio
- Academic profile and achievement archive
- Project case studies with the provided logic-gates video
- Ordered portfolio: homepage portrait, three projects, then four academic experiences
- Professional research archive with model-comparison results and supplied paper visuals
- Click-to-expand photo evidence gallery
- CV-style resume
- Basel problem in the Thinking Room
- Persistent XP, missions and achievement progress using `localStorage`
- Semantic navigation and reduced-motion support

## Local preview

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## GitHub Pages

The site uses relative paths and has no build step, so it can be deployed by enabling GitHub Pages from the repository's `main` branch and selecting the root directory.

## Replacing media

The supplied photographs and research figures are stored under `assets/images`. The homepage portrait, Logic Gates, Hour of AI, Tomorrow’s Scientists, Prague Conference, Cambridge Programme and Research Proposal sections use those files directly. Only the Robotics photograph and video links for Hour of AI and Robotics remain to be supplied.

Some original asset folders have spaces or punctuation in their names. Their encoded URL paths in HTML (for example `%20`) refer to those existing folder names.

## Portfolio order

1. Homepage profile photograph
2. Building the Logic Gates
3. Hour of AI
4. Robotics (no image yet)
5. Tomorrow’s Scientists
6. International Conference in Prague
7. Advanced Research Programme in Cambridge
8. Research Proposal: Structural Determinants of Model Vulnerability to Data Leakage

## Editing content

Update page copy directly in the corresponding HTML file:

- `index.html`: home page
- `about.html`: academic profile
- `projects.html`: practical projects
- `research.html`: research and experience
- `resume.html`: CV
- `thinking-room.html`: mathematical challenges

Shared visual styles are in `css/base.css`; page-specific styles live beside it. The XP and mission system is in `js/gamification.js`.
