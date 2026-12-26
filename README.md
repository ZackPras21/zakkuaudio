# Portfolio

Static site (HTML, CSS, JavaScript). No build step.

## Edit
- `content.js`: photo, LinkedIn, email, phone, form, videos, projects, experience.
- `index.html`: headline and About text.
- `assets/images/`: put your photo and project images here, then update the paths in `content.js`.
  File names are case-sensitive on GitHub.

Open `index.html` in a browser to preview.

## Publish on GitHub Pages
1. Create a public repository named `YOURUSERNAME.github.io`.
2. Click **Add file > Upload files**, drag in everything **inside** this folder, then **Commit changes**.
   `index.html` must be at the top level of the repository.
3. Go to **Settings > Pages**. Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. After a few minutes the site is live at `https://YOURUSERNAME.github.io`.

## Contact form
GitHub Pages cannot send email itself. Create a form at https://formspree.io and paste its URL
into `formEndpoint` in `content.js`. Until then the button opens the visitor's email app.
