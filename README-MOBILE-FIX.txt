Bear Office – iPhone 7 Plus / iOS 15 compatibility patch

This patch keeps the original Three.js 3D scene. It pins Three.js to r160.1,
which retains the WebGL1 compatibility path, and applies lighter renderer
settings only on iPhone/iPad. Desktop renderer settings are unchanged.

IMPORTANT: GitHub Pages serves the built dist/ files, so source changes alone
will not change the live site.

From this project folder run:
  npm install
  npm run build

Then commit/upload the regenerated dist/ folder (and package.json) to GitHub.
Do not upload only src/main.js. Test on the iPhone after the Pages deployment
finishes; no physical iPhone test has been performed for this patch.
