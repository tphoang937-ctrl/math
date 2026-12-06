/**
 * Tích hợp Preact cho astro.config.mjs: đúng @astrojs/preact, chỉ thay hai đầu renderer bằng
 * src/lib/island/may-chu.ts và trinh-duyet.ts (useId không trùng giữa các island, xem use-id.ts).
 */
import type { AstroIntegration } from 'astro';
import preact from '@astrojs/preact';

type Setup = NonNullable<AstroIntegration['hooks']['astro:config:setup']>;
type Renderer = Parameters<Parameters<Setup>[0]['addRenderer']>[0];

export const DAU_RENDERER = {
  server: new URL('./may-chu.ts', import.meta.url),
  client: new URL('./trinh-duyet.ts', import.meta.url),
  clientDev: new URL('./trinh-duyet-dev.ts', import.meta.url),
};

export default function preactIsland(opts?: Parameters<typeof preact>[0]): AstroIntegration {
  const goc = preact(opts);
  const setup = goc.hooks['astro:config:setup'];
  return {
    ...goc,
    hooks: {
      ...goc.hooks,
      'astro:config:setup': (p) =>
        setup?.({
          ...p,
          addRenderer: (r: Renderer) =>
            p.addRenderer({
              ...r,
              serverEntrypoint: DAU_RENDERER.server,
              clientEntrypoint: p.command === 'dev' ? DAU_RENDERER.clientDev : DAU_RENDERER.client,
            }),
        }),
    },
  };
}
