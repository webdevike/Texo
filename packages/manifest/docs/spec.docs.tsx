import {
  TexoSpec,
  TexoSpecSlot,
  TexoSpecSlots,
  type TexoSpecData,
} from '@texo/ui';

import { defineDocs } from './define';

const orders = [
  { id: 1, account: 'Acme Supply', total: 1840 },
  { id: 2, account: 'Northwind Traders', total: 920 },
  { id: 3, account: 'Bluebird Goods', total: 2310 },
];
const demoData: TexoSpecData = {
  useRows: () => ({ data: orders, loading: false }),
  useSum: () => ({ data: [], loading: false }),
  useNavigate: () => () => {},
};
const topOrders = `root = Blocks("Orders", "top", [sec])
sec = Section("Largest orders", [t])
t = Table(Records("orders"), [Column("Account", "account"), Column("Total", "total", "currency")], "-total", 2)`;

export default defineDocs([
  {
    name: 'TexoSpec',
    category: 'Business',
    summary:
      'Draws a page spec (a short OpenUI Lang program the platform checked) with Texo components and the app’s scoped data hooks; while `streaming` it draws each statement as it arrives.',
    do: [
      'Pass the app’s `useRows`/`useSum` as `data`; every read adds `mine: true`.',
      'Render only a program `checkSpec` (`@texo/ui/spec`) accepted, or one still streaming.',
    ],
    dont: [
      'Do not build a spec string from user input in a page; specs come from the platform.',
    ],
    layout: 'block',
    examples: {
      'Largest orders': () => <TexoSpec spec={topOrders} data={demoData} />,
    },
  },
  {
    name: 'TexoSpecSlots',
    category: 'Business',
    summary:
      'Gives a page’s `TexoSpecSlot`s their specs by slot name and the app’s data hooks; the platform wraps each page in it.',
    layout: 'block',
    examples: {
      'One slot': () => (
        <TexoSpecSlots specs={{ top: topOrders }} data={demoData}>
          <TexoSpecSlot name="top" />
        </TexoSpecSlots>
      ),
    },
  },
  {
    name: 'TexoSpecSlot',
    category: 'Page and layout',
    summary:
      'Marks where blocks a user asks for land on a base page (`name`), with the page state they may read as `$params`; renders nothing until the user’s layer has blocks there.',
    do: [
      'Put one at the top of a page and after its main chart or table, with stable names ("top", "after-chart").',
      'Pass the page’s own filters as `params` (`{ range: days }`) so added blocks follow them.',
    ],
    layout: 'block',
    examples: {
      'After the chart': () => (
        <TexoSpecSlots specs={{ 'after-chart': topOrders }} data={demoData}>
          <TexoSpecSlot name="after-chart" params={{ range: 30 }} />
        </TexoSpecSlots>
      ),
    },
  },
]);
