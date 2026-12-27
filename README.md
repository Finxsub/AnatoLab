# AnatoLab

**Created by [Subash](https://github.com/Finxsub)** for MBBS anatomy revision.

[Open the anatomy atlas](https://finxsub.github.io/AnatoLab/)

- Watch joint movements and isolate individual contributing muscles.
- Explore 19 nerve models with routes, sensory territories and clinical tests.
- Review the Must know points, write a short answer from memory and check it with Quiz me.

## Running locally

A static, interactive anatomy atlas for musculoskeletal revision. Serve the folder from an HTTP server. No build, external API or API key is required. For local use, run `python3 -m http.server 8000` in this folder and open http://localhost:8000 in a recent browser.

## GitHub Pages

Upload the extracted contents including index.html, img/ and .nojekyll at the repository root. Enable Pages in repository Settings, choose Deploy from a branch, then main and /(root). Wait for the Pages deployment to complete. All resource links are relative to the site root page. Serve .bin files as ordinary binary files without a Content-Encoding header for the underlying gzip data. The viewer decompresses these files in the browser.

## Study

Tap a structure or search by name. Solo muscle removes the skeleton. Origin and insertion dots are fixed, representative surface points, including some projected from the far side. Some are estimated. A single pair may represent one head of a group. Use the text to review the complete attachments. The anatomy guide in the header includes sources, coverage and limitations. Joint motion, ligament deformation and clinical events are simplified illustrations. The site is a revision aid. Verify material against your course and dissection manual. Practice items are original and do not predict exam frequency. Progress and bookmarks are stored locally when available.

## Credits

Meshes derived from [Z-Anatomy, the libre 3D atlas of anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) by Gauthier Kervyn and collaborators. BodyParts3D by The Database Center for Life Science, Kousaku Okubo, CC BY-SA 2.1 Japan. Cranial Nerves and Foramina by University of Dundee, CAHID, CC BY 4.0. Meshes selected, subdivided, reduced, mirrored, recolored and animated. Adapted model data and model views are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See font-license.txt for DM Sans and lucide-license.txt for Lucide icons. Retain all attributions and notices when redistributing.
