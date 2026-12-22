# Hydro — Complete Game Specification (Hydroneer-accurate)

Version: 1.0
Status: Design document (pre-production)
Engine: Three.js (WebGL) + Vite
Platform: PC browser (Windows/Linux/macOS), keyboard + mouse
Source of truth: Hydroneer (base game Bastion; Volcalidus DLC noted where relevant)

------------------------------------------------------------------------

## 1. Vision

Hydro is a 3D mining and factory-automation game. The player digs dirt by hand,
washes it with water to find ore, sells minerals for HydroCoins, and buys
machines that run on water power. Water is the only power source: pipes, valves,
and pressure drive every machine.

The world is bounded and hand-built. Mining happens only at owned claims (dig
sites). The player buys plots and digs deeper, richer dirt tiers over time.
There is no inventory: the player carries one item at a time.

------------------------------------------------------------------------

## 2. World and Map

### 2.1 Region (Bastion)

- One fixed region. Bounded by walls and sea. No infinite terrain.
- Terrain is voxel-based dirt and rock. Only owned claims are diggable.
- Day/night cycle (visual). Night reduces visibility; lanterns/mining helmet help.
- Weather: clear and rain. Rain raises river water levels.

### 2.2 Dig sites (Bastion, 6 total)

| Name | Cost (HC) | Max depth | Notes |
|------|-----------|-----------|-------|
| Ember Cradle | 0 (starter) | 5 blocks | Small plot, large river, easy automation |
| Mildew's Aquifer | 970 | 22 blocks | Underground water source |
| Dreck Quarry | 1,200 | 22 blocks | Large plot, small pond across road |
| South Hope | 6,600 | 22 blocks | Near Bridgepour |
| Snowrune Falls | 7,000 | 21 blocks | Top of mountain |
| Icehelm | 7,200 | 21 blocks | Underground site via elevator; best gear |

- Dirt tier by depth: Tier 1 at depth 1-8, Tier 2 at 9-14, Tier 3 at 15-22.
- Deeper tiers need higher-tier tools (drills/harvesters/pipes).
- Each site has relics hidden at fixed spots.

### 2.3 Towns (Bastion, 7 total)

| Town | Shops |
|------|-------|
| Bastion Keep | Jeweler, Grocer, Stock Market (iron ingot), quests |
| Bridgepour | Vehicle store, Itchy Carts, Conveyor Nation, Fobrick's Fancy Furniture, Tools & Equipment, Housing (wood), Hobson's Powerworks, Cottage Supply Co, Jeweler, Grocer, Stock Market (jewelry), Prospector Guild token stores, Logic shop (on hill), Corestone shop (port) |
| Burnscroft | Tools & Equipment, Stock Market (fish), Rod Exchange, Grocer, Fishing Guild |
| Ironil | Stock Market (weapons) |
| The Crossroads | Stock Market (gold ingot) |
| Grangefield | Grocer, Farm Guild token stores, Tools & Equipment |
| Icehelm (above ground) | Housing (stone), Stock Market (gems) |
| Icehelm (underground) | Best machines, anvil, design shop |

### 2.4 Volcalidus DLC (optional expansion)

- 6 dig sites: Dawn Rest (0), Waterside (5,000), Lumberton Bluff (5,000), Scoria Chamber (5,000), Cinder Footing (5,000), Shattered Breach (5,000).
- 6 towns: Lumberton Harbor, New Glade, Burville, Shattered Outpost, The Barrens Harbor, Mot's Island.
- Power source: lava (lava trucks, lava pipes, Lava Thaw Booster).
- Adds hardstone refiner, corestone tools, new vehicles.

### 2.5 Claims (plots)

- A claim is a dig site you buy before digging.
- Each shows ownership with a sign and remaining dirt %.
- Sell a claim back for 50% of its price.

### 2.6 Elevation

- Icehelm is underground via elevator. Elevators carry one item at a time.
- Some machines must be placed horizontally (Icehelm).

------------------------------------------------------------------------

## 3. Player

### 3.1 Movement

- Walk, sprint (Left Shift), crouch (C), jump (Space).
- Crouch fits under low pipes and rocks.
- Sprinting has no stamina cost (no stamina system).
- Fall damage from heights. Crouching on landing reduces it.

### 3.2 Carry system

- The player holds exactly one item at a time.
- No inventory, no hotbar. Pockets hold only money (HydroCoins).
- Tools (shovel, pickaxe, etc.) are items you pick up and carry.
- Dropping places the item at your feet (slightly to the right).
- Placing snaps to a grid near a valid surface.
- Magnifying glass held near a machine reports its status.

### 3.3 Health

- Health: 100. Damage from falls and drowning only (no combat).
- Drowning drains health when underwater without air.
- Death: drop all carried items at death point; respawn at last bed.

### 3.4 Bed and respawn

- Place a bed (campbed) in your base. Sleep to set respawn and skip to morning.
- Sleeping restores health.

### 3.5 HUD

- Minimal: bottom-left shows item held or vehicle driven.
- No inventory screen. Read prices/status by looking at objects.

------------------------------------------------------------------------

## 4. Mining

### 4.1 Hand mining (Hydroneer-style)

1. Equip shovel. Left click dirt to dig a scoop.
2. Left click a bucket to add dirt. One bucket holds 4 scoops.
3. Pick up bucket (E). Walk to pan.
4. Align bucket over pan. Left click to pour dirt.
5. Fill pan with water: drop bucket in river and pour, or submerge pan.
6. Pick up brush. Left click pan to wash dirt away.
7. Ore, gems, and stone remain in pan.

- Pans have a capacity. Extra ore falls out and must be picked up.
- One pan can be washed many times to build up resources.
- Dirt blocks stack up to 8 high for bulk washing.
- Dirt blocks are physics objects.

### 4.2 Dirt tiers

| Tier | Depth (blocks) | Ore quality | Tools needed |
|------|----------------|-------------|--------------|
| 1 | 1-8 | Iron, copper, quartz, gems | Tier 1 |
| 2 | 9-14 | Gold, silver, better gems | Tier 2 |
| 3 | 15-22 | Cloutium, rare gems | Tier 3 |

### 4.3 Hard rock

- Some spots are hard rock. Needs a pickaxe.
- Pickaxe mining is slower; yields stone + rare ore.
- Rock does not wash; sold as stone or refined (hardstone refiner, Volcalidus).

### 4.4 Depletion

- Each claim has finite dirt volume.
- When depleted, digging yields only stone.
- Claim sign shows remaining %.

### 4.5 Explosives

- Throwable TNT: removes dirt quickly. Releases scrap as by-product.
- Mini nuke: logic-powered, removes large amounts. From logic shop (Bridgepour hill).

### 4.6 Relics

- Hidden at fixed spots in dig sites: Sword, Spyglass, Goblet, Skull relics.
- Collectible items.

------------------------------------------------------------------------

## 5. Processing

### 5.1 Washing

- **Pan** (hand): dirt + water + brush -> ore/gems/stone.
- **Harvester** (machine): dirt chunks -> resources. Needs water power.
- **Shredder**: grinds large dirt chunks into smaller ones while transporting.

### 5.2 Smelting

- **Small furnace**: burns fuel (wood/coal) to heat.
- **Crucible**: holds ore (one type per melt).
- **Casting mold**: pour molten metal -> ingot/bar.
- Steps: place ore in crucible, heat in furnace, pour into mold, cool, pick up bar.
- Smeltable: iron, gold, cloutium ore, shards (into bars).

### 5.3 Gem work

- **Grinding wheel**: raw gem -> polished gem.
- **Gem chisel**: cuts gemstones in half.
- **Gem compressor**: polished gem -> compressed gem (logic-driven).

### 5.4 Sorting

- **Hand sorter**: water input; pour resources to split into categories.
- **Conveyor splitter**: auto-routes by item type.

### 5.5 Refining stone

- **Hardstone refiner** (Volcalidus): processes hardstone.

------------------------------------------------------------------------

## 6. Automation

### 6.1 Power system

- All machines run on water pressure. No electricity, no fuel for machines.
- Water intake pipe pulls water from a source.
- Straight pipes, elbow pipes, T-pipes route water.
- Valve hook shuts off flow (vertical = on, horizontal = off).
- Pressure tank boosts flow using shards or shard bars.
- Water pipe filter cleans water.
- Pipes must touch a machine to power it.
- Machines show a blue glow when powered.
- Conveyors hook onto pipes to allow custom pipe networks.

### 6.2 Pipe tiers

- Forged Iron pipes (starter).
- Cloutium pipes (mid).
- Corestone pipes (best, from Bridgepour port).

### 6.3 Machines

| Machine | Power | Input | Output | Notes |
|---------|-------|-------|--------|-------|
| Water intake pipe | none | water source | water | Place in river/pond |
| Straight pipe | none | water | water | Routes flow |
| Elbow pipe | none | water | water | Changes direction |
| T-pipe | none | water | water | Splits flow |
| Valve hook | none | water | water | On/off |
| Pressure tank | water | water + shards | boosted water | Increases flow |
| Water pipe filter | water | water | clean water | |
| Drill (Ram) | water | surface dirt | dirt chunks (small) | Drills surface level; never depletes |
| Drill (Goliath) | water | dirt at depth | dirt chunks (large) | Depth-based; depletes |
| Forged Iron / Cloutium / Corestone drills | water | dirt | dirt chunks | Tiered by depth |
| Harvester | water | dirt chunks | resources | Tiered by depth |
| Shredder | water touch | large dirt | small dirt + transport | Grinds and moves |
| Hand sorter | water | resources | sorted resources | Manual |
| Conveyor (straight) | water touch | items | items | Moves items |
| Conveyor (corner) | water touch | items | items | Changes direction |
| Conveyor splitter | water touch | items | items (2 outputs) | Routes by type |
| Smelter (small furnace) | fuel | ore | ingots | |
| Gem grinder (grinding wheel) | water touch | raw gems | polished gems | |
| Gem chisel | hand | gem | 2 halves | |
| Gem compressor | water touch + logic | polished gems | compressed gems | Logic-driven |
| Storage bin | none | items | items | Buffers |
| Loader/unloader | water touch | storage | conveyor | Connects storage |
| Auto-digger | water | claim | dirt chunks | Late game |
| Pump | water | water (low) | water (high) | Moves water up |

### 6.4 Logic

- Logic cables connect machines for advanced control.
- Logic shop on Bridgepour hill.
- Used for: smelter auto-feed, gem compressor auto-cycle, mini nuke, conditional valves.

### 6.5 Repairs

- Drills and harvesters take water-pressure damage over time.
- When broken, they spark and stop.
- Repair with spanner (1 use) or toolbag (5 uses).

### 6.6 Vehicles

- **Hydro Truck** (550 HC): water-fueled. Carries items in bed.
- **Hydro Truck Mk.II**: upgraded.
- **Hydro Miner** (1,050 HC): digs and transports.
- **Altered Color Hydro Truck** (1,420 HC).
- **Carts** (Itchy Carts): basic, agile (turns faster), fast (moves faster). Pulled by hand.
- **Lava Truck** (Volcalidus): lava-fueled.
- Enter/exit with Q. Drive with W/S, steer A/D.
- Refuel with water (pan/bucket/watering can into fuel tank; or pipe/sprinkler hook drip).

------------------------------------------------------------------------

## 7. Economy

### 7.1 Currency

- HydroCoins (HC). Stored as money, not items (no wallet item; carry coin stacks physically).

### 7.2 Selling

Locations and what they buy:

- **Jeweler** (red gem icon): ore, ingots, gems, crafted goods (rings, etc.), jewelry.
- **Grocer** (apple icon): fish, vegetables, soup, odd items (boots).
- **Stock Markets** (chart icon, 6 locations, each buys one item type):
  - Bastion Keep: iron ingot.
  - Crossroads: gold ingot.
  - Ironil: weapons.
  - Burnscroft: fish (and all fishing resources incl. boots).
  - Icehelm: gems.
  - Bridgepour: jewelry.
- Selling method: place items on the shop table (or in bucket/pan on table). Price shows on price board. Left click sell button. Coins appear in a bucket.
- Stock Market shows "DEMAND PERCENT" vs jeweler/grocer price, with up/down arrows. Selling changes demand. Sell when high.

### 7.3 Buying

Buying method (all shops):

1. Place wanted items on the buy platform.
2. Put HydroCoins in the bucket.
3. Price shows on the price board.
4. Left click the buy button.
5. Items stay on the platform for pickup.

- Bulk buy: load a cart, drive onto pay station, buy, drive away.
- Travelling Merchant (Bastion Keep): used tier-1 machines, limited stock.

### 7.4 Quests

- NPCs at Bastion Keep give quests.
- Reward: HC and items.

### 7.5 Guilds and tokens

- Prospector Guild (Bridgepour): token stores for tools, vehicles.
- Farming Guild (Grangefield): token stores for seeds, greenhouse, tools.
- Earn tokens via guild activities.

------------------------------------------------------------------------

## 8. Crafting

### 8.1 Furnace chain

- Ore nuggets -> (furnace + crucible) -> molten metal -> (mold) -> ingot/bar.

### 8.2 Gem chain

- Raw gem -> (grinding wheel) -> polished gem -> (gem chisel) -> halves -> (compressor) -> compressed gem.

### 8.3 Jewelry

- Bar (heated) + polished gem -> (anvil + blacksmith hammer) -> ring/necklace.

### 8.4 Weapons

- Anvil + hammer + metal -> swords, axes, daggers.
- Sold at Ironil stock market.

### 8.5 Food and farming

- Fishing: fishing poles, fishing pot. Catch fish in rivers.
- Farming: planter box, watering can, sprinkler hook, greenhouse (farm guild).
- Grow vegetables; cook soup in cooking pot.
- Sold at grocer.

### 8.6 Building

- Wood, stone, metal -> walls, floors, roofs, doors, windows, pillars, stairs.
- Concrete floor, cork, tin sheet.
- Housing stores: wood (Bridgepour), stone (Icehelm).
- Furniture: chairs, bookcase, beds (Fobrick's Fancy Furniture).
- Construction hammer locks placed items.

------------------------------------------------------------------------

## 9. Progression

### 9.1 Tiers

- Tier 1 (depth 1-8): hand tools, basic machines, iron pipes.
- Tier 2 (depth 9-14): better drills/harvesters, cloutium pipes, smelting.
- Tier 3 (depth 15-22): corestone pipes, gem work, logic, vehicles.

### 9.2 Unlock gates

- Money (HydroCoins).
- Purchase of new claims.
- Purchase of deeper dirt upgrades (at Icehelm).
- Quest milestones.

### 9.3 Tutorial

- Separate tutorial island (accessed from title screen).
- Teaches: dig, wash, sell, buy, first pipe, first drill.
- Completing unlocks main game.

------------------------------------------------------------------------

## 10. Main Menu and UI

### 10.1 Title screen

- Buttons: New Game, Continue, Tutorial, Settings, Quit.
- Background: 3D scene of a dig site.

### 10.2 Settings

- Graphics, Audio, Input (full keybind remapping), Gameplay.

### 10.3 Shop interaction UI

- Physical only. Price board shows item name, icon, price, stock.
- Buy platform holds items. Bucket holds coins. Click buy button.
- No separate menu.

### 10.4 Pause menu (Esc)

- Resume, Settings, Save, Load, Return to Title, Quit.

------------------------------------------------------------------------

## 11. Controls

| Action | Default key |
|--------|-------------|
| Move forward/back/left/right | W/A/S/D |
| Look | Mouse |
| Jump / vehicle handbrake | Space |
| Crouch | C |
| Sprint | Left Shift |
| Pick up / drop item | E |
| Enter/exit vehicle | Q |
| Rotate item X/Y/Z | R/T/Y |
| Reverse rotation | Left Ctrl |
| Vehicle mode | F |
| Open guide/wiki | B |
| Interact / dig / place | Left click |
| Cancel / drop | Right click |
| Pause / menu | Esc |
| Free look (hold) | Alt |
| Wear mining helmet | Q (while looking at helmet) |

- All keys remappable in Settings > Input.

------------------------------------------------------------------------

## 12. Items Catalog

### 12.1 Tools

- Shovels: Dull, Basic, Improved (dig speed tiers).
- Pickaxe (hard rock).
- Brush (wash pans).
- Pan (wash dirt).
- Bucket (carry dirt/water/items).
- Lantern, Standing Torch, Wall Lantern, Mining Helmet (light).
- Saw (cut wood).
- Crucible, Casting Mold, Anvil, Blacksmith Hammer.
- Grinding Wheel, Gem Chisel.
- Construction Hammer (lock items).
- Spanner, Toolbag, Screwdriver.
- Fishing Pole (tiers), Fishing Pot.
- Watering Can.
- Dull Rake (flatten terrain, T1).
- Map.
- Tool Rack, Rod Rack.
- Pallet, Workbench.

### 12.2 Machines (see 6.3)

### 12.3 Building

- Foundation, floor, wall, roof, door, window, stairs, pillar.
- Concrete floor, cork, tin sheet.
- Storage bin, chest, pallet.
- Bed, campbed, lamp, table, chair, bookcase.

### 12.4 Vehicles

- Cart (basic, agile, fast).
- Hydro Truck, Hydro Truck Mk.II, Hydro Miner, Altered Color Hydro Truck.
- Lava Truck (Volcalidus).

### 12.5 Upgrades

- Drill speed, harvester speed, conveyor speed.
- Pan capacity, bucket capacity.
- Pipe tiers (iron -> cloutium -> corestone).
- Tool tiers.

### 12.6 Explosives

- Throwable TNT, Mini nuke.

------------------------------------------------------------------------

## 13. Audio and Visual

- 3D positional audio for machines, water, footsteps.
- Machine sounds: drill hum, water flow, conveyor clatter, furnace roar.
- Ambient: wind, birds, river.
- Music: calm exploration, upbeat during automation.
- Visual style: realistic-ish low-poly, voxel dirt, water shaders.
- VFX: dirt particles, water splash, smoke from furnace, spark from anvil, sparks from broken machines.

------------------------------------------------------------------------

## 14. Save and Load

- Autosave every few minutes (configurable).
- Manual save from pause menu.
- Save file: JSON world state + binary terrain deltas.
- Stores: player pos, claims, machines, items, coins, time, weather.
- Multiple save slots (3).

------------------------------------------------------------------------

## 15. Technical Stack

- Engine: Three.js (WebGL renderer, scene graph).
- Build: Vite.
- Language: JavaScript (ES modules).
- Physics: Rapier (WASM) for rigid bodies (dirt chunks, items, vehicles).
- Terrain: voxel grid (cube voxels) with chunked meshing. Only owned claims diggable.
- Water: shader-based flow + pipe network simulation.
- Audio: Web Audio API with positional panning.
- Save: IndexedDB for browser, JSON export/import.
- Target: Chrome/Firefox/Edge on PC. 60 FPS target at 1080p.

### 15.1 Architecture

- src/main.js: bootstrap, scene, render loop.
- src/world/: terrain, claims, water.
- src/player/: movement, carry, input.
- src/items/: item definitions, pickup, place.
- src/machines/: machine logic, power, conveyors.
- src/economy/: shops, prices, demand.
- src/ui/: HUD, menus, prompts.
- src/save/: serialization.
- src/audio/: sound manager.

------------------------------------------------------------------------

## 16. MVP Scope (first playable, base game)

1. One dig site (Ember Cradle) with finite Tier 1 dirt and one ore type (iron).
2. Shovel digging into bucket (4 scoops) + pan washing with brush.
3. One water intake pipe and one drill + harvester line.
4. One conveyor and one storage bin.
5. One jeweler to sell ore.
6. One shop to buy shovel and conveyor (platform + bucket + buy button).
7. Save/load (1 slot, manual).
8. Bounded small map with hub + one site.
9. Day/night (visual only), no weather.
10. No vehicles, no gems, no crafting beyond smelting, no fishing/farming.

------------------------------------------------------------------------

## 17. Roadmap (post-MVP)

- Phase 2: multiple dig sites, dirt tiers, smelting, gems.
- Phase 3: vehicles, crafting (rings, weapons), food, fishing, farming.
- Phase 4: logic cables, deep dirt, quests, guilds, relics.
- Phase 5: stock markets, weather, polish, audio, Volcalidus DLC.

------------------------------------------------------------------------

## 18. Open Questions

- Voxel chunk size for performance? (8x8x8 meters.)
- Multiplayer? (Out of scope for MVP.)
- Mobile touch controls? (Later.)
- Modding API? (Later.)

------------------------------------------------------------------------

## 19. Glossary

- HC: HydroCoins, the currency.
- Claim/plot: a bought dig site.
- Dirt tier: quality level of dirt by depth (1-8, 9-14, 15-22 blocks).
- Water power: the only machine power source.
- Harvester: machine that turns dirt chunks into resources.
- Shredder: grinds large dirt chunks into smaller ones while transporting.
- Jeweler: shop that buys ore, ingots, gems, crafted goods.
- Grocer: shop that buys food and odd items.
- Stock Market: shop with fluctuating demand prices (one item type per location).
- Demand percent: stock market price vs base price.
- Ram drill: drills surface level, never depletes.
- Goliath drill: drills at depth, depletes, larger nuggets.
- Spanner/toolbag: repair tools for machines.
