// Phase 2 data-model contract for BEATsystem Roll20 sheet.
// Naming convention: snake_case for fixed attributes and repeating field names.

const FOUNDATION_DIE_SIZES = [4, 6, 8, 10, 12, 20];
const FOUNDATION_DIE_RANK = {
  4: 0,
  6: 1,
  8: 2,
  10: 3,
  12: 4,
  20: 5
};

const ATTR = {
  // Identity and setup
  sheet_version: "sheet_version",
  defaults_seeded: "defaults_seeded",
  origin: "origin",
  age: "age",
  details_name: "details_name",
  details_build: "details_build",
  details_features: "details_features",

  // Foundations
  battle_start: "battle_start",
  move_start: "move_start",
  communicate_start: "communicate_start",
  think_start: "think_start",
  battle: "battle",
  move: "move",
  communicate: "communicate",
  think: "think",

  // Foundation state
  foundation_d4_count: "foundation_d4_count",
  defeated: "defeated",

  // Derived and modifiers
  harm_max: "harm_max",
  weariness: "weariness",
  composure: "composure",
  weariness_mod: "weariness_mod",
  composure_mod: "composure_mod",

  // General resources (base values)
  general_resource_1: "general_resource_1",
  general_resource_2: "general_resource_2",
  general_resource_3: "general_resource_3",

  // Shared resource bonus from highest foundation
  general_resource_bonus: "general_resource_bonus",

  // Roll assembly controls
  roll_use_advantage: "roll_use_advantage",
  roll_use_motivation: "roll_use_motivation",
  roll_use_limitation: "roll_use_limitation",
  roll_resource_pip_dice: "roll_resource_pip_dice",
  roll_bonus_pip_dice: "roll_bonus_pip_dice",
  pip_pool: "pip_pool"
};

const REPEATING = {
  advantages: "repeating_advantages",
  motivations: "repeating_motivations",
  techniques: "repeating_techniques",
  limitations: "repeating_limitations"
};

const REP_FIELDS = {
  advantages: {
    title: "title",
    notes: "notes"
  },
  motivations: {
    title: "title",
    notes: "notes"
  },
  techniques: {
    title: "title",
    notes: "notes"
  },
  limitations: {
    title: "title",
    notes: "notes"
  }
};

function toInt(value, fallback = 0) {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function clampMinimum(value, minimum) {
  return value < minimum ? minimum : value;
}

function normalizeFoundationDie(rawValue, fallback = 4) {
  const parsed = toInt(rawValue, fallback);
  return FOUNDATION_DIE_SIZES.includes(parsed) ? parsed : fallback;
}

function previousFoundationDie(value) {
  const index = FOUNDATION_DIE_SIZES.indexOf(value);
  if (index <= 0) {
    return FOUNDATION_DIE_SIZES[0];
  }
  return FOUNDATION_DIE_SIZES[index - 1];
}

function lowerFoundationDie(a, b) {
  const rankA = FOUNDATION_DIE_RANK[a];
  const rankB = FOUNDATION_DIE_RANK[b];
  return rankA <= rankB ? a : b;
}

function highestFoundationDie(values) {
  return FOUNDATION_DIE_SIZES.reduce((current, candidate) => {
    if (
      candidate === values.battle ||
      candidate === values.move ||
      candidate === values.communicate ||
      candidate === values.think
    ) {
      return FOUNDATION_DIE_RANK[candidate] > FOUNDATION_DIE_RANK[current] ? candidate : current;
    }
    return current;
  }, 4);
}

function buildRepeatingRow(sectionName, rowId, titleField, notesField, titleValue) {
  return {
    [`${sectionName}_${rowId}_${titleField}`]: titleValue,
    [`${sectionName}_${rowId}_${notesField}`]: ""
  };
}

function seedRepeatingSection(sectionName, fields, desiredCount, titlePrefix) {
  getSectionIDs(sectionName, (existingIds) => {
    if (existingIds && existingIds.length > 0) {
      return;
    }

    const updates = {};
    for (let i = 1; i <= desiredCount; i += 1) {
      const rowId = generateRowID();
      Object.assign(
        updates,
        buildRepeatingRow(sectionName, rowId, fields.title, fields.notes, `${titlePrefix} ${i}`)
      );
    }

    setAttrs(updates);
  });
}

function seedDefaultRepeatingRows() {
  seedRepeatingSection(REPEATING.advantages, REP_FIELDS.advantages, 4, "Advantage");
  seedRepeatingSection(REPEATING.motivations, REP_FIELDS.motivations, 3, "Motivation");
  seedRepeatingSection(REPEATING.techniques, REP_FIELDS.techniques, 2, "Technique");
  seedRepeatingSection(REPEATING.limitations, REP_FIELDS.limitations, 1, "Limitation");
}

function initializeStartingFoundations() {
  getAttrs(
    [
      ATTR.battle_start,
      ATTR.move_start,
      ATTR.communicate_start,
      ATTR.think_start,
      ATTR.battle,
      ATTR.move,
      ATTR.communicate,
      ATTR.think
    ],
    (v) => {
      const battleCurrent = normalizeFoundationDie(v[ATTR.battle], 4);
      const moveCurrent = normalizeFoundationDie(v[ATTR.move], 4);
      const communicateCurrent = normalizeFoundationDie(v[ATTR.communicate], 4);
      const thinkCurrent = normalizeFoundationDie(v[ATTR.think], 4);

      const battleStart = normalizeFoundationDie(v[ATTR.battle_start], battleCurrent);
      const moveStart = normalizeFoundationDie(v[ATTR.move_start], moveCurrent);
      const communicateStart = normalizeFoundationDie(v[ATTR.communicate_start], communicateCurrent);
      const thinkStart = normalizeFoundationDie(v[ATTR.think_start], thinkCurrent);

      setAttrs({
        [ATTR.battle_start]: battleStart,
        [ATTR.move_start]: moveStart,
        [ATTR.communicate_start]: communicateStart,
        [ATTR.think_start]: thinkStart,
        [ATTR.battle]: battleCurrent,
        [ATTR.move]: moveCurrent,
        [ATTR.communicate]: communicateCurrent,
        [ATTR.think]: thinkCurrent
      });
    }
  );
}

function recalculateFoundationState() {
  getAttrs([ATTR.battle, ATTR.move, ATTR.communicate, ATTR.think], (v) => {
    const battle = normalizeFoundationDie(v[ATTR.battle], 4);
    const move = normalizeFoundationDie(v[ATTR.move], 4);
    const communicate = normalizeFoundationDie(v[ATTR.communicate], 4);
    const think = normalizeFoundationDie(v[ATTR.think], 4);

    const d4Count = [battle, move, communicate, think].filter((die) => die === 4).length;
    const isDefeated = d4Count >= 2 ? 1 : 0;

    setAttrs({
      [ATTR.foundation_d4_count]: d4Count,
      [ATTR.defeated]: isDefeated
    });
  });
}

function downgradeFoundation(attrName) {
  getAttrs([attrName], (v) => {
    const currentDie = normalizeFoundationDie(v[attrName], 4);
    const nextDie = previousFoundationDie(currentDie);
    setAttrs({ [attrName]: nextDie });
  });
}

function recalculatePipPool() {
  getAttrs(
    [
      ATTR.roll_use_advantage,
      ATTR.roll_use_motivation,
      ATTR.roll_use_limitation,
      ATTR.roll_resource_pip_dice,
      ATTR.roll_bonus_pip_dice
    ],
    (v) => {
      const useAdvantage = toInt(v[ATTR.roll_use_advantage], 0) > 0 ? 1 : 0;
      const useMotivation = toInt(v[ATTR.roll_use_motivation], 0) > 0 ? 1 : 0;
      const useLimitation = toInt(v[ATTR.roll_use_limitation], 0) > 0 ? 1 : 0;
      const resourcePips = clampMinimum(toInt(v[ATTR.roll_resource_pip_dice], 0), 0);
      const bonusPips = clampMinimum(toInt(v[ATTR.roll_bonus_pip_dice], 0), 0);

      const pipPool = clampMinimum(
        useAdvantage + useMotivation + resourcePips + bonusPips - useLimitation,
        0
      );

      setAttrs({
        [ATTR.pip_pool]: pipPool
      });
    }
  );
}

function recalculateDerived() {
  getAttrs(
    [
      ATTR.battle,
      ATTR.move,
      ATTR.communicate,
      ATTR.think,
      ATTR.weariness_mod,
      ATTR.composure_mod
    ],
    (v) => {
      const battle = normalizeFoundationDie(v[ATTR.battle], 4);
      const move = normalizeFoundationDie(v[ATTR.move], 4);
      const communicate = normalizeFoundationDie(v[ATTR.communicate], 4);
      const think = normalizeFoundationDie(v[ATTR.think], 4);
      const wearinessMod = toInt(v[ATTR.weariness_mod], 0);
      const composureMod = toInt(v[ATTR.composure_mod], 0);

      const harmMax = battle + move;
      const baseWeariness = lowerFoundationDie(battle, move);
      const baseComposure = lowerFoundationDie(communicate, think);
      const highest = highestFoundationDie({ battle, move, communicate, think });

      setAttrs({
        [ATTR.harm_max]: harmMax,
        [ATTR.weariness]: baseWeariness + wearinessMod,
        [ATTR.composure]: baseComposure + composureMod,
        [ATTR.general_resource_bonus]: highest >= 4 ? 2 : 0
      });
    }
  );
}

function registerSheetWorkers() {
  // Seed repeating defaults once and run the first derivation pass.
  on("sheet:opened", () => {
    getAttrs([ATTR.defaults_seeded], (v) => {
      if (v[ATTR.defaults_seeded] !== "1") {
        seedDefaultRepeatingRows();
        setAttrs({ [ATTR.defaults_seeded]: "1" });
      }
      initializeStartingFoundations();
      recalculateDerived();
      recalculatePipPool();
      recalculateFoundationState();
    });
  });

  // Mirrors DiceRoller interaction pattern: bounded values + recalc on dependency change.
  on("change:battle change:move change:communicate change:think change:weariness_mod change:composure_mod", recalculateDerived);

  // Defeated state updates whenever current foundation values change.
  on("change:battle change:move change:communicate change:think", recalculateFoundationState);

  // Foundation downgrade action buttons.
  on("clicked:decrease_battle", () => downgradeFoundation(ATTR.battle));
  on("clicked:decrease_move", () => downgradeFoundation(ATTR.move));
  on("clicked:decrease_communicate", () => downgradeFoundation(ATTR.communicate));
  on("clicked:decrease_think", () => downgradeFoundation(ATTR.think));

  // Roll assembly model: advantage/motivation/resources/limitation/bonus -> pip pool.
  on(
    "change:roll_use_advantage change:roll_use_motivation change:roll_use_limitation change:roll_resource_pip_dice change:roll_bonus_pip_dice",
    recalculatePipPool
  );
}

registerSheetWorkers();
