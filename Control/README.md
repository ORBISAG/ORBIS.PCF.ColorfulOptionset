# Colorful Choice

> **Credits:** This control is a revamp of the [Colorful Optionset](https://github.com/ORBISAG/ORBIS.PCF.ColorfulOptionset) by **[Diana Birkelbach](https://github.com/brasov2de)** ([ORBIS AG](https://github.com/ORBISAG)). The idea of showing each option's own colour from the column definition, the per-option JSON icon setting and the sort option are Diana's. This version rebuilds it on Fluent UI v9 and adds the features below. See [ORIGIN.md](ORIGIN.md).

A choice (option set) field that shows the colour you gave each option in the column definition, as a coloured icon before the text or as a coloured pill. Statuses, priorities and categories become readable at a glance, on the form and in the list.

![Preview](docs/preview.png)

## Works with
- [x] Model-driven apps
- [ ] Canvas apps (not tested; option colours come from Dataverse column metadata)
- [ ] Power Pages (not tested)

## What's new compared with the original

| | Original (v0.0.9) | Revamp (v2.0.0) |
|---|---|---|
| Look | Fluent UI v8 dropdown with a custom grey theme | Fluent UI v9 dropdown, the same as modern Power Apps |
| Theme | Fixed | Follows the app's modern theme; appearance can be set |
| Show colour as | Icon | Icon, or a coloured **pill** with readable black or white text |
| Icons | Any Fluent UI v8 icon-font name (loads the whole icon font) | 29 bundled SVG icons; the common v8 names (CircleShapeSolid, Emoji2, Sad, FavoriteStarFill...) still work |
| Per-option JSON | ✅ | ✅ same format; a broken JSON no longer breaks the control |
| Empty choice | Always shown | Hidden for required columns |
| Options with no colour | White dot (invisible on white) | Neutral grey icon |
| Field security | Not handled | Masked (****) or read-only when the user lacks access |
| Size of the bundle | Fluent v8 icons initialised at load | 30 KB; React and Fluent come from the platform |

## Install
1. Download `ColorfulOptionset_managed.zip` from the latest release.
2. In [make.powerapps.com](https://make.powerapps.com): **Solutions → Import solution**, then pick the zip.

To build it yourself, see [Build](#build).

## Set up

### 1. Give the options colours
In [make.powerapps.com](https://make.powerapps.com) open the table, then the choice column (or the global choice). Select each option and set its **Color**. Options with no colour (or white) get a neutral grey icon.

### 2. Add the control to the form
1. Open the form in the form designer and select the **choice** field.
2. **Components → + Component → Colorful Choice**.
3. Optionally set **Icon**, **Sort by**, **Show colour as** and **Appearance**.
4. Save and publish.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| Choice field | Choice | | The field to show and edit (required) |
| Icon | Text | Circle | An icon name, `None`, or JSON per option value (see below) |
| Sort by | Value / Text | Value | *Value* keeps the order from the column definition |
| Show colour as | Icon / Pill | Icon | A coloured icon before the text, or the text in a coloured pill |
| Appearance | Filled darker / Outline / Underline / Filled lighter | Filled darker | *Filled darker* matches modern model-driven forms |

### Icons
Names (not case sensitive): `Circle`, `Square`, `Diamond`, `Triangle`, `Star`, `Heart`, `Flag`, `Check`, `Dismiss`, `Warning`, `Error`, `Info`, `Question`, `Clock`, `Happy`, `Neutral`, `Sad`, `Like`, `Dislike`, `Up`, `Down`, `Right`, `Lock`, `Person`, `Fire`, `Sparkle`, `Pause`, `Play`, `Half`, or `None`.

The Fluent UI v8 names that people used with the original are mapped to these, for example `CircleShapeSolid` → Circle, `FavoriteStarFill` → Star, `Emoji2` → Happy, `Sad` → Sad, `CompletedSolid` → Check, `WarningSolid` → Warning. The full list is in [options.ts](ColorfulOptionset/options.ts). An unknown name falls back to Circle.

### Different icons or colours per option
Same format as the original: JSON keyed by option **value**. Each entry can have an `icon`, a `color`, or both. A `"default"` entry sets the icon for options that aren't listed.

```json
{
  "434350002": { "icon": "Sad",   "color": "#d13438" },
  "434350001": {                  "color": "orange"  },
  "434350000": { "icon": "Emoji2" },
  "default":   { "icon": "Square" }
}
```

- No `color`: the option's colour from the column definition is used.
- No `icon`: the default icon is used.
- Options you don't list use both fallbacks.

## Upgrading from the original
This is a **separate control** (namespace `PcfRevamp`), so it can be installed next to the original. The **Icon** and **Sort by** properties keep their names and formats, so you can copy them straight across.
1. Import this solution.
2. On each form, open the field's **Components**, add **Colorful Choice** and copy the Icon and Sort by values.
3. Remove the old control from the field, save and publish.
4. When no form uses the old control, you can delete the original solution.

## Testing notes
- Unit tests cover icon names and aliases, the JSON setting, sorting, colour fallbacks and pill text contrast (`npm test`).
- The local test harness (`npm start`) has three options with no colours; use the Icon JSON with values `0`, `1` and `2` to see colours there.

## Build

Needs Node.js 18 or later. To package a solution you also need the [Power Platform CLI](https://learn.microsoft.com/power-platform/developer/cli/introduction).

```bash
npm install
npm run build      # build the control
npm start          # open the test harness at http://localhost:8181
npm test           # unit tests
```

Package a solution:
```bash
pac solution init --publisher-name PcfRevamp --publisher-prefix pcfr --outputDirectory solution
cd solution
pac solution add-reference --path ..
dotnet build -c Release   # bin/Release/solution.zip (managed: set SolutionPackageType to Managed in the .cdsproj)
```

## Changelog
- **2.0.0**: Fluent UI v9 revamp: pill style, bundled SVG icons with v8 name mapping, theming, appearance, required-column handling, field security.
- 0.0.9 and earlier: original control by Diana Birkelbach (ORBIS AG).

## License
MIT. Original © 2020 ORBIS AG. Revamp © 2026 PCF Revamp contributors. Icons from [Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons) © Microsoft Corporation, MIT. See [LICENSE](LICENSE).
