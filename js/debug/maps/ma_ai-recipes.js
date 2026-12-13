// → ma_ai-recipes.md#file
// @role: THE RECIPE BOOK — a named intent compiled to the same command lines a human would type. Not one special code path anywhere: a recipe in the command language teaches the language, where one in opaque JS teaches one button

import { CORE } from './ai-recipes/rc_core.js';
import { LOAD } from './ai-recipes/rc_load.js';
import { POCO } from './ai-recipes/rc_poco.js';
import { BATTERY } from './ai-recipes/rc_battery.js';
import { CHECK } from './ai-recipes/rc_check.js';

// → ma_ai-recipes.md#recipes
export const RECIPES = [...CORE, ...LOAD, ...POCO, ...BATTERY, ...CHECK];

export const RECIPE = Object.fromEntries(RECIPES.map(r => [r.id, r]));
export const CHIPS = RECIPES.filter(r => r.chip);

export default RECIPES;
