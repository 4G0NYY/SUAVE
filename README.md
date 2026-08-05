# SUAVE

**S**treaming **U**nified **A**ggregation & **V**ideo **E**ntirety.

A minimalist dashboard for the PC wired to the home cinema. Time, date, a greeting, the
weather, a search box and a wall of streaming links. It boots straight into the browser,
it has no backend, and everything is configured from the interface itself.

## What it does

- Big clock and date, 24 or 12 hour, optional seconds, locale of your choice
- Greeting at the top, either "Welcome back, Name" or a time of day version
- Weather from [Open-Meteo](https://open-meteo.com), no account and no API key
- Configurable link tiles with automatic site favicons, emoji or a custom image
- Quick search against DuckDuckGo, Google, Bing, YouTube or any custom URL
- Full keyboard and remote control, so the mouse can stay on the shelf
- Dark theme with blacklight violet accents, plus four other accents
- Config lives in browser local storage and can be exported and imported as JSON

## Keyboard and remote

| Key       | Action                                   |
| --------- | ---------------------------------------- |
| `1` - `9` | Open that link tile                      |
| Arrows    | Move between tiles, focus follows layout |
| `Enter`   | Open the focused tile                    |
| `Home`    | Jump to the first tile                   |
| `End`     | Jump to the last tile                    |
| `/`       | Jump into the search box                 |
| `S` or `,`| Open settings                            |
| `Esc`     | Close settings, or clear the search box  |

Focus is drawn with a thick bright ring rather than a colour change alone, which keeps it
readable from across the room.

## Running it locally

```bash
npm install
npm run dev
```

Then open the printed address. To preview exactly what GitHub Pages will serve:

```bash
npm run build
npm run preview
```

## Deploying to GitHub Pages

Live at **https://suave.ramon.moe**.

The workflow in `.github/workflows/deploy.yml` builds and publishes on every push to
`main`. One time setup in the repository:

1. Go to **Settings, Pages**
2. Set **Source** to **GitHub Actions**
3. Set **Custom domain** to `suave.ramon.moe` and wait for the DNS check to pass
4. Tick **Enforce HTTPS** once the certificate has been issued

The DNS side is a `CNAME` record pointing `suave.ramon.moe` at `4g0nyy.github.io`, and
`public/CNAME` carries the same domain into every build so a deploy never drops it.

Because the site sits at a domain root, `vite.config.js` uses `/` as the base path. To
build for the bare project path at `4g0nyy.github.io/SUAVE/` instead:

```bash
SUAVE_BASE=/SUAVE/ npm run build
```

## Auto launching on the cinema PC

Open a fullscreen browser at startup with no address bar and no tabs. Create a shortcut in
the startup folder, which you reach with `Win+R` and `shell:startup`.

Target for Microsoft Edge:

```
"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --kiosk "https://suave.ramon.moe/" --edge-kiosk-type=fullscreen --no-first-run
```

Target for Chrome:

```
"C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk "https://suave.ramon.moe/"
```

Two extra things worth doing on that machine:

- Set the power plan so the display sleeps but the machine does not, otherwise the clock
  stops being useful
- Since the config lives in browser local storage, keep the same browser profile. Export a
  backup from the Backup tab in settings before wiping anything.

## Configuration and backups

Every setting is edited in the interface, press `S` to open it. Nothing is ever sent to a
server, there is no account, and no analytics.

The **Backup** tab exports the whole config as a JSON file, copies it to the clipboard, or
imports it back from a file or pasted text. That is how you move the setup to another
machine or another browser. Imports are merged onto the defaults and validated field by
field, so an older or partial file still loads.

The one exception to the "nothing leaves the machine" rule is by design and visible in the
network tab:

- Open-Meteo receives the coordinates of the location you picked, in order to answer with
  the weather
- Tiles set to the automatic icon load a favicon through Google's public favicon service,
  which therefore sees the domain of the site. Switch a tile to emoji, letter or a custom
  image URL if you would rather it did not.

## Stack

React 19, Tailwind CSS 4, Vite 7. No backend, no database, no state library, no router.

## Project layout

```
src/
  App.jsx                    layout, keyboard shortcuts, accent handling
  components/
    Clock.jsx                time and date
    WeatherWidget.jsx        the weather chip in the header
    SearchBar.jsx            quick search
    LinkGrid.jsx             tile wall and arrow key navigation
    LinkTile.jsx             a single tile with icon fallbacks
    SettingsPanel.jsx        settings shell, general, search, appearance
    Controls.jsx             shared form controls
    Icons.jsx                inline SVG icon set
    settings/
      LinksEditor.jsx        add, edit, reorder and remove tiles
      WeatherSettings.jsx    location search and units
      DataSettings.jsx       export, import and reset
  hooks/
    useConfig.js             local storage state, the single source of truth
    useNow.js                self correcting clock and hour ticks
    useWeather.js            Open-Meteo fetching and caching
  lib/
    config.js                schema, defaults, validation, import and export
    weather.js               Open-Meteo client and WMO code table
```
