# Feature Specification: Castle Detail Sidebar

**Feature Branch**: `002-castle-detail-sidebar`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Castle detail sidebar (bottom sheet on mobile): when a castle marker on the map is clicked, show detailed information about the castle so the player can decide whether to visit it and know what to expect."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Open a castle's details from its marker (Priority: P1)

A player taps or clicks a castle marker on the map and a details panel opens. On a desktop it slides in from the right edge at 400 px wide. On a phone it slides up from the bottom of the screen as a sheet. The player closes it with a visible close control, and the map stays usable behind it.

**Why this priority**: Without the panel opening from a marker, none of the castle information can be reached. It is the entry point for the whole feature.

**Independent Test**: Open the map, click or tap any castle marker, and confirm that the panel opens in the right layout for the device, shows that castle, and closes again.

**Acceptance Scenarios**:

1. **Given** the map is showing castle markers on a desktop-sized screen, **When** the player clicks a castle marker, **Then** a 400 px wide panel slides in from the right and shows that castle.
2. **Given** the map is showing castle markers on a phone-sized screen, **When** the player taps a castle marker, **Then** a sheet slides up from the bottom of the screen and shows that castle.
3. **Given** a details panel is open, **When** the player activates the close control, **Then** the panel slides out and the map is shown again with no castle selected.
4. **Given** a details panel is open for one castle, **When** the player clicks or taps a different castle marker, **Then** the panel shows the newly selected castle.
5. **Given** a details panel is open on a desktop-sized screen, **When** it finishes opening, **Then** the map's centre has moved so the selected castle's marker is still visible beside the panel and not hidden behind it.

---

### User Story 2 - Read what a castle offers and what the visit gives (Priority: P1)

A player reads the castle's featured image, name, district, historical period, conservation status, a description and curiosities. They also see the access difficulty, the estimated visit time, the XP they would earn on a visit, a check-in button, and a link to the official website when one exists.

**Why this priority**: This is the content that lets a player decide whether to visit and know what to expect. It is the core value of the feature.

**Independent Test**: Open the panel for a castle that has a website and for one that does not. Check that every listed item is shown with the castle's own data and that the website link appears only where a website exists.

**Acceptance Scenarios**:

1. **Given** a castle with a featured image, **When** its panel is open, **Then** the image is shown at the top of the panel with the castle's name.
2. **Given** a castle with a district and a historical period, **When** its panel is open, **Then** the district is shown with the name, and the historical period is shown as a badge.
3. **Given** a castle with a conservation status, **When** its panel is open, **Then** the status is shown as a badge in a colour that is specific to that status.
4. **Given** a castle with a description and curiosities, **When** its panel is open, **Then** the description is shown as text and each curiosity is shown as an item in a list with a scroll-style icon.
5. **Given** a castle, **When** its panel is open, **Then** the access difficulty, the estimated visit time in minutes, and the XP the player would earn on a visit are all shown, and the XP is the value the game's existing XP rule gives for that castle.
6. **Given** a castle, **When** its panel is open, **Then** a check-in button is shown. In this feature the button is a placeholder: it is visible and labelled, but it does not record a visit.
7. **Given** a castle with an official website, **When** its panel is open, **Then** a link to that website is shown and opens in a new browser tab.
8. **Given** a castle with no official website, **When** its panel is open, **Then** no website link is shown.

---

### User Story 3 - Know whether the castle is open now (Priority: P2)

A player sees, at a glance, whether the castle is open at the current time on their device, and the time that matters next: when it closes if it is open, or when it opens if it is closed. Today's opening hours are highlighted in the panel.

**Why this priority**: Opening times decide whether a visit is possible today, which is the next decision after reading about the castle. It depends on the panel from User Story 1 but not on the check-in.

**Independent Test**: Open the panel for a castle with known hours at a time inside its opening hours, then outside them. Check that the status, colour and the closing or next opening time are correct for each case.

**Acceptance Scenarios**:

1. **Given** the current time is within today's opening hours of a castle, **When** its panel is open, **Then** the status reads "Open" with a green indicator and the closing time is shown prominently, for example "Open · closes at 18:00".
2. **Given** the current time is outside today's opening hours and the castle opens later the same day, **When** its panel is open, **Then** the status reads "Closed" with a red indicator and the next opening time is shown prominently, for example "Closed · opens today at 09:00".
3. **Given** the current time is after today's closing time and the castle next opens tomorrow, **When** its panel is open, **Then** the status reads "Closed" with a red indicator and shows "Closed · opens tomorrow at 09:00".
4. **Given** the castle next opens on a day later than tomorrow, **When** its panel is open, **Then** the next opening time shows the weekday, for example "Closed · opens on Saturday at 10:00".
5. **Given** a castle's opening hours for today, **When** its panel is open, **Then** today's hours are highlighted within the panel (for example "Today: 10:00–18:00").
6. **Given** a panel is open at a time that changes the status (the castle opens or closes), **When** that moment passes, **Then** the status and the time shown update without the player closing and reopening the panel.

---

### Edge Cases

- A castle whose opening hours are missing for the current day: the panel does not claim it is open, and it shows the hours as unavailable instead of a status that could be wrong (see FR-018).
- A castle that is open all day (hours "00:00" to "23:59"): the status reads "Open" and the closing time shown is "23:59".
- Exactly at the closing time: the castle counts as closed, and the next opening time is shown.
- The featured image cannot be loaded or the castle has none: a neutral placeholder is shown in the image area and the rest of the panel is unaffected.
- A castle with a very long description or many curiosities: the panel scrolls inside itself and the close control stays reachable.
- The device's clock or time zone changes while the panel is open: the status is recalculated from the new current time.
- The player has reduced-motion settings turned on: the open and close movement is skipped or made instant, while the content still appears and disappears.
- The map is narrow enough to be a phone layout and then widened (or the reverse) while the panel is open: the panel switches to the layout for the new size without losing the selected castle.
- Keyboard-only players: the panel's close control can be reached and activated without a pointer, and the panel can be dismissed with the Escape key.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Clicking or tapping a castle marker on the map MUST open the details panel for that castle.
- **FR-002**: On a desktop-sized screen, the panel MUST slide in from the right edge and be 400 px wide.
- **FR-003**: On a phone-sized screen, the panel MUST slide up from the bottom of the screen as a sheet. The phone layout applies below a breakpoint width of 768 px (see Assumptions).
- **FR-004**: The panel MUST show a featured image of the castle at the top. When no image is available or it fails to load, a neutral placeholder MUST be shown in its place.
- **FR-005**: The panel MUST show the castle's name and district.
- **FR-006**: The panel MUST show the castle's historical period as a badge.
- **FR-007**: The panel MUST show the castle's conservation status as a badge. Each conservation status MUST have its own colour, and those colours MUST NOT be the open (green) or closed (red) colours used in FR-013.
- **FR-008**: The panel MUST show the castle's description.
- **FR-009**: The panel MUST show the castle's curiosities as a list, with a scroll-style icon for the list.
- **FR-010**: The panel MUST show the castle's access difficulty and its estimated visit time in minutes.
- **FR-011**: The panel MUST show the XP the player would earn on a visit, calculated with the game's existing XP rule for that castle.
- **FR-012**: The panel MUST show a check-in button. In this feature the button is a placeholder that does not record a visit; the check-in behaviour belongs to PBI-011 (TOL-16).
- **FR-013**: The panel MUST show a live status: "Open" in green when the current device time is within the castle's opening hours for that day, and "Closed" in red when the castle has opening hours for that day and the current time is outside them. When the castle has no opening hours for the current day, no open or closed status is shown (see FR-018).
- **FR-014**: When the castle is open, the panel MUST show the closing time prominently, in the form "Open · closes at HH:MM".
- **FR-015**: When the castle is closed, the panel MUST show the next opening time prominently: "Closed · opens today at HH:MM" when it opens later the same day, "Closed · opens tomorrow at HH:MM" when it opens the next day, and "Closed · opens on <weekday> at HH:MM" otherwise.
- **FR-016**: The panel MUST highlight today's opening hours.
- **FR-017**: The status, closing time and next-opening time MUST update when the castle opens or closes, without the player reloading the map or reopening the panel.
- **FR-018**: When a castle has no opening hours for the current day, the panel MUST show "Hours not available" in neutral colour, with no open or closed status, no closing or next-opening time, and no red or green indicator. Today's hours highlight (FR-016) is replaced by the same message. This applies to the 13 castles whose data is missing some or all days.
- **FR-019**: The panel MUST show a website link only when the castle has an official website, and the link MUST open in a new browser tab.
- **FR-020**: The panel MUST have a close control that is visible at all times while the panel is open, that has an accessible name, and that can be operated with a keyboard. The Escape key MUST also close the panel.
- **FR-021**: Opening and closing the panel MUST be animated smoothly, and the animation MUST be skipped or made instant when the player has reduced-motion settings turned on.
- **FR-022**: On a desktop-sized screen, opening the panel MUST move the map's centre so the selected castle stays visible beside the panel.
- **FR-023**: Clicking a different castle marker while the panel is open MUST switch the panel to that castle.
- **FR-024**: The panel MUST be visually themed to match the game's medieval style, using the dark and gold palette already used by the map controls and marker popups.
- **FR-025**: The panel's content MUST be scrollable when it does not fit the screen, and the close control MUST stay reachable while scrolling.
- **FR-026**: The panel MUST be contained in its own unit of the interface, so it can be changed or reused without changing the map.
- **FR-027**: Text in the panel MUST meet WCAG AA colour contrast (4.5:1 for body text), and the open and closed states MUST be distinguishable without colour alone (the status text itself says "Open" or "Closed").

### Key Entities

- **Castle**: A castle in the game. The panel shows its name, district, historical period, conservation status, description, curiosities, featured image, difficulty, estimated visit time, opening hours, and official website when one exists.
- **Opening hours**: For each day of the week, the time the castle opens and closes. A day can be missing from the data (see FR-018).
- **Panel state**: Whether the details panel is open and which castle it shows. It is derived from the player's last marker click and the close control.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A player can open the details of any castle from the map in one tap or click, and close it again in one action.
- **SC-002**: In a usability check, at least 9 out of 10 players can say within 10 seconds whether a castle is open right now and when its status next changes.
- **SC-003**: Players can find the closing time or next opening time of a castle without scrolling the panel on a typical phone screen.
- **SC-004**: The panel opens and is fully readable within 1 second of a marker click on a typical phone connection.
- **SC-005**: For every castle in the game, the open or closed status shown matches the castle's posted hours at 100% of tested times, including at the exact opening and closing minute.
- **SC-006**: At least 9 out of 10 players in a hallway test can name the castle's visit XP and difficulty after reading the panel once.
- **SC-007**: On a desktop, the selected castle's marker remains visible beside the open panel for every castle in the game at the default zoom.

## Assumptions

- The phone layout applies below a 768 px screen width; above it the desktop layout (right side panel, 400 px) applies. Confirmed by the product owner.
- The panel is a single-castle view. There is no navigation between castles other than clicking another marker.
- The castle's current status uses the device's local time and time zone. The game does not check the castle's own time zone; all castles are in mainland Portugal and the Atlantic islands, and the device's time zone is taken as the correct one.
- Opening hours are given per day in the data as a single open and close pair; a castle with a split day (for example a lunch closure) is out of scope for this feature.
- The XP shown is the value the game's existing XP rule already gives for each castle. This feature does not change that rule.
- The check-in button is a visible placeholder only. Its behaviour, including whether it uses the player's location or a manual confirmation, belongs to PBI-011 (TOL-16).
- Castles without an official website are common in the current data (most have none), so the absence of a link is normal and not an error.
- The featured image comes from the castle's existing image data. This feature does not add or manage photographs.
- The visual style follows the game's existing medieval palette and the design-taste-frontend guidance recorded in the project constitution (Principle VII).
- The panel is shown for castles only; it does not change how markers look (that is covered by the castle map markers feature, `001-castle-map-markers`).
- Marker popups from feature 001 may stay as they are for quick names; the panel is the full detail view.
