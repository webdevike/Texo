import {
  IconAt,
  IconBuildingWarehouse,
  IconFileInvoice,
  IconHash,
  IconLock,
  IconPackage,
  IconSearch,
  IconUpload,
} from '@tabler/icons-react';
import {
  BaseAutocomplete,
  BaseButton,
  BaseCascader,
  BaseCheckbox,
  BaseChip,
  BaseCombobox,
  BaseComboboxPopover,
  BaseFieldset,
  BaseFileInput,
  BaseGroup,
  BaseInput,
  BaseInputBase,
  BaseJsonInput,
  BaseMaskInput,
  BaseMentions,
  BaseMultiSelect,
  BaseNativeSelect,
  BaseNumberInput,
  BasePasswordInput,
  BasePhoneInput,
  BasePill,
  BasePillsInput,
  BasePinInput,
  BaseRadio,
  BaseSegmentedControl,
  BaseSelect,
  BaseStack,
  BaseSwitch,
  BaseTagsInput,
  BaseText,
  BaseTextInput,
  BaseTextarea,
  BaseTreeSelect,
  useBaseCombobox,
  useBaseInputState,
  useBaseListState,
} from '@texo/ui';

import { defineDocs } from './define';

const customers = [
  'Northwind Traders',
  'Acme Supply',
  'Bluebird Wholesale',
  'Summit Distribution',
  'Redline Trading',
];

const products = [
  { value: 'SKU-101', label: 'SKU-101 Steel Shelving Unit' },
  { value: 'SKU-103', label: 'SKU-103 Packing Tape Case' },
  { value: 'SKU-105', label: 'SKU-105 Pallet Jack 2T' },
  { value: 'SKU-107', label: 'SKU-107 Label Printer' },
];

const reps = [
  { id: 'd1', name: 'Dana Ortiz', account: 'AC-101' },
  { id: 'd2', name: 'Marcus Reed', account: 'AC-103' },
  { id: 'd3', name: 'Priya Shah', account: 'AC-105' },
];

const expenseAccounts = [
  {
    value: 'operations',
    label: 'Operations',
    children: [
      { value: 'shipping', label: 'Shipping' },
      {
        value: 'packaging',
        label: 'Packaging',
        children: [
          { value: 'cartons', label: 'Cartons' },
          { value: 'labels', label: 'Labels' },
        ],
      },
      { value: 'customs', label: 'Customs' },
    ],
  },
  {
    value: 'office',
    label: 'Office',
    children: [
      { value: 'software', label: 'Software' },
      { value: 'supplies', label: 'Supplies' },
    ],
  },
];

const warehouses = [
  {
    value: 'west',
    label: 'West region',
    children: [
      { value: 'oakland', label: 'Oakland warehouse' },
      { value: 'austin', label: 'Austin warehouse' },
    ],
  },
  {
    value: 'east',
    label: 'East region',
    children: [
      { value: 'newark', label: 'Newark warehouse' },
      { value: 'baltimore', label: 'Baltimore warehouse' },
    ],
  },
];

const teammates = [
  { id: 'dana', display: 'Dana Ortiz' },
  { id: 'marcus', display: 'Marcus Reed' },
  { id: 'priya', display: 'Priya Shah' },
];

export default defineDocs([
  {
    name: 'BaseTextInput',
    category: 'Inputs',
    summary:
      'The default single-line field for names, references, emails and any short free text in a form.',
    do: [
      'Always set `label`; add `description` when the format or purpose is not obvious.',
      'Use `placeholder` for an example value ("PO-20931"), never as a stand-in for the label.',
      'Show validation with `error` (a sentence that says how to fix it), not a red border alone.',
    ],
    dont: [
      'Do not use it for numbers or money; use BaseNumberInput so users get steppers and formatting.',
    ],
    examples: {
      Default: () => (
        <BaseTextInput
          label="Purchase order"
          description="Printed at the top right of the supplier invoice"
          placeholder="PO-20931"
          leftSection={<IconHash size={16} />}
        />
      ),
      Error: () => (
        <BaseTextInput
          label="Billing email"
          defaultValue="ap@northwind"
          leftSection={<IconAt size={16} />}
          error="Enter a full address, like ap@northwind.com"
        />
      ),
    },
  },
  {
    name: 'BaseTextarea',
    category: 'Inputs',
    summary:
      'A multi-line text field for notes, dispute reasons and delivery instructions.',
    do: [
      'Use `autosize` with `minRows` and `maxRows` so short notes stay compact.',
      'Say what the note is for in `description` (who reads it).',
    ],
    dont: [
      'Do not use it for structured data such as JSON; use BaseJsonInput.',
    ],
    examples: {
      Default: () => (
        <BaseTextarea
          label="Dispute reason"
          description="Sent to the supplier with the invoice"
          placeholder="Charged $4.89/unit, list price that day was $3.12/unit."
          autosize
          minRows={3}
          maxRows={6}
        />
      ),
    },
  },
  {
    name: 'BaseNumberInput',
    category: 'Inputs',
    summary:
      'A numeric field with steppers, min and max, decimals, prefixes and thousands separators, for quantities, prices and limits.',
    do: [
      'Set `min`, `max` and `decimalScale` so invalid numbers cannot be typed.',
      'Use `prefix="$"` or `suffix=" units"` for units instead of a separate label.',
      'Turn on `thousandSeparator=","` for amounts above 999.',
    ],
    dont: ['Do not use BaseTextInput with `type="number"`.'],
    examples: {
      Currency: () => (
        <BaseNumberInput
          label="Monthly shipping budget"
          description="Alerts fire when spend passes 90% of this"
          prefix="$"
          thousandSeparator=","
          decimalScale={2}
          min={0}
          defaultValue={18500}
        />
      ),
    },
  },
  {
    name: 'BasePasswordInput',
    category: 'Inputs',
    summary:
      'A password or secret field with a show and hide toggle, for sign-in, API keys and account settings.',
    do: [
      'Describe the requirements in `description` before the user types, not only in the error.',
    ],
    dont: [
      'Do not use it for values the user needs to read back often, like account numbers.',
    ],
    examples: {
      Default: () => (
        <BasePasswordInput
          label="New password"
          description="At least 12 characters, including a number"
          leftSection={<IconLock size={16} />}
          defaultValue="order2026"
          error="Add 3 more characters"
        />
      ),
    },
  },
  {
    name: 'BaseSelect',
    category: 'Inputs',
    summary:
      'Pick exactly one value from a known list (product, supplier, status), with optional search.',
    do: [
      'Use `searchable` once the list is longer than about 7 options.',
      'Pass `{ value, label }` items so the stored value is an id and the label is human.',
      'Set `allowDeselect={false}` when a value is required.',
    ],
    dont: [
      'Do not use it for two or three options; use BaseSegmentedControl or BaseRadio so every choice is visible.',
    ],
    examples: {
      Default: () => (
        <BaseSelect
          label="Product"
          description="Order lines post to this product"
          placeholder="SKU-103 Packing Tape Case"
          data={products}
          leftSection={<IconPackage size={16} />}
          searchable
          nothingFoundMessage="No product with that SKU"
        />
      ),
    },
  },
  {
    name: 'BaseMultiSelect',
    category: 'Inputs',
    summary:
      'Pick several values from a known list, shown as removable pills, for filters and assignments.',
    do: [
      'Use `searchable` and `clearable` for lists longer than a handful.',
      'Cap growth with `maxValues` when the business rule has a limit.',
    ],
    dont: ['Do not use it for free text tags; use BaseTagsInput.'],
    examples: {
      Default: () => (
        <BaseMultiSelect
          label="Suppliers"
          description="Only invoices from these suppliers are audited"
          data={[
            'Acme Supply',
            'Northwind Traders',
            'Summit Wholesale',
            'Bayview Trading',
          ]}
          defaultValue={['Acme Supply', 'Summit Wholesale']}
          searchable
          clearable
        />
      ),
    },
  },
  {
    name: 'BaseAutocomplete',
    category: 'Inputs',
    summary:
      'A free text field that suggests known values as the user types, when any text is allowed but most answers repeat.',
    do: [
      'Use it when the value may be new (a customer not yet in the system); use BaseSelect when it must be one of the list.',
    ],
    dont: [
      'Do not rely on it to validate; the user can submit text that is not in `data`.',
    ],
    examples: {
      Default: () => (
        <BaseAutocomplete
          label="Customer"
          description="Start typing to reuse an existing customer"
          placeholder="Northwind Logistics"
          leftSection={<IconSearch size={16} />}
          data={customers}
        />
      ),
    },
  },
  {
    name: 'BaseTagsInput',
    category: 'Inputs',
    summary:
      'Free text values entered as pills (press Enter or comma), for labels, email lists and keywords.',
    do: [
      'Offer known values with `data` while still allowing new ones.',
      'Mention the separator in `description`.',
    ],
    examples: {
      Default: () => (
        <BaseTagsInput
          label="Invoice recipients"
          description="Press Enter after each address"
          defaultValue={['ap@northwind.com', 'ops@northwind.com']}
          clearable
        />
      ),
    },
  },
  {
    name: 'BaseNativeSelect',
    category: 'Inputs',
    summary:
      'A browser-native select for short static lists where the OS picker is better, mostly on mobile.',
    do: [
      'Use it for short, fixed lists (units, page size) in mobile-first forms.',
    ],
    dont: [
      'Do not use it when users need search or rich options; use BaseSelect.',
    ],
    examples: {
      Default: () => (
        <BaseNativeSelect
          label="Quantity unit"
          description="Used on every report"
          data={['Units', 'Cases']}
          defaultValue="Units"
        />
      ),
    },
  },
  {
    name: 'BaseCheckbox',
    category: 'Inputs',
    summary:
      'An on or off choice that is applied when the form is saved, or several choices from a small list with `BaseCheckbox.Group`.',
    do: [
      'Use `BaseCheckbox.Group` with a `label` for a list of related options.',
      'Write labels as the true statement ("Email me a weekly summary").',
      'Use BaseSwitch instead when the change applies immediately.',
    ],
    examples: {
      Group: () => (
        <BaseCheckbox.Group
          label="Alert me when"
          description="Alerts go to the account manager"
          defaultValue={['overcharged']}
        >
          <BaseStack gap="xs" mt="xs">
            <BaseCheckbox
              value="overcharged"
              label="An invoice is more than $25 over the quoted price"
            />
            <BaseCheckbox
              value="offcontract"
              label="A card is used outside the approved vendor list"
            />
            <BaseCheckbox value="weekend" label="A card is used on a weekend" />
          </BaseStack>
        </BaseCheckbox.Group>
      ),
      Single: () => (
        <BaseCheckbox
          label="Email me a weekly audit summary"
          description="Every Monday at 8:00"
          defaultChecked
        />
      ),
    },
  },
  {
    name: 'BaseRadio',
    category: 'Inputs',
    summary:
      'Pick exactly one of two to five options when each option needs a visible explanation.',
    do: [
      'Wrap options in `BaseRadio.Group` with a `label`.',
      'Give options a `description` when the difference matters.',
    ],
    dont: ['Do not use it for more than five options; use BaseSelect.'],
    examples: {
      Default: () => (
        <BaseRadio.Group
          label="Fair price rule"
          description="How an overpayment is calculated"
          defaultValue="margin"
        >
          <BaseStack gap="sm" mt="xs">
            <BaseRadio
              value="margin"
              label="Wholesale plus margin"
              description="List price plus $0.35 per unit"
            />
            <BaseRadio
              value="average"
              label="Regional average"
              description="Average retail price in the same state"
            />
          </BaseStack>
        </BaseRadio.Group>
      ),
    },
  },
  {
    name: 'BaseSwitch',
    category: 'Inputs',
    summary:
      'An on or off setting that takes effect immediately, like enabling an integration or a notification.',
    do: [
      'Write the label as the setting name, with the effect in `description`.',
      'Use BaseCheckbox in forms that need a Save button.',
    ],
    examples: {
      Default: () => (
        <BaseStack gap="md">
          <BaseSwitch
            label="Auto-dispute overcharges"
            description="Sends a dispute when an invoice is $50 or more over the quoted price"
            defaultChecked
          />
          <BaseSwitch
            label="Weekend card lock"
            description="Declines purchasing cards from Friday 18:00 to Monday 06:00"
          />
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseChip',
    category: 'Inputs',
    summary:
      'Compact toggle pills for quick filters above a list, one or several at a time with `BaseChip.Group`.',
    do: [
      'Use `BaseChip.Group multiple` for filters that combine.',
      'Keep chip labels to one or two words.',
    ],
    dont: [
      'Do not use chips as form fields with a Save button; use BaseCheckbox.',
    ],
    examples: {
      Filters: () => (
        <BaseChip.Group multiple defaultValue={['open', 'disputed']}>
          <BaseGroup gap="xs">
            <BaseChip value="open" variant="light">
              Open
            </BaseChip>
            <BaseChip value="disputed" variant="light">
              Disputed
            </BaseChip>
            <BaseChip value="paid" variant="light">
              Paid
            </BaseChip>
            <BaseChip value="void" variant="light">
              Void
            </BaseChip>
          </BaseGroup>
        </BaseChip.Group>
      ),
    },
  },
  {
    name: 'BaseSegmentedControl',
    category: 'Inputs',
    summary:
      'Switch between two to five views or modes in place, like a period or a chart metric.',
    do: [
      'Use it for view switches in a toolbar, with short labels.',
      'Keep the options mutually exclusive and always visible.',
    ],
    dont: ['Do not use it for navigation between pages; use BaseTabs.'],
    examples: {
      Default: () => (
        <BaseSegmentedControl
          data={['Day', 'Week', 'Month', 'Quarter']}
          defaultValue="Month"
        />
      ),
    },
  },
  {
    name: 'BaseFileInput',
    category: 'Inputs',
    summary:
      'A form field that picks one or more files (receipts, CSV imports) and shows their names.',
    do: [
      'Restrict types with `accept` and say the formats in `description`.',
      'Use `clearable` so a wrong file can be removed.',
    ],
    dont: ['Do not use it as a big drop area on a page; use BaseDropzone.'],
    examples: {
      Default: () => (
        <BaseFileInput
          label="Card statement"
          description="CSV or PDF from your card provider, up to 10 MB"
          placeholder="statement-2026-11.csv"
          accept=".csv,application/pdf"
          leftSection={<IconUpload size={16} />}
          clearable
        />
      ),
    },
  },
  {
    name: 'BasePinInput',
    category: 'Inputs',
    summary:
      'A row of single-character boxes for one-time codes and short PINs.',
    do: [
      'Set `length` and `type="number"` for numeric codes, and `oneTimeCode` for SMS codes.',
      'Pair it with a label text above it, since it has no `label` prop.',
    ],
    examples: {
      Default: () => (
        <BaseStack gap="xs">
          <BaseStack gap="2xs">
            <BaseText fw={500} fz="sm">
              Verification code
            </BaseText>
            <BaseText c="dimmed" fz="xs">
              Sent by SMS to the number ending in 4412
            </BaseText>
          </BaseStack>
          <BasePinInput
            length={6}
            type="number"
            oneTimeCode
            aria-label="Verification code"
          />
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseJsonInput',
    category: 'Inputs',
    summary:
      'A textarea for JSON with validation and formatting on blur, for webhook payloads and advanced settings.',
    do: [
      'Set `formatOnBlur` and `validationError` so users get readable JSON and a clear error.',
    ],
    dont: [
      'Do not ask regular users for JSON; build real fields for anything they edit often.',
    ],
    examples: {
      Default: () => (
        <BaseJsonInput
          label="Webhook headers"
          description="Sent with every dispute notification"
          defaultValue={
            '{\n  "X-Account-Id": "northwind",\n  "X-Region": "west"\n}'
          }
          validationError="Invalid JSON, check quotes and commas"
          formatOnBlur
          autosize
          minRows={4}
        />
      ),
    },
  },
  {
    name: 'BaseMaskInput',
    category: 'Inputs',
    summary:
      'A text field that enforces a fixed pattern while typing (plate numbers, tax ids, card numbers), with `9` for digits, `a` for letters and `*` for either.',
    do: [
      'Describe the format in `description` and show an example in `placeholder`.',
      'Read the unmasked value with `onChangeRaw` when the API expects digits only.',
    ],
    dont: [
      'Do not mask phone numbers; use BasePhoneInput, which knows every country format.',
    ],
    examples: {
      TaxId: () => (
        <BaseMaskInput
          label="Employer ID (EIN)"
          description="Nine digits from the IRS letter"
          mask="99-9999999"
          placeholder="12-3456789"
        />
      ),
    },
  },
  {
    name: 'BasePhoneInput',
    category: 'Inputs',
    summary:
      'A phone field with a country picker and per-country formatting, for customer and supplier contacts.',
    do: [
      'Set `defaultCountry` (ISO2, like "us") to the market most users are in.',
      'Pin the common countries with `preferredCountries`.',
    ],
    examples: {
      Default: () => (
        <BasePhoneInput
          label="Rep mobile"
          description="Used for order changes and card lock alerts"
          defaultCountry="us"
          preferredCountries={['us', 'ca', 'mx']}
        />
      ),
    },
  },
  {
    name: 'BaseCascader',
    category: 'Inputs',
    summary:
      'Pick one leaf from a nested hierarchy column by column (category, subcategory, item), like an expense account.',
    do: [
      'Use it when the user knows the path; use BaseTreeSelect when they need to see the whole tree.',
      'Turn on `searchable` for deep or wide trees.',
    ],
    examples: {
      Default: () => (
        <BaseCascader
          label="Expense account"
          description="Where this invoice is booked"
          placeholder="Operations / Packaging / Cartons"
          data={expenseAccounts}
          searchable
          clearable
        />
      ),
    },
  },
  {
    name: 'BaseTreeSelect',
    category: 'Inputs',
    summary:
      'Pick one or many nodes from a tree (regions and warehouses, folders), with `mode="checkbox"` for whole-branch selection.',
    do: [
      'Use `mode="checkbox"` when selecting a parent should select everything under it.',
      'Expand the likely branch with `defaultExpandedValues`.',
    ],
    examples: {
      Checkbox: () => (
        <BaseTreeSelect
          label="Warehouses"
          description="Reports include orders shipped from these warehouses"
          data={warehouses}
          mode="checkbox"
          defaultValue={['oakland', 'austin']}
          defaultExpandedValues={['west']}
          clearable
        />
      ),
    },
  },
  {
    name: 'BaseMentions',
    category: 'Inputs',
    summary:
      'A comment field where `@` suggests teammates and stores them as mentions, for notes on records that should notify people.',
    do: [
      'Add one `BaseMentions.Mention` per trigger with its `data`.',
      'Say who gets notified in `description`.',
    ],
    examples: {
      Default: () => (
        <BaseMentions
          label="Internal note"
          description="Type @ to notify a teammate"
          placeholder="@Dana Ortiz please check the SO-103 receipt"
          minRows={3}
        >
          <BaseMentions.Mention trigger="@" data={teammates} appendSpaceOnAdd />
        </BaseMentions>
      ),
    },
  },
  {
    name: 'BaseFieldset',
    category: 'Inputs',
    summary:
      'Groups related fields of a longer form under a legend (billing address, contact), so the form reads in sections.',
    do: [
      'Use it to split forms with more than about six fields.',
      'Use `variant="unstyled"` inside a surface that already has a border.',
    ],
    dont: ['Do not nest fieldsets.'],
    examples: {
      Default: () => (
        <BaseFieldset legend="Billing contact">
          <BaseStack gap="sm">
            <BaseTextInput label="Full name" placeholder="Maria Chen" />
            <BaseTextInput
              label="Email"
              placeholder="ap@northwind.com"
              leftSection={<IconAt size={16} />}
            />
          </BaseStack>
        </BaseFieldset>
      ),
    },
  },
  {
    name: 'BaseInput',
    category: 'Inputs',
    summary:
      'The bare input primitive (with `BaseInput.Wrapper` for label, description and error), for building a custom field that looks like every other input.',
    do: [
      'Reach for BaseTextInput first; use BaseInput only for custom controls.',
      'Wrap it in `BaseInput.Wrapper` so it still has a label and description.',
    ],
    examples: {
      Wrapper: () => (
        <BaseInput.Wrapper
          label="Invoice number"
          description="Exactly as printed on the invoice"
        >
          <BaseInput
            placeholder="INV-88213"
            leftSection={<IconFileInvoice size={16} />}
          />
        </BaseInput.Wrapper>
      ),
    },
  },
  {
    name: 'BaseInputBase',
    category: 'Inputs',
    summary:
      'An input with label, description and error built in that renders any element via `component`, for custom triggers and read-only values that must align with other fields.',
    do: [
      'Use `component="button"` with `pointer` as the target of a custom BaseCombobox.',
      'Use it to show a locked value in the same shape as the editable fields around it.',
    ],
    examples: {
      ReadOnly: () => (
        <BaseInputBase
          component="div"
          label="Billing account"
          description="Set by your administrator"
          leftSection={<IconBuildingWarehouse size={16} />}
        >
          Northwind Logistics (ACC-1042)
        </BaseInputBase>
      ),
    },
  },
  {
    name: 'BasePill',
    category: 'Inputs',
    summary:
      'A small removable token for a selected value, used inside BasePillsInput or to list active filters.',
    do: [
      'Set `withRemoveButton` and `onRemove` when the value can be dropped.',
      'Group pills with `BasePill.Group`.',
    ],
    dont: ['Do not use pills for status; use BaseBadge.'],
    examples: {
      ActiveFilters: () => {
        const [filters, handlers] = useBaseListState([
          'Supplier: Acme Supply',
          'Order: SO-103',
          'Overcharged only',
        ]);
        return (
          <BasePill.Group>
            {filters.map((filter, index) => (
              <BasePill
                key={filter}
                withRemoveButton
                onRemove={() => handlers.remove(index)}
              >
                {filter}
              </BasePill>
            ))}
          </BasePill.Group>
        );
      },
    },
  },
  {
    name: 'BasePillsInput',
    category: 'Inputs',
    summary:
      'The input shell behind multi-value fields, for building a custom pills field (for example with BaseCombobox).',
    do: [
      'Prefer BaseMultiSelect or BaseTagsInput; use this only when they cannot express the behavior.',
      'Put pills and a `BasePillsInput.Field` inside `BasePill.Group`.',
    ],
    examples: {
      Default: () => {
        const [codes, handlers] = useBaseListState(['94103', '94607']);
        const [draft, setDraft] = useBaseInputState('');
        return (
          <BasePillsInput
            label="Delivery ZIP codes"
            description="Press Enter after each code"
          >
            <BasePill.Group>
              {codes.map((code, index) => (
                <BasePill
                  key={code}
                  withRemoveButton
                  onRemove={() => handlers.remove(index)}
                >
                  {code}
                </BasePill>
              ))}
              <BasePillsInput.Field
                value={draft}
                onChange={setDraft}
                placeholder="95112"
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && draft.trim()) {
                    event.preventDefault();
                    handlers.append(draft.trim());
                    setDraft('');
                  }
                }}
              />
            </BasePill.Group>
          </BasePillsInput>
        );
      },
    },
  },
  {
    name: 'BaseCombobox',
    category: 'Inputs',
    summary:
      'The low-level dropdown kit (with `useBaseCombobox`) behind every select, for a picker with custom option rows that BaseSelect cannot render.',
    do: [
      'Try BaseSelect with `renderOption` first; build on BaseCombobox only for truly custom behavior.',
      'Use a `BaseInputBase component="button"` target so the field keeps its label and description.',
      'Close the dropdown in `onOptionSubmit`.',
    ],
    examples: {
      RepPicker: () => {
        const combobox = useBaseCombobox({
          onDropdownClose: () => combobox.resetSelectedOption(),
        });
        const [repId, setRepId] = useBaseInputState<string | null>(null);
        const selected = reps.find((rep) => rep.id === repId);
        return (
          <BaseCombobox
            store={combobox}
            onOptionSubmit={(value) => {
              setRepId(value);
              combobox.closeDropdown();
            }}
          >
            <BaseCombobox.Target>
              <BaseInputBase
                component="button"
                type="button"
                pointer
                label="Assigned rep"
                description="The rep gets the account on their phone"
                rightSection={<BaseCombobox.Chevron />}
                rightSectionPointerEvents="none"
                onClick={() => combobox.toggleDropdown()}
              >
                {selected ? (
                  `${selected.name} (${selected.account})`
                ) : (
                  <BaseInput.Placeholder>Unassigned</BaseInput.Placeholder>
                )}
              </BaseInputBase>
            </BaseCombobox.Target>
            <BaseCombobox.Dropdown>
              <BaseCombobox.Options>
                {reps.map((rep) => (
                  <BaseCombobox.Option value={rep.id} key={rep.id}>
                    <BaseGroup justify="space-between">
                      <BaseText fz="sm">{rep.name}</BaseText>
                      <BaseText fz="xs" c="dimmed">
                        {rep.account}
                      </BaseText>
                    </BaseGroup>
                  </BaseCombobox.Option>
                ))}
              </BaseCombobox.Options>
            </BaseCombobox.Dropdown>
          </BaseCombobox>
        );
      },
    },
  },
  {
    name: 'BaseComboboxPopover',
    category: 'Inputs',
    summary:
      'A searchable option list that opens from any trigger (a button, a badge), for "Move to" or "Assign" actions that are not form fields.',
    do: [
      'Wrap the trigger in `BaseComboboxPopover.Target`.',
      'Turn on `searchable` and set `nothingFoundMessage` for lists longer than a few items.',
    ],
    dont: [
      'Do not use it as a form field; use BaseSelect, which has a label and an error.',
    ],
    examples: {
      AssignButton: () => (
        <BaseComboboxPopover
          data={reps.map((rep) => ({ value: rep.id, label: rep.name }))}
          searchable
          nothingFoundMessage="No rep found"
        >
          <BaseComboboxPopover.Target>
            <BaseButton
              variant="default"
              leftSection={<IconPackage size={16} />}
            >
              Assign rep
            </BaseButton>
          </BaseComboboxPopover.Target>
        </BaseComboboxPopover>
      ),
    },
  },
]);
