# Nikita & Yash Wedding Invitation

Wedding invitation for 1 January 2027 at 6:00 PM at Rajnandini Banquet, Dhanori, Pune.

The site includes an animated opening, music, a date reveal, a countdown, Google Maps directions and an illustrated photo booth.

## Deploy on Netlify

Import this GitHub repository into Netlify and select the `main` branch. Netlify reads `netlify.toml` automatically.

- Leave the build command empty.
- Use `dist` as the publish directory.
- No environment variables or package installation are required.

## Deploy on Vercel

Import this repository using the repository root as the Root Directory. The included `vercel.json` selects the static website in `dist`.

- Framework Preset is Other.
- The build command is empty.
- The Output Directory is `dist`.
- No environment variables are required.

Deployments connected to the `main` branch receive new commits automatically.

## Preview locally

Run `python -m http.server 8080 --directory dist` from this repository, then open `http://localhost:8080`.

## Edit the invitation

- `dist/index.html` contains the names, family details, invitation time, and directions link.
- `dist/invite.js` contains the countdown, media loading, and animations.
- `dist/style.css` contains the fonts, colors, spacing, and responsive layout.
- `dist/assets` contains the images, fonts, films, and music.
