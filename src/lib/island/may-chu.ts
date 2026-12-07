/** Đầu SSR của renderer Preact (astro.config.mjs): renderer của Astro + useId không trùng giữa island. */
import { caiDatIdIsland } from './use-id.ts';

caiDatIdIsland();

export { default } from '@astrojs/preact/server.js';
