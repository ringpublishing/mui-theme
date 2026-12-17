// Comments of a side panel: a composer on top, the cards of the open comments, the resolved ones in an accordion under a
// rule and an empty state.
//
// The Ring `Comments2` (`@ringpublishing/mui-components`) reads each slot's style from
// `theme.ringComponents.RingComments[slot]`; `theme.components.RingComments.styleOverrides` is left to the
// application and is layered on top, slot by slot.

import type { CSSObject, Theme } from '@mui/material/styles';

/** Slots of the Ring `Comments2`. */
export type RingCommentsClassKey =
    | 'root'
    | 'composer'
    | 'formActions'
    | 'list'
    | 'listItem'
    | 'item'
    | 'header'
    | 'avatar'
    | 'headerText'
    | 'details'
    | 'actions'
    | 'resolveButton'
    | 'menuButton'
    | 'text'
    | 'textToggle'
    | 'editForm'
    | 'resolvedStatus'
    | 'resolvedSection'
    | 'resolvedList'
    | 'emptyState'
    | 'deleteDialog'
    | 'deleteMenuItem'
    | 'deleteButton';

/** The state a `Comments2` slot passes to its style overrides as `ownerState`; each slot sets only what it uses. */
export interface RingCommentsOwnerState {
    /** `composer`: open into a card with Cancel and Add. */
    expanded?: boolean;
    /** `item` and `text`: a resolved comment. */
    muted?: boolean;
    /** `text`: a long comment cut to its first lines until the user shows the rest. */
    clamped?: boolean;
    /** `item`: the comment is being edited; the card is raised. */
    editing?: boolean;
    /** `item`: the card's buttons stay shown, for example while their menu is open. */
    actionsShown?: boolean;
    /** `resolveButton`: the user has resolved the comment, which is leaving the list. */
    resolving?: boolean;
    /** `resolveButton`, `menuButton` and `deleteButton`: the application is saving a change of the comment. */
    pending?: boolean;
}

export type RingCommentsSlotStyle =
    | CSSObject
    | ((props: { ownerState: RingCommentsOwnerState; theme: Theme }) => CSSObject);

/** The look of every Comments2 slot — the component's base styles, owned by the theme. */
export type RingCommentsStyles = Partial<Record<RingCommentsClassKey, RingCommentsSlotStyle>>;

/**
 * Class `Comments2` gives the box of a card's buttons (the `actions` slot). The card shows the box on hover and on
 * focus; the buttons stay in the tab order while hidden, so the keyboard shows them by focusing them.
 */
const ACTIONS_CLASS = 'ring-comments2-item-actions';

const LIST_RESET: CSSObject = { margin: 0, padding: 0, listStyle: 'none' };

/** Lines a long comment shows until the user shows the rest. */
const CLAMPED_TEXT_LINES = 6;

/** Colour of Delete. In dark mode the lighter red keeps the text readable on a raised surface. */
function deleteColor(theme: Theme): string {
    return theme.palette.mode === 'dark' ? theme.palette.error.light : theme.palette.error.main;
}

function column(theme: Theme): CSSObject {
    return { display: 'flex', flexDirection: 'column', gap: theme.getSpacing(1) };
}

function itemStyles(theme: Theme, ownerState: RingCommentsOwnerState): CSSObject {
    const actions: CSSObject = {
        opacity: ownerState.actionsShown ? 1 : 0,
        transition: theme.transitions.create('opacity', { duration: theme.transitions.duration.shortest })
    };

    return {
        ...column(theme),
        'padding': theme.getSpacing(2),
        'borderRadius': theme.getBorderRadius(3),
        // Raised while edited: a shadow in place of the outline, which keeps its width so the content does not move.
        ...(ownerState.editing && { borderColor: 'transparent', boxShadow: theme.shadows[12] }),
        [`& .${ACTIONS_CLASS}`]: actions,
        [`&:hover .${ACTIONS_CLASS}, &:focus-within .${ACTIONS_CLASS}`]: { opacity: 1 },
        // A screen without hover shows the buttons all the time.
        '@media (hover: none)': { [`& .${ACTIONS_CLASS}`]: { opacity: 1 } }
    };
}

export function buildComments2Styles(): RingCommentsStyles {
    return {
        root: ({ theme }) => ({ display: 'flex', flexDirection: 'column', gap: theme.getSpacing(2), width: '100%' }),
        // Closed, the bare field; open, a raised card around the field and its buttons, like a card being edited.
        composer: ({ ownerState, theme }) => ({
            ...column(theme),
            overflow: 'visible',
            ...(ownerState.expanded
                ? {
                    padding: theme.getSpacing(2),
                    borderRadius: theme.getBorderRadius(3),
                    borderColor: 'transparent',
                    boxShadow: theme.shadows[12]
                }
                : { padding: 0, border: 'none', borderRadius: 0, backgroundColor: 'transparent', boxShadow: 'none' })
        }),
        formActions: ({ theme }) => ({ display: 'flex', justifyContent: 'flex-end', gap: theme.getSpacing(1) }),
        // Each item carries the gap above it inside the part that collapses when the comment is resolved, so the
        // comments below move up once and do not jump. The list takes back the gap of the first one.
        list: ({ theme }) => ({ ...LIST_RESET, marginTop: `calc(-1 * ${theme.getSpacing(1)})` }),
        listItem: ({ theme }) => ({ paddingTop: theme.getSpacing(1) }),
        item: ({ ownerState, theme }) => itemStyles(theme, ownerState),
        header: ({ theme }) => ({ display: 'flex', alignItems: 'center', gap: theme.getSpacing(1) }),
        avatar: { display: 'flex', flexShrink: 0 },
        // Takes the room left by the avatar and the buttons, so a long author's name ends in an ellipsis.
        headerText: { flex: 1, minWidth: 0 },
        details: ({ theme }) => ({ color: theme.palette.text.secondary }),
        actions: { display: 'flex', flexShrink: 0, alignSelf: 'flex-start' },
        resolveButton: ({ ownerState, theme }) => ({
            ...(ownerState.pending && { color: theme.palette.action.disabled }),
            // Pressed, it stays green while the comment fades out.
            ...(ownerState.resolving && { color: theme.palette.success.main })
        }),
        menuButton: ({ ownerState, theme }) => (ownerState.pending ? { color: theme.palette.action.disabled } : {}),
        // Line breaks are kept and a long word wraps. Clamped, a long comment shows its first lines only; `Comments2`
        // offers to show the rest when the text is cut.
        text: ({ ownerState, theme }) => ({
            whiteSpace: 'pre-line',
            overflowWrap: 'anywhere',
            color: theme.palette.text.primary,
            ...(ownerState.clamped && {
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: CLAMPED_TEXT_LINES,
                overflow: 'hidden'
            })
        }),
        // A text button under the text, aligned with it.
        textToggle: { alignSelf: 'flex-start', padding: 0, minWidth: 0, minHeight: 0 },
        editForm: ({ theme }) => column(theme),
        resolvedStatus: ({ theme }) => ({
            'display': 'flex',
            'alignItems': 'center',
            'gap': theme.getSpacing(0.5),
            'color': theme.palette.text.secondary,
            // The check mark is green.
            '& > svg': { flexShrink: 0, color: theme.palette.success.main }
        }),
        // The accordion of resolved comments lies flat under a rule, without the card of `MuiAccordion`, and its header
        // and cards line up with the open cards; the header reads as `subtitle1`. Two classes outrank the accordion's
        // own rules.
        resolvedSection: ({ theme }) => ({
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
        }),
        resolvedList: ({ theme }) => ({ ...LIST_RESET, ...column(theme) }),
        emptyState: ({ theme }) => ({
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingBlock: theme.getSpacing(6),
            textAlign: 'center'
        }),
        // The dialog that confirms a deletion: its title, text and buttons with even room around them.
        deleteDialog: ({ theme }) => ({
            '& .MuiDialog-paper': {
                gap: theme.getSpacing(1),
                padding: theme.getSpacing(2),
                borderRadius: theme.getBorderRadius(3)
            },
            '& .MuiDialogTitle-root, & .MuiDialogContent-root': { padding: 0 },
            '& .MuiDialogActions-root': { padding: 0, paddingTop: theme.getSpacing(1) }
        }),
        // Delete in the menu of a comment: its label and icon are red.
        deleteMenuItem: ({ theme }) => ({ 'color': deleteColor(theme), '& svg': { color: deleteColor(theme) } }),
        // Delete of an own resolved comment.
        deleteButton: ({ ownerState, theme }) => ({
            color: ownerState.pending ? theme.palette.action.disabled : deleteColor(theme)
        })
    };
}
