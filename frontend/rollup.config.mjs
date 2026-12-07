import resolve from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import typescript from "@rollup/plugin-typescript";
import { readFileSync } from "node:fs";

const { version } = JSON.parse(
  readFileSync(new URL("../custom_components/tv_planner/manifest.json", import.meta.url), "utf8"),
);

/** Put the integration version into the bundle (see CARD_VERSION). */
const cardVersion = {
  name: "card-version",
  transform(code) {
    return code.includes("__CARD_VERSION__") ? code.replaceAll("__CARD_VERSION__", version) : null;
  },
};

export default {
  input: "src/index.ts",
  output: {
    file: "../custom_components/tv_planner/frontend/tv-planner-cards.js",
    format: "es",
    inlineDynamicImports: true,
  },
  plugins: [
    cardVersion,
    resolve(),
    typescript(),
    terser({ format: { comments: false } }),
  ],
};
