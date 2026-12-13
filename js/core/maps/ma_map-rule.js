// → ma_map-rule.md#file
// @role: THE SINGULAR MAP RULE — one lattice law for every spatial map. A renter declares a contract and the engine provides grid, update law and read API. Delta-deposit: nothing ever rebuilds the world, it subtracts the old and adds the new

import { MapRule } from './map-rule/mr_maprule.js';

if (typeof window !== 'undefined') window._MapRule = MapRule;
export { MapRule } from './map-rule/mr_maprule.js';
export { BodyFields } from './map-rule/mr_body-fields.js';
export { NovaFields } from './map-rule/mr_nova-fields.js';
export { CollisionFields } from './map-rule/mr_collision-fields.js';
export { ImpactField } from './map-rule/mr_impact-field.js';
export { ForceField } from './map-rule/mr_force-field.js';
export { LooseFields } from './map-rule/mr_loose-fields.js';
export { PlaneFields } from './map-rule/mr_plane-fields.js';
