# Hydro — Complete Game Specification

Version: 1.0
Status: Design document (pre-production)
Engine: Three.js (WebGL) + Vite
Platform: PC browser (Windows/Linux/macOS), keyboard + mouse

------------------------------------------------------------------------

## 1. Vision

Hydro is a 3D mining and factory-automation game. The player digs dirt by hand,
washes it with water to find ore, sells minerals for HydroCoins, and buys
machines that run on water power. Water is the only power source: pipes, valves,
and pressure drive every machine.

The world is bounded and hand-built. Mining happens only at fixed dig sites.
The player buys plots (claims) and digs deeper, richer dirt tiers over time.
There is no inventory: the player carries one item at a time.

------------------------------------------------------------------------

## 2. World and Map

### 2.1 Region

- One fixed region called the Bastion, roughly 1 km x 1 km of playable space.
- Bounded by invisible walls and a sea border. No infinite terrain.
- Terrain is voxel-based dirt and rock. Only owned claims are diggable.
- Day/night cycle: 20 minutes per day. Night reduces visibility; lanterns help.
- Weather: clear, rain, storm. Rain raises river water levels and fills pans faster.

### 2.2 Locations

Dig sites (6 total):

1. Ember Cradle — free starter site. Small plot. Large river. Tier 1 dirt.
2. Verdant Hollow — costs 1,200 HC. Tier 1-2 dirt. Pond.
3. Dustfall Reach — costs 2,400 HC. Tier 2 dirt. Dry; needs water pipes.
4. The Undercroft — costs 4,800 HC. Underground site via elevator. Tier 2-3 dirt.
5. Icehelm — costs 7,200 HC. Underground shop. Best automation gear. Tier 3 dirt.
6. The Abyss — costs 12,000 HC. Deep shaft. Tier 3-4 dirt. Rare minerals.

Towns (7 total):

- Ember Town (starter hub): jeweler, grocer, tool shop, machine shop, builder.
- Dustfall Outpost: machine shop (used gear), pipe shop.
- Undercroft Market: jeweler, gem shop.
- Icehelm Forge: best machines, upgrade shop.
- Bastion Harbor: vehicle shop, stock market.
- Hillcrest: grocer, stock market.
- The Exchange: stock market hub, contracts board.

Each town has a map icon. Icons show approximate position only.

### 2.3 Claims (plots)

- A claim is a square plot of land (about 20 m x 20 m).
- You buy a claim at a town land office before digging.
- Each claim has a dirt tier based on depth.
- Claims show ownership with a small sign.
- You can own many claims. You can sell a claim back for 50% of its price.
- Deeper dirt requires buying deeper claim upgrades (Tier 2/3/4) at Icehelm.

### 2.4 Elevation

- Some shops are underground (Undercroft, Icehelm). Reach them by elevator.
- Elevators are free to use and carry one item at a time.
- Terrain height varies by up to 40 m.

------------------------------------------------------------------------

## 3. Player

### 3.1 Movement

- Walk, sprint (Left Shift), crouch (C), jump (Space).
- Crouch lets you fit under low pipes and rocks.
- Sprint drains stamina; stamina regens when walking.
- Fall damage above 4 m. Crouching on landing reduces it.

### 3.2 Carry system

- The player holds exactly one item at a time.
- No inventory. Pockets hold only money (HydroCoins) and small tools on a hotbar.
- Hotbar: 5 slots for tools (shovel, pickaxe, brush, pan, lantern).
- Tools on the hotbar do not count as carried items.
- Dropping an item places it in the world at your feet.
- Placing an item snaps to a grid when near a valid surface.

### 3.3 Stamina and health

- Health: 100. No combat; damage only from falls and drowning.
- Stamina: 100. Digging and sprinting drain it.
- Drowning: health drains when underwater without air.
- Death: drop all carried items at death point; respawn at last bed.

### 3.4 Bed and respawn

- Place a bed in your base. Set respawn point by sleeping.
- Sleeping skips to next morning and restores health/stamina.

------------------------------------------------------------------------

## 4. Mining

### 4.1 Hand mining

Steps (Hydroneer-style):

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

### 4.2 Dirt tiers

| Tier | Depth | Ore quality | Sites |
|------|-------|-------------|-------|
| 1    | 0-5 m | Iron, copper, quartz | Ember, Verdant |
| 2    | 5-12 m | Gold, silver, better gems | Verdant, Dustfall, Undercroft |
| 3    | 12-20 m | Platinum, rare gems | Undercroft, Icehelm, Abyss |
| 4    | 20+ m | Mythril, legendary gems | Abyss only |

- Tier is fixed per claim depth. Deeper claims cost more.

### 4.3 Hard rock

- Some spots are hard rock. Needs a pickaxe.
- Pickaxe mining is slower and yields stone + rare ore.
- Rock does not wash; it is sold as stone or crushed.

### 4.4 Depletion

- Each claim has a finite dirt volume.
- When depleted, digging yields only stone.
- Claim sign shows remaining %.

------------------------------------------------------------------------

## 5. Processing

### 5.1 Washing machines

- **Pan** (hand): dirt + water + brush -> ore.
- **Harvester** (machine): dirt chunks -> resources. Needs water power.

### 5.2 Smelting

- **Furnace**: burn fuel (wood/coal) to heat.
- **Crucible**: holds ore. Must match type (one ore type per melt).
- **Mold**: pour molten metal -> ingot/bar.
- Steps: place ore in crucible, heat in furnace, pour into mold, cool, pick up bar.

### 5.3 Gem work

- **Grinder**: raw gem -> polished gem (higher value).
- **Compressor**: polished gem -> compressed gem (highest value, logic-driven).
- **Anvil + hammer**: combine bar + polished gem -> ring/jewelry.

### 5.4 Sorting

- **Manual sorter**: player routes items by type.
- **Conveyor splitter**: auto-routes by item type.

### 5.5 Crushing

- **Crusher**: stone -> gravel (sold cheap or used in building).

------------------------------------------------------------------------

## 6. Automation

### 6.1 Power system

- All machines run on water pressure. No electricity, no fuel for machines.
- Water intake pipe pulls water from a source.
- Straight pipes route water.
- Valves (horizontal = off, vertical = on) shut off flow.
- Pressure tanks boost flow using shards or shard bars.
- Pipes must touch a machine to power it.
- Machines show a blue glow when powered.

### 6.2 Machines

| Machine | Power | Input | Output | Notes |
|---------|-------|-------|--------|-------|
| Water intake pipe | none | water source | water | Place in river/pond |
| Straight pipe | none | water | water | Routes flow |
| Valve | none | water | water | On/off |
| Pressure tank | water | water + shards | boosted water | Increases flow |
| Drill | water | dirt under bit | dirt chunks | Needs claim dirt under bit |
| Harvester | water | dirt chunks | resources | Faces output to catcher |
| Conveyor (straight) | water touch | items | items | Moves items |
| Conveyor (corner) | water touch | items | items | Changes direction |
| Splitter | water touch | items | items (2 outputs) | Routes by type |
| Sorter | water touch | items | sorted items | Manual or auto |
| Smelter | fuel | ore | ingots | Logic version exists |
| Gem grinder | water touch | raw gems | polished gems | |
| Gem compressor | water touch + logic | polished gems | compressed gems | Logic-driven handle |
| Storage bin | none | items | items | Buffers |
| Loader/unloader | water touch | storage | conveyor | Connects storage |
| Digger (auto) | water | claim | dirt chunks | Late game |
| Pump | water | water lower | water higher | Moves water up |

### 6.3 Logic

- Logic cables connect machines for advanced control.
- Used for: smelter auto-feed, compressor auto-cycle, conditional valves.
- Logic version of smelter exists but is complex.

### 6.4 Vehicles

- **Cart**: push by hand, holds many items.
- **Hydro truck**: water-powered vehicle. Digs and transports.
- **Hydro car**: fast travel between towns.
- Enter/exit with Q. Drive with W/S, steer A/D.
- Vehicles can carry items on their bed.

------------------------------------------------------------------------

## 7. Economy

### 7.1 Currency

- HydroCoins (HC). Stored as money, not items.

### 7.2 Selling

Locations:

- **Jeweler** (icon: gem): buys ore, ingots, gems, crafted goods (rings, etc.).
- **Grocer** (icon: apple): buys fish, vegetables, soup, odd items.
- **Stock Market** (icon: chart): buys only specific items. Prices fluctuate.

Selling method (all shops):

1. Place items on the shop table (or in a bucket/pan on the table).
2. Price shows on the price board.
3. Left click the buy/sell button on the price board.
4. Coins appear in a bucket in front of you.

Stock Market specifics:

- Shows "DEMAND PERCENT" vs jeweler/grocer price.
- Up arrow = rising, down = falling.
- Selling at stock market changes demand.
- Sell when high; use jeweler/grocer when low.

### 7.3 Buying

Buying method (all shops):

1. Place wanted items on the buy platform.
2. Put HydroCoins in the bucket.
3. Price shows on the price board.
4. Left click the buy button.
5. Items stay on the platform for pickup.

- Shops sell: tools, machines, building parts, upgrades, vehicles.
- Some items only at certain shops (best gear at Icehelm).
- Bulk buy: load a cart, drive onto pay station, buy, drive away.

### 7.4 Prices and demand

- Base prices fixed per item.
- Stock market demand ranges 50%-200% of base.
- Demand updates daily and on each sale.

### 7.5 Contracts

- Contract board in The Exchange.
- NPC orders: deliver X amount of a mineral by a deadline.
- Reward: bonus HC (1.5x market price).
- Fail: small reputation loss (no HC penalty).

------------------------------------------------------------------------

## 8. Crafting

### 8.1 Furnace chain

- Ore nuggets -> (furnace + crucible) -> molten metal -> (mold) -> ingot/bar.

### 8.2 Gem chain

- Raw gem -> (grinder) -> polished gem -> (compressor) -> compressed gem.

### 8.3 Jewelry

- Bar (heated) + polished gem -> (anvil + hammer) -> ring/necklace.
- Higher value than raw.

### 8.4 Food

- Fish (from rivers) + vegetables (grown) + cooking pot -> soup.
- Sold at grocer.

### 8.5 Building parts

- Wood, stone, metal -> walls, floors, roofs, foundations, storage.

------------------------------------------------------------------------

## 9. Progression

### 9.1 Tiers

- Tier 0: hand tools. Manual everything.
- Tier 1: basic machines. First automation.
- Tier 2: smelting and sorting. Multi-step lines.
- Tier 3: pressure tanks, gem work, logic. Hands-off mining.
- Tier 4: vehicles, deep dirt, contracts, rare minerals.

### 9.2 Unlock gates

- Money (HydroCoins).
- Purchase of new claims.
- Purchase of deeper dirt upgrades.
- Quest milestones (tutorial, first sale, first automation, etc.).

### 9.3 Tutorial

- Separate tutorial island (accessed from title screen).
- Teaches: dig, wash, sell, buy, first pipe, first drill.
- Completing tutorial unlocks main game start.

------------------------------------------------------------------------

## 10. Main Menu and UI

### 10.1 Title screen

- Buttons: New Game, Continue, Tutorial, Settings, Quit.
- Background: 3D scene of a dig site.
- Settings opens sub-menu: Graphics, Audio, Input, Gameplay.

### 10.2 Settings

- Graphics: resolution, quality, vsync, FOV.
- Audio: master, music, SFX, voice.
- Input: full keybind remapping (Hydroneer-style page).
- Gameplay: tutorial hints, autosave interval.

### 10.3 In-game HUD

- Top-left: day/time, weather.
- Top-right: HydroCoins balance.
- Bottom: hotbar (5 slots) + carried item name.
- Crosshair center.
- Interaction prompt when looking at usable object.
- Status icons: stamina, health, wet (when in water).

### 10.4 Shop interaction UI

- Price board shows item name, icon, price, and current stock.
- Buy platform holds items.
- Bucket holds coins.
- Click buy button to confirm.
- No separate menu; all physical.

### 10.5 Pause menu (Esc)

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
| Hotbar slot 1-5 | 1-5 |
| Pause / menu | Esc |
| Free look (hold) | Alt |

- All keys remappable in Settings > Input.

------------------------------------------------------------------------

## 12. Items Catalog

### 12.1 Tools

- Dull shovel, Iron shovel, Steel shovel (dig speed tiers).
- Pickaxe (hard rock).
- Brush (wash pans).
- Pan (wash dirt).
- Bucket (carry dirt/water).
- Lantern (light).
- Backpack (carry 2 items? optional late upgrade).

### 12.2 Machines (see 6.2)

### 12.3 Building

- Foundation, floor, wall, roof, door, window.
- Storage bin, chest.
- Bed, lamp, table.
- Pipes and conveyors.

### 12.4 Vehicles

- Cart, hydro truck, hydro car.

### 12.5 Upgrades

- Drill speed, harvester speed, conveyor speed.
- Pan capacity, bucket capacity.
- Stamina, health.

------------------------------------------------------------------------

## 13. Audio and Visual

- 3D positional audio for machines, water, footsteps.
- Machine sounds: drill hum, water flow, conveyor clatter.
- Ambient: wind, birds, river.
- Music: calm exploration tracks, upbeat during automation.
- Visual style: realistic-ish low-poly, voxel dirt, water shaders.
- VFX: dirt particles, water splash, smoke from furnace, spark from anvil.

------------------------------------------------------------------------

## 14. Save and Load

- Autosave every 5 minutes (configurable).
- Manual save from pause menu.
- Save file: JSON world state + binary terrain deltas.
- Stores: player pos, claims, machines, items, coins, time, weather.
- Multiple save slots (3).
- Cloud save: not in MVP.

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

## 16. MVP Scope (first playable)

1. One dig site (Ember Cradle) with finite Tier 1 dirt and one ore type (iron).
2. Shovel digging into bucket (4 scoops) + pan washing with brush.
3. One water intake pipe and one drill + harvester line.
4. One conveyor and one storage bin.
5. One jeweler to sell ore.
6. One shop to buy shovel and conveyor (platform + bucket + buy button).
7. Save/load (1 slot, manual).
8. Bounded 200 m map with hub + one site.
9. Day/night (visual only), no weather.
10. No vehicles, no gems, no crafting beyond smelting.

------------------------------------------------------------------------

## 17. Roadmap (post-MVP)

- Phase 2: multiple dig sites, dirt tiers, smelting, gems.
- Phase 3: vehicles, crafting (rings), food.
- Phase 4: logic cables, deep dirt, contracts.
- Phase 5: stock market, weather, polish, audio.

------------------------------------------------------------------------

## 18. Open Questions

- Voxel chunk size for performance? (8x8x8 meters.)
- Multiplayer? (Out of scope for MVP.)
- Mobile touch controls? (Later.)
- Modding API? (Later.)

------------------------------------------------------------------------

## 19. Glossary

- HC: HydroCoins, the currency.
- Claim/plot: a bought square of diggable land.
- Dirt tier: quality level of dirt by depth.
- Water power: the only machine power source.
- Harvester: machine that turns dirt chunks into resources.
- Jeweler: shop that buys ore, ingots, gems, crafted goods.
- Grocer: shop that buys food and odd items.
- Stock Market: shop with fluctuating demand prices.
- Demand percent: stock market price vs base price.
