import settings from '#lib/server/settings.js';
import { error, redirect, type Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import {
    addSession,
    canRevealAuthToken,
    checkSession,
    clearTokenReveal,
    TOKEN_REVEAL_COOKIE,
} from '#lib/server/sessions.js';

export const load = (async ({ cookies, setHeaders }) => {
    
    const session = cookies.get('akauSession');
    if (checkSession(session || '')) redirect(303, '/');

    const isFirstBoot = settings.isFirstBoot;
    const revealCookie = cookies.get(TOKEN_REVEAL_COOKIE);
    const canReveal = isFirstBoot || canRevealAuthToken(revealCookie);
    if (revealCookie && !canReveal) {
        cookies.delete(TOKEN_REVEAL_COOKIE, { path: '/login' });
    }

    const authToken = settings.all().authToken;
    if (!authToken) error(500, 'Configuration error');

    if (canReveal) {
        setHeaders({ 'Cache-Control': 'no-store' });
    }

    return {
        authToken: canReveal ? authToken : null
    }

}) satisfies PageServerLoad;

export const actions = {

    default: async ({ request, cookies }) => {

        const data = await request.formData();
        const password = data.get('password') ?? '';
        if (typeof password !== 'string' || !settings.compareAgainstAuthToken(password)) {
            return { error: 'Invalid login token' };
        }

        const sessionId = addSession();
        cookies.set('akauSession', sessionId, {
            path: '/',
            maxAge: 60 * 60 * 24 * 7,
            secure: process.env.ORIGIN?.startsWith('https') ?? false,
        });

        clearTokenReveal();
        cookies.delete(TOKEN_REVEAL_COOKIE, { path: '/login' });
        settings.completeFirstBoot();

        redirect(303, '/');

    },

} satisfies Actions;
