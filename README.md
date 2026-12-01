# This project was built with React + Vite

It is my porfolio that I built recently in order to showcase my projects.
Technologies used include Context Api, TailwindCss, Reactjs

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

In order to run the project
First Run "npm install" to install all dependencies
Then Run "npm run dev" to start the projects

## Blog, Library and Music

The site runs standalone: these pages read their content from `src/data/fallback.json`, so no backend is needed. To add a post, book or track, edit that file.

To use the API in `../backend` (NestJS + MongoDB) instead, set `VITE_API_URL` in `.env` (see `.env.example`), e.g. `http://localhost:3000/api`, and restart the dev server. If the API then can't be reached, the pages fall back to the bundled copy and say so.
