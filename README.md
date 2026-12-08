# Maha's Birthday Website

Two folders:

  upload-to-github/        Put THIS on GitHub. It is the website.
      index.html           The page
      css/style.css        Colours and layout
      js/app.js            Animations and behaviour
      js/vault.js          Lock settings (no secret inside)
      assets/media/*.bin   All pictures, the video and the song, LOCKED
      assets/public/       The video shown when the code is wrong

  keep-on-your-computer/   NEVER upload this.
      originals/           Your real photos, video and song
      encrypt-assets.mjs   Locks the originals with your secret code

## Deploy
1. Open your repository, tap Add file > Upload files.
2. Drag in the CONTENTS of upload-to-github (index.html, css, js, assets, .nojekyll).
3. Commit. Then Settings > Pages > Branch: main, folder / (root) > Save.
4. Your site: https://<your-username>.github.io/<repo-name>/

## Change a photo, the video, the song or the secret code
1. Replace the file inside keep-on-your-computer/originals (keep the same file name).
2. Install Node.js (nodejs.org), open a terminal in keep-on-your-computer and run:
       node encrypt-assets.mjs "your-secret-code"
3. Upload the changed files in upload-to-github again.
