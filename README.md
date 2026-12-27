# Yharnam night atlas

An unofficial, interactive map and guide for *Bloodborne* and *The Old Hunters*. It runs in the browser, on a computer or a phone, with nothing to install and no account.

Use it as help when you want it, not as a path you have to follow. On your first visit it asks how well you know the game, and it can hide everything you have not reached yet.

**Spoilers:** the pictures below and the files in this repository show places, bosses and story from the whole game.

![The flat map in Explorer, at a first meeting with Father Gascoigne. Unknown names show as question marks](docs/map-2d.png)

![Cathedral Ward in 3D, with the guided journey running](docs/map-3d.png)

**On this page:** [First steps](#first-steps) · [What it can do](#what-it-can-do) · [Controls](#controls) · [Your progress](#your-progress) · [Run it yourself](#run-it-yourself) · [How it works](#how-it-works) · [Change the guide](#change-the-guide) · [Publish it](#publish-it) · [Accuracy](#accuracy) · [Credits and legal](#credits-and-legal)

## First steps

1. **Answer the question on your first visit.** New players and players in the middle of a game start in Explorer. Players who know the game start with Everything. You can change this at any time under **How much help?** at the top of the menu.

   | Setting | What you see | Good for |
   |---|---|---|
   | **Explorer** | Only what you can have reached. The rest stays in the mist, without names. | A first playthrough |
   | **Guide** | The names of all places and bosses, and what to do next. | Finding your way without a fixed plan |
   | **Everything** | All of that, with the guided journey and the speedrun path. | Players who know the game |

2. **Already playing? Catch up quickly.** Choose "I am in the middle of it" and tick the bosses you have beaten. Later, open a hidden place in Explorer and press **I have been here**. The map ticks only what nobody can skip on the way. Items you may have walked past stay open.
3. **Tick things off as you play.** Click a pin to read about it and tick it. The map then works out what has opened up, what has to wait and what you could soon lose.
4. **Lost?** In Explorer and Guide, press **I'm stuck**. You get a nudge first, then a direction, and the exact place only if you ask again.

## What it can do

The map has 18 zones and 315 pins: 37 bosses, 32 characters, 44 lamps and 202 items. 174 paths, shortcuts, lifts, locked ways and warps join them.

### Find your way

- **Find a route:** choose two lamps and get directions, with the keys you need on the way.
- **Hunt this boss:** shows the way to a boss from the nearest lamp you have lit.
- **Tonight's hunt:** choose several bosses and get the best order to fight them in.
- **3D layers:** raises the flat map into a city, so you can see how the districts lie above each other.

### Know what matters now

- **Zone progress:** click a zone for its percentage, what is left and what has to wait.
- **Sweep this zone:** one walk past everything you can do there right now.
- **Points of no return:** a warning before you do something that ends a quest or closes off an item.

### Follow a path

- **The journey:** 59 steps from the clinic to all three endings. Only shown with the help set to Everything.
- **Speedrun path:** eight bosses in 14 steps, based on the fastest runs without glitches. Open it from **The night**, with the help set to Everything.

### Set the mood

- **Insight:** set it to the Insight you have in the game. The moon reddens, and from 40 you see what was always clinging to the buildings.
- **Fog of the hunt:** mist covers the map and clears as you make progress.
- **Hunter's card:** a picture of your progress to save or share.

All three are under **The night**, at the bottom of the map.

## Controls

| Action | Flat map | 3D, mouse | 3D, touch |
|---|---|---|---|
| Move | Drag | Right-drag, or Shift and drag | Drag with one finger |
| Turn and tilt | | Drag | Drag or twist with two fingers |
| Zoom | Scroll or pinch | Scroll | Pinch |
| Open details | Click a pin, path or zone | Click a pin or name | Tap a pin or name |

More pins appear as you zoom in. On a phone held upright, details open in a panel that you can pull up from the bottom.

## Your progress

Your progress is saved in your own browser. There is no account, and the map does not send your progress anywhere. This also means that:

- another browser or device starts empty
- clearing the browser's site data removes your progress
- a private window forgets it when you close it

To keep it safe or move it, open **Save or reset progress** in the menu and save it to a file. You can load that file on any device. A reset keeps a copy, so you can undo it.

## Run it yourself

Download or clone this repository and open `index.html` in a browser. There is nothing to build.

If you prefer a local server:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

You only need the internet for the fonts and for links to other sites. The 3D view needs WebGL, which current browsers have.

## How it works

The site is plain HTML, CSS and JavaScript. It has no framework, no build step and no server of its own.

- **`data/` is the guide.** It holds every place, boss, item and path, and the rules for when each one becomes available or is lost.
- **`js/` is the map.** It draws the zones from that data, finds the routes and works out what the player can do now.
- **The browser keeps the progress.** Everything the player ticks goes through `js/store.js`.

The flat map is an SVG drawing. On phones its ground is drawn as picture tiles instead, which uses less memory. The 3D view uses three.js.

<details>
<summary>What each file does</summary>

```text
index.html          Page structure
css/style.css       Styles

data/zones.js       Zones, colours and landmarks
data/bosses.js      Bosses
data/npcs.js        Characters and lamps
data/weapons.js     Weapons, firearms, shields and attire
data/items.js       Keys, runes, tools, materials and consumables
data/trails.js      Paths inside zones and gates between them
data/when.js        What each entry needs first, and what ends its chance
data/journey.js     The guided journey
data/run.js         The speedrun path
data/hints.js       The hints behind "I'm stuck"
data/watcher.js     The small Amygdala picture

js/app.js           Interface, search, journey and flat map
js/store.js         Saves progress in the browser
js/zones.js         Works out what can be done now, later or no longer
js/shield.js        Hides spoilers, also inside texts
js/routes.js        Route finder and zone heights
js/hunts.js         Tonight's hunt
js/night.js         Insight and the fog of the hunt
js/card.js          Hunter's card
js/art.js           Map drawing and pin symbols
js/plans.js         Room and street plans
js/ways.js          Bridges, roads, caves and portals between zones
js/ways3d.js        The same ways in 3D
js/world3d.js       The 3D view
js/board.js         Draws the flat map as tiles on phones
js/touch.js         Taps, swipes and names that make room
js/plates.js        Boss emblems, shown when a picture is missing
js/fixups.js        Links related entries and spaces out pins

vendor/             three.js r158
photos/             Boss pictures, map figures, place paintings and lamp photos
docs/               The pictures in this README
```

</details>

## Change the guide

Every entry is a small JavaScript object. `x` and `y` are percentages inside the zone, counted from its top left corner:

```js
{
  id: 'item-example', type: 'item', cat: 'key item', name: 'Example key',
  zone: 'central-yharnam', x: 40, y: 55,
  short: 'One line shown when hovering.',
  effect: 'What it does.', desc: 'A description in your own words.',
  where: 'How to find it.', related: ['boss-cleric-beast']
}
```

Save the file and reload the page. If the entry can only be had after something else, or its chance can end, add that to `data/when.js`.

### Pictures

A boss without a picture shows a drawn emblem. [photos/README.txt](photos/README.txt) lists the folders and file names to use for your own pictures.

Git ignores new pictures by default, because anything committed becomes public. If you have the right to share one, add it with `git add -f`, and credit the artist.

## Publish it

The repository is ready for Cloudflare Workers. `wrangler.jsonc` describes the site, and `.assetsignore` lists the files that stay off it.

1. In the Cloudflare dashboard, open **Workers & Pages** and import the repository.
2. Leave the build command empty and keep `npx wrangler deploy` as the deploy command.
3. Make sure the Worker's name matches `name` in `wrangler.jsonc`.

Every push to the branch you choose in Cloudflare then updates the site. Because it is only static files, any other static web host works too.

## Accuracy

- The map is a schematic. Zone shapes, pin positions and heights are approximate.
- Facts come from community wikis and general knowledge, and some have only one source. Theories are labelled as theories.
- The speedrun path was compared with the glitchless runs on [speedrun.com](https://www.speedrun.com/bloodborne) in December 2026.

Found a mistake? Please open an issue with the name of the pin and what should change.

## Credits and legal

- The map art, emblems, 3D scenery and guide text were made for this project with the help of Claude Code. Short dialogue excerpts belong to their owners.
- Boss pictures, place paintings and lamp photos belong to their owners. Their credits are still being collected. If one is yours, please open an issue to have it credited or removed.
- 3D rendering uses [three.js](https://threejs.org), under the MIT License.
- The fonts are IM Fell English and Alegreya Sans, served by Google Fonts.

This is a non-commercial fan project. It is not affiliated with or endorsed by FromSoftware or Sony Interactive Entertainment. *Bloodborne* and its names are trademarks of their respective owners.
