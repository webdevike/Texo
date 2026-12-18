// Fake data for `texo gen` (migrations/0003_seed.sql): 2 fleets, 12 trucks, 90 days of invoices and EIA-style
// Gulf Coast / New England wholesale diesel. A seeded PRNG makes every regeneration identical.
import { sqlValue as q } from '@texo/platform/gen';

export default function seed(): string[] {
  let s = 42;
  const rand = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const pick = <T>(xs: T[]) => xs[Math.floor(rand() * xs.length)]!;
  const end = Date.UTC(2026, 11, 17),
    days = 90;
  const day = (i: number) =>
    new Date(end - (days - 1 - i) * 864e5).toISOString().slice(0, 10);
  const regions = [
    { name: 'Gulf Coast', base: 2.28 },
    { name: 'New England', base: 2.61 },
  ];
  const rows: string[] = [];
  const wholesale = new Map<string, number>();
  for (const r of regions) {
    // daily rack diesel: a slow random walk
    let p = r.base;
    for (let i = 0; i < days; i++) {
      p = Math.max(1.9, p + (rand() - 0.5) * 0.05);
      wholesale.set(r.name + day(i), +p.toFixed(3));
      rows.push(
        `INSERT INTO wholesale(date,region,price_gal) VALUES(${q(day(i))},${q(r.name)},${p.toFixed(3)});`,
      );
    }
  }
  const fleets = [
    {
      name: 'North Haul',
      region: 'Gulf Coast',
      trucks: 7,
      dispatchers: ['Sam', 'Rae'],
    },
    {
      name: 'Metro Express',
      region: 'New England',
      trucks: 5,
      dispatchers: ['Lee'],
    },
  ];
  const suppliers = [
    { name: 'PetroPoint', markup: 0.28 },
    { name: 'Fuelco Direct', markup: 0.41 },
    { name: 'RoadStar Fuel', markup: 0.62 },
    { name: 'Harbor Energy', markup: 0.36 },
    { name: 'QuickFill', markup: 0.88 },
  ];
  let truckId = 0;
  for (const f of fleets)
    for (let t = 0; t < f.trucks; t++) {
      truckId++;
      const diesel = rand() > 0.15,
        tank = diesel ? pick([150, 200, 250, 300]) : pick([36, 40, 48]);
      rows.push(
        `INSERT INTO trucks(id,name,fleet,fuel_type,tank_gal,dispatcher) VALUES(${truckId},${q(`T-${String(truckId).padStart(2, '0')}`)},${q(f.name)},${q(diesel ? 'diesel' : 'gasoline')},${tank},${q(f.dispatchers[t % f.dispatchers.length]!)});`,
      );
      for (
        let i = Math.floor(rand() * 3);
        i < days;
        i += 2 + Math.floor(rand() * 2)
      ) {
        const sup = pick(suppliers),
          w = wholesale.get(f.region + day(i))!;
        const gallons = +(tank * (0.55 + rand() * 0.4)).toFixed(1);
        const paid = +(
          w +
          sup.markup +
          (rand() - 0.5) * 0.12 +
          (diesel ? 0 : 0.45)
        ).toFixed(3);
        rows.push(
          `INSERT INTO invoices(truck_id,date,gallons,price_paid,supplier,region) VALUES(${truckId},${q(day(i))},${gallons},${paid},${q(sup.name)},${q(f.region)});`,
        );
      }
    }
  return rows;
}
