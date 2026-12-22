# Hydro — Game Design Plan

## 1. Overview

**Hydro** is a 3D mining and factory-automation game inspired by Hydroneer. The player
digs dirt by hand, washes it with water to find ore, sells minerals for HydroCoins,
and buys machines that run on water power. Water is the only power source: pipes,
valves, and pressure drive every machine.

The world is bounded and small. Mining happens only at fixed dig sites. The player
owns plots (claims) and buys deeper, richer dirt tiers over time.

## 2. Core Pillars

1. **Hands-on mining** — early game is physical: shovel, bucket, pan, brush.
2. **Water power** — automation runs on pipes and pressure, not electricity.
3. **No inventory** — the player carries one item at a time; tools and containers
   move goods.
4. **Bounded world** — fixed map, finite dig sites, planned layout.

## 3. World and Map

- One fixed region, roughly the size of Hydroneer's Bastion area.
- About 6 dig sites and 7 towns, some underground, some on hills.
- Elevation matters: some shops sit underground and need an elevator.
- Each dig site is a small plot of land you buy (claim) before digging.
- Dirt is tiered by depth: shallow dirt is poor, deeper dirt is richer.
- Water sources (rivers, ponds, lakes) sit next to dig sites.
- Roads and paths connect towns and sites. Vehicles (hydro trucks, carts) move goods.
- Day/night cycle and weather (rain raises water levels).

## 4. Mining Mechanic (Hydroneer-style)

- Player carries one item at a time (no inventory).
- Dig with a shovel into a bucket. One bucket holds 4 scoops of dirt.
- Pour the bucket into a pan. Fill the pan with water (bucket or submerge in river).
- Brush the pan to wash dirt away and reveal ore, gems, and stone.
- Pans have a capacity; extra ore falls out when full.
- Dirt tier decides value: deeper dirt yields better ore.
- Some spots need a pickaxe for hard rock.
- Dig sites deplete; once empty they yield only stone.
- Vehicles and carts move dirt and goods in bulk.

## 5. Processing

- **Washing** — dirt + water -> ore + stone (pan or harvester).
- **Smelting** — ore nuggets -> ingots in a furnace (fuel + time).
- **Gem polishing** — raw gems -> polished gems (grinder).
- **Gem compression** — polished gems -> compressed gems (compressor, logic-driven).
- **Sorting** — manual sorters or conveyor splitters route items by type.
- **Crushing** — stone -> gravel (optional).
- Water is a resource: intake pipes, straight pipes, valves, pressure tanks.

## 6. Factory Automation (water-powered)

Machines connect with conveyors and pipes. Each machine has input/output ports
and needs water pressure to run.

- **Water intake pipe** — pulls water from a river or pond.
- **Straight pipe / valve** — routes and shuts off water.
- **Pressure tank** — boosts flow with shards or shard bars.
- **Drill** — water-powered; digs dirt chunks from a claim.
- **Harvester** — water-powered; turns dirt chunks into resources.
- **Conveyor belts** — move items along a path.
- **Splitters / junctions** — route items.
- **Sorters** — filter by item type.
- **Smelters** — turn ore into ingots.
- **Gem polishers / compressors** — upgrade gems.
- **Storage bins / chests** — buffer items.
- **Logic cables** — advanced control for machines.
- **Loaders / unloaders** — connect machines to storage.

Goal: a line that runs from drill -> harvester -> conveyor -> sorter -> smelter ->
storage -> market, with little manual work.

## 7. Economy and Market

- Currency: HydroCoins.
- **Jeweler** — buys ore, ingots, gems, and crafted goods (rings, etc.).
- **Grocer** — buys food (fish, vegetables, soup) and odd items.
- **Stock Market** — buys only specific items; prices fluctuate with demand %.
  Demand is shown as "DEMAND PERCENT" with up/down arrows. Sell when high.
- Selling method: place items on the shop table; coins appear in a bucket.
- Bulk selling gives a small bonus.
- Contracts: NPC orders for a set amount of a mineral by a deadline, for bonus pay.

## 8. Main Menu and Shops

Title screen (Hydroneer-style):

- "New Game", "Continue", "Tutorial" (separate tutorial island), "Settings", "Quit".
- Settings include an Input page to remap keys.

Shops are physical buildings in towns and at dig sites, not a main-menu screen:

- Each shop sells a category: Tools, Machines, Building, Upgrades, Vehicles.
- Buying method (Hydroneer-style): put the wanted items on the buy platform,
  put HydroCoins in the bucket, then click the buy button on the price board.
- Items are delivered to the platform for pickup.
- Some shops sit underground and need an elevator.
- Shops restock daily; rare items rotate weekly.

## 9. Progression

Tier 0 — Hand tools: shovel, pan, bucket, brush. Manual everything.
Tier 1 — Basic machines: water intake pipe, drill, harvester, conveyor, pan catcher.
Tier 2 — Smelting and sorting. Multi-step lines.
Tier 3 — Pressure tanks, gem polishers, logic control. Hands-off mining.
Tier 4 — Vehicles, deep dirt tiers, contracts, rare minerals.

Unlock gates: money + purchase of new plots/claims + dirt depth + quest milestones.

## 10. Controls (PC, keyboard + mouse)

Hydroneer-style keybinds:

- W/A/S/D move, mouse look.
- E pick up / drop item.
- Q enter/exit vehicle.
- Space jump / vehicle handbrake.
- C crouch.
- Left Shift sprint.
- R / T / Y rotate item on X / Y / Z.
- Left Ctrl reverse rotation.
- F vehicle mode.
- B open wiki/guide.
- Left click interact / dig / place.
- Right click cancel.
- Tab inventory (none; placeholder).
- Esc pause / menu.

## 11. Technical Stack

- Engine: Three.js (3D, WebGL, physics via cannon.js or rapier).
- Language: JavaScript (ES modules) + Vite.
- Physics: rigidbody dirt chunks and items.
- Terrain: voxel grid, diggable only at owned claims.
- Save system: JSON for world state, claims, machines, and inventory of placed items.
- Audio: Web Audio API.
- Target: PC browser. Optional controller support.

## 12. MVP Scope (first playable)

1. One dig site with finite dirt and one ore type.
2. Shovel digging into bucket + pan washing with brush.
3. One water intake pipe and one drill + harvester line.
4. One conveyor and one storage bin.
5. One jeweler to sell ore.
6. One shop to buy shovel and conveyor (platform + bucket + buy button).
7. Save/load.
8. Bounded 200 m map with hub + one site.

## 13. Open Questions

- Voxel vs. heightmap terrain? (Voxel for dig feel.)
- Multiplayer? (Out of scope for MVP.)
- Mobile support? (Later.)
