import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { BaseButton } from './components';
import { useMantineColorScheme } from './mantine';
import { TexoThemeProvider, useTexoTheme } from './texo-theme-provider';

afterEach(cleanup);

/** What an app header does: Mantine's own color scheme hook. */
function HeaderToggle() {
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();
  return (
    <BaseButton onClick={toggleColorScheme}>scheme:{colorScheme}</BaseButton>
  );
}

function Undo() {
  const { undo, tokens } = useTexoTheme();
  return (
    <BaseButton onClick={undo}>
      undo:{tokens.colorScheme ?? 'preset'}
    </BaseButton>
  );
}

describe('TexoThemeProvider color scheme', () => {
  it('a header toggle changes the scheme, persists it as a token, and undo reverts it', () => {
    const onChange = vi.fn();
    render(
      <TexoThemeProvider
        tokens={{ preset: 'calm', primaryColor: 'teal' }}
        onChange={onChange}
      >
        <HeaderToggle />
        <Undo />
      </TexoThemeProvider>,
    );
    const root = document.documentElement;
    expect(root.getAttribute('data-mantine-color-scheme')).toBe('light');

    act(() => screen.getByText('scheme:light').click());
    expect(root.getAttribute('data-mantine-color-scheme')).toBe('dark');
    expect(onChange).toHaveBeenLastCalledWith({
      preset: 'calm',
      primaryColor: 'teal',
      colorScheme: 'dark',
    });
    expect(screen.getByText('scheme:dark')).toBeTruthy();

    act(() => screen.getByText('undo:dark').click());
    expect(onChange).toHaveBeenLastCalledWith({
      preset: 'calm',
      primaryColor: 'teal',
    });
    expect(screen.getByText('scheme:light')).toBeTruthy();
    expect(root.getAttribute('data-mantine-color-scheme')).toBe('light');
  });

  it('starts dark when the tokens say so', () => {
    render(
      <TexoThemeProvider tokens={{ preset: 'dark' }}>
        <HeaderToggle />
      </TexoThemeProvider>,
    );
    expect(screen.getByText('scheme:dark')).toBeTruthy();
    expect(
      document.documentElement.getAttribute('data-mantine-color-scheme'),
    ).toBe('dark');
  });
});
