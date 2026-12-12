# Nikita & Yash Wedding Invitation

Wedding invitation for 1 January 2027 at Rajnandini Banquet, Dhanori, Pune.

The site includes an animated opening, music, a date reveal, a countdown, the full wedding schedule, Google Maps directions, an illustrated photo booth, and a shareable RSVP.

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

- `dist/index.html` contains the names, family details, invitation text, and page sections.
- `dist/invite.js` contains the event schedule, map link, countdown, animations, and RSVP behavior.
- `dist/style.css` contains the fonts, colors, spacing, and responsive layout.
- `dist/assets` contains the images, fonts, films, and music.

RSVP replies are prepared on the guest’s device. Guests select a recipient in their messaging app. The website does not store submissions on a server.
