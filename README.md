# Flicky Photobooth

A browser based photobooth for creating personalized photo strips. Flicky combines pose inspiration, decorative borders, and live camera capture in a simple, guided experience.

**[Open the live photobooth](https://photobooth-lyart-one.vercel.app/)** · [View source on GitHub](https://github.com/KavitaChaudhary16/flicky-photobooth)

## Features

- Four layouts for strips with one to four photos
- Fourteen border styles, plus a no border option
- Solo, duo, and trio pose guides
- Live camera preview with a three second countdown
- Individual photo review and retakes
- Animated strip preview and high resolution PNG download

## How to use

1. Open the [live photobooth](https://photobooth-lyart-one.vercel.app/) and select **START**.
2. Choose a layout and an optional border.
3. Select pose guides for the photo slots.
4. Allow camera access, take each photo, and select **Looks Good** or retry.
5. Download the finished strip or select **ONE MORE** to start again.

## Run locally

The project uses HTML, CSS, and JavaScript and needs no build step. A modern browser and a local web server are required for camera access.

```sh
git clone https://github.com/KavitaChaudhary16/flicky-photobooth.git
cd photobooth
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). On Windows, `py -m http.server 8000` also works if Python is installed. Press `Ctrl+C` to stop the server.

Camera access requires HTTPS or localhost. If the camera does not open, check the browser's camera permission and whether another application is using it. Google Fonts are used when available, with local fallback fonts.

## Project structure

```text
photobooth/
├── index.html       # Screens and controls
├── style.css        # Layout, visual styles, and animations
├── script.js        # Session flow, camera capture, and PNG export
├── images/          # Start artwork, curtain, and pose guides
├── CHANGELOG.md     # Development and release notes
└── README.md        # Project documentation
```

## Deployment

The production site is hosted on Vercel at [photobooth-lyart-one.vercel.app](https://photobooth-lyart-one.vercel.app/). The repository is connected to the Vercel project through GitHub. For a new deployment, import the repository into Vercel using the **Other** preset and the repository root. No build command is needed.

## Release notes

See [CHANGELOG.md](CHANGELOG.md) for changes and release notes.