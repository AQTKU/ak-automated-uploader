// See https://svelte.dev/docs/kit/types#app.d.ts

import type { Settings } from '#lib/server/settings.js';
import type { DndEvent } from 'svelte-dnd-action';

// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			settings: Settings,
			timeZone: string,
			locale?: string,
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

declare module 'svelte/elements' {
	interface HTMLAttributes<T> {
		onconsider?(event: CustomEvent<DndEvent>): void;
		onfinalize?(event: CustomEvent<DndEvent>): void;
	}
}

export {};
