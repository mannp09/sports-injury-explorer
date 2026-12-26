import { ACL, LCL, MCL, PCL } from './injuries/knee-ligaments.js';
import { JUMPERS, KNEECAP, MENISCUS, PATELLAR } from './injuries/knee-front.js';
import { ACHILLES, ACHILLES_SORE, HIGH, JONES, SPRAIN } from './injuries/ankle.js';
import { CALF, HAMSTRING, QUAD, SHIN } from './injuries/muscles.js';

export const INJURIES = [
  ACL, PCL, MCL, LCL, MENISCUS, KNEECAP, JUMPERS, PATELLAR,
  SPRAIN, HIGH, ACHILLES, ACHILLES_SORE, JONES,
  HAMSTRING, QUAD, CALF, SHIN,
];

/** A fact is one ['sentence', ...sources], or a list of them. */
export const linesOf = (fact) => (Array.isArray(fact[0]) ? fact : [fact]);

export const GROUPS = ['Knee', 'Ankle And Foot', 'Muscle And Shin'];
