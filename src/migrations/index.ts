import * as migration_20261110_074012_initial from './20261110_074012_initial';
import * as migration_20261113_154547_homepage_hero from './20261113_154547_homepage_hero';
import * as migration_20261121_120928_vercel_blob from './20261121_120928_vercel_blob';
import * as migration_20261217_082859_pages_editable from './20261217_082859_pages_editable';
import * as migration_20261225_204543_clients from './20261225_204543_clients';

export const migrations = [
  {
    up: migration_20261110_074012_initial.up,
    down: migration_20261110_074012_initial.down,
    name: '20261110_074012_initial',
  },
  {
    up: migration_20261113_154547_homepage_hero.up,
    down: migration_20261113_154547_homepage_hero.down,
    name: '20261113_154547_homepage_hero',
  },
  {
    up: migration_20261121_120928_vercel_blob.up,
    down: migration_20261121_120928_vercel_blob.down,
    name: '20261121_120928_vercel_blob',
  },
  {
    up: migration_20261217_082859_pages_editable.up,
    down: migration_20261217_082859_pages_editable.down,
    name: '20261217_082859_pages_editable',
  },
  {
    up: migration_20261225_204543_clients.up,
    down: migration_20261225_204543_clients.down,
    name: '20261225_204543_clients'
  },
];
