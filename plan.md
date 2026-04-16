## Plan: Roll20 BEAT Character Sheet v1

Build a new Roll20 character sheet in a dedicated folder, using BEATsystem terminology and interaction patterns, with character creation laid out bottom-up (Origin to Details). The first version includes roll buttons/macros, repeating sections for expandable character options, and derived stat automation for Harm, Weariness, and Composure based on the formulas you confirmed.

**Steps**
1. Phase 1 - Architecture and folder scaffold
2. Create a dedicated Roll20 sheet folder at repository root (recommended: roll20-sheet) with sheet HTML, CSS, JS, translation JSON, and Roll20-focused documentation. Define naming convention for all attributes (snake_case), and reserve repeating section prefixes for expandable lists.
3. Establish sheet worker/event strategy for derived values and roll buttons. Reuse BEATsystem interaction patterns from DiceRoller methods in script.js (selection state, bounded counters, recalculation on change) as the behavioral template.
4. Phase 2 - Data model and attribute contract
5. Define fixed attributes for character identity and core mechanics: origin, age, four foundations, derived stats, three general resources, and details fields (name, build, features).
6. Define repeating sections for advantages, motivations, techniques, and limitations, seeded to default counts (4, 3, 2, 1) while remaining addable through normal Roll20 repeating controls.
7. Define foundation representation as die size enum per field (4, 6, 8, 10, 12, 20) and helper mapping for numeric comparisons (needed to find lower/higher die size).
8. Define derived formulas exactly as follows:
9. Harm max = Battle + Move (using die sizes as numeric values).
10. Weariness = lower of Battle/Move die sizes.
11. Composure = lower of Communicate/Think die sizes.
12. Add technique modifier hooks for Weariness and Composure as optional additive attributes (default 0), applied after base derivation.
13. Add auto-calculated +2 bonus for General Resources based on highest Foundation. Implement as one derived resource bonus attribute used by all three general resources unless you later split by resource type.
14. Track both Starting and Current Foundation values in sheet attributes/UI so downgrades are visible across play.
15. Apply Weariness/Composure downgrade rule in workflow support:
16. When Weariness maxes: downgrade Battle or Move.
17. When Composure maxes: downgrade Communicate or Think.
18. Keep downgrade actions bounded at d4 minimum.
19. Auto-calculate defeated state when two or more Current Foundations are at d4.
20. Phase 3 - Bottom-up UI composition (Origin to Details)
21. Build section order from bottom to top exactly as requested:
22. Origin (single field)
23. Age (single field)
24. Foundations block (Battle, Move, Communicate, Think die selectors d4 to d20)
25. Advantages (repeating section, start with 4 rows)
26. Motivations (repeating section, start with 3 rows)
27. General Resources (3 base fields + auto +2 highest-foundation bonus display)
28. Techniques (repeating section, start with 2 rows)
29. Limitation (repeating section or fixed single-entry section; recommended repeating for future growth)
30. Derived stats block (Harm, Weariness, Composure with read-only derived outputs and optional modifiers)
31. Details block at top (Name, Build, Features)
26. Phase 4 - Roll integration and templates
27. Add roll buttons for each foundation and common checks so the selected die and relevant bonuses post to Roll20 chat.
28. Implement one reusable roll template for consistent output and to show doubles/ones reminders as static guidance text (full doubles detection automation in Roll20 chat is optional and can be deferred if complexity is high).
29. Add dedicated roll buttons for Harm, Weariness, and Composure checks only if your table uses direct checks; otherwise leave them display-only in v1.
30. Roll assembly model for pip dice:
31. Relevant Advantage contributes +1 pip die.
32. Relevant Motivation contributes +1 pip die.
33. Relevant Resources contribute variable pip dice (numeric input per action context).
34. Relevant Limitation subtracts 1 pip die.
35. Include explicit bonus pip dice input for situational or external sources.
36. Compute final pip pool as max(0, advantage + motivation + resources + bonus - limitation).
37. Foundation roll must use exploding die behavior in Roll20 expression.
38. Include outcome guidance text in chat template aligned with digital roller:
39. Ignore 1s when reading total.
40. Doubles generate experience.
41. Count rolled 1s as Composure/Weariness consequences.
42. Pip dice showing 4+ may be spent after roll.
43. Phase 5 - Validation and documentation
44. Add a Roll20 setup guide covering upload order, where to paste HTML/CSS/JS/translation content, and a quick checklist for character creation in the new bottom-up flow.
45. Validate sheet-worker recalculation triggers for all dependency changes (foundations, technique modifiers).
46. Validate repeating-section creation flow for default counts and add-more behavior.
47. Validate roll buttons and macros in Roll20 sandbox game.

**Relevant files**
- c:/Users/garyj/OneDrive/Documents/BeatSystem/script.js - Reuse behavioral patterns from DiceRoller event/recalculation flow, especially selectPolyhedral, updatePipDiceDisplay, recalculateTotal, updateDoublesCount, and updateOnesCount.
- c:/Users/garyj/OneDrive/Documents/BeatSystem/styles.css - Reuse visual token strategy and theme-variable organization style for sheet theming choices.
- c:/Users/garyj/OneDrive/Documents/BeatSystem/index.html - Reuse section composition and clear labeling patterns for die-selection controls.
- c:/Users/garyj/OneDrive/Documents/BeatSystem/README.md - Reuse rules wording and terminology consistency for Roll20 documentation.
- New folder at repository root (recommended: roll20-sheet) containing Roll20 sheet source files.

**Verification**
1. Static schema check: confirm all required attributes exist and match worker references with no orphan names.
2. Formula checks:
3. Set Battle d10 and Move d6, verify Harm max = 16 and Weariness = 6.
4. Set Communicate d12 and Think d4, verify Composure = 4.
5. Change foundations repeatedly and verify all derived fields update immediately without manual refresh.
6. Set highest foundation to d20 and verify General Resources bonus displays as +2 for all three resources.
7. Add and remove rows in advantages/motivations/techniques/limitations; verify data persists and roll buttons still resolve.
8. Execute each roll button in Roll20 and verify chat output includes expected die and modifier values.
9. Manual UX check: confirm visual section order starts at Origin and ends at Details (top of sheet), matching your requested build approach.

**Decisions**
- Included: Roll20 roll buttons/macros in v1.
- Included: Repeating sections for expandable character elements.
- Included: Automatic +2 General Resources bonus from highest Foundation.
- Included: Derived-stat formulas provided in this conversation.
- Included: Bottom-up build order beginning at Origin and ending with Details.
- Excluded for v1: advanced chat-side automation for full doubles detection parity with web roller if this significantly increases sheet-worker complexity.

**Further Considerations**
1. Limitation structure recommendation: use repeating limitations even if starting at one, to avoid later migration.
2. Technique modifier model recommendation: start with flat numeric modifiers to Weariness/Composure, then extend to conditional modifiers in v2.
3. Roll template recommendation: keep one unified template in v1 for maintainability; split by action type only if readability becomes an issue.