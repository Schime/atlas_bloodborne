// Walkable routes. A trail joins two landmarks in one zone, a gate joins two zones. A node is [zoneId, landmark].
// oneway: travel runs a -> b (or from -> to) only. Opened shortcuts count as two-way.
BB.extraLandmarks = {
 'central-yharnam':{'Dark house':[36,22],'Fountain plaza':[56,38],'Boulder bridge':[74,62]},
 'cathedral-ward':{'Chapel well':[38,60],'Cathedral stairs':[60,34],'Side church':[36,30],'Lower chapel':[28,78]},
 'healing-church-workshop':{'Tower floor':[34,72]},
 'old-yharnam':{'Ritual hall':[60,56],'Lower parish':[50,74],'Darkbeast graveyard':[16,64]},
 'hemwick':{'Village square':[66,64],'Cliffside clearing':[52,38]},
 'forbidden-woods':{'Large windmill':[50,36],'Lower lift cave':[44,54],'Boar creek':[76,60],"Shadows' grave":[74,32]},
 'yahargul':{'Village entrance':[28,72],'Side alley':[44,66]},
 'upper-cathedral':{'Orphanage balcony':[42,34],'Orphanage porch':[58,42],'Cathedral walkway':[78,40]},
 'cainhurst':{'Hidden bookcase':[72,48],"Logarius' seat":[84,34]},
 'nightmare-frontier':{'Lift cave':[28,52],'Tombstone swamp':[72,66],'Gorge swamp':[48,80]},
 'nightmare-mensis':{'Castle door':[30,60],'Attendant hall':[50,46],'Queen\'s stair':[72,20]},
 'hunters-nightmare':{'Nightmare alley':[26,36],'Upstream canal':[70,46],'Recovery room':[86,76]},
 'research-hall':{'Laboratory lifts':[52,74],'Rafters':[46,18],'First floor balcony':[72,58]},
 'fishing-hamlet':{'Lift cavern':[70,56],'Boat docks':[46,64]}
};

BB.trails = (() => {
 const out = [];
 // z(zone, [a, b, kind, note, needs, oneway])
 const z = (zone, ...rows) => rows.forEach(([a, b, kind, note, needs = null, oneway = false]) => out.push({ zone, a, b, kind, oneway, needs, note }));

 z('hunters-dream',
  ['Headstones','Workshop house','path','Follow the steps uphill from the graves to the front door.'],
  ['Headstones','Messenger bath','path','The basin sits beside the stair that climbs to the house.'],
  ['Messenger bath','Workshop house','path','A few steps up from the basin to the workshop.'],
  ['Workshop house','Great tree and field','path','The garden behind the house leads to the field. It matters only at the end of the night.','Defeat Mergo\'s Wet Nurse']);

 z('central-yharnam',
  ["Iosefka's Clinic",'Central Yharnam lamp','path','Downstairs, through the courtyard\'s left gate, then pull the street lever and climb the ladder to the lamp.'],
  ['Central Yharnam lamp',"Gilbert's window",'path','The lit window is right beside the lamp.'],
  ['Central Yharnam lamp','Bonfire plaza','path','Follow the main street and its patrols up to the crowd around the fire.'],
  ['Bonfire plaza','Fountain plaza','path','Push past the fire to the square where a brick troll pounds on the great doors.'],
  ['Fountain plaza','Dark house','path','Climb the stairs beyond the fountain and pass the two scourge beasts. The house is on the left.'],
  ['Dark house','Great Bridge','path','Leave by the open upper door. The Cleric Beast waits at the far end of the bridge.'],
  ['Dark house','Central Yharnam lamp','shortcut','Pull the lever inside the dark house to open the gate beside the lamp. Skips the bonfire and fountain streets.','Lever in the dark house'],
  ['Fountain plaza','Sewers','path','Break the crates across from the fountain overlook and climb down the ladder behind them.'],
  ['Sewers',"Gascoigne's daughter's window",'path','From the pool of rotting corpses, climb two ladders in a row to the house with the window.'],
  ["Gascoigne's daughter's window",'Fountain plaza','shortcut','Unlock the gate near her window from the inside. It returns you to the fountain without crossing the sewers.','Open from the window side'],
  ['Sewers','Boulder bridge','path','Run the boar\'s tunnel, then climb the ladder and stairs to the bridge where trolls roll a burning boulder.'],
  ['Boulder bridge','Dark house','lift','Ride from the building near the bridge to the two trolls by the dark house. Skips the whole sewer route.','Reach the bridge end first'],
  ['Boulder bridge','Tomb of Oedon','path','Cross the bridge and take the stairs on the left into the graveyard where Father Gascoigne hunts.']);

 z('cathedral-ward',
  ['Oedon Chapel','Chapel well','path','The left exit opens on the well yard. A hidden Amygdala clings to the chapel above it.'],
  ['Chapel well','Lower plaza','path','Continue down from the well yard into the lower streets.'],
  ['Lower plaza','Lower chapel','path','A lever in the lower chapel slides a sarcophagus aside and uncovers stairs down.'],
  ['Lower plaza','Main gate','path','Climb to the closed gate of the round plaza.'],
  ['Main gate','Cathedral stairs','path','Cross the round plaza to its rear gate. That gate opens only from the stair side.','Hunter Chief Emblem, or the lever behind the gate'],
  ['Oedon Chapel','Cathedral stairs','shortcut','Pull the lever behind the chapel gate, reached through the Healing Church Workshop. Avoids the emblem and the plaza.','Lever on the far side'],
  ['Cathedral stairs','Grand Cathedral','path','Climb the long stair past the church giants to Vicar Amelia\'s hall.'],
  ['Cathedral stairs','Road to Hemwick','path','Branch left near the top of the stairs and follow the tunnel to a graveyard road.'],
  ['Cathedral stairs','Side church','path','Turn off below the Grand Cathedral and go down the ramps, past two executioners, to a smaller church.'],
  ['Main gate','Road to the woods','path','From the round plaza with its two giants, head for the watchman\'s door.','Hunter Chief Emblem, or the lever behind the gate']);

 z('healing-church-workshop',
  ['Workshop lamp','Tower top','path','Ride and climb to the uppermost rooms, where the locked door to the Upper Ward stands.'],
  ['Workshop lamp','Tower beams','drop','Drop through the gap in the platform by the walkway and work down the beams.',null,true],
  ['Tower beams','Abandoned Old Workshop','secret','About halfway down, drop to the ledge in front of a large door. A missed jump is fatal.',null,true],
  ['Tower beams','Tower floor','drop','Keep stepping down the wooden ledges to the floor, guarded by a beast-possessed soul.',null,true],
  ['Abandoned Old Workshop','Tower floor','drop','Leave by the same door and carry on down the remaining ledges.',null,true]);

 z('old-yharnam',
  ['Old Yharnam lamp','Burning streets','path','Read the warning, open the black doors and cross the rooftops into the burnt quarter.'],
  ['Burning streets',"Djura's tower",'path','Stairs, then a ladder at the tower\'s midpoint, lead up to the gunner.'],
  ["Djura's tower",'Ritual hall','path','From the tower\'s midpoint, the rafters lead across into the hall.'],
  ['Burning streets','Ritual hall','path','Enter by the front stairs, or climb the outside ladder to the rafters.'],
  ['Ritual hall','Burning streets','shortcut','Open the gate by a ladder off the hall\'s far terrace. Later runs avoid the hall\'s interior.','Open from the terrace side'],
  ['Ritual hall','Lower parish','path','Go through the smoke-filled room, over a bridge and along the alley.'],
  ['Lower parish','Old Yharnam lamp','shortcut','Climb the spiral stair in the parish tower and open its gate. Links the lamp to the boss approach.','Open from the tower side'],
  ['Lower parish','Church of the Good Chalice','path','Take the stairs down to the church where the Blood-starved Beast feeds.'],
  ['Darkbeast graveyard','Lower parish','shortcut','Open the great wooden door from inside the graveyard. It never opens from the parish side.','Defeat Darkbeast Paarl']);

 z('hemwick',
  ['Hemwick lamp','Village square','path','Follow the woodland lane past riflemen and dogs to the first houses.'],
  ['Village square','Charnel sheds','path','Continue through the sheds where the grave women work.'],
  ['Charnel sheds','Cliffside clearing','path','Follow the cliff path up behind the morgue.'],
  ['Cliffside clearing','Village square','lift','Switch the lift on at the clifftop. It then joins the square to the clearing and skips the sheds.','Activate from the top'],
  ['Cliffside clearing','Crossroads obelisk','path','Keep to the cliff route until it comes down at the crossroads and its two executioners.'],
  ['Crossroads obelisk','Village square','shortcut','Pull the switch at the crossroads to open the village gate. Gives a short run from the lamp to the witches.','Switch on the crossroads side'],
  ['Crossroads obelisk',"Witch's Abode",'path','Climb the hill beyond the obelisk to the house and go down into its cellar.']);

 z('forbidden-woods',
  ['Woods lamp','Windmill village','path','Leave the small windmill and cross the bridge toward the bonfire and houses.'],
  ['Windmill village','Large windmill','path','Follow the traps and cannon alley uphill to the bigger mill.'],
  ['Windmill village','Lower lift cave','path','Just after the bridge, a trail on the right doubles back to a cave in the cliff.'],
  ['Lower lift cave','Woods lamp','lift','Start the small windmill\'s lift from its lower end. It returns you to the lamp.','Activate from the bottom'],
  ['Windmill village','Cave to the clinic','secret','Go down the white-flower slope to the cave behind the house with caged dogs. Its water poisons slowly.'],
  ['Large windmill','Deep woods','path','Pass behind the mill into the snake-ridden forest.'],
  ['Deep woods','Boar creek','path','Go down by the lake to the ravine floor and its boars.'],
  ['Deep woods','Large windmill','lift','A lift on the hill above the lake rises to the mill\'s main floor. Skips the forest on the boss run.','Activate from the bottom'],
  ['Boar creek',"Shadows' grave",'path','Take the narrow pass out of the ravine to the graves where three Shadows attack.'],
  ["Shadows' grave",'Graveyard to Byrgenwerth','path','The way ahead opens after the fight.','Defeat the Shadow of Yharnam']);

 z('byrgenwerth',
  ['Byrgenwerth lamp','College building','path','Go down to the courtyard, follow the lakeside, and enter the house from the far side.'],
  ['College building','Byrgenwerth lamp','shortcut','Pull the terrace switch on the building\'s far side to open the gate. Later visits skip the lakeside walk.','Terrace switch'],
  ['College building','Lunarium balcony','path','Find the key at the top of the college, then unlock the second-floor balcony door.','Lunarium Key'],
  ['Lunarium balcony','Moonside Lake','drop','Jump from the balcony\'s far edge into the water, where Rom waits.',null,true]);

 z('yahargul',
  ['Hypogean Gaol','Yahargul Chapel','path','Stairs and cells join the gaol to the chapel. The gaol lamp breaks when the red moon rises.'],
  ['Side alley','Hypogean Gaol','shortcut','Unlock this door from the alley, left of the chapel stairs. The gaol lamp then leads to the main street without crossing the chapel.','Open from the alley'],
  ['Side alley','Unseen streets','path','The alley comes out left of the chapel stairs, close to the main street.'],
  ['Yahargul Chapel','Unseen streets','path','Go down the chapel stairs to the main street.'],
  ['Village entrance','Yahargul Chapel','path','Climb from the red-moon lamp through reviving villagers. Kill the bell ringers to stop them.','Red moon'],
  ['Unseen streets','Advent Plaza','path','Pass the great arch at the end of the street to face The One Reborn.','Red moon']);

 z('upper-cathedral',
  ['Upper Ward lamp','Orphanage hall','path','Take the left door from the corridor into the dark hall. Scourge beasts are too big to follow through it.'],
  ['Orphanage hall','Orphanage balcony','path','Climb through the mezzanine. A brainsucker on the balcony holds the Orphanage Key.'],
  ['Orphanage balcony','Orphanage hall','shortcut','Open the one-way door on the mezzanine. It drops you back in the hall quickly.','Open from the mezzanine'],
  ['Orphanage hall','Orphanage porch','path','Unlock the great door at the end of the hall.','Orphanage Key'],
  ['Orphanage porch','Upper Ward lamp','shortcut','Use the porch switch to open the front gate. Skips the orphanage entirely.','Porch switch'],
  ['Orphanage porch','Lumenflower Gardens','path','Go straight on to the flower garden, where the Celestial Emissary hides in a crowd.'],
  ['Lumenflower Gardens','Cathedral walkway','secret','Break the big window behind the garden lamp and drop through. You cannot climb back.','Defeat the Celestial Emissary',true],
  ['Cathedral walkway','Altar of Despair','lift','Follow the walkway to a lift down to Ebrietas. Return by lamp once she is dead.',null,true]);

 z('cainhurst',
  ['Castle gate lamp','Courtyard','path','Cross the snowy grounds, where bloodlickers feed.'],
  ['Courtyard','Grand hall','path','Enter by the main doors into the hall of ghosts.'],
  ['Grand hall','Library','path','Go up the hall stairs and through to the bookshelves.'],
  ['Library','Castle gate lamp','lift','A lift past the Vileblood Register chest reaches the grounds near the lamp. Saves the hall and its ghosts.','Activate from the library'],
  ['Library','Hidden bookcase','path','Leave by the broken window, follow the ledges and drop through an open window halfway along.',null,true],
  ['Hidden bookcase','Library','shortcut','Throw the switch to slide the bookcase and free a ladder. Skips the outdoor ledges next time.','Bookcase switch'],
  ['Library','Rooftops','path','Climb the freed ladder to the top floor and take the stairs to the roof.','Bookcase switch'],
  ['Rooftops',"Logarius' seat",'drop','Drop from the corner spire, follow the curved roof, drop again, then climb the ladder to the summit.',null,true],
  ["Logarius' seat","Queen's chamber",'secret','Wear the crown and walk at the wall behind the throne to reveal a door and long stair.','Crown of Illusions, from Martyr Logarius']);

 z('lecture-building',
  ['First floor lamp','Lecture theatre','path','The second door on the right leads into the theatre and its slime scholars.','Lecture Theatre Key'],
  ['First floor lamp','Door to the Frontier','path','Walk the main hall to the big double doors at its end.'],
  ['Lecture theatre','Door to the Frontier','path','A door in the theatre also comes out toward the Frontier.'],
  ['Second floor lamp','First floor lamp','shortcut','A ladder in a corner of the upper lamp room joins the floors. It cannot be used until opened from above.','Open from the second floor']);

 z('nightmare-frontier',
  ['Frontier lamp','Upper cliffs','path','Follow the cliff trail, watching for giants that throw boulders.'],
  ['Upper cliffs','Frontier lamp','shortcut','Walk to the tip of the leaning tombstone. It topples into a ramp back to the start, past the giants.','Trigger from the cliff side'],
  ['Upper cliffs','Cave passage','path','Cross the bridge and take the tunnel straight ahead.'],
  ['Upper cliffs','Gorge swamp','drop','Follow the shining coins to a ledge. Patches kicks you into the swamp below.',null,true],
  ['Gorge swamp','Poison lake','path','Wade out of the gorge into the wider central swamp.'],
  ['Cave passage','Poison lake','path','Come down from the caves to the poisoned water. Antidotes help.'],
  ['Poison lake','Tombstone swamp','path','Cross the last cave, minding the winter lantern, to the swamp before the boss.'],
  ['Tombstone swamp','Lift cave','path','Keep right, over a narrow tombstone bridge and up the rise held by a silverbeast.'],
  ['Lift cave','Frontier lamp','lift','Activate the lift at the swamp end. It cuts the return to Amygdala to a short run.','Activate from the swamp side'],
  ['Tombstone swamp',"Amygdala's arena",'path','Take the ledges down to the bridge and the boss.']);

 z('nightmare-mensis',
  ['Mensis lamp','Bridge of the gaze','path','Go left at the rise and run from cover to cover while the Brain\'s stare builds frenzy.'],
  ['Mensis lamp',"Mergo's Loft: Base",'path','Take the right fork at the rise to the Base lamp. Its lifts do not work yet.'],
  ['Bridge of the gaze','Castle door','path','Pass the silverbeasts and the pale giants on the path to the castle.'],
  ['Castle door','Attendant hall','path','Go through the spider corridor and past the hunter Edgar.'],
  ['Attendant hall',"Mergo's Loft: Base",'lift','A lift in the side room on the right runs down to the Base lamp. Skips the gaze and the bridge.','Activate from the hall'],
  ['Attendant hall',"Micolash's halls",'path','Ride the lift past the chief attendant, then cross the outdoor bridge.'],
  ["Micolash's halls","Mergo's Loft: Base",'lift','A caged lift by Micolash\'s bridge drops to the Base lamp, for quick boss retries.','Activate from the top'],
  ["Micolash's halls","Mergo's Loft: Middle",'path','The bridge rises after the fight. Leave by the top of the maze.','Defeat Micolash'],
  ["Mergo's Loft: Middle",'Attendant hall','secret','Roll out of the caged lift partway down. Past the spiders, a lever drops the Brain into its pit.',null,true],
  ['Attendant hall','Pit of the Brain','lift','A new cage lift appears where the first chief attendant stood. Bring a torch.','Drop the Brain with the balcony lever'],
  ["Mergo's Loft: Middle","Queen's stair",'path','Fight past boars and Shadows, then climb to the weeping queen.'],
  ["Queen's stair","Mergo's Loft: Middle",'lift','The lift near the weeping queen completes the chain back to the Middle lamp.','Activate from the top'],
  ["Queen's stair",'Loft summit','lift','Opposite the queen, a lift behind the big door rises to the Wet Nurse.']);

 z('hunters-nightmare',
  ['Nightmare lamp','Nightmare alley','path','Leave the chapel for the rooftops and lower plaza.'],
  ['Nightmare alley','Nightmare lamp','shortcut','Pull the alley lever to open the big gate at the chapel stairs. It will not open from the chapel.','Lever in the alley'],
  ['Nightmare alley','Nightmare Cathedral','path','Join the cathedral stairs and climb. The burning figure at the altar stays asleep for now.'],
  ['Nightmare alley','River of Blood','path','Cross the turret bridge and overlook, then go down past the nightmare gate.'],
  ['River of Blood',"Beast's cave",'path','Enter the cave downstream, drop through an opening to the beast, and leave by the guarded stairs.'],
  ['River of Blood','Upstream canal','path','Cross under the bridge and head upstream, avoiding the cannon giant.'],
  ['Upstream canal','Nightmare lamp','shortcut','A door in the tunnel by Simon opens onto the first lamp. Skips everything before the river.','Open from Simon\'s side'],
  ['Upstream canal','Nightmare Church','path','Keep right and climb the flowery slope to the church lamp.'],
  ['Nightmare Church','Underground cells','path','Go down the corpse ravine to Ludwig. The stairs beyond his arena reach the cells.','Defeat Ludwig'],
  ['Underground cells','Recovery room','path','Walk the corridor past the cells to the room with the surgery altar.']);

 z('research-hall',
  ['Research Hall lamp','Spiral stair','path','Enter the hall and the great stair rises straight ahead.'],
  ['Spiral stair','Patient wards','path','Side corridors on each floor lead into the wards.'],
  ['Patient wards','Laboratory lifts','path','The upper laboratories hold the lifts that run down through the building.'],
  ['Laboratory lifts','Research Hall lamp','shortcut','Ride down to Adeline\'s laboratory and open its door. Links the lamp with the third floor.','Open from inside the laboratory'],
  ['Patient wards','Rafters','path','Climb the ladders to the beams under the roof.'],
  ['Rafters','Spiral stair','path','Pull the lever on the middle platform to raise the staircase, which changes the way between floors.'],
  ['Spiral stair','Lumenwood Garden','path','Climb the raised stair to the door that now lines up with it.','Raise the staircase'],
  ['Research Hall lamp','First floor balcony','path','Unlock the balcony door across from Adeline\'s room.','Balcony Key, from Adeline'],
  ['Lumenwood Garden','Astral Clocktower','path','The door at the back of the garden leads to Lady Maria.','Astral Clocktower Key, from the Living Failures']);

 z('fishing-hamlet',
  ['Hamlet lamp','Village huts','path','Follow the right side of the village through the house with the green lantern.'],
  ['Village huts','Hamlet lamp','shortcut','Kick down the ladder from the roof past the boats. Shortens the walk through the huts.','Drop from the roof'],
  ['Village huts','The well','path','The well stands beside the long village path. Two shark giants guard the bottom.'],
  ['Village huts','Lighthouse hut','path','Cross the river and the broken houses, then climb left to the hut lamp.'],
  ['Lighthouse hut','Boat docks','path','Take the ladder by the lightning callers to the bridge, then go down under the docks.'],
  ['Boat docks','Lighthouse hut','shortcut','Open the gate near the bridge to return to the hut lamp. This is separate from the lift.','Open from the docks side'],
  ['Boat docks','Cave of snails','path','A ladder and short ramp in a guarded house lead into the cave.'],
  ['Cave of snails','Lift cavern','path','Go on past the snail women to a ledge with a lever.'],
  ['Lift cavern','Lighthouse hut','lift','Pull the lever, ride up and open the gate to the hut lamp. Skips the docks and cave.','Lever at the bottom'],
  ['Lift cavern','Coast','path','A tunnel past the praying snail women comes out on the beach with the Orphan of Kos.']);

 return out;
})();

BB.gates = (() => {
 const out = [];
 const g = (from, to, kind, note, needs = null, oneway = false) => out.push({ from, to, kind, oneway, needs, note });
 const dream = (zone, lm, note, needs = null) => g(['hunters-dream','Headstones'], [zone, lm], 'warp', note, needs);

 // Headstones: each lit lamp works in both directions
 dream('central-yharnam','Central Yharnam lamp','The first headstone. Light the lamp to travel both ways.','Light the lamp');
 dream('cathedral-ward','Oedon Chapel','Warp to the chapel, the best hub in the waking city.','Light the lamp');
 dream('hunters-nightmare','Nightmare lamp','The headstone near the Dream\'s rear entrance serves the Old Hunters areas.','Light the lamp');

 // Waking world
 g(['central-yharnam','Tomb of Oedon'],['cathedral-ward','Oedon Chapel'],'key','Unlock the gate above the graveyard, pass a flooded room and climb the library ladder into the chapel.','Oedon Tomb Key, from Father Gascoigne');
 g(['cathedral-ward','Lower chapel'],['old-yharnam','Old Yharnam lamp'],'path','The stairs under the sarcophagus end at the lamp above the burnt town.','Lever in the lower chapel');
 g(['cathedral-ward','Oedon Chapel'],['healing-church-workshop','Workshop lamp'],'path','The chapel\'s right-hand door opens on a lift up to the tower.','Defeat the Blood-starved Beast');
 g(['healing-church-workshop','Tower floor'],['cathedral-ward','Cathedral stairs'],'shortcut','Follow the street to a lift, then drop from a ledge behind the chapel gate. Gets round the emblem.',null,true);
 g(['cathedral-ward','Road to Hemwick'],['hemwick','Hemwick lamp'],'path','The road runs through graves and woods to the lane\'s first lamp.');
 g(['cathedral-ward','Road to the woods'],['forbidden-woods','Woods lamp'],'key','The watchman opens up once you know his password.','Password: defeat Vicar Amelia, then touch the altar skull');
 g(['forbidden-woods','Cave to the clinic'],['central-yharnam',"Iosefka's Clinic"],'shortcut','Climb the tall ladder and pull the lever by the clinic\'s front gate. Another ladder reaches the roof entrance.','Lever at the top',true);
 g(['forbidden-woods','Graveyard to Byrgenwerth'],['byrgenwerth','Byrgenwerth lamp'],'path','A wooded tunnel leads from the grave to the college lamp.','Defeat the Shadow of Yharnam');
 g(['byrgenwerth','Moonside Lake'],['cathedral-ward','Side church'],'warp','Approach the figure on the lake after Rom dies. You wake in the ward under a red moon.','Defeat Rom',true);
 g(['cathedral-ward','Side church'],['yahargul','Village entrance'],'path','The church door now stands open. A lesser Amygdala reaches for anyone who lingers in it.','Defeat Rom');
 g(['cathedral-ward','Lower plaza'],['yahargul','Hypogean Gaol'],'warp','Die to a Snatcher and you wake in the gaol. Ends when the red moon rises.','Defeat the Blood-starved Beast, before Rom',true);
 g(['yahargul','Hypogean Gaol'],['old-yharnam','Darkbeast graveyard'],'path','Go through the first prison room and the hole at its end, then drop to Darkbeast Paarl.',null,true);
 g(['healing-church-workshop','Tower top'],['upper-cathedral','Upper Ward lamp'],'key','Unlock the door at the top of the tower.','Upper Cathedral Key, from a Yahargul cell');
 g(['hemwick','Crossroads obelisk'],['cainhurst','Castle gate lamp'],'key','Approach the obelisk and a carriage comes for you.','Cainhurst Summons from the clinic, and defeat the Witch of Hemwick',true);

 // Nightmares
 g(['cathedral-ward','Side church'],['lecture-building','First floor lamp'],'warp','Walk to the church\'s far door and let the unseen Amygdala take you. Without the stone it kills you.','Tonsil Stone, from Patches',true);
 g(['lecture-building','Door to the Frontier'],['nightmare-frontier','Frontier lamp'],'path','Push through the doors at the end of the first floor.');
 g(['yahargul','Advent Plaza'],['lecture-building','Second floor lamp'],'warp','Examine the mummy in the small room behind the plaza lamp.','Defeat The One Reborn',true);
 g(['lecture-building','Second floor lamp'],['nightmare-mensis','Mensis lamp'],'path','The second floor\'s far door opens on the nightmare.');

 // The Old Hunters
 g(['cathedral-ward','Chapel well'],['hunters-nightmare','Nightmare lamp'],'warp','Stand in the well yard and let the Amygdala on the chapel seize you.','Eye of a Blood-drunk Hunter, after Vicar Amelia',true);
 g(['hunters-nightmare','Recovery room'],['research-hall','Research Hall lamp'],'key','Set the pendant in the surgery altar, which rises as a lift. Hop off early to find Laurence\'s skull.','Eye Pendant, from the Nightmare Cathedral');
 g(['research-hall','First floor balcony'],['hunters-nightmare','Recovery room'],'shortcut','Cross the small garden, break the big window and drop beside the surgery altar.','Balcony Key, from Adeline',true);
 g(['research-hall','Astral Clocktower'],['fishing-hamlet','Hamlet lamp'],'key','Hold the dial up to the clock face and walk through the opening.','Celestial Dial, from Lady Maria');

 // Chalice dungeons: every rite is performed at the Dream's altars
 const ch = (lm, needs, note) => g(['hunters-dream','Headstones'], ['chalice-dungeons', lm], 'key', note, needs);
 ch('Pthumeru','Pthumeru Chalice, from the Blood-starved Beast','The first rite. Its third layer ends at the Watchdog of the Old Lords.');
 ch('Central Pthumeru','Central Pthumeru Chalice, from the Watchdog of the Old Lords','The second main dungeon. The Pthumerian Descendant guards the end.');
 ch('Hintertomb','Hintertomb Chalice, from a chest on layer 2 of Central Pthumeru','A side branch that ends with another Blood-starved Beast.');
 ch('Lower Pthumeru','Lower Pthumeru Chalice, from the Pthumerian Descendant','Four layers deep. The Bloodletting Beast waits on the last.');
 ch('Cursed Pthumeru','Cursed and Defiled Chalice, from the Bloodletting Beast','The curse cuts your maximum health. Amygdala holds the third layer.');
 ch('Great Pthumeru Ihyll','Great Pthumeru Ihyll Chalice, from Amygdala in Cursed Pthumeru','The bottom of the main chain, home to Yharnam, Pthumerian Queen.');
 ch('Loran','Ailing Loran Chalice, from Amygdala in the Nightmare Frontier','A side branch of sand and beasts, ending with the Abhorrent Beast on layer 3.');
 ch('Isz','Great Isz Chalice, from Ebrietas','A side branch for the cosmic kin, opened from the Altar of Despair.');
 return out;
})();
