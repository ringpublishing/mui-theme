import { Theme } from '@mui/material';
import { describe, expect, it } from 'vitest';
import { getTheme } from '../../src';

// `:where` keeps the rule as strong as MUI's own, so an application can still move the action bar with `sx`.
const ACTION_BAR_WITHOUT_TOOLBAR_OR_SHORTCUTS
    = '&:where(:not(:has(> .MuiPickersLayout-toolbar, > .MuiPickersLayout-shortcuts))) > .MuiPickersLayout-actionBar';

type Styles = Record<string, unknown>;
type StyleOverride = Styles | ((props: { theme: Theme }) => Styles);

const resolve = (override: unknown, theme: Theme): Styles => {
    const style = override as StyleOverride;

    return typeof style === 'function' ? style({ theme }) : style;
};

// jsdom has no layout, so the popup widths are measured in a browser; these pin the rules.
describe('time clock in the picker popup', () => {
    it.each(['light', 'dark'] as const)('keeps the action bar out of the empty first grid column without a toolbar or shortcuts (%s)', (mode) => {
        const theme = getTheme(mode, { version: 'next' });
        const root = resolve(theme.components?.MuiPickersLayout?.styleOverrides?.root, theme);

        expect(root).toEqual({ [ACTION_BAR_WITHOUT_TOOLBAR_OR_SHORTCUTS]: { gridColumn: '2 / 4' } });
    });

    it.each(['light', 'dark'] as const)('stretches the columns, centres the items and keeps a gutter for the scrollbar (%s)', (mode) => {
        const theme = getTheme(mode, { version: 'next' });
        const overrides = theme.components?.MuiMultiSectionDigitalClockSection?.styleOverrides;

        expect(resolve(overrides?.root, theme)).toEqual({
            flexGrow: 1,
            width: 'auto',
            paddingInline: theme.getSpacing(0.5),
            scrollbarGutter: 'stable'
        });
        expect(resolve(overrides?.item, theme)).toEqual({ marginInline: 'auto' });
    });
});
