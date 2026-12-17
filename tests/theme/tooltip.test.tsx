import { ThemeProvider, Tooltip } from '@mui/material';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getTheme } from '../../src';

const VERSIONS = ['next', 'reference'] as const;

const advance = (ms: number): void => {
    act(() => {
        vi.advanceTimersByTime(ms);
    });
};

const renderAnchors = (version: (typeof VERSIONS)[number]): void => {
    render(
        <ThemeProvider theme={getTheme('light', { version })}>
            <Tooltip title="First tooltip">
                <button type="button">First</button>
            </Tooltip>
            <Tooltip title="Second tooltip">
                <button type="button">Second</button>
            </Tooltip>
        </ThemeProvider>
    );
};

describe('Tooltip delay', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        // MUI remembers across renders that a tooltip was open until 800 ms after it closes, and uses `enterNextDelay`.
        fireEvent.mouseLeave(screen.getByRole('button', { name: /First/ }));
        fireEvent.mouseLeave(screen.getByRole('button', { name: /Second/ }));
        advance(1000);
        cleanup();
        vi.useRealTimers();
    });

    it.each(VERSIONS)('%s: opens 500 ms after the pointer rests on the anchor, not sooner', (version) => {
        renderAnchors(version);

        fireEvent.mouseOver(screen.getByText('First'));
        advance(499);
        expect(screen.queryByText('First tooltip')).toBeNull();

        advance(1);
        expect(screen.getByText('First tooltip')).toBeTruthy();
    });

    it.each(VERSIONS)('%s: waits the same 500 ms right after another tooltip closed', (version) => {
        renderAnchors(version);

        fireEvent.mouseOver(screen.getByText('First'));
        advance(500);
        expect(screen.getByText('First tooltip')).toBeTruthy();

        fireEvent.mouseLeave(screen.getByText('First'));
        fireEvent.mouseOver(screen.getByText('Second'));
        advance(499);
        expect(screen.queryByText('Second tooltip')).toBeNull();

        advance(1);
        expect(screen.getByText('Second tooltip')).toBeTruthy();
    });

    it.each(VERSIONS)('%s: opens 800 ms after a touch that holds the anchor, as with the delays of MUI', (version) => {
        renderAnchors(version);

        // MUI waits `enterTouchDelay`, then `enterDelay`.
        fireEvent.touchStart(screen.getByText('First'));
        advance(300);
        advance(499);
        expect(screen.queryByText('First tooltip')).toBeNull();

        advance(1);
        expect(screen.getByText('First tooltip')).toBeTruthy();
    });
});
