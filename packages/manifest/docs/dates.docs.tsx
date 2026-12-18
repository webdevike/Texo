import { IconCalendar, IconClock } from '@tabler/icons-react';
import {
  BaseCalendar,
  BaseDateInput,
  BaseDatePicker,
  BaseDatePickerInput,
  BaseDateTimePicker,
  BaseGroup,
  BaseInlineDateTimePicker,
  BaseMaskedDateInput,
  BaseMiniCalendar,
  BaseMonthPicker,
  BaseMonthPickerInput,
  BaseQuarterPicker,
  BaseQuarterPickerInput,
  BaseStack,
  BaseText,
  BaseTimeGrid,
  BaseTimeInput,
  BaseTimePicker,
  BaseTimeValue,
  BaseWeekPicker,
  BaseWeekPickerInput,
  BaseYearPicker,
  BaseYearPickerInput,
  useBaseInputState,
} from '@texo/ui';

import { defineDocs } from './define';

const deliveryDays = [
  '2026-12-03',
  '2026-12-08',
  '2026-12-10',
  '2026-12-15',
  '2026-12-17',
  '2026-12-22',
];

const pickupSlots = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
];

const shiftStarts = [
  { rep: 'Dana Ortiz', start: '06:30' },
  { rep: 'Marcus Reed', start: '07:15' },
  { rep: 'Priya Shah', start: '14:00' },
];

export default defineDocs([
  {
    name: 'BaseDatePickerInput',
    category: 'Dates and time',
    summary:
      'The default date field in forms and filters: a button-like input that opens a calendar, for one date, several dates or a range (`type="range"`).',
    do: [
      'Always set `label`; use `valueFormat="MMM D, YYYY"` so dates read as words.',
      'Use `type="range"` for periods, and limit with `minDate` and `maxDate`.',
      'Values are `YYYY-MM-DD` strings; store and send them as is.',
    ],
    dont: [
      'Do not build a page-wide period control from it; use TexoDateRangePicker, which has presets.',
    ],
    examples: {
      Single: () => (
        <BaseDatePickerInput
          label="Invoice date"
          description="As printed on the supplier invoice"
          placeholder="Dec 14, 2026"
          valueFormat="MMM D, YYYY"
          leftSection={<IconCalendar size={16} />}
          maxDate="2026-12-18"
          clearable
        />
      ),
      Range: () => (
        <BaseDatePickerInput
          type="range"
          label="Audit period"
          valueFormat="MMM D, YYYY"
          defaultValue={['2026-11-01', '2026-11-30']}
          leftSection={<IconCalendar size={16} />}
        />
      ),
    },
  },
  {
    name: 'BaseDateInput',
    category: 'Dates and time',
    summary:
      'A date field users can type into (with a calendar dropdown), for data entry where people copy dates from paper or email.',
    do: [
      'Set `valueFormat` to the format users type, and show it in `placeholder`.',
      'Use BaseDatePickerInput when clicking is more common than typing.',
    ],
    examples: {
      Default: () => (
        <BaseDateInput
          label="Delivery date"
          description="Type it or pick it from the calendar"
          placeholder="12/18/2026"
          valueFormat="MM/DD/YYYY"
          leftSection={<IconCalendar size={16} />}
          clearable
        />
      ),
    },
  },
  {
    name: 'BaseMaskedDateInput',
    category: 'Dates and time',
    summary:
      'A segmented date field (month, day, year boxes) with keyboard stepping, for fast keyboard entry such as dates of birth or license expiry.',
    do: [
      'Set `fieldsOrder` to the locale order users expect.',
      'Use `withTime` when the time matters too.',
    ],
    examples: {
      Default: () => (
        <BaseMaskedDateInput
          label="License expiry"
          description="From the front of the business license"
          fieldsOrder={['month', 'day', 'year']}
          dateSeparator="/"
          defaultValue="2028-04-30"
        />
      ),
    },
  },
  {
    name: 'BaseDateTimePicker',
    category: 'Dates and time',
    summary:
      'A field for a date and a time together, opening a calendar with a time input, for appointments, pickups and deadlines.',
    do: [
      'Use `valueFormat="MMM D, YYYY h:mm A"` so the value reads naturally.',
      'Block past slots with `minDate`.',
    ],
    examples: {
      Default: () => (
        <BaseDateTimePicker
          label="Pickup time"
          description="The courier arrives within 30 minutes of this time"
          placeholder="Dec 19, 2026 9:00 AM"
          valueFormat="MMM D, YYYY h:mm A"
          minDate="2026-12-18"
          leftSection={<IconCalendar size={16} />}
          clearable
        />
      ),
    },
  },
  {
    name: 'BaseInlineDateTimePicker',
    category: 'Dates and time',
    summary:
      'An always-visible calendar with a time field and confirm button, for scheduling panels where the picker is the main content.',
    do: [
      'Use it inside a scheduling panel or drawer, not in a long form.',
      'Handle the confirmed value in `onSubmit`.',
    ],
    examples: {
      Default: () => (
        <BaseStack gap="xs">
          <BaseText fw={500} fz="sm">
            Schedule a review call with Acme Supply
          </BaseText>
          <BaseInlineDateTimePicker
            defaultDate="2026-12-01"
            defaultValue="2026-12-21 09:00:00"
            minDate="2026-12-18"
          />
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseDatePicker',
    category: 'Dates and time',
    summary:
      'An inline calendar for picking a date, several dates or a range, when the calendar itself is the main control of a panel.',
    do: [
      'Use `type="range"` with `allowSingleDateInRange` for periods.',
      'Set `defaultDate` to the month the user most likely needs.',
    ],
    dont: [
      'Do not drop an inline calendar into a form; use BaseDatePickerInput.',
    ],
    examples: {
      Range: () => (
        <BaseDatePicker
          type="range"
          defaultDate="2026-12-01"
          defaultValue={['2026-12-07', '2026-12-11']}
          allowSingleDateInRange
        />
      ),
    },
  },
  {
    name: 'BaseCalendar',
    category: 'Dates and time',
    summary:
      'The bare month calendar for custom date behavior, such as marking days that have deliveries or making a day clickable to show its records.',
    do: [
      'Use `getDayProps` to mark selection or disable days, and `renderDay` to add indicators.',
      'Prefer BaseDatePicker when the user is just picking dates.',
    ],
    examples: {
      DeliveryDays: () => {
        const [selected, setSelected] = useBaseInputState<string | null>(
          '2026-12-10',
        );
        return (
          <BaseCalendar
            defaultDate="2026-12-01"
            getDayProps={(date) => ({
              selected: date === selected,
              onClick: () => setSelected(date),
              fw: deliveryDays.includes(date) ? 700 : undefined,
            })}
          />
        );
      },
    },
  },
  {
    name: 'BaseMiniCalendar',
    category: 'Dates and time',
    summary:
      'A compact horizontal strip of days, for switching the day of a schedule or dispatch board.',
    do: [
      'Show 5 to 7 days with `numberOfDays`.',
      'Put it above the list it filters.',
    ],
    examples: {
      Default: () => {
        const [day, setDay] = useBaseInputState<string | null>('2026-12-18');
        return (
          <BaseMiniCalendar
            value={day}
            onChange={setDay}
            defaultDate="2026-12-15"
            numberOfDays={6}
          />
        );
      },
    },
  },
  {
    name: 'BaseMonthPickerInput',
    category: 'Dates and time',
    summary:
      'A field that picks a month (stored as the first day, `YYYY-MM-01`), for billing periods and monthly reports.',
    do: [
      'Use `valueFormat="MMMM YYYY"`.',
      'Use `type="range"` for a span of months.',
    ],
    examples: {
      Default: () => (
        <BaseMonthPickerInput
          label="Billing month"
          description="Invoices dated in this month are included"
          valueFormat="MMMM YYYY"
          defaultValue="2026-11-01"
          leftSection={<IconCalendar size={16} />}
        />
      ),
    },
  },
  {
    name: 'BaseMonthPicker',
    category: 'Dates and time',
    summary:
      'An inline grid of months, for a period panel where users jump between months.',
    do: [
      'Set `maxDate` to the current month so future months cannot be picked.',
    ],
    examples: {
      Default: () => (
        <BaseMonthPicker
          defaultDate="2026-01-01"
          defaultValue="2026-11-01"
          maxDate="2026-12-31"
        />
      ),
    },
  },
  {
    name: 'BaseQuarterPickerInput',
    category: 'Dates and time',
    summary:
      'A field that picks a fiscal quarter, for quarterly reports, tax filings and targets.',
    do: [
      'Label it with what the quarter controls ("Report quarter").',
      'Use `type="range"` to compare several quarters.',
    ],
    examples: {
      Default: () => (
        <BaseQuarterPickerInput
          label="Report quarter"
          description="Sales tax is filed per quarter"
          defaultValue="2026-10-01"
          leftSection={<IconCalendar size={16} />}
        />
      ),
    },
  },
  {
    name: 'BaseQuarterPicker',
    category: 'Dates and time',
    summary:
      'An inline grid of quarters for a year, for a period panel in quarterly reporting.',
    do: ['Pair it with a heading that says what the quarter filters.'],
    examples: {
      Default: () => (
        <BaseQuarterPicker defaultDate="2026-01-01" defaultValue="2026-07-01" />
      ),
    },
  },
  {
    name: 'BaseWeekPickerInput',
    category: 'Dates and time',
    summary:
      'A field that picks a whole week (stored as its first day), for timesheets, schedules and weekly reports.',
    do: [
      'Use it wherever data is grouped by week, so users cannot pick a mid-week day by mistake.',
    ],
    examples: {
      Default: () => (
        <BaseWeekPickerInput
          label="Timesheet week"
          description="Hours for every sales rep in this week"
          defaultValue="2026-12-14"
          leftSection={<IconCalendar size={16} />}
        />
      ),
    },
  },
  {
    name: 'BaseWeekPicker',
    category: 'Dates and time',
    summary:
      'An inline calendar that selects whole weeks, for a schedule panel.',
    do: ['Set `defaultDate` to the month of the current week.'],
    examples: {
      Default: () => (
        <BaseWeekPicker defaultDate="2026-12-01" defaultValue="2026-12-14" />
      ),
    },
  },
  {
    name: 'BaseYearPickerInput',
    category: 'Dates and time',
    summary:
      'A field that picks a year (stored as `YYYY-01-01`), for annual reports and fiscal years.',
    do: [
      'Limit the range with `minDate` and `maxDate` to years that have data.',
    ],
    examples: {
      Default: () => (
        <BaseYearPickerInput
          label="Fiscal year"
          description="Data starts in 2022"
          defaultValue="2026-01-01"
          minDate="2022-01-01"
          maxDate="2026-12-31"
          leftSection={<IconCalendar size={16} />}
        />
      ),
    },
  },
  {
    name: 'BaseYearPicker',
    category: 'Dates and time',
    summary:
      'An inline decade grid of years, for a period panel in annual reporting.',
    do: ['Disable years without data with `minDate` and `maxDate`.'],
    examples: {
      Default: () => (
        <BaseYearPicker
          defaultValue="2026-01-01"
          minDate="2022-01-01"
          maxDate="2026-12-31"
        />
      ),
    },
  },
  {
    name: 'BaseTimePicker',
    category: 'Dates and time',
    summary:
      'The default time field: hour and minute segments with an optional dropdown of times or presets, for shift starts and delivery windows.',
    do: [
      'Use `withDropdown` and `presets` for the common times.',
      'Set `format="12h"` or `"24h"` to match the business locale.',
    ],
    examples: {
      Default: () => (
        <BaseTimePicker
          label="Shift start"
          description="Support queues open 15 minutes before"
          format="12h"
          withDropdown
          presets={['06:00', '06:30', '07:00', '07:30', '08:00']}
          defaultValue="06:30"
          leftSection={<IconClock size={16} />}
        />
      ),
    },
  },
  {
    name: 'BaseTimeInput',
    category: 'Dates and time',
    summary:
      'A native browser time field, for simple forms where the OS time picker is good enough.',
    do: [
      'Prefer BaseTimePicker for anything users edit often; use this for simple, mobile-first forms.',
    ],
    examples: {
      Default: () => (
        <BaseTimeInput
          label="Gate closes at"
          description="Local time at the depot"
          defaultValue="18:00"
          leftSection={<IconClock size={16} />}
        />
      ),
    },
  },
  {
    name: 'BaseTimeGrid',
    category: 'Dates and time',
    summary:
      'A grid of time slot buttons, for booking a pickup, a call or an appointment from a fixed set of free slots.',
    do: [
      'Disable taken slots with `disableTime`.',
      'Set `format="12h"` for US users and lay out with `simpleGridProps`.',
    ],
    examples: {
      Pickup: () => (
        <BaseStack gap="xs">
          <BaseStack gap="2xs">
            <BaseText fw={500} fz="sm">
              Pickup slot, Friday Dec 19
            </BaseText>
            <BaseText c="dimmed" fz="xs">
              Grey slots are already booked
            </BaseText>
          </BaseStack>
          <BaseTimeGrid
            data={pickupSlots}
            defaultValue="10:00"
            format="12h"
            disableTime={['09:00', '14:00']}
            simpleGridProps={{ cols: 4, spacing: 'xs' }}
          />
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseTimeValue',
    category: 'Dates and time',
    summary:
      'Displays a stored time (`HH:mm`) formatted for reading, in 12 or 24 hour format, inside text, lists and tables.',
    do: [
      'Use it to render times from data instead of formatting strings by hand.',
    ],
    examples: {
      Shifts: () => (
        <BaseStack gap="xs">
          {shiftStarts.map((shift) => (
            <BaseGroup key={shift.rep} justify="space-between">
              <BaseText fz="sm">{shift.rep}</BaseText>
              <BaseText fz="sm" c="dimmed">
                <BaseTimeValue value={shift.start} format="12h" />
              </BaseText>
            </BaseGroup>
          ))}
        </BaseStack>
      ),
    },
  },
]);
