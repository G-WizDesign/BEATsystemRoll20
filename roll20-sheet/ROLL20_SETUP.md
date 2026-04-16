# Roll20 Setup (Stage 1 + Stage 2 + Stage 3 + Stage 4)

This document defines the architecture baseline, Stage 2 data-model contract, Stage 3 UI composition, and Stage 4 roll integration for the BEATsystem Roll20 sheet.

## Files

- sheet.html
- sheet.css
- sheet.js
- translation.json

## Upload Order in Roll20 Sheet Editor

1. Add the sheet.js content inside `<script type="text/worker">` tags at the bottom of sheet.html.
2. Paste the complete sheet.html (with embedded JS) into the HTML tab.
3. Paste sheet.css into the CSS tab.
4. Paste translation.json into the Translation JSON area.
5. Save, then reopen a character sheet to trigger `sheet:opened` recalculation.

## Attribute Naming Contract

- All fixed attributes use snake_case.
- Foundation attrs: `battle`, `move`, `communicate`, `think`.
- Derived attrs: `harm_max`, `weariness`, `composure`.
- Modifier hooks: `harm_mod`, `weariness_mod`, `composure_mod`.
- Shared resource bonus attr: `general_resource_bonus`.
- General resource base attrs: `general_resource_1`, `general_resource_2`, `general_resource_3`.
- Defaults seed marker attr: `defaults_seeded`.

## Reserved Repeating Prefixes

- `repeating_advantages`
- `repeating_motivations`
- `repeating_techniques`
- `repeating_limitations`

Each repeating section uses these field names:

- `title`
- `notes`

## Worker/Event Strategy

- Register one recalculation pipeline for sheet open + dependency changes.
- Trigger recalc on changes to foundations and technique modifiers.
- Keep derivations centralized in `recalculateDerived` to avoid divergent formula logic.
- Seed repeating defaults only once per character using `defaults_seeded`.

## Formula Baseline (Implemented)

- Harm Max = battle + move + harm_mod
- Weariness = min(battle, move) + weariness_mod
- Composure = min(communicate, think) + composure_mod
- General Resources bonus = +2 when a highest foundation exists (all valid foundation states)

## Foundation Die Representation

- Allowed enum values per foundation: `4`, `6`, `8`, `10`, `12`, `20`.
- Worker normalization enforces this enum.
- Internal rank mapping is used for lower/higher comparisons.

## Weariness/Composure Downgrade Support (Implemented)

- Each foundation has two tracked values:
	- Starting: `battle_start`, `move_start`, `communicate_start`, `think_start`
	- Current: `battle`, `move`, `communicate`, `think`
- Use the Downgrade action next to each Current foundation when a track maxes.
- Downgrade is bounded to d4 minimum.
- Defeated state is auto-derived from Current foundation values:
	- `foundation_d4_count` = number of current foundations at d4
	- `defeated` = `1` when two or more current foundations are d4, otherwise `0`

Play ruling mapping:

- Weariness maxed: downgrade Battle or Move
- Composure maxed: downgrade Communicate or Think

## Repeating Defaults (Implemented)

- Advantages: 4 rows on first sheet open
- Motivations: 3 rows on first sheet open
- Techniques: 2 rows on first sheet open
- Limitations: 1 row on first sheet open

## Stage 1 Exit Criteria

- Folder scaffold exists and can be pasted into Roll20.
- Naming and repeating section conventions are documented.
- Worker strategy is established for Stage 2 data contract implementation.

## Stage 2 Exit Criteria

- Fixed attributes for identity, foundations, derived stats, and resources are defined.
- Repeating section contracts are defined and seeded at default counts.
- Foundation enum and rank mapping are implemented for reliable comparisons.

## Stage 4 Roll Model (Implemented)

Roll assembly controls in the Foundations block:

- `roll_use_advantage` (checkbox): +1 pip die
- `roll_use_motivation` (checkbox): +1 pip die
- `roll_resource_pip_dice` (number): variable pip dice from relevant resources
- `roll_bonus_pip_dice` (number): bonus pip dice from other sources
- `roll_use_limitation` (checkbox): -1 pip die
- `pip_pool` (derived): `max(0, advantage + motivation + resources + bonus - limitation)`

Roll buttons use exploding foundation expressions:

- Battle: `1d@{battle}! + @{pip_pool}d6`
- Move: `1d@{move}! + @{pip_pool}d6`
- Communicate: `1d@{communicate}! + @{pip_pool}d6`
- Think: `1d@{think}! + @{pip_pool}d6`

Outcome guidance text is included in chat output:

- Ignore dice showing 1 when reading outcome.
- Doubles generate experience.
- Count rolled 1s as Composure/Weariness consequences.
- Pip dice showing 4+ may be spent after roll.

## Stage 5 Validation Checklist

Use this checklist when validating in a Roll20 sandbox game.

### A. Upload + Initialization

1. Paste HTML/CSS/JS/translation in the upload order above.  ✓
2. Save and open a new character sheet.  ✓
3. Confirm repeating defaults seed automatically:  ✓
	- Advantages = 4 rows
	- Motivations = 3 rows
	- Techniques = 2 rows
	- Limitations = 1 row

### B. Character Creation Quick Flow (Bottom-up)

1. Fill Origin. ✓
2. Set Age. ✓
3. Set Starting and Current foundation dice. ✓
4. Add Advantages. ✓
5. Add Motivations. ✓
6. Set General Resources.  ✓
7. Add Techniques. ✓
8. Add Limitations. ✓
9. Verify Derived Stats update. ✓
10. Fill Details (Name, Build, Features). ✓

### C. Formula Verification

1. Set Battle d10 and Move d6. ✓
2. Verify Harm Max = 16. ✓
3. Verify Weariness base = 6. ✓
4. Set Communicate d12 and Think d4. ✓
5. Verify Composure base = 4. ✓
6. Set Weariness Modifier to +2 and verify Weariness increases by 2. ✓
7. Set Composure Modifier to +1 and verify Composure increases by 1. ✓
8. Set Harm Modifier to +3 and verify Harm increases by 1.

### D. Weariness/Composure Downgrade and Defeat

1. Use Downgrade on Battle or Move when Weariness is maxed (table workflow).
2. Use Downgrade on Communicate or Think when Composure is maxed (table workflow).
3. Verify no foundation can downgrade below d4.
4. Downgrade two Current foundations to d4.
5. Verify Foundations At d4 = 2 and Defeated = Yes.

### E. Pip Pool Assembly

1. Enable Relevant Advantage and verify pip pool +1.
2. Enable Relevant Motivation and verify pip pool +1.
3. Set Relevant Resources to 3 and verify pip pool +3.
4. Set Bonus Pip Dice to 2 and verify pip pool +2.
5. Enable Relevant Limitation and verify pip pool -1.
6. Verify pool clamps at 0 (never negative).

### F. Roll Buttons and Macros

1. Run each foundation action roll button.
2. Verify chat expression uses exploding foundation die plus pip d6 pool.
3. Run optional Harm/Weariness/Composure checks.
4. Verify guidance text appears in chat output:
	- Ignore 1s for outcome reading
	- Doubles generate experience
	- 1s cause Composure/Weariness consequences
	- 4+ pip dice may be spent after roll

### G. Repeating Section Behavior

1. Add rows in all repeating sections.
2. Remove rows in all repeating sections.
3. Reopen the character sheet.
4. Verify data persists and no reseeding overwrites existing entries.

## Static Validation Status (Workspace)

Completed locally before sandbox:

- Worker attribute contract matches HTML attributes (no missing ATTR bindings).
- Downgrade action handlers match action button names.
- Repeating section names match between worker and HTML.
- No editor errors in sheet HTML/CSS/JS and docs.
