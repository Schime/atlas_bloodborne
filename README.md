# Yharnam night atlas

An unofficial, interactive fan guide to *Bloodborne* and *The Old Hunters*. Explore an original bird's-eye map, follow the whole journey step by step, or raise the map into a layered 3D city to see how the zones connect.

**Contains full story spoilers.**

![The flat map, zoomed in on Cathedral Ward](docs/map-2d.png)

![The layered 3D view, following the journey to Oedon Chapel](docs/map-3d.png)

## Features

- **18 zones and 315 pins:** 37 bosses, 32 characters, 44 lamps and 202 items, each with a detail panel.
- **Boss panels:** lore, how to reach the fight, phases, tips, health, weaknesses and drops.
- **174 routes:** paths, shortcuts, lifts, drops, hidden ways, locked ways and warps. Click a line for details.
- **Follow the journey:** 59 steps from the clinic to all three endings, with autoplay and warnings before you miss something.
- **Find a route:** point at a lamp to see its photo and the way to it, then click two lamps for directions and the keys you need.
- **Hunt this boss:** walks the way to a boss from your nearest lit lamp, then the boss rises.
- **The night:** an Insight slider. The moon reddens as it rises, and from 40 the lesser Amygdalas show themselves on the buildings. The map says why when they appear, and when you click one.
- **Fog of the hunt:** mist covers the places, parts around whatever you find and leaves a place for good once it is complete. It is off until you switch it on.
- **Progress in each zone:** click a zone for its percentage, a checklist you can tick, and what to do next. It tells you what to do before the chance is gone, what has to wait and for what, and where to go first when a zone is still closed.
- **Points of no return:** bosses and items warn you about everything they end. After a tick, a notice says what has opened up and what is lost.
- **Tonight's hunt:** choose several bosses in a list or on the map and get the best order, the ways between them and what you need.
- **Hunter's card:** a picture of your progress to save or share. It is drawn on your device.
- **3D layers:** the flat map rises into stacked districts, with pins, routes and the journey still working.
- **Search, filters and progress:** tick off what you have found. Progress is saved in your browser only.
- **How much help?** Explorer keeps places you have not reached in the mist and stays quiet until you ask. Guide names everything and says what to do next. Everything adds the journey and the speedrun path. A question on the first visit sets it, and the top of the menu changes it.
- **I'm stuck:** a nudge, then a direction, and the exact place only if you still want it.
- **Catch up in one tap:** say you have been somewhere, and only what cannot be skipped on the way is ticked. Everything else stays open.
- **Where am I?** Tick the bosses you have beaten and the map fills in everything that must have come before.
- **Sweep this zone:** one walk past everything you can do in a zone right now.
- **Speedrun path:** the fastest way to an ending without glitches, as the best speedrunners take it, step by step. It only shows with the help set to Everything.
- **Save, load and reset:** keep your progress in a file or move it to another device. A reset keeps a copy, so you can bring it back.

## Run it

Open `index.html` in a browser. There is nothing to install or build.

To use a local server instead:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

An internet connection is only needed for the web fonts and the links to other sites. The 3D view needs WebGL.

## Controls

| Action | Flat map | 3D, mouse | 3D, touch |
|---|---|---|---|
| Move | Drag | Right-drag, or Shift and drag | Drag with one finger |
| Turn and tilt | | Drag | Drag or twist with two fingers |
| Zoom | Scroll or pinch | Scroll | Pinch |
| Open details | Click a pin, path, junction or zone | Click a pin or name | Tap a pin or name |

## Publish it

### Cloudflare Workers, connected to GitHub

`wrangler.jsonc` describes the site, and `.assetsignore` lists files that stay off it. In the Cloudflare dashboard, open **Workers & Pages**, import this repository, leave the build command empty and keep `npx wrangler deploy` as the deploy command. The Worker's name must match `name` in `wrangler.jsonc`.

Every push to the production branch set in Cloudflare then updates the site.

### Cloudflare Pages, connected to GitHub

1. In the Cloudflare dashboard, open **Workers & Pages** and create a **Pages** project.
2. Choose **Connect to Git** and select this repository.
3. Use these build settings:

   | Setting | Value |
   |---|---|
   | Framework preset | None |
   | Build command | *(leave empty)* |
   | Build output directory | `/` |

4. Save and deploy.

Every push to the production branch then updates the site.

## Project layout

```text
index.html          Page structure
css/style.css       Styles
data/zones.js       Zones, colours and landmarks
data/bosses.js      Bosses
data/npcs.js        Characters and lamps
data/weapons.js     Weapons, firearms, shields and attire
data/items.js       Keys, runes, tools, materials and consumables
data/trails.js      Paths inside zones and gates between them
data/journey.js     The guided journey
data/watcher.js     The small Amygdala picture
data/hints.js       The hints behind "I'm stuck"
data/run.js         The speedrun path
data/when.js        What each entry needs first, and what ends its chance
js/store.js         Saves progress in the browser, and the one place to connect a database
js/shield.js        The spoiler shield: what is hidden, and names inside texts
js/zones.js         Works out what can be done now, later or no longer in each zone
js/board.js         Draws the flat map as picture tiles on phones
js/touch.js         Names that make room, picking pins, double taps and gliding
js/routes.js        Route graph, route finder and zone heights
js/fixups.js        Links related entries and spaces out pins
js/plans.js         Room and street plans
js/art.js           Bird's-eye map drawing and pin symbols
js/ways.js            Bridges, roads, caves and portals between zones (ways3d.js raises them in 3D)
js/plates.js        Boss emblems, shown when a picture is missing
js/app.js           Interface, search, journey and flat map
js/world3d.js       Layered 3D view
vendor/             three.js r158
photos/             Boss pictures (pictures/, pictures-web/) and map figures (pins/, pins-web/), place paintings (places/, places-web/)
```

## Edit the guide

Entries are plain JavaScript objects. Positions are percentages inside a zone, from the top left corner:

```js
{
  id: 'item-example', type: 'item', cat: 'key item', name: 'Example key',
  zone: 'central-yharnam', x: 40, y: 55,
  short: 'One line shown when hovering.',
  effect: 'What it does.', desc: 'A description in your own words.',
  where: 'How to find it.', related: ['boss-cleric-beast']
}
```

Save the file and reload the page.

## Boss pictures

Each boss has an original emblem. To replace one, save an image in `photos/pictures/` using the file name listed in [photos/README.txt](photos/README.txt).

Git ignores those images by default, because anything committed becomes public. If you have the right to share a picture, add it with:

```sh
git add -f photos/pictures-web/boss-cleric-beast.webp photos/pins-web/boss-cleric-beast.webp
```

Credit the artist when you use someone else's work with permission.

## Accuracy

- The map is a schematic. Zone shapes, pin positions and heights are approximate.
- Facts were gathered from community wikis and general knowledge, and some have only one source. Theories are labelled where they appear.
- Corrections are welcome. Please open an issue with the name of the pin and what should change.

## Credits and legal

- The map art, emblems, 3D scenery and guide text were made for this project with the help of Claude Code. Short dialogue excerpts belong to their owners.
- 3D rendering uses [three.js](https://threejs.org), under the MIT License.
- Fonts are IM Fell English and Alegreya Sans, served by Google Fonts.

This is a non-commercial fan project. It is not affiliated with or endorsed by FromSoftware or Sony Interactive Entertainment. *Bloodborne* and its names are trademarks of their respective owners.
