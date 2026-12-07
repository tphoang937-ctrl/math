/**
 * Tích hợp Preact cho astro.config.mjs: đúng @astrojs/preact, chỉ thay hai đầu renderer bằng
 * src/lib/island/may-chu.ts và trinh-duyet.ts (useId không trùng giữa các island, xem use-id.ts).
 */
import type { AstroIntegration } from 'astro';
import preact from '@astrojs/preact';
import { fileURLToPath } from 'node:url';

type Setup = NonNullable<AstroIntegration['hooks']['astro:config:setup']>;
type Renderer = Parameters<Parameters<Setup>[0]['addRenderer']>[0];

// Chuỗi đường dẫn tuyệt đối, không phải URL: Astro chỉ đưa clientEntrypoint dạng chuỗi vào bản build
// trình duyệt (truyền URL thì build lỗi "Cannot find the built path").
const duongDan = (f: string) => fileURLToPath(new URL(f, import.meta.url));
export const DAU_RENDERER = {
  server: duongDan('./may-chu.ts'),
  client: duongDan('./trinh-duyet.ts'),
  clientDev: duongDan('./trinh-duyet-dev.ts'),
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
