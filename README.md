# Flicky Photobooth

A browser based photobooth built with HTML, CSS, and JavaScript. Choose a photo layout, select pose guides, take pictures with your camera, and download a finished photo strip.

## Features

- Choose from four photo layouts.
- Select solo, duo, or trio pose guides.
- Pick a border style or use no border.
- Take photos with a countdown and retake individual shots.
- Download the finished photo strip as a PNG.

## Run locally

From the project folder, start a local web server. If Python is installed, run:

```sh
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser. Select **START** and allow camera access when prompted. Camera access requires localhost or HTTPS.

## Project files

- `index.html` contains the screens and controls.
- `style.css` contains the styling and animations.
- `script.js` handles the photobooth flow, camera, and photo export.
- `images/` contains the curtain, start photos, and pose guides.