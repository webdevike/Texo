import { TexoThemeProvider, type TexoTokens } from '@texo/ui';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeControls, ThemeHeader } from './theme-controls';
import { bootTokens, type ProjectTheme } from './project-theme';

function renderEditor(onChange: (tokens: TexoTokens) => void) {
  return render(
    <TexoThemeProvider onChange={onChange}>
      <ThemeHeader />
      <ThemeControls tab="colors" />
    </TexoThemeProvider>,
  );
}

describe('theme editor', () => {
  it('edits the theme only through tokens', async () => {
    const changes: TexoTokens[] = [];
    renderEditor((tokens) => changes.push(tokens));

    fireEvent.click(screen.getByRole('button', { name: 'Preset: Crisp' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: /Fun/ }));
    expect(changes.at(-1)).toEqual({ preset: 'fun' });

    const primary = screen.getByRole('radiogroup', { name: 'Primary color' });
    fireEvent.click(within(primary).getByRole('radio', { name: 'Teal' }));
    expect(changes.at(-1)).toEqual({ preset: 'fun', primaryColor: 'teal' });

    // Picking the preset's own value drops the override instead of storing it.
    fireEvent.click(within(primary).getByRole('radio', { name: 'Grape' }));
    expect(changes.at(-1)).toEqual({ preset: 'fun' });

    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(changes.at(-1)).toEqual({ preset: 'fun', colorScheme: 'dark' });
    fireEvent.click(screen.getByRole('button', { name: 'Reset color scheme' }));
    expect(changes.at(-1)).toEqual({ preset: 'fun' });

    fireEvent.click(screen.getByRole('button', { name: 'Undo theme' }));
    expect(changes.at(-1)).toEqual({ preset: 'fun', colorScheme: 'dark' });
  });
});

describe('bootTokens', () => {
  const project = (document: unknown): ProjectTheme => ({
    document,
    save: () => undefined,
  });

  it('prefers the project file over localStorage', () => {
    expect(
      bootTokens(project({ preset: 'bold', radius: 'round' }), {
        preset: 'fun',
      }),
    ).toEqual({
      preset: 'bold',
      radius: 'round',
    });
  });

  it('uses localStorage when the project has no theme file or there is no project', () => {
    expect(bootTokens(project(null), { preset: 'fun' })).toEqual({
      preset: 'fun',
    });
    expect(bootTokens(null, undefined)).toEqual({ preset: 'crisp' });
  });

  it('ignores a legacy { config, preset } file with a warning and starts from the default preset', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(
      bootTokens(
        project({ config: { primaryColor: 'blue' }, preset: 'custom' }),
        { preset: 'fun' },
      ),
    ).toEqual({
      preset: 'crisp',
    });
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });
});
