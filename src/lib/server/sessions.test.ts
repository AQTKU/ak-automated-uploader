import { afterEach, describe, expect, test } from 'bun:test';
import { Temporal } from '@js-temporal/polyfill';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
    addSession,
    canRevealAuthToken,
    checkSession,
    clearTokenReveal,
    createTokenReveal,
    removeAllSessions,
    TOKEN_REVEAL_TTL_SECONDS,
} from './sessions';

describe('post-reset token reveal scoping', () => {
    afterEach(() => {
        clearTokenReveal();
        removeAllSessions();
    });

    test('only the holder of the active reveal nonce may view the rotated token', () => {
        const t0 = Temporal.Instant.from('2026-12-30T00:00:00Z');
        const nonce = createTokenReveal(t0);

        expect(canRevealAuthToken(nonce, t0.add({ seconds: 10 }))).toBe(true);
        expect(canRevealAuthToken(undefined, t0.add({ seconds: 10 }))).toBe(false);
        expect(canRevealAuthToken('', t0.add({ seconds: 10 }))).toBe(false);
        expect(canRevealAuthToken('wrong-nonce', t0.add({ seconds: 10 }))).toBe(false);
        expect(canRevealAuthToken('a'.repeat(nonce.length), t0.add({ seconds: 10 }))).toBe(false);
    });

    test('reveal nonce expires deterministically after TTL and clears state', () => {
        const t0 = Temporal.Instant.from('2026-12-30T00:00:00Z');
        const nonce = createTokenReveal(t0);

        expect(canRevealAuthToken(nonce, t0.add({ seconds: TOKEN_REVEAL_TTL_SECONDS - 1 }))).toBe(true);
        expect(canRevealAuthToken(nonce, t0.add({ seconds: TOKEN_REVEAL_TTL_SECONDS }))).toBe(false);
        // Once expired and cleared, even an earlier timestamp cannot reuse the nonce.
        expect(canRevealAuthToken(nonce, t0)).toBe(false);
    });

    test('clearTokenReveal and repeated resets invalidate prior nonces', () => {
        const t0 = Temporal.Instant.from('2026-12-30T00:00:00Z');
        const first = createTokenReveal(t0);
        const second = createTokenReveal(t0.add({ seconds: 5 }));

        expect(canRevealAuthToken(first, t0.add({ seconds: 10 }))).toBe(false);
        expect(canRevealAuthToken(second, t0.add({ seconds: 10 }))).toBe(true);

        clearTokenReveal();
        expect(canRevealAuthToken(second, t0.add({ seconds: 10 }))).toBe(false);
    });

    test('removeAllSessions invalidates existing sessions on reset', () => {
        const s1 = addSession();
        const s2 = addSession();
        expect(checkSession(s1)).toBe(true);
        expect(checkSession(s2)).toBe(true);

        removeAllSessions();
        expect(checkSession(s1)).toBe(false);
        expect(checkSession(s2)).toBe(false);
    });

    test('settings.unsetAuthToken rotates token without re-enabling global first-boot mode', async () => {
        const tempAppData = mkdtempSync(join(tmpdir(), 'akau-settings-test-'));
        const prevAppData = process.env.APPDATA;
        process.env.APPDATA = tempAppData;
        try {
            const { default: settings } = await import('./settings');
            await settings.load(false);
            expect(settings.isFirstBoot).toBe(true);
            const firstToken = settings.all().authToken!;
            expect(firstToken.length).toBeGreaterThan(10);

            settings.completeFirstBoot();
            expect(settings.isFirstBoot).toBe(false);

            await settings.unsetAuthToken();
            const rotatedToken = settings.all().authToken!;
            expect(rotatedToken).not.toBe(firstToken);
            expect(settings.isFirstBoot).toBe(false);
            expect(settings.compareAgainstAuthToken(firstToken)).toBe(false);
            expect(settings.compareAgainstAuthToken(rotatedToken)).toBe(true);
        } finally {
            if (prevAppData === undefined) {
                delete process.env.APPDATA;
            } else {
                process.env.APPDATA = prevAppData;
            }
            rmSync(tempAppData, { recursive: true, force: true });
        }
    });
});
