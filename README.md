# Flicky Photobooth

A browser based photobooth for creating and downloading photo strips. Built with HTML, CSS, and JavaScript, Flicky guides visitors through layout selection, pose inspiration, camera capture, and a printable result.

## Features

- Four layouts with one to four photo slots
- Optional borders with fourteen styles, including film, hearts, and vintage paper
- Solo, duo, and trio pose guides
- Live camera preview, a three second countdown, and individual photo retakes
- Animated photo strip preview and high resolution PNG download
- A fresh session button for taking another strip

## Getting started

The project is a static website with no build step. You need a modern browser with a camera and a local web server.

1. Clone or download this repository.
2. Open a terminal in the project folder.
3. Start a local server. With Python installed, run

   ```sh
   python -m http.server 8000
   ```

4. Open [http://localhost:8000](http://localhost:8000).
5. Select **START** and allow camera access when prompted.

On Windows, `py -m http.server 8000` is another option if `python` is unavailable. Press `Ctrl+C` in the terminal to stop the server.

## Using the photobooth

1. Choose a layout and decide whether to add a border.
2. Select pose guides for the photo slots.
3. Start the camera countdown and review each photo. Retake a photo or select **Looks Good** to continue.
4. Download the finished PNG or select **ONE MORE** to start another session.

## Project structure

```text
photobooth/
├── index.html       # Screen markup and controls
├── style.css        # Layout, styling, and animations
├── script.js        # Session flow, camera capture, and PNG export
├── images/          # Start images, curtain, and pose guides
├── CHANGELOG.md     # Release notes
└── README.md        # Project documentation
```

## Browser notes

Camera access requires a secure context, such as HTTPS or localhost. If the camera does not open, check the browser's camera permission and make sure another application is not using it. The page loads fonts from Google Fonts and uses local fallback fonts when those are unavailable.

## Releases

See [CHANGELOG.md](CHANGELOG.md) for the current development notes. The project is served directly from its source files and does not require a compiled package.