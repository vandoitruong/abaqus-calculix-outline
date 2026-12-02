# Abaqus/CalculiX Outline

Adds **syntax highlighting**, an **Outline**, **breadcrumbs** and **Go to Symbol in Editor**
(`Ctrl+Shift+O`) for Abaqus and CalculiX input files (`.inp`, `.inc`).

Most Abaqus extensions only color the file. This one also tells VS Code what the file contains,
so you can jump through a 30,000-line input deck in a click.

![Outline and breadcrumbs for a CalculiX indentation model](images/outline.png)

## Features

### Syntax highlighting

| Colored as | Examples |
| --- | --- |
| Block keywords | `*Part`, `*Assembly`, `*Instance`, `*Step`, `*End Step` |
| Procedures | `*Static`, `*Dynamic`, `*Frequency`, `*Heat Transfer` |
| Model data | `*Node`, `*Element`, `*Nset`, `*Elset`, `*Surface`, `*Solid Section` |
| Materials | `*Material`, `*Elastic`, `*Plastic`, `*Density`, `*Deformation Plasticity` |
| Interactions | `*Contact Pair`, `*Surface Interaction`, `*Surface Behavior`, `*Friction` |
| Loads and BCs | `*Boundary`, `*Cload`, `*Dload`, `*Amplitude`, `*Initial Conditions` |
| Output (Abaqus and CalculiX) | `*Output`, `*Node Output`, `*Node File`, `*El File`, `*Node Print` |
| Parameters | `name=`, `type=` and flags such as `Nlgeom` |
| Data lines | numbers (`1E-05`, `-2.5e+3`), set names, `ENCASTRE` / `XSYMM` / ... |
| Comments | `** ...` |

Keywords are case-insensitive, as in Abaqus and CalculiX.

### Outline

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

## Other Abaqus extensions

This extension already includes highlighting, so you don't need another Abaqus highlighter.
If you keep one installed, both claim `.inp` files and VS Code picks one grammar,
so the colors you see may come from either extension. The Outline still works with any
extension that uses the `abaqus` or `calculix` language id.

## Credits

The highlighting color groups are inspired by
[Abaqus Input File](https://github.com/jeffbaylor/AbqCCX_INP_VSCode_Extension) by Jeff Baylor (MIT).

## Feedback

Found a keyword that is grouped wrongly or missing? Open an issue at
https://github.com/vandoitruong/abaqus-calculix-outline/issues

## Author

**vandoitruong** — [github.com/vandoitruong](https://github.com/vandoitruong)

This extension was written with the help of [Claude](https://claude.com/claude-code)
(Claude Opus 5.5 in Claude Code, by Anthropic).

## License

MIT © vandoitruong
