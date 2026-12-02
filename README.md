# Abaqus/CalculiX Outline

Adds an **Outline**, **breadcrumbs** and **Go to Symbol in Editor** (`Ctrl+Shift+O`) for
Abaqus and CalculiX input files (`.inp`, `.inc`).

Syntax highlighting extensions for Abaqus usually only color the file. This extension
tells VS Code what the file contains, so you can jump through a 30,000-line input deck in a click.

![Outline and breadcrumbs for a CalculiX indentation model](images/outline.png)

## Features

- Every keyword line (`*Node`, `*Element`, `*Nset`, `*Boundary`, ...) shows up as a symbol,
  labelled with its `name=` / `nset=` / `elset=` value. The other parameters appear as detail text.
- Nested structure:
  - `*Part`, `*Assembly`, `*Instance` and `*Step` are containers, closed by their `*End ...` line.
  - `*Material` groups the property keywords that follow it (`*Elastic`, `*Plastic`, `*Density`, ...).
- Steps are numbered (`Step 1`, `Step 2: Load`, ...), which helps with CalculiX decks where
  steps have no name.
- Handles keyword lines continued with a trailing comma.
- `Ctrl+/` toggles `**` comments.

Example Outline for a CalculiX indentation model:

```
Heading
Node
Element: SPC_PRT          type=CAX4
Nset: SPC_BOT
Surface: SPC_SF           type=Element
Material: SUS304
  Elastic
  Plastic
Solid section: SPC_PRT    material=SUS304
Contact pair              interaction=SI, type=Node to surface
Step 1                    inc=1000, Nlgeom
  Static
  Boundary
  Cload                   amplitude=Force
  Node file
```

## Works with syntax highlighters

The extension registers the `abaqus` language for `.inp` / `.inc` itself, so it also works
on its own. It also works alongside existing Abaqus/CalculiX syntax highlighting extensions
that use the `abaqus` or `calculix` language id.

## Feedback

Found a keyword that is grouped wrongly or missing? Open an issue at
https://github.com/vandoitruong/abaqus-calculix-outline/issues

## Author

**vandoitruong** — [github.com/vandoitruong](https://github.com/vandoitruong)

## License

MIT © vandoitruong
