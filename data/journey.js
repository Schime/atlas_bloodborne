// Ordered walkthrough for one complete run. Each step stands on a landmark from zones.js.
// The three steps in the Endings phase after the preparation step are alternatives: a run sees one of them.
(function () {
const J = [];
const step = (id, title, zone, landmark, phase, optional, text, missable, entries) =>
  J.push({ id: 'j-' + id, title, zone, landmark, phase, optional, text, missable, entries });

// ---- Evening ----
step('wake', 'Wake in the clinic', 'central-yharnam', "Iosefka's Clinic", 'Evening', false,
 "You wake on a table with no weapon. Go down the stairs, where a scourge beast is feeding. You can punch it to death, slip past it, or let it kill you, since dying simply sends you to the Hunter's Dream. If you survive, leave through the yard, climb the ladder to the street and light the first lamp.",
 null, ['npc-blood-minister', 'npc-iosefka']);
step('first-dream', 'Choose your weapons', 'hunters-dream', 'Workshop house', 'Evening', false,
 "Messengers on the workshop steps offer one of three trick weapons, then one of two firearms. The Saw Cleaver and Hunter Pistol suit most first runs. Speak to Gehrman if he is in the workshop, and note that the Doll stays lifeless until you hold Insight. Use the first headstone to return to Yharnam.",
 null, ['item-saw-cleaver', 'item-hunter-axe', 'item-threaded-cane', 'item-hunter-pistol', 'item-hunter-blunderbuss', 'npc-gehrman']);
step('gilbert', 'Meet Gilbert at the first lamp', 'central-yharnam', "Gilbert's window", 'Evening', false,
 "Talk at the lit window beside the lamp until Gilbert repeats himself. He explains the town and points you to the Cathedral Ward. Also go back to the clinic door and ask Iosefka for her blood vial. Then pull the nearby lever for the ladder, climb down to the main street and follow the marching huntsmen toward the bonfire.",
 "Iosefka's vials end for good when you first enter Oedon Chapel.", ['npc-gilbert', 'npc-iosefka', 'item-iosefkas-blood-vial']);
step('bonfire', 'Cross the bonfire plaza', 'central-yharnam', 'Bonfire plaza', 'Evening', false,
 "Thin the crowd by throwing pebbles to draw a few huntsmen at a time, or slip around the edge. Go past the fountain and climb the steps toward the Great Bridge. Search the houses on the way up for the gate that opens back beside the first lamp, because it cuts the plaza out of every later trip.",
 null, ['item-pebble', 'item-molotov-cocktail', 'item-blood-vial']);
step('cleric-beast', 'Fight on the Great Bridge', 'central-yharnam', 'Great Bridge', 'Evening', true,
 "Pass the two scourge beasts and walk to the closed gate at the far end to bring down the Cleric Beast. Stay near its hind legs and use fire. The gate never opens, so this is a dead end, but the badge it drops puts the Kirkhammer and the Hunter Chief Emblem in the Dream's shop. The way forward lies below, through the sewers.",
 null, ['boss-cleric-beast', 'item-sword-hunter-badge', 'item-kirkhammer', 'item-hunter-chief-emblem']);
step('doll-wakes', 'Level up with the Doll', 'hunters-dream', 'Messenger bath', 'Evening', false,
 "Meeting your first boss gives you Insight, and that wakes the Doll. She now turns Blood Echoes into levels, so spend them before every hard fight. The bath sells supplies, and each badge you find adds stock to it. Repair and reinforce your weapon in the workshop, then return to Central Yharnam.",
 null, ['npc-the-plain-doll', 'npc-messengers', 'item-blood-stone-shard']);
step('sewers', 'Go down through the sewers', 'central-yharnam', 'Sewers', 'Evening', false,
 "From the house below the bridge steps, work down toward the dry dock. A storeroom full of crates hides the way to Eileen's balcony; talk to her twice. In the sewers, cut down the hanging body for the Saw Spear and pass the boar for the Saw Hunter Badge. A ladder on the far side climbs back to the streets.",
 "Speak to Eileen here, so that her later meetings follow on properly.", ['npc-eileen-the-crow', 'npc-lonely-old-woman', 'item-saw-spear', 'item-saw-hunter-badge', 'boss-maneater-boar']);
step('music-box', "Speak to Gascoigne's daughter", 'central-yharnam', "Gascoigne's daughter's window", 'Evening', true,
 "Climb the ladder near the brick troll and answer the girl at the lit window. Agree to look for her mother and she hands over the Tiny Music Box, which briefly stops Father Gascoigne in his fight. Then cross the lower bridge, watching for the burning ball that rolls down it, and carry on to the graveyard.",
 "She stops offering the music box once Vicar Amelia is dead.", ['npc-gascoignes-daughter', 'item-tiny-music-box']);
step('gascoigne', 'Defeat Father Gascoigne', 'central-yharnam', 'Tomb of Oedon', 'Evening', false,
 "Keep headstones between you and his gun, and save fire and the music box for his beast form. Too many uses of the box bring that form on early. He drops the key to the gate up the stairs. Look for the brooch on the roof beside the arena, then climb through the library to the chapel.",
 "Collect a last vial from Iosefka before entering Oedon Chapel; an impostor replaces her afterwards.", ['boss-father-gascoigne', 'item-oedon-tomb-key', 'item-red-jeweled-brooch', 'item-blood-gem-workshop-tool', 'npc-iosefka']);
step('oedon-chapel', 'Reach Oedon Chapel', 'cathedral-ward', 'Oedon Chapel', 'Evening', false,
 "Light the lamp and speak to the red-robed Dweller. He asks you to send survivors to him, and the chapel is the safer of the two refuges you can name. This is the hub for the next several hours. Take the left-hand door and follow the steps down into the lower ward, past the church servants.",
 "From here you can invite survivors. Their windows fall silent once Rom is dead.", ['npc-oedon-chapel-dweller', 'npc-gascoignes-daughter', 'npc-lonely-old-woman']);
step('alfred', 'Meet Alfred', 'cathedral-ward', 'Lower plaza', 'Evening', true,
 "On the way down through the lower ward, Alfred is praying at a small altar. Agree to cooperate and he gives you Fire Paper and a gesture, and his summon sign may appear before the coming boss. Pass through the building beyond him, work the lever that moves the coffin, and take the stairs down to Old Yharnam.",
 "Meet him before opening every gate in the ward and before nightfall, or he moves on and his gesture is lost.", ['npc-alfred', 'item-fire-paper']);
step('old-yharnam', "Run past Djura's gun", 'old-yharnam', "Djura's tower", 'Evening', true,
 "Djura warns you off, then opens fire from the tower with a mounted gun. Move from cover to cover and leave him alone if you want his friendship later. Once under the tower you are out of his sight. Carry antidotes and fire, then follow the smoking streets down toward the church at the bottom of the valley.",
 "Attack Djura now and the peaceful version of his story is gone.", ['npc-djura', 'item-antidote', 'item-ritual-blood', 'item-hunters-torch']);
step('blood-starved-beast', 'Kill the Blood-starved Beast', 'old-yharnam', 'Church of the Good Chalice', 'Evening', true,
 "Dodge past the beast's side rather than backward, burn it, and cure poison quickly in the last phase. Pungent Blood Cocktails distract it. The reward is the first chalice. The kill also opens a side door in Oedon Chapel that leads to the workshop tower, and brings Snatchers into the ward. Light the lamp and return to the chapel.",
 null, ['boss-blood-starved-beast', 'item-pthumeru-chalice', 'item-pungent-blood-cocktail', 'item-fire-paper']);
step('chalice', 'Try the first chalice dungeon', 'chalice-dungeons', 'Pthumeru', 'Evening', true,
 "At a ritual altar in the Hunter's Dream, offer the Pthumeru Chalice with Ritual Blood and echoes. Each of the three layers hides a lever that opens its boss door: an Undead Giant, the Merciless Watchers, then the Watchdog of the Old Lords. The story never requires this. Deeper chalices end with the Pthumerian Queen. Leave through the Dream.",
 null, ['item-pthumeru-chalice', 'item-ritual-blood', 'boss-undead-giant', 'boss-merciless-watcher', 'boss-watchdog-of-the-old-lords', 'boss-yharnam-pthumerian-queen']);
step('old-workshop', "Workshop tower and the hidden house", 'healing-church-workshop', "Abandoned Old Workshop", 'Evening', true,
 "Use the side door in Oedon Chapel that the Blood-starved Beast's death opened and ride the lift. Climb the tower for the Radiant Sword Hunter Badge. Then descend inside it, and near the foot drop along the beams to a door in the wall. In that house, take the umbilical cord, the hair ornament for the Doll and her clothes. The tower floor exits toward the ward's upper gate.",
 null, ['item-radiant-sword-hunter-badge', 'item-ludwigs-holy-blade', 'item-formless-oedon', 'item-umbilical-cord-2', 'item-small-hair-ornament', 'item-doll-set', 'item-beast']);
step('hypogean-gaol', 'Let a Snatcher take you', 'yahargul', 'Hypogean Gaol', 'Evening', true,
 "Once the Blood-starved Beast is dead, dying to a Snatcher in the Cathedral Ward puts you in a cell in Yahar'gul. The door is open. Light the lamp, then find Adella in a storeroom. Wear Church body attire or she is too frightened to talk, and name Oedon Chapel. The Tonitrus lies at the top of the road.",
 "This visit and Adella's rescue are only possible before Rom dies.", ['npc-adella', 'item-tonitrus', 'item-black-church-set', 'item-oedon-writhe']);
step('paarl-djura', 'Paarl, then peace with Djura', 'old-yharnam', "Djura's tower", 'Evening', true,
 "Leave the gaol by the lower village to the bone-strewn yard where Darkbeast Paarl rises. Break its limbs to stop the lightning. A door beyond opens into Old Yharnam from behind. Climb Djura's tower without attacking beasts or being spotted, and agree to spare them for his badge. Use a lamp to return to the ward.",
 "If you make peace, killing beasts in Old Yharnam afterwards turns Djura hostile.", ['boss-darkbeast-paarl', 'npc-djura', 'item-spark-hunter-badge', 'item-powder-keg-hunter-badge', 'item-rifle-spear', 'item-stake-driver']);
step('main-gate', 'Open the main gate', 'cathedral-ward', 'Main gate', 'Evening', false,
 "The round plaza is closed off above the chapel. Either buy the Hunter Chief Emblem from the bath for 10,000 echoes, or go down through the workshop tower and around to the lever behind the gate. Two Church giants guard the plaza. From here roads lead to the Grand Cathedral, Hemwick and the woods, but return to the chapel first.",
 null, ['item-hunter-chief-emblem', 'item-monocular']);
step('survivors', 'Gather the survivors', 'cathedral-ward', 'Oedon Chapel', 'Evening', true,
 "Eileen should now be just outside the chapel with a warning about a hunter in the Tomb of Oedon. In the alley of the lower ward, send Arianna to the chapel. Tell the narrow-minded man opposite to go to the clinic, and he will come to the chapel out of spite. Then head down through the library to the tomb.",
 "Arianna must be invited before Rom dies if you want the cord that comes from her story.", ['npc-eileen-the-crow', 'npc-arianna', 'npc-narrow-minded-man', 'npc-oedon-chapel-dweller', 'item-blood-saints-gifts']);
step('henryk', 'Help Eileen against Henryk', 'central-yharnam', 'Tomb of Oedon', 'Evening', true,
 "Henryk waits in Gascoigne's old arena, but only after Eileen has told you about him. She joins the fight. Draw him away when her health drops and take care not to hit her. Talk to her afterwards. From here you can go back through the sewers to visit the windows of Central Yharnam one last time this evening.",
 "Do this before entering the Forbidden Woods. If Eileen dies here, her quest ends.", ['npc-henryk', 'npc-eileen-the-crow', 'item-heir']);
step('last-evening-calls', 'Last calls before nightfall', 'central-yharnam', "Gilbert's window", 'Evening', true,
 "Visit Gilbert for the Flamesprayer. Send the old woman near the dry dock to Oedon Chapel, and decide what to tell Gascoigne's daughter about the brooch. No choice saves the girl, though some lead to the ribbons. When you are done, warp to the chapel and cross the plaza to the road on the left of the Grand Cathedral.",
 "Gilbert gives the Flamesprayer only until night falls, when you touch the skull behind Vicar Amelia.", ['npc-gilbert', 'item-flamesprayer', 'npc-lonely-old-woman', 'npc-gascoignes-daughter', 'item-red-jeweled-brooch', 'item-red-messenger-ribbon']);
step('hemwick', 'Clear Hemwick Charnel Lane', 'hemwick', "Witch's Abode", 'Evening', true,
 "Follow the road past the lamp and the crossroads obelisk, through sheds full of women with cleavers, to the large house at the end. The Witch turns visible when you come close, and she has a twin. The tool in the cellar behind the arena lets you equip Caryll runes, so this branch is well worth the detour. Return to the ward.",
 null, ['boss-witch-of-hemwick', 'item-rune-workshop-tool', 'item-bloodshot-eyeball', 'item-lake']);
step('amelia', 'Defeat Vicar Amelia', 'cathedral-ward', 'Grand Cathedral', 'Evening', false,
 "Climb the long stairs from the plaza. Use fire, attack her limbs, and hit hard when she stops to pray, since she heals. When she is dead, stop before touching the skull on the altar. Touching it reveals the woods' password and brings on night. Afterwards, go back to the plaza and take the road that leads down to the woods.",
 "Before the skull: Gilbert's Flamesprayer, Alfred's gesture, and Eileen's meeting outside the chapel. The music box is gone once Amelia dies.", ['boss-vicar-amelia', 'item-gold-pendant', 'npc-gilbert', 'npc-alfred', 'npc-eileen-the-crow']);

// ---- Night ----
step('password-gate', 'Give the password', 'cathedral-ward', 'Road to the woods', 'Night', false,
 "The road below the plaza ends at a closed door where a voice asks for the password you just learned. Alfred now stands near this gate, so remember the spot if you plan to visit Cainhurst. If The Old Hunters is installed, messengers in the Dream also hold out a strange eye; keep it for later. Continue down into the trees and light the lamp there.",
 "Finish Henryk's fight before you pass this door and enter the Forbidden Woods.", ['npc-alfred', 'npc-henryk', 'item-eye-of-a-blood-drunk-hunter']);
step('windmill', "Through the windmill village", 'forbidden-woods', "Windmill village", 'Night', false,
 "Light the lamp by the entrance; Valtr's hut and the optional League are close by. Follow the path to the village, watching for tripwires. A voice in the lantern-lit house by the dog cages offers the Tonsil Stone. Climb the mill for the Cannon and the beggar on its roof. Behind the village, a poisonous cave leads back to the clinic.",
 "Never send the Suspicious Beggar to Oedon Chapel; he murders the residents one by one.", ['npc-valtr', 'item-impurity', 'npc-suspicious-beggar', 'item-tonsil-stone', 'npc-patches-the-spider', 'item-cannon', 'boss-abhorrent-beast']);
step('clinic-back-door', 'Return to the clinic by the cave', 'central-yharnam', "Iosefka's Clinic", 'Night', true,
 "Cross the poisonous cave past its giants, climb the long ladders and follow the rooftops to a window at the back of the clinic. Take the Cainhurst Summons from the sickroom, then leave. The way out also opens a route back to the first streets of the game. Use a lamp to reach Hemwick, or go back to the woods.",
 "Do not go up to the impostor's room yet. Killing her before Rom dies gives a rune instead of her umbilical cord.", ['item-cainhurst-summons', 'npc-impostor-iosefka', 'item-communion']);
step('crossroads', 'Answer the summons', 'hemwick', 'Crossroads obelisk', 'Night', true,
 "With the Cainhurst Summons in your inventory, walk up to the obelisk at the Hemwick crossroads. A driverless carriage arrives; step inside and it takes you to the castle. Cainhurst is hard at this stage, and it stays open, so you can put it off until after the woods. Bring something to deal with rapid blood loss.",
 null, ['item-cainhurst-summons']);
step('logarius', "Climb Cainhurst to Logarius", 'cainhurst', "Rooftops", 'Night', true,
 "Cross the courtyard and the great hall, where ghosts bind you with their screams. Find the chest with the Evelyn in the library, then leave through a high window for the snowy roofs. Logarius rises from his throne at the top. Hide from his skulls behind the spires and destroy the sword he plants. Wear his crown in front of the throne to reveal the way on.",
 null, ['item-evelyn', 'item-reiterpallasch', 'item-cainhurst-set', 'item-executioners-gloves', 'boss-martyr-logarius', 'item-executioner-set']);
step('annalise', "Choose between queen and Executioner", 'cainhurst', "Queen's chamber", 'Night', true,
 "Kneel to Annalise and swear her oath for the Corruption rune and the badge that stocks the Chikage. The Unopened Summons beside her is meant for Alfred, who stands by the woods gate. Give it to him for the Wheel Hunter Badge and he will come here and destroy her; the Radiance rune follows at his first altar. Or keep it, and both live.",
 "Take the oath before giving Alfred the summons. Queenly Flesh from her remains can restore her at the Altar of Despair.", ['npc-annalise', 'item-corruption', 'item-cainhurst-badge', 'item-chikage', 'item-unopened-summons', 'npc-alfred', 'item-wheel-hunter-badge', 'item-radiance', 'item-queenly-flesh']);
step('shadows', "Defeat the Shadow of Yharnam", 'forbidden-woods', "Graveyard to Byrgenwerth", 'Night', false,
 "Back in the woods, go beyond the village into marshy ground full of snakes, and use the lift there to link up with the first lamp. The slope ends at a misty graveyard. Break up the three Shadows with the headstones, and wear all three down evenly, because a long-lived last survivor calls giant snakes. Walk on through the gate to the college.",
 null, ['boss-shadow-of-yharnam', 'item-blood-rapture', 'item-antidote', 'item-clear-deep-sea', 'item-graveguard-set']);
step('byrgenwerth', 'Search the college', 'byrgenwerth', 'College building', 'Night', false,
 "The lakeside garden is full of creatures that cause frenzy, so move past them quickly. Inside, Yurie attacks with a cane and arcane tools; fight her at close range. Climb to the upper floor for the Lunarium Key, which opens the balcony. Nothing forces you onward yet, so this is the time to warp away for unfinished quests.",
 "Rom's death ends several quests; the next step lists what to settle first.", ['npc-yurie-the-last-scholar', 'item-lunarium-key', 'item-student-set', 'item-empty-phantasm-shell', 'item-arcane-lake']);
step('rom', "Willem, the lake and Rom", 'byrgenwerth', "Moonside Lake", 'Night', false,
 "Willem sits at the end of the balcony and points at the lake. Jump from the broken edge. Rom does nothing until struck: thin out the small spiders, then hit its sides, not its armored head. It teleports and adds falling crystals and ground spikes, so keep moving. Afterwards, approach the woman in white; the red moon descends and you leave the lake.",
 "Last call before jumping: rescue Adella from the gaol, and send Arianna and the old woman to the chapel. The narrow-minded man and the beggar also go silent or vanish.", ['npc-provost-willem', 'boss-rom-the-vacuous-spider', 'npc-damian-mensis-scholar', 'npc-adella', 'npc-arianna', 'npc-lonely-old-woman', 'npc-narrow-minded-man', 'npc-suspicious-beggar']);

// ---- Blood moon ----
step('bloody-crow', "Finish Eileen's hunt", 'cathedral-ward', 'Grand Cathedral', 'Blood moon', true,
 "If you helped Eileen against Henryk, she now sits wounded outside the cathedral. Go in alone and face the Bloody Crow of Cainhurst, who is among the hardest human enemies here. Stay healthy enough to survive a parry. Speak to Eileen afterwards for her badge and rune. Then use the lamp to go back to Central Yharnam.",
 "Without Henryk's fight behind you, Eileen may be waiting inside as an enemy instead.", ['npc-eileen-the-crow', 'npc-bloody-crow-of-cainhurst', 'item-crow-hunter-badge', 'item-hunter', 'item-blade-of-mercy', 'item-crowfeather-set']);
step('central-red-moon', 'See Central Yharnam under the moon', 'central-yharnam', "Gascoigne's daughter's window", 'Blood moon', true,
 "Gilbert has turned and now prowls outside his window; the beast drops a Clawmark rune. If the young girl left home earlier, take the red ribbon from the sewer boar and give it to the older sister at the window. Reload and check the foot of the nearby ladder. From the first lamp, return to the woods for the clinic.",
 null, ['npc-gilbert', 'item-clawmark', 'npc-gascoignes-daughter', 'item-red-messenger-ribbon', 'item-white-messenger-ribbon']);
step('impostor-cord', 'Confront the impostor', 'central-yharnam', "Iosefka's Clinic", 'Blood moon', true,
 "Take the cave from the Forbidden Woods up to the clinic again, and this time climb to the operating room. Under the red moon the impostor lies sick on the table. Killing her now gives an umbilical cord, one of four in the game. You need three for the hidden ending. Then warp to the ward and look for Yahar'gul.",
 "If you killed her earlier, this cord is gone; the other three are still enough.", ['npc-impostor-iosefka', 'item-umbilical-cord-4']);
step('yahargul-chapel', "Enter Yahar'gul", 'yahargul', 'Yahargul Chapel', 'Blood moon', false,
 "The way in from the lower Cathedral Ward is now open. Kill the bell-ringing women first, since they revive everything you cut down. Run the stairs under the Amygdala's beam to the chapel lamp. Before moving on, drop through the gap in the railing nearby to reach a cell, where a seated body holds the Upper Cathedral Key.",
 null, ['item-upper-cathedral-key', 'item-yahargul-set', 'item-tiny-tonitrus', 'item-blood-stone-chunk']);
step('emissary', "Through the orphanage to the garden", 'upper-cathedral', "Lumenflower Gardens", 'Blood moon', true,
 "Use the key on the locked door high in the workshop tower. Beasts and Brainsuckers haunt the dark hall; one Brainsucker carries the Orphanage Key, which opens the hall's front door and a shortcut. In the garden above, find the one kin whose wounds lower the boss bar. Afterwards, break the window behind the new lamp, drop to the walkways and ride the lift down.",
 null, ['item-upper-cathedral-key', 'item-orphanage-key', 'item-cosmic-eye-watcher-badge', 'boss-celestial-emissary', 'item-communion']);
step('ebrietas', 'Face Ebrietas', 'upper-cathedral', 'Altar of Despair', 'Blood moon', true,
 "Ebrietas ignores you until you attack. Stay in front and slightly to the side, never trade with her charge, and run from the arcane barrage. Winning gives the Great Isz Chalice. The altar behind her can restore Annalise if you carry the Queenly Flesh. Return to the Grand Cathedral for the next branch.",
 "Queenly Flesh exists only after Annalise has been killed.", ['boss-ebrietas-daughter-of-the-cosmos', 'item-great-isz-chalice', 'item-queenly-flesh', 'npc-annalise', 'npc-damian-mensis-scholar']);
step('lecture-first-floor', 'Let the Amygdala take you', 'lecture-building', 'First floor lamp', 'Blood moon', true,
 "Carry the Tonsil Stone to the small church at the end of the road beside the Grand Cathedral, past two hostile hunters, and allow the unseen hand to grab you. You wake in the Lecture Building. Find the Lecture Theatre Key in the room opposite the locked hall, take the arcane tool inside, then open the far door.",
 null, ['item-tonsil-stone', 'npc-patches-the-spider', 'item-lecture-theatre-key', 'item-augur-of-ebrietas']);
step('amygdala', "Cross the Frontier to Amygdala", 'nightmare-frontier', "Amygdala's arena", 'Blood moon', true,
 "Follow the cliffs from the lamp. Patches shoves you off a ledge if you admire the shining bait, though you survive the drop. Pass the poison swamp and look for the lift back to the starting cave. In the arena, strike Amygdala's head when it slams down and avoid standing right beneath it. This branch ends here, so warp to the ward.",
 null, ['npc-patches-the-spider', 'item-antidote', 'item-messengers-gift', 'item-great-deep-sea', 'boss-amygdala', 'item-ailing-loran-chalice']);

// ---- The Old Hunters ----
step('nightmare-entry', "Enter the Hunter's Nightmare", 'hunters-nightmare', 'Nightmare Cathedral', 'The Old Hunters', true,
 "Carry the Eye of a Blood-drunk Hunter out of Oedon Chapel's left door and into the alcove, where an Amygdala seizes you. From the lamp, go through the twisted ward to the cathedral. Laurence lies burning on the altar; take the Eye Pendant from his hand. He does not wake yet. Leave by the way that leads down to the river.",
 "Finish the expansion before you speak to Gehrman at the end of the main story.", ['item-eye-of-a-blood-drunk-hunter', 'item-eye-pendant', 'item-beast-cutter', 'boss-laurence-the-first-vicar']);
step('river-of-blood', 'Follow the River of Blood', 'hunters-nightmare', 'River of Blood', 'The Old Hunters', true,
 "Slip between buildings to avoid the gatling gun that rakes the street, then deal with the gunner from behind. Beyond, old hunters fight beasts and each other, so let them wear each other down. A cave off this route holds more weapons. Push along the river past the giants, keeping to one side, and climb to the church.",
 null, ['item-gatling-gun', 'item-boom-hammer', 'item-firing-hammer-badge', 'item-beasthunter-saif', 'item-amygdalan-arm']);
step('ludwig', 'Defeat Ludwig', 'hunters-nightmare', 'Nightmare Church', 'The Old Hunters', true,
 "Light the church lamp, speak to Simon and open the shortcut door to the start. Follow the blood canal for the Whirligig Saw, then go down to the corpse pile. Ludwig's charges and leaps punish retreat, so stay by his flank. Halfway through he draws his holy sword. Past his arena, set the Eye Pendant in the altar to raise the lift.",
 "Talk to Simon at each place you find him, starting here, to complete his story.", ['npc-simon-the-harrowed', 'item-whirligig-saw', 'boss-ludwig-the-holy-blade', 'item-holy-moonlight-sword', 'item-guidance', 'item-eye-pendant']);
step('laurence', 'Return the skull to Laurence', 'hunters-nightmare', 'Nightmare Cathedral', 'The Old Hunters', true,
 "Step on the lift plate and off again, so that it leaves without you and a second altar appears with Laurence's Skull. Carry it to the burning beast in the cathedral to start the fight. He is Amelia's distant match, wrapped in fire and leaking lava later on. He is entirely optional, so go up to the Research Hall if he proves too much.",
 null, ['item-laurences-skull', 'boss-laurence-the-first-vicar', 'item-beasts-embrace', 'item-church-cannon']);
step('research-hall', 'Climb the Research Hall', 'research-hall', 'Spiral stair', 'The Old Hunters', true,
 "Work up the stair among the patients to the mechanism that turns it, which joins the lower floors to the garden door and opens a side ward with the Underground Cell Key. Adeline sits near the lamp and asks for Brain Fluid. Patient visits earn the Balcony Key and finally the Milkweed rune. Go on through the top door.",
 "Killing Adeline before her final request can cost you the Milkweed rune.", ['npc-adeline', 'npc-clocktower-patients', 'item-brain-fluid', 'item-balcony-key', 'item-underground-cell-key', 'item-milkweed']);
step('maria', "The garden and the clocktower", 'research-hall', "Astral Clocktower", 'The Old Hunters', true,
 "In the garden, the Living Failures share one health bar. Put the giant flowers between you and their falling stars, then use the key they drop on the far door. Touch the woman in the chair to begin the duel. Parry Maria with gunfire and stay close. When she falls, hold her Celestial Dial up to the clock to open the Fishing Hamlet.",
 null, ['boss-living-failures', 'item-astral-clocktower-key', 'boss-lady-maria-of-the-astral-clocktower', 'item-celestial-dial', 'item-maria-hunter-set']);
step('lighthouse-hut', "From the priest to the lighthouse", 'fishing-hamlet', "Lighthouse hut", 'The Old Hunters', true,
 "The chanting priest near the first lamp gives you a tool if you wear the Milkweed rune. Two shark giants at the bottom of the well guard the Rakuyo, an optional and brutal fight. Climb on to the hut and its lamp, where Simon lies dying if you met him at every stage. Brador's phantom starts invading here; killing him in his cell stops it.",
 null, ['npc-fishing-hamlet-priest', 'item-accursed-brew', 'item-rakuyo', 'npc-simon-the-harrowed', 'item-simons-bowblade', 'npc-brador', 'item-underground-cell-inner-chamber-key']);
step('orphan', 'End the nightmare on the coast', 'fishing-hamlet', 'Coast', 'The Old Hunters', true,
 "Pass the praying snail women in the cave and take the way down to the beach. The Orphan of Kos is fast and relentless; roll toward it, and shoot during its long windups for a visceral attack. After winning, strike the dark figure on the body of Kos, or the story is left unfinished. Return to the Dream, then Yahar'gul.",
 "Do not leave without striking the shadow on Kos.", ['boss-orphan-of-kos', 'item-kos-parasite', 'npc-the-plain-doll']);

// ---- Back to the main path ----
step('one-reborn', 'Defeat The One Reborn', 'yahargul', 'Advent Plaza', 'Blood moon', false,
 "From the chapel lamp, pass the three hunters in the old gaol hall and follow the lower streets to the plaza. Climb to the galleries first and kill the bell maidens, whose fire makes the fight harder than the boss itself. Then attack its legs and back away when it gathers itself. In the room beyond, touch the mummy at the center.",
 null, ['boss-the-one-reborn', 'item-clawmark', 'item-heir']);

// ---- Nightmare ----
step('lecture-second-floor', 'Cross the second floor', 'lecture-building', 'Second floor lamp', 'Nightmare', false,
 "You are in the Lecture Building again, one storey higher. If you met Patches in the Frontier, look for the hatch that drops into his room and hear him out for a rune. Search the side rooms for materials, keeping clear of the melted students. The large door at the end of the corridor opens on the Nightmare of Mensis.",
 null, ['npc-patches-the-spider', 'item-anti-clockwise-metamorphosis', 'item-red-jelly']);
step('mergos-loft-base', "Past the gaze to Mergo's Loft", 'nightmare-mensis', "Mergo's Loft: Base", 'Nightmare', false,
 "Light from the tower fills your frenzy meter whenever it reaches you, so sprint from rock to rock and across the bridge until you are inside. At the Loft's lamp, take the rune from the nearby body. Edgar guards the lower bridge with a greatsword and a spray gun. Beyond him is a hall of spiders, and above that a misty library.",
 null, ['item-sedative', 'item-eye', 'npc-edgar-choir-intelligencer', 'item-choir-bell']);
step('micolash', 'Corner Micolash', 'nightmare-mensis', "Micolash's halls", 'Nightmare', false,
 "Micolash runs, and he only fights when trapped. Follow him through the corridors until he enters the dead-end room, then do the same upstairs, where you must drop in from the balcony above. Interrupt his arcane barrage, which can kill in one volley. Look for the Iron Door Key in this area. Then continue to the Loft's middle lamp.",
 null, ['boss-micolash-host-of-the-nightmare', 'item-iron-door-key', 'item-moon']);
step('arianna-cord', "Look for Arianna", 'central-yharnam', 'Tomb of Oedon', 'Nightmare', true,
 "If Arianna is living in Oedon Chapel, warp there now. Her chair is empty. Follow the blood toward the library and down the ladder into the sewer by the tomb, where she sits beside a newborn. Killing it gives an umbilical cord and ends her life. Leave them alone if you already have three. Then return to the Loft.",
 "Check right after Micolash. This needs Arianna alive in the chapel since before Rom died.", ['npc-arianna', 'item-umbilical-cord-3']);
step('brain', 'Drop the Brain of Mensis', 'nightmare-mensis', 'Pit of the Brain', 'Nightmare', true,
 "From the Loft's middle lamp, go up through a room of spider-like apostles to a lever that sends the great brain into the pit below, ending its frenzy effect. Ride the lift down into the dark with a torch. Hold the Make Contact gesture before it for the Moon rune, then kill it for a Living String. Return to the middle lamp.",
 "Use the gesture before killing the brain.", ['item-moon', 'item-living-string', 'item-blood-rock', 'item-hunters-torch']);
step('wet-nurse', "Defeat Mergo's Wet Nurse", 'nightmare-mensis', 'Loft summit', 'Nightmare', false,
 "Cross the upper bridge, dealing with the Shadows on the way, and ride the last lift to the summit. The Wet Nurse appears beside the cradle. Move in behind her swings, and when she darkens the arena, run and dodge until it clears. She always gives an umbilical cord. The Dream's workshop is now on fire, and the end is close.",
 null, ['boss-mergos-wet-nurse', 'item-umbilical-cord-1']);

// ---- Endings ----
step('burning-workshop', 'Settle your last business', 'hunters-dream', 'Headstones', 'Endings', false,
 "The Doll says Gehrman is waiting by the great tree. The headstones still work, so finish optional bosses, The Old Hunters and chalices now, and spend your echoes. For the hidden ending, use three umbilical cords from your inventory before going to him; merely carrying them does nothing. When ready, walk through the open gate beside the workshop.",
 "Any ending starts a new cycle at once, and everything unfinished in this one is lost.", ['npc-the-plain-doll', 'npc-gehrman', 'item-umbilical-cord-1', 'item-umbilical-cord-2', 'item-umbilical-cord-3', 'item-umbilical-cord-4']);
step('ending-sunrise', 'Ending: Yharnam Sunrise', 'hunters-dream', 'Great tree and field', 'Endings', false,
 "First of three alternatives. Speak to Gehrman under the tree and accept his offer. He ends your dream with his scythe and you wake in the city at dawn, with no final fight. It is the quickest finish, but you give up the Old Hunter Badge and with it the chance to buy the Burial Blade in the next cycle.",
 "Accepting skips Gehrman and his badge for this cycle.", ['npc-gehrman']);
step('ending-wishes', 'Ending: Honoring Wishes', 'hunters-dream', 'Great tree and field', 'Endings', false,
 "Second alternative. Refuse Gehrman without having used three cords, and fight him among the flowers. Parry his scythe swings and dodge through his leaps rather than away from them. When he falls, the Moon Presence descends and embraces you, and you take his place as the host of the Dream, tended by the Doll.",
 "This happens if you used fewer than three umbilical cords.", ['boss-gehrman-the-first-hunter', 'item-old-hunter-badge', 'item-burial-blade']);
step('ending-childhood', "Ending: Childhood's Beginning", 'hunters-dream', 'Great tree and field', 'Endings', false,
 "Third alternative and the hidden one. Use three umbilical cords, refuse Gehrman and defeat him. This time you resist the Moon Presence and fight it on the same field. Stay beside its flank, and when it cuts your health to a sliver, attack at once to win some back while it pauses. Beat it and you are reborn as something new.",
 "Needs three cords used before you speak to Gehrman.", ['boss-gehrman-the-first-hunter', 'boss-moon-presence', 'npc-the-plain-doll']);

BB.journey = J;
})();
