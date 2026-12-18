import { IconAt, IconCheck } from '@tabler/icons-react';
import {
  BaseBox,
  BaseButton,
  BaseGroup,
  BaseNumberInput,
  BasePasswordInput,
  BaseSelect,
  BaseStack,
  BaseTextInput,
  baseNotifications,
  baseValidators,
  useBaseForm,
} from '@texo/ui';

import { defineDocs } from './define';

export default defineDocs([
  {
    name: 'useBaseForm',
    category: 'Hooks and APIs',
    summary:
      'Form state, validation and submit handling in one hook: `useBaseForm({ mode: "uncontrolled", initialValues, validate })`, then spread `form.getInputProps(field)` on each input.',
    do: [
      'Use `mode: "uncontrolled"` and pass `key={form.key(field)}` with `{...form.getInputProps(field)}` on every input.',
      'Validate with `baseValidators` and write messages that say how to fix the value.',
      'Submit through `form.onSubmit(handler)` on a `BaseBox component="form"`, so Enter submits and invalid forms never reach the handler.',
    ],
    dont: [
      'Do not keep one `useState` per field; one form hook owns the values, errors and dirty state.',
    ],
    examples: {
      NewCustomer: () => {
        const form = useBaseForm({
          mode: 'uncontrolled',
          initialValues: {
            company: '',
            email: '',
            terms: '30',
            creditLimit: 5000,
          },
          validate: {
            company: baseValidators.hasLength(
              { min: 2 },
              'Enter the company name, at least 2 characters',
            ),
            email: baseValidators.isEmail(
              'Enter a billing email, like ap@company.com',
            ),
            creditLimit: baseValidators.isInRange(
              { min: 0, max: 50000 },
              'Credit limit must be between $0 and $50,000',
            ),
          },
        });
        return (
          <BaseBox
            component="form"
            onSubmit={form.onSubmit((values) => {
              baseNotifications.show({
                title: 'Customer added',
                message: `${values.company} can now be invoiced`,
                color: 'teal',
                icon: <IconCheck size={16} />,
              });
            })}
          >
            <BaseStack gap="md">
              <BaseTextInput
                label="Company"
                description="Legal name, as it appears on invoices"
                placeholder="Northwind Logistics"
                key={form.key('company')}
                {...form.getInputProps('company')}
              />
              <BaseTextInput
                label="Billing email"
                description="Invoices and payment reminders go here"
                placeholder="ap@northwind.com"
                leftSection={<IconAt size={16} />}
                key={form.key('email')}
                {...form.getInputProps('email')}
              />
              <BaseSelect
                label="Payment terms"
                data={[
                  { value: '15', label: 'Net 15' },
                  { value: '30', label: 'Net 30' },
                  { value: '60', label: 'Net 60' },
                ]}
                allowDeselect={false}
                key={form.key('terms')}
                {...form.getInputProps('terms')}
              />
              <BaseNumberInput
                label="Credit limit"
                description="Orders above this need approval"
                prefix="$"
                thousandSeparator=","
                min={0}
                key={form.key('creditLimit')}
                {...form.getInputProps('creditLimit')}
              />
              <BaseGroup justify="flex-end" gap="sm">
                <BaseButton variant="default" onClick={() => form.reset()}>
                  Reset
                </BaseButton>
                <BaseButton type="submit">Add customer</BaseButton>
              </BaseGroup>
            </BaseStack>
          </BaseBox>
        );
      },
    },
  },
  {
    name: 'baseValidators',
    category: 'Hooks and APIs',
    summary:
      'Ready-made field rules for `useBaseForm({ validate })`: `isNotEmpty`, `isEmail`, `hasLength`, `isInRange`, `matches`, `matchesField`, `isOneOf`, `isUrl`, `isJSONString`.',
    do: [
      'Pass the error message as the last argument, phrased as how to fix it.',
      'Use `matchesField("password", ...)` for confirmation fields and `matches(regex, ...)` for ids with a fixed shape.',
    ],
    dont: [
      'Do not hand-write regexes for email or URLs; use `isEmail` and `isUrl`.',
    ],
    examples: {
      ChangePassword: () => {
        const form = useBaseForm({
          mode: 'uncontrolled',
          initialValues: { username: 'dana.ortiz', password: '', confirm: '' },
          validate: {
            username: baseValidators.isNotEmpty('Enter your username'),
            password: baseValidators.matches(
              /^(?=.*\d).{12,}$/,
              'Use at least 12 characters, including a number',
            ),
            confirm: baseValidators.matchesField(
              'password',
              'Passwords do not match',
            ),
          },
        });
        return (
          <BaseBox
            component="form"
            onSubmit={form.onSubmit(() => {
              baseNotifications.show({
                title: 'Password updated',
                message: 'Use it the next time you sign in',
                color: 'teal',
              });
            })}
          >
            <BaseStack gap="md">
              <BaseTextInput
                label="Username"
                key={form.key('username')}
                {...form.getInputProps('username')}
              />
              <BasePasswordInput
                label="New password"
                description="At least 12 characters, including a number"
                key={form.key('password')}
                {...form.getInputProps('password')}
              />
              <BasePasswordInput
                label="Confirm new password"
                key={form.key('confirm')}
                {...form.getInputProps('confirm')}
              />
              <BaseGroup justify="flex-end">
                <BaseButton type="submit">Update password</BaseButton>
              </BaseGroup>
            </BaseStack>
          </BaseBox>
        );
      },
    },
  },
]);
