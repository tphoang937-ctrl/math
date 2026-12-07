/** Đầu trình duyệt của renderer Preact (astro.config.mjs): hydrate island + useId không trùng giữa island. */
import { caiDatIdIsland } from './use-id.ts';

caiDatIdIsland();

export { default } from '@astrojs/preact/client.js';
