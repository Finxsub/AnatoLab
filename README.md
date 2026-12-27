# AnatoLab

**Created by [Subash](https://github.com/Finxsub)** for MBBS anatomy revision.

[Open the anatomy atlas](https://finxsub.github.io/AnatoLab/)

- Watch joint movements and isolate individual contributing muscles.
- Explore 19 nerve models with routes, sensory territories and clinical tests.
- Review the Must know points, write a short answer from memory and check it with Quiz me.

## Using the atlas

The atlas opens in **Study** with the whole body visible. Switch to **Library** in the same panel to browse by category. On a laptop, click a structure for a quick fact beside the model. In **Study**, choose a layer, then open **Region** to move closer or **Quick study** to explore a topic. Use **Labels** to show names on the model. Choose **Detailed** to open individual points or **Quick revision** to review a few essential facts. This switch is also available in Isolated view and Compare.

Layer changes keep your rotation, zoom and pan. The back arrow in a topic restores your previous view. While comparing structures, you can add to a model without losing your angle or the open study card.

## Reveal underlying structures

Select the eye-off button to enter **Peel** mode. Click a visible muscle or other structure to remove its mesh, then click the newly exposed layer. Use the curved arrow to restore the last mesh, or the eye to restore all. This follows what is visible from your angle. It does not assign anatomical depth groups. Select Peel again to resume inspection.

In isolated view and Compare, use the tag button for labels. Click any structure name below the model to highlight it, center it and fit it at its default angle. Click again to recenter after moving. Drag to interrupt the camera. Use the eye-off action on a study card to hide that structure without unchecking it.

## Adjust the workspace

Drag the divider next to Study or Library, between Model A and B, or along the edge of the details panel. Focus a divider and use the arrow keys for smaller adjustments. Double-click it or press Enter to reset the size. In a narrow pane, drag the handle above the notes vertically. On very short screens, use **Details** to open the panel.

Open a bone’s **Landmarks** or a muscle’s **Parts** to explore one item at a time. A pin indicates an available 3D view. A book opens notes only. In Isolated view and Compare, choose the same item again to return to the structure. **Show origin** and **Show insertion** focus the corresponding muscle attachment.

## Compare anatomy

Check the boxes beside topics in the **Library** to isolate them together. The highlighted count at the top right tracks your selection across categories. Tap the count or **Compare** to use that group as Model A. On a phone, open the library with the panel icon, check several items, and tap **View** to return to the isolated model.

Click a topic name to study it without losing your checked items. Use **Clear** to deselect the whole group. A disabled checkbox means the atlas has no separate 3D model for that topic.

You can also open **Compare** directly from the atlas. If Model A is empty, it starts with the current topic when a 3D model is available. Use **Add structures** to search, filter and check several items, then choose **Done**. For example, load the radius, ulna and median nerve in A and the elbow joint in B.

- **Single** shows A alone. **Split** restores B beside it, or below it on a portrait phone. Your selections last until you clear them or reload the page.
- Drag to rotate, pinch or scroll to zoom, and Shift-drag to pan. **Link rotation** aligns both views. **Match scale** uses the same distance per screen pixel and synchronizes zoom. The reset button restores the default view.
- Tap a structure or its name to highlight it and open its study card. You can inspect a single bone inside a joint. Muscle cards show origin, insertion, action and nerve supply. Green and coral dots mark representative attachments, including estimated points. Scroll or expand the card for more information.
- Use the arrow keys or hold the teal arrows to pan the view. Shift plus an arrow key rotates the active model. Up moves the view higher, so the model moves down on screen. These controls work in the atlas, expanded and isolated views, both comparison panes and vertically in 3D spotter quizzes. Smaller chevrons scroll long lists and study panels.
- Use × to remove a selection. Shared parts appear once and stay visible while another selection includes them.
- Bones, muscles and nerves use their own meshes. Joints and modeled spaces include their surrounding parts in a static pose. Diagram-only topics and muscles without individual models are omitted. Use the atlas for movement playback.

## Running locally

A static, interactive anatomy atlas for musculoskeletal revision. Serve the folder from an HTTP server. No build, external API or API key is required. For local use, run `python3 -m http.server 8000` in this folder and open http://localhost:8000 in a recent browser.

### Optional development checks

In Codex Cloud, port 8000 is reserved. Run `python3 -m http.server 3000 --bind 127.0.0.1` instead. With Python Playwright and Chromium installed, run `python3 tests/compare.py` and `python3 tests/compare.py --cpu` against that server to check both rendering paths. Run `python3 tests/inspector.py` for resizing, revision and 3D focus, and `python3 tests/bone_data.py` for landmark coverage. Run `python3 tests/vertical.py` for model movement and panel scrolling. Run `python3 tests/continuity.py` to check that study actions keep the same page, canvas and camera.

For code review, install Graphify with `uv tool install graphifyy==0.9.134` and run `graphify update .`. Open `graphify-out/graph.html` for the interactive map or run `graphify callers modelFor` for a short list of call sites. The generated index is local and excluded from Git.

## GitHub Pages

Upload the extracted contents including index.html, img/ and .nojekyll at the repository root. Enable Pages in repository Settings, choose Deploy from a branch, then main and /(root). Wait for the Pages deployment to complete. All resource links are relative to the site root page. Serve .bin files as ordinary binary files without a Content-Encoding header for the underlying gzip data. The viewer decompresses these files in the browser.

## Study

Tap a structure or search by name. Solo muscle removes the skeleton. Origin and insertion dots are fixed, representative surface points, including some projected from the far side. Some are estimated. A single pair may represent one head of a group. Use the text to review the complete attachments. The anatomy guide in the header includes sources, coverage and limitations. Joint motion, ligament deformation and clinical events are simplified illustrations. The site is a revision aid. Verify material against your course and dissection manual. Practice items are original and do not predict exam frequency. Progress and bookmarks are stored locally when available.

## Credits

Meshes derived from [Z-Anatomy, the libre 3D atlas of anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) by Gauthier Kervyn and collaborators. BodyParts3D by The Database Center for Life Science, Kousaku Okubo, CC BY-SA 2.1 Japan. Cranial Nerves and Foramina by University of Dundee, CAHID, CC BY 4.0. Meshes selected, subdivided, reduced, mirrored, recolored and animated. Adapted model data and model views are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See font-license.txt for DM Sans and lucide-license.txt for Lucide icons. Retain all attributions and notices when redistributing.
