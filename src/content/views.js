import { KNEE } from './views/knee.js';
import { ANKLE } from './views/ankle.js';
import { MUSCLE } from './views/muscle.js';

export const REGIONS = [
  { id: 'knee', name: 'Knee', views: KNEE },
  { id: 'ankle', name: 'Ankle And Foot', views: ANKLE },
  { id: 'muscle', name: 'Thigh And Calf', views: MUSCLE },
];
export const VIEWS = REGIONS.flatMap(({ id, views }) => views.map((view) => ({ ...view, region: id })));

/** A row of the measure table as one sentence with its sources. */
const rowLine = ({ name, normal, alarm, from }) => [`${name}. Normal: ${normal}. Matters: ${alarm}.`, ...from];

/** Every medical line of a view, for the page to cite and the tests to check. */
export const linesOfView = ({ find, states, shows, hook, take, when, read, measure, write, flags, next }) => [
  ...find.map((f) => f.say), ...states.flatMap((s) => (s.say ? [s.say] : [])),
  ...shows, hook, ...take, ...when, ...read.map((r) => r.say), ...measure.map(rowLine), write.normal, write.finding, ...flags, ...next,
];
