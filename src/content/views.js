import { KNEE } from './views/knee.js';
import { ANKLE } from './views/ankle.js';
import { MUSCLE } from './views/muscle.js';

export const REGIONS = [
  { id: 'knee', name: 'Knee', views: KNEE },
  { id: 'ankle', name: 'Ankle And Foot', views: ANKLE },
  { id: 'muscle', name: 'Thigh And Calf', views: MUSCLE },
];
export const VIEWS = REGIONS.flatMap(({ id, views }) => views.map((view) => ({ ...view, region: id })));

/** Every medical line of a view, for the page to cite and the tests to check. */
export const linesOfView = ({ find, states, what, hook, use, how, order, check, change, flags }) => [
  ...find.map((f) => f.say), ...states.flatMap((s) => (s.say ? [s.say] : [])), ...what, hook, ...use, ...how, ...order, ...check, ...change, ...flags,
];
