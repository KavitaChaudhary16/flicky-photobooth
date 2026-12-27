# Flicky Photobooth

A browser photobooth for creating personalized photo strips. Choose a layout and pose guides, capture photos with your camera, and download a finished PNG.

[Open the live photobooth](https://photobooth-lyart-one.vercel.app/) · [GitHub repository](https://github.com/KavitaChaudhary16/flicky-photobooth)

## Screenshots and demo

The live demo is available through the link above.

![Flicky start screen](docs/start.png)

| Choose a layout                      | Choose pose guides                |
| ------------------------------------ | --------------------------------- |
| ![Layout selection](docs/layout.png) | ![Pose selection](docs/poses.png) |

## Features

- Four layouts for one to four photos
- Fourteen border styles and a no-border option
- Solo, duo, and trio pose guides
- Live camera preview, countdown, and individual retakes
- Animated strip preview and high-resolution PNG export

## Tech stack

| Technology       | Purpose                                        |
| ---------------- | ---------------------------------------------- |
| HTML and CSS     | Screens, responsive positioning, and animation |
| JavaScript       | Session flow and interactions                  |
| Canvas API       | Photo capture and PNG composition              |
| MediaDevices API | Camera access                                  |
| Web Audio API    | Countdown and shutter sounds                   |

## Run locally

```sh
git clone https://github.com/KavitaChaudhary16/flicky-photobooth.git
cd flicky-photobooth
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). On Windows, `py -m http.server 8000` also works if Python is installed. Press `Ctrl+C` to stop the server.

The camera requires HTTPS or localhost and browser permission. Google Fonts are used when available, with local fallback fonts.

## Use the photobooth

1. Select **START** and choose a layout and optional border.
2. Choose pose guides for the photo slots.
3. Allow camera access and capture each photo.
4. Select **Looks Good** or retry the current photo.
5. Download the strip or select **ONE MORE** to start again.

## Privacy

Photos are captured and composed in the browser. The project script does not upload captured photos to a server. Photos are held in the current page session until it is reset or closed. The site may request external Google Fonts resources.

## Project structure

```text
flicky-photobooth/
├── index.html          # Screens and controls
├── style.css           # Visual styles and animations
├── decor.js            # Shared decorative SVG artwork
├── layouts.js          # Layout, border, and pose selection
├── camera.js           # Camera, countdown, and photo review
├── export.js           # Strip preview and PNG export
├── sound.js            # Web Audio effects
├── images/             # WebP artwork and pose guides
├── .github/workflows/  # Validation workflow
├── LICENSE            # MIT license for project code
├── ASSET_CREDITS.md   # Artwork provenance and rights status
├── CHANGELOG.md       # Release history
└── README.md          # Project documentation
```

## Development and validation

The site runs without a build step. For development checks, install Node.js 22 or later and run

```sh
npm install
npm run validate
npm run format:check
```

Use `npm run format` to format the source files.

## Deployment

The production site is hosted on Vercel. To deploy a new copy, import the repository using the **Other** preset and select the repository root. No build command is needed.

## Future improvements

- Expand the demo gallery with mobile screenshots.
- Add automated browser tests for the selection and export flow.
- Explore additional layouts and accessible camera controls.

## Author

Kavita Chaudhary · [GitHub](https://github.com/KavitaChaudhary16)

## License and credits

Project code is available under the [MIT License](LICENSE). Artwork rights may differ. See [ASSET_CREDITS.md](ASSET_CREDITS.md) for the current provenance status.
