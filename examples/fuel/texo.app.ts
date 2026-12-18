// Fleet fuel: everything app-specific the Texo platform reads. Browser-safe (the client and shell import it).
import type { TexoAppConfig } from '@texo/platform';

export default {
  name: 'texo-fuel',
  title: 'Fleet fuel',
  description:
    "Fuel invoices checked against the day's wholesale price, per truck and supplier.",
  workersSubdomain: 'ikey2244',
  secrets: '~/Eva/secrets/texo-fuel-',
  apiModule: '@fuel/api',
  users: {
    dana: {
      name: 'Dana',
      title: 'fleet owner',
      role: 'admin',
      scope: {},
      scopeLabel: 'all trucks in your fleets',
    },
    sam: {
      name: 'Sam',
      title: 'dispatcher',
      role: 'editor',
      scope: { trucks: { dispatcher: 'Sam' } },
      scopeLabel: 'trucks you dispatch',
    },
  },
  // Demo data, so the assistant's model may read rows as they are. An app with customer data leaves this out
  // ('redacted', the default) or uses 'aggregates'.
  assistant: { dataToModel: 'full' },
  suggestions: [
    'Add a chart of savings per supplier to Overview',
    'Show only the last 30 days on Invoices',
    'Add a gallons column to Trucks',
  ],
  search: [
    {
      table: 'trucks',
      label: 'Trucks',
      path: '/trucks/:id',
      title: '{name}',
      description: '{fleet} · {fuel_type} · dispatcher {dispatcher}',
    },
    {
      table: 'invoices',
      label: 'Invoices',
      path: '/invoices/:id',
      title: 'Invoice #{id}',
      description: '{date} · {supplier} · {region}',
    },
  ],
} satisfies TexoAppConfig;
