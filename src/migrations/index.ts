import * as migration_20261110_074012_initial from './20261110_074012_initial';

export const migrations = [
  {
    up: migration_20261110_074012_initial.up,
    down: migration_20261110_074012_initial.down,
    name: '20261110_074012_initial'
  },
];
