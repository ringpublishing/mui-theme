import { createTheme, Theme } from '@mui/material';
import { describe, expect, it } from 'vitest';
import { getTheme } from '../../src';

type Styles = Record<string, unknown>;

const iconStyles = (theme: Theme): unknown => {
    const root = theme.components?.MuiPickersInputBase?.styleOverrides?.root as (props: { theme: Theme }) => Styles;

    return root({ theme })['& .MuiIconButton-root.Mui-disabled, &.Mui-disabled .MuiIconButton-root'];
};

// A disabled picker field is dimmed by its colour alone, as a disabled input is.
describe('disabled picker field', () => {
    it.each(['light', 'dark'] as const)('takes the disabled text colour without an opacity on top (%s)', (mode) => {
        const theme = getTheme(mode, { version: 'next' });
        const root = theme.components?.MuiPickersInputBase?.styleOverrides?.root as (props: { theme: Theme }) => Styles;

        expect(root({ theme })['&.Mui-disabled']).toEqual({ color: theme.palette.text.disabled });
    });

    // A translucent stroke darkens where the icon's paths cross, so the opacity goes on the whole SVG instead; the
    // colour is the one of a disabled Autocomplete icon. The button keeps the translucent colour for a content that is
    // not an SVG, and the SVG sets its own colour over MUI X versions that colour everything in a disabled field.
    it.each([
        ['light', 'rgb(71, 85, 105)', 0.38],
        ['dark', 'rgb(248, 250, 252)', 0.38]
    ] as const)('dims the icon as one layer, by an opacity on the SVG (%s)', (mode, color, opacity) => {
        const theme = getTheme(mode, { version: 'next' });

        expect(iconStyles(theme)).toEqual({ 'color': theme.palette.action.disabled, '& svg': { color, opacity } });
    });

    it.each([
        ['hsla(215, 19%, 35%, 0.38)', { 'color': 'hsla(215, 19%, 35%, 0.38)', '& svg': { color: 'rgb(72, 86, 106)', opacity: 0.38 } }],
        ['hsl(215, 19%, 35%)', { 'color': 'hsl(215, 19%, 35%)', '& svg': { color: 'rgb(72, 86, 106)', opacity: 1 } }],
        ['gray', { color: 'gray' }],
        ['var(--disabled)', { color: 'var(--disabled)' }],
        ['rgba(71, 85, 105, 38%)', { color: 'rgba(71, 85, 105, 38%)' }],
        ['rgb(71 85 105 / 0.38)', { color: 'rgb(71 85 105 / 0.38)' }],
        ['rgb(50%, 50%, 50%)', { color: 'rgb(50%, 50%, 50%)' }],
        ['rgba(71, 85, 105, -1)', { color: 'rgba(71, 85, 105, -1)' }]
    ])('takes a disabled colour given as %s', (disabled, expected) => {
        const theme = createTheme(getTheme('light', { version: 'next' }), { palette: { action: { disabled } } });

        expect(iconStyles(theme)).toEqual(expected);
    });
});
