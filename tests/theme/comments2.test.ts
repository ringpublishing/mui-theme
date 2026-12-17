import { createTheme, type CSSObject, type Theme } from '@mui/material/styles';
import { describe, expect, it } from 'vitest';
import { getTheme } from '../../src/theme/theme';
import type { RingCommentsClassKey, RingCommentsOwnerState } from '../../src/theme/config/next/comments2';

const SLOTS: RingCommentsClassKey[] = [
    'root',
    'composer',
    'formActions',
    'list',
    'listItem',
    'item',
    'header',
    'avatar',
    'headerText',
    'details',
    'actions',
    'resolveButton',
    'menuButton',
    'text',
    'textToggle',
    'editForm',
    'resolvedStatus',
    'resolvedSection',
    'resolvedList',
    'emptyState',
    'deleteDialog',
    'deleteMenuItem',
    'deleteButton'
];

const ACTIONS = '& .ring-comments2-item-actions';

const slot = (theme: Theme, key: RingCommentsClassKey, ownerState: RingCommentsOwnerState = {}): CSSObject => {
    const style = theme.ringComponents.RingComments?.[key];

    return (typeof style === 'function'
        ? (style as (props: object) => CSSObject)({ ownerState, theme })
        : style) as CSSObject;
};

describe('theme.ringComponents.RingComments', () => {
    it.each(['light', 'dark'] as const)('styles every slot of Comments2 in next (%s)', (mode) => {
        const theme = getTheme(mode, { version: 'next' });

        for (const key of SLOTS) {
            expect(slot(theme, key), key).toBeTypeOf('object');
        }
    });

    it('is not drawn in reference', () => {
        expect(getTheme('light', { version: 'reference' }).ringComponents.RingComments).toBeUndefined();
    });

    it('leaves components.RingComments to the application', () => {
        expect(getTheme('light', { version: 'next' }).components?.RingComments).toBeUndefined();
    });

    it('keeps the base styles when an application sets styleOverrides for a slot', () => {
        const theme = createTheme(getTheme('light', { version: 'next' }), {
            components: { RingComments: { styleOverrides: { item: { padding: 24 } } } }
        });

        expect(slot(theme, 'item')).toMatchObject({ padding: '16px' });
        expect(theme.components?.RingComments?.styleOverrides?.item).toEqual({ padding: 24 });
    });

    it('spaces the composer, the list and the resolved section 16px apart', () => {
        const theme = getTheme('light', { version: 'next' });

        expect(slot(theme, 'root')).toMatchObject({ display: 'flex', flexDirection: 'column', gap: '16px' });
    });

    it('draws the closed composer as the bare field and the open one as a raised card', () => {
        const theme = getTheme('light', { version: 'next' });

        expect(slot(theme, 'composer')).toMatchObject({
            padding: 0,
            border: 'none',
            backgroundColor: 'transparent',
            boxShadow: 'none'
        });
        expect(slot(theme, 'composer', { expanded: true })).toMatchObject({
            padding: '16px',
            borderRadius: '12px',
            borderColor: 'transparent',
            boxShadow: theme.shadows[12],
            gap: '8px'
        });
    });

    it('rounds a card by 12px with 16px inside, and raises it on a shadow while it is edited', () => {
        const theme = getTheme('light', { version: 'next' });

        expect(slot(theme, 'item')).toMatchObject({ padding: '16px', borderRadius: '12px' });
        expect(slot(theme, 'item').boxShadow).toBeUndefined();
        expect(slot(theme, 'item', { editing: true })).toMatchObject({
            borderColor: 'transparent',
            boxShadow: theme.shadows[12]
        });
    });

    it('puts the 8px gap between cards inside each item and takes back the first one', () => {
        const theme = getTheme('light', { version: 'next' });

        expect(slot(theme, 'list')).toMatchObject({ listStyle: 'none', margin: 0, marginTop: 'calc(-1 * 8px)' });
        expect(slot(theme, 'listItem')).toEqual({ paddingTop: '8px' });
    });

    it('shows the buttons of a card on hover, on focus, without hover, and while they are kept shown', () => {
        const theme = getTheme('light', { version: 'next' });
        const item = slot(theme, 'item');

        expect(item[ACTIONS]).toMatchObject({ opacity: 0 });
        expect(item['&:hover .ring-comments2-item-actions, &:focus-within .ring-comments2-item-actions']).toEqual({
            opacity: 1
        });
        expect(item['@media (hover: none)']).toEqual({ [ACTIONS]: { opacity: 1 } });
        expect(slot(theme, 'item', { actionsShown: true })[ACTIONS]).toMatchObject({ opacity: 1 });
    });

    it('draws a resolved comment like an open one', () => {
        const theme = getTheme('light', { version: 'next' });

        expect(slot(theme, 'item', { muted: true }).backgroundColor).toBeUndefined();

        for (const ownerState of [{}, { muted: true }]) {
            expect(slot(theme, 'text', ownerState)).toMatchObject({
                whiteSpace: 'pre-line',
                overflowWrap: 'anywhere',
                color: theme.palette.text.primary
            });
        }
    });

    it('cuts a clamped comment to its first 6 lines', () => {
        const theme = getTheme('light', { version: 'next' });

        expect(slot(theme, 'text')).not.toHaveProperty('WebkitLineClamp');
        expect(slot(theme, 'text', { clamped: true })).toMatchObject({
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: 6,
            overflow: 'hidden'
        });
    });

    it('rounds the delete dialog by 12px and puts 16px around its content', () => {
        const theme = getTheme('light', { version: 'next' });

        expect(slot(theme, 'deleteDialog')).toEqual({
            '& .MuiDialog-paper': { gap: '8px', padding: '16px', borderRadius: '12px' },
            '& .MuiDialogTitle-root, & .MuiDialogContent-root': { padding: 0 },
            '& .MuiDialogActions-root': { padding: 0, paddingTop: '8px' }
        });
    });

    it('lays the accordion of resolved comments flat under a rule, in line with the open cards, with a subtitle1 header', () => {
        const theme = getTheme('light', { version: 'next' });

        expect(slot(theme, 'resolvedSection')).toEqual({
            '& > .MuiAccordion-root.MuiPaper-root': {
                'backgroundColor': 'transparent',
                'boxShadow': 'none',
                'border': 0,
                'borderTop': `1px solid ${theme.palette.divider}`,
                'borderRadius': 0,
                '& .MuiAccordionSummary-root': { paddingLeft: 0, paddingRight: 0 },
                '& .MuiAccordionSummary-content > .MuiTypography-root': theme.typography.subtitle1,
                '& .MuiAccordionDetails-root': { padding: 0 }
            }
        });
        expect(slot(theme, 'resolvedList')).not.toHaveProperty('paddingTop');
    });

    it('turns Resolve green while the comment leaves, and greys out the buttons of a pending comment', () => {
        const theme = getTheme('light', { version: 'next' });

        expect(slot(theme, 'resolveButton')).toEqual({});
        expect(slot(theme, 'resolveButton', { pending: true })).toEqual({ color: theme.palette.action.disabled });
        expect(slot(theme, 'resolveButton', { pending: true, resolving: true })).toEqual({
            color: theme.palette.success.main
        });
        expect(slot(theme, 'menuButton')).toEqual({});
        expect(slot(theme, 'menuButton', { pending: true })).toEqual({ color: theme.palette.action.disabled });
    });

    it.each([
        ['main', 'light'],
        ['light', 'dark']
    ] as const)('draws Delete in the menu and on a resolved comment in error.%s in %s mode', (shade, mode) => {
        const theme = getTheme(mode, { version: 'next' });
        const red = theme.palette.error[shade];

        expect(slot(theme, 'deleteMenuItem')).toEqual({ 'color': red, '& svg': { color: red } });
        expect(slot(theme, 'deleteButton')).toEqual({ color: red });
        expect(slot(theme, 'deleteButton', { pending: true })).toEqual({ color: theme.palette.action.disabled });
    });

    it('draws the date and the resolved status in the secondary colour, the empty-state text in the primary', () => {
        const theme = getTheme('dark', { version: 'next' });

        for (const key of ['details', 'resolvedStatus'] as const) {
            expect(slot(theme, key), key).toMatchObject({ color: theme.palette.text.secondary });
        }

        expect(slot(theme, 'emptyState')).toMatchObject({ paddingBlock: '48px' });
    });
});
