# FrosteddXD Chunk Calculator

A Minecraft Bedrock Edition chunk calculator and visualization utility.

## Features

- Calculate 16×16 chunk coordinates.
- Supports negative world coordinates.
- Calculate local X and Z positions.
- Visualize player position within a chunk.
- Display chunk boundaries and world coordinates.
- Generate emerald-block `/fill` commands.
- Copy coordinates and commands.
- Responsive desktop and mobile interface.

## Installation

No build tools or dependencies are required.

1. Download or clone this repository.
2. Open `index.html` in a browser.
3. Enter your Minecraft world coordinates.
4. Press Calculate Chunks.

## Project structure

```text
index.html
style.css
script.js
assets/
  skin-head.png
README.md
CHANGELOG.md
LICENSE
.gitignore
```

## Chunk calculation

Minecraft chunks are 16 blocks wide and 16 blocks long.

Chunk coordinate:

`Math.floor(worldCoordinate / 16)`

Local coordinate:

`((worldCoordinate % 16) + 16) % 16`

Floor division is important for calculating negative coordinates correctly.

## Highlight command

The generated command uses:

```mcfunction
/fill x1 y z1 x2 y z2 minecraft:emerald_block
```

It replaces blocks at the selected Y level. Use it carefully.

## Deployment

This is a static website and can be hosted using GitHub Pages.

1. Push the files to your repository.
2. Open Settings.
3. Select Pages.
4. Choose Deploy from a branch.
5. Select `main` and `/ (root)`.
6. Save.

## Credits

Created by FrosteddXD.

## License

MIT
