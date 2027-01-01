import { Temporal } from '@js-temporal/polyfill';
import { randomBytes, timingSafeEqual } from 'node:crypto';

const sessions = new Map<string, { expires: Temporal.Instant }>();
const A_WEEK = Temporal.Duration.from({ hours: 7 * 24 });

export const TOKEN_REVEAL_COOKIE = 'akauTokenReveal';
export const TOKEN_REVEAL_TTL_SECONDS = 5 * 60;
const TOKEN_REVEAL_TTL = Temporal.Duration.from({ seconds: TOKEN_REVEAL_TTL_SECONDS });

let pendingTokenReveal: { nonce: string; expires: Temporal.Instant } | null = null;

export function checkSession(id: string) {

    const session = sessions.get(id);
    if (!session) return false;

    if (Temporal.Instant.compare(session.expires, Temporal.Now.instant()) < 0) {
        sessions.delete(id);
        return false;
    }

    session.expires = Temporal.Now.instant().add(A_WEEK);
    return true;

}

export function addSession() {
    const id = randomBytes(32).toString('base64url');
    sessions.set(id, { expires: Temporal.Now.instant().add(A_WEEK) });
    return id;
}

export function removeSession(id: string) {
    sessions.delete(id);
}

export function removeAllSessions() {
    sessions.clear();
}

export function createTokenReveal(now: Temporal.Instant = Temporal.Now.instant()): string {
    const nonce = randomBytes(32).toString('base64url');
    pendingTokenReveal = {
        nonce,
        expires: now.add(TOKEN_REVEAL_TTL),
    };
    return nonce;
}

export function canRevealAuthToken(
    candidate: string | undefined,
    now: Temporal.Instant = Temporal.Now.instant(),
): boolean {
    if (!candidate || !pendingTokenReveal) return false;

    if (Temporal.Instant.compare(pendingTokenReveal.expires, now) <= 0) {
        pendingTokenReveal = null;
        return false;
    }

    const expectedBuf = Buffer.from(pendingTokenReveal.nonce, 'utf8');
    const candidateBuf = Buffer.from(candidate, 'utf8');
    if (expectedBuf.length !== candidateBuf.length) return false;

    return timingSafeEqual(expectedBuf, candidateBuf);
}

export function clearTokenReveal() {
    pendingTokenReveal = null;
}