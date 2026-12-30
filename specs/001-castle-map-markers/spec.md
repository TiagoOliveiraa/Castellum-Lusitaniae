# Feature Specification: Castle Map Markers

**Feature Branch**: `001-castle-map-markers`

**Created**: 2026-11-27

**Status**: Draft

**Input**: User description: "as a user i want to see markers visually appealing on the map to identify easy the castles and their visit state"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See every castle on the map (Priority: P1)

A player opens the map and sees a themed marker at the location of every castle in the game, so
they can tell at a glance where the castles of Portugal are.

**Why this priority**: The map currently shows no castles at all. Without markers there is
nothing to explore, so this is the minimum viable slice of the feature.

**Independent Test**: Open the map with a fresh player profile and check that one marker appears
at each castle's location, with no castles missing and no duplicates.

**Acceptance Scenarios**:

1. **Given** the game has 30 castles, **When** the player opens the map at its default view,
   **Then** 30 markers are shown, each placed at its castle's location.
2. **Given** the map is showing markers, **When** the player zooms or pans, **Then** each
   marker stays anchored to its castle's location (the tip of the marker points at the castle).
3. **Given** the map is showing markers, **When** the player taps or clicks a marker, **Then**
   the castle's name and its visit state are shown next to the marker.

---

### User Story 2 - Tell visited from not-yet-visited castles (Priority: P1)

A player who has already visited some castles can immediately tell which markers are castles
they have conquered and which are still to be visited.

**Why this priority**: Seeing progress on the map is the core of the gamification; it is what
the user explicitly asked for alongside castle identification.

**Independent Test**: Mark some castles as visited in the player's saved progress, open the map,
and check that exactly those markers use the "visited" look and all others use the
"not visited" look.

**Acceptance Scenarios**:

1. **Given** the player has visited Castelo de Guimarães, **When** they open the map, **Then**
   its marker uses the "visited" look and the markers of unvisited castles use the
   "not visited" look.
2. **Given** the player registers a visit to a castle while the map is open, **When** the visit
   is saved, **Then** that castle's marker changes to the "visited" look without reloading.
3. **Given** the player closes and reopens the app, **When** the map loads, **Then** visited
   castles still show the "visited" look.

---

### User Story 3 - Spot castles that are nearby (Priority: P2)

A player who has shared their location sees which not-yet-visited castles are close enough to
go and visit now, highlighted with a distinct "nearby" look.

**Why this priority**: Useful for planning a visit on the go, but it depends on the player
sharing their location and is not required to see castles or progress.

**Independent Test**: With the player's location shared and set close to one unvisited castle,
open the map and check that this castle's marker uses the "nearby" look while far-away
unvisited castles keep the "not visited" look.

**Acceptance Scenarios**:

1. **Given** the player has shared their location and is within the nearby distance of an
   unvisited castle, **When** the map is shown, **Then** that castle's marker uses the "nearby"
   look.
2. **Given** a castle is both nearby and already visited, **When** the map is shown, **Then**
   its marker uses the "visited" look (visited takes precedence).
3. **Given** the player has not shared their location, **When** the map is shown, **Then** no
   marker uses the "nearby" look and all other markers are unaffected.

---

### User Story 4 - Read extra castle traits from the marker (Priority: P3)

Markers also hint at each castle's conservation state (conserved, degraded, ruins) through the
marker's artwork and at its difficulty through the marker's size, so players can pick a castle
that suits them.

**Why this priority**: Adds richness and supports choosing a castle, but the user's core need
(identifying castles and visit state) is met without it.

**Independent Test**: Open the map and compare markers of castles with different conservation
states and difficulties; each combination is visually distinguishable.

**Acceptance Scenarios**:

1. **Given** a castle in ruins and a conserved castle, **When** both are on screen, **Then**
   their markers use different artwork.
2. **Given** an easy, a moderate and a hard castle, **When** they are on screen, **Then** their
   markers are small, medium and large respectively.

---

### Edge Cases

- Castles very close together (e.g., in the same town) at the default zoom: markers may overlap;
  each must remain tappable after zooming in.
- A castle's marker artwork fails to load: a generic fallback marker is shown so the castle is
  never invisible.
- Location permission is denied or location is unavailable: the map works normally without the
  "nearby" look and without an error blocking the map.
- Player's location changes while the map is open (walking towards a castle): the "nearby" look
  updates as they move within or out of range.
- Saved progress references a castle that no longer exists in the game: it is ignored and does
  not break the map.
- Castles in the Azores or Madeira: markers are placed correctly even if outside the default
  mainland view.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The map MUST show exactly one marker for every castle in the game, placed at that
  castle's coordinates.
- **FR-002**: Each marker MUST show one of three visit states: "visited", "nearby" or
  "not visited", each with a visually distinct look that can be told apart without relying on
  colour alone (e.g., through brightness, outline or emblem differences).
- **FR-003**: A castle MUST be shown as "visited" if the player's saved progress contains a visit
  to it; "visited" takes precedence over "nearby".
- **FR-004**: An unvisited castle MUST be shown as "nearby" only when the player has shared their
  location and is within the nearby distance of it; otherwise it MUST be shown as
  "not visited".
- **FR-005**: Marker visit states MUST update immediately when the player registers a visit or
  when their shared location moves in or out of range, without reloading the map.
- **FR-006**: Markers MUST reflect the castle's conservation state (conserved, degraded, ruins)
  through distinct artwork.
- **FR-007**: Markers MUST be sized by castle difficulty: easy smallest, moderate medium, hard
  largest; the smallest marker MUST still be comfortably tappable on a phone.
- **FR-008**: Each marker's tip MUST point at the castle's exact location at every zoom level.
- **FR-009**: Tapping or clicking a marker MUST show the castle's name and its visit state.
- **FR-010**: Markers MUST follow the game's medieval visual theme (dark and gold palette
  consistent with the existing map controls and border styling).
- **FR-011**: If a marker's artwork cannot be loaded, a fallback marker MUST be shown instead.
- **FR-012**: The map MUST NOT ask for the player's location just to show markers; the "nearby"
  state is only used when location is already shared.

### Key Entities

- **Castle**: A castle in the game; provides location, name, conservation state and difficulty
  used to place and style its marker.
- **Visit**: A record in the player's saved progress that a castle was visited; determines the
  "visited" state.
- **Marker visit state**: Derived per castle from visits and the player's shared location:
  visited, nearby, or not visited.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of the game's castles have a marker on the map, each within a few metres of
  the castle's true location at maximum zoom.
- **SC-002**: In a hallway test, at least 9 out of 10 players correctly say whether a given marker
  is visited, nearby or not visited within 3 seconds of looking at it, without a legend.
- **SC-003**: After a visit is registered, the castle's marker shows the "visited" look in under
  1 second.
- **SC-004**: All markers are visible within 2 seconds of opening the map on a typical phone
  connection.
- **SC-005**: Each visit state remains distinguishable to players with common colour-vision
  deficiencies (checked with a colour-blindness simulator).

## Assumptions

- The existing medieval marker artwork in the project (nine variants: three conservation states
  × three visit states) is the intended visual design and will be reused.
- The "nearby" distance defaults to 1 km from the castle; it can be tuned later without changing
  this spec.
- Obtaining the player's location (permission prompt, tracking) belongs to the visit check-in
  feature; this feature only uses the location if it has already been shared.
- Registering a visit is handled by the existing visit progress; this feature only reads it.
- Marker clustering is out of scope: with about 30 castles, overlapping can be resolved by
  zooming in.
- Opening a full castle detail page from a marker is out of scope; the marker only shows the name
  and visit state.
