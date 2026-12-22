# Hydro — Game Design Plan

## 1. Overview

**Hydro** is a 3D mining and factory-automation game. The player digs for ore in a
bounded world, washes dirt to extract minerals, builds conveyor lines to automate
processing, and sells the finished minerals at a market for money. Money buys better
tools, machines, and upgrades from in-game shops.

The design is inspired by Hydroneer: voxel-style dirt you dig with a shovel, water
that washes dirt into ore, and a conveyor-based factory that runs itself once built.

## 2. Core Pillars

1. **Hands-on mining** — early game is physical: shovel, pan, bucket.
2. **Automation** — mid/late game is about building self-running lines.
3. **Economy loop** — minerals become money; money buys machines; machines make more minerals.
4. **Bounded world** — fixed map, finite ore deposits, planned layout.

## 3. World and Map

- One fixed map, size roughly 500 m x 500 m (bounded, no infinite terrain).
- Terrain is voxel-based dirt and rock, like Hydroneer.
- Mining is allowed only in marked dig sites (not everywhere).
- Each dig site has a finite amount of dirt and a hidden ore vein.
- Water sources (rivers, ponds) sit near dig sites for washing.
- A central hub area holds shops, market, storage, and base building.
- Roads and paths connect hub to dig sites.
- Day/night cycle and weather (rain raises water level, helps washing).

## 4. Mining Mechanic (Hydroneer-style)

- Player uses a shovel to dig dirt blocks from the ground.
- Dirt blocks fall as physics objects (voxel chunks).
- Dirt contains a mix of stone, gems, and ore nuggets.
- Player carries dirt in a bucket or loads it onto a conveyor/trolley.
- Ore is not visible until dirt is washed.
- Digging costs stamina; better shovels dig faster and deeper.
- Some spots need a pickaxe for hard rock.
- Ore veins deplete; once empty the site yields only stone.

## 5. Processing and Washing

- Dirt is washed with water to separate ore from waste.
- Washing station: dirt in, water in, ore + clean stone out.
- Water is a resource: pumps, pipes, or buckets.
- Gems drop rarely and are high value.
- Crushed stone can be sold cheap or used as building material.
- Refining: ore nuggets -> ingots at a smelter (fuel + time).
- Higher tiers: gold, silver, gems, rare minerals.

## 6. Factory Automation

Machines connect with conveyors. Each machine has input and output ports.

- **Conveyor belts** — move items along a path.
- **Junctions / splitters** — route items.
- **Washers** — process dirt into ore.
- **Crushers** — break stone into gravel.
- **Smelters** — turn ore into ingots.
- **Sorters** — filter by item type.
- **Storage chests / bins** — buffer items.
- **Pumps and pipes** — move water.
- **Generators / fuel** — power for electric machines.
- **Diggers** — auto-dig at a fixed spot (late game).
- **Loaders / unloaders** — connect machines to storage.

Goal: a line that runs from dig site -> washer -> sorter -> smelter -> storage -> market
with little manual work.

## 7. Economy and Market

- A market building in the hub buys minerals.
- Prices fluctuate with a simple supply/demand model.
- Sell raw ore, ingots, gems, or processed goods.
- Daily price board shows best sellers.
- Bulk selling gives a small bonus.
- Contracts: NPC orders for X amount of a mineral by a deadline, for bonus pay.
- No infinite money sink beyond upgrades; late game is optimization.

## 8. Main Menu and Shops

Main menu layout inspired by Hydroneer:

- Title screen with "New Game", "Continue", "Settings", "Quit".
- In-game pause menu opens the same shop UI.
- Shops are physical buildings in the hub, each sells a category:
  - **Tool Shop** — shovels, pickaxes, pans, buckets, backpacks.
  - **Machine Shop** — conveyors, washers, crushers, smelters, sorters, pumps.
  - **Building Shop** — walls, floors, roofs, foundations, storage.
  - **Upgrade Shop** — speed, capacity, efficiency upgrades.
  - **Market** — sell minerals (not buy).
- Each shop has a buy menu with item name, icon, price, and description.
- Items are delivered to a pickup crate or carried by hand.
- Shops restock daily; rare items rotate weekly.

## 9. Progression

Tier 0 — Hand tools: shovel, pan, bucket. Manual everything.
Tier 1 — Basic machines: conveyor, washer, storage. First automation.
Tier 2 — Smelting and sorting. Multi-step lines.
Tier 3 — Auto-diggers, pumps, power. Hands-off mining.
Tier 4 — Optimization, contracts, rare minerals.

Unlock gates: money + discovery of new dig sites + quest milestones.

## 10. Controls (PC, keyboard + mouse)

- WASD move, mouse look.
- Left click interact / dig / place.
- Right click rotate / cancel.
- E pick up / open UI.
- Q drop / throw.
- Tab inventory.
- B build mode.
- Esc pause / menu.
- Scroll wheel select hotbar.

## 11. Technical Stack

- Engine: Unity (3D, physics, voxel terrain).
- Language: C#.
- Physics: Unity Physics (rigidbody dirt chunks).
- Terrain: voxel grid with marching cubes or simple cube voxels.
- Save system: JSON + binary for world state.
- Audio: FMOD or Unity Audio.
- Target: PC (Windows/Linux). Optional controller support.

## 12. MVP Scope (first playable)

1. One dig site with finite dirt and one ore type.
2. Shovel digging + bucket carrying.
3. One washer with water bucket.
4. One conveyor and one storage bin.
5. One market to sell ore.
6. One shop to buy shovel and conveyor.
7. Save/load.
8. Bounded 200 m map with hub + one site.

## 13. Open Questions

- Voxel vs. heightmap terrain? (Voxel for dig feel.)
- Multiplayer? (Out of scope for MVP.)
- Modding support? (Later.)
