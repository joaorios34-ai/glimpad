import type { Config } from "@react-router/dev/config";

// Site estático: cada rota sai pronta em HTML no build, sem servidor rodando.
export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    return getStaticPaths();
  },
} satisfies Config;
