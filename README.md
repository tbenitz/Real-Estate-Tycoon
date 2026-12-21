# Property Empire: The Dynasty — Metropolitan Update

An original browser real-estate, business and city-development game.

## Play

Open `index.html` in Chrome, Edge or another browser supporting WebGL. No npm packages, backend, account, API keys or external downloads are required. WebGL has a 2D parcel-map fallback.

For hosting, serve the repository root with GitHub Pages (main branch, / root). Alternatively, download `Property-Empire.html` and open it directly in Chrome.

## What's new

- **One continuous 30×30 city**: 100 accessible starter parcels and 32 surrounding 25-parcel neighborhoods. Unlock adjoining districts using in-game capital and level progression. Every property stays on one map; there is no region switching. Unlocking a district opens its property market rather than purchasing the land automatically.
- **District atlas**: inspect locked and unlocked neighborhoods, see prerequisites and access fees, focus a district or view the entire metro in 3D.
- **Precise selection and ownership**: ray-based building picking, bright green parcel borders and roof markers, clickable owned-property labels, a dedicated Ownership map layer, and previous/next/dropdown controls for owned properties.
- **Compact dashboard**: focused Overview, Manage, Finance and History property tabs; searchable paginated listings; separate mission, skill-tier, company, finance and influence pages. Desktop pages are designed to fit the working area without lengthy vertical scrolling.
- Existing v1 saves are migrated to version 2, preserving property IDs, balances, progress and core coordinates. Prior separate regions are laid out beside the original city as connected districts.

## First steps

1. Pick a background and character name.
2. Open **Missions**, accept a job, finish it and collect its reward.
3. Inspect the discounted starter house at **202 Briar St**, negotiate and purchase it.
4. Renovate, rent out units, adjust pricing and advance time to monthly financial reports.
5. Reinvest, assemble nearby parcels, recruit staff and develop buildings.
6. Open **Districts**, select an adjoining neighborhood, meet its level and cash requirements, and unlock it. New listings appear in the same world.

## Controls

- City: drag to orbit; shift-drag to pan; scroll to zoom; click a building, label or parcel in the mini-map.
- **Metro view** zooms out to the entire city. **Ownership** de-emphasizes non-owned buildings.
- Street and interior: WASD or arrows to move; drag to look.
- Pause, control simulation speed or advance directly to upcoming events.
- IndexedDB auto-saves, JSON import/export and local-storage fallback.

## Implemented economy

- Eight backgrounds and eight 20-rank skill tracks, XP and progression milestones.
- Acquisitions, mortgages, negotiation, sales, rental operations, renovation, zoning, connected parcel assembly, custom development and timed construction.
- Recurring income, occupancy, maintenance, debt, credit, payroll, competing developers and market cycles; employees and fictional risk/reputation decisions.

## Tests and scope

```sh
node test-engine.js
node test-ui.js
node test-world.js
node build-standalone.js
```

The engine suite includes complete 900-parcel unlock progression and save migration. The UI and renderer suites are lightweight DOM/WebGL stubs, not full headless browser or GPU tests.

Graphics remain stylized, procedurally built and dependency-free; imported photoreal models, vehicle driving, richer NPC routines and more detailed dynasty/corporate mechanics are future work. The city uses a connected gridded street layout. The desktop interface uses pagination and tabs; very small screens may still scroll. Game economics are fictional.

Regenerate the portable edition with `node build-standalone.js` after source changes.
