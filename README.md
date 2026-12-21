# Property Empire: The Dynasty

An original browser real-estate, business and city-development game built from the supplied design brief.

## Play

Open `index.html` in Chrome, Edge or another browser supporting WebGL. No npm packages, backend, account, API keys or external downloads are required. If WebGL is unavailable, the game supplies a 2D parcel-map fallback.

For hosting, serve the repository root with GitHub Pages (main branch, / root) or any static file host.

## First steps

1. Choose a background and character name.
2. Open **Missions**, accept a job, finish the contract and collect its reward. Time only moves when you advance it or enable a simulation speed.
3. Inspect the inexpensive starter house at **202 Briar St**, negotiate, and purchase it using financing or cash.
4. Renovate, rent out the unit, manage the lease price, and wait for the monthly financial statement.
5. Reinvest income, assemble adjacent land, hire staff, unlock skills, and develop buildings.
6. Expand Ashford or establish a new regional operation as your finances and level allow.

## Implemented systems

- Seeded 100-parcel starter city, individual parcel ownership, zoning, market valuations and listings.
- Native hardware-accelerated WebGL city renderer: orbit, street and furnished demonstration interior perspectives; dynamic construction visualization, stylized traffic and vegetation; clickable miniature parcel map.
- Repeatable paid work and property missions, campaign milestones, eight backgrounds, eight 20-rank skill tracks, XP and 200+ level titles.
- Purchases, mortgages, negotiation, sales, rental operations, renovation, zoning, connected parcel assembly, building type / floor / facade / quality selection, timed construction.
- Recurring rent, occupancy, maintenance, debt, credit, payroll, competing developers and market cycles; hiring, training, regional expansion and fictional risk/reputation decisions.
- IndexedDB automatic saves, JSON import/export and local-storage fallback.

## Controls

Orbit: drag (rotate), shift-drag (pan), scroll (zoom). Streets/interior: WASD or arrows, drag to look. Select a parcel in the city or the mini-map to inspect it.

## Technical notes and scope

This is the first playable foundation, not the complete multiyear simulation described in the design brief. Architecture and visuals are procedurally built, stylized and dependency-free; there are no imported photoreal models or animated human characters. Street and interior exploration uses simple movement, not vehicle driving or a unique furnished interior for every building. The starter map uses a district-organized grid. Many advanced systems (deep tenant/NPC schedules, full corporate subsidiaries, infrastructure, detailed dynasty succession) are future work. Skill upgrades currently use ranked economic effects and selected unlock thresholds; each of the 160 names is not a separate gameplay system.

Run simulation regression tests with:

```sh
node test-engine.js
```

The game uses fictional game economics, not real investment advice.

## Portable build

Download `Property-Empire.html` directly and open it in Chrome to play without extracting or hosting anything. The standalone edition embeds all source and styles. After editing source files, regenerate it with `node build-standalone.js`.
