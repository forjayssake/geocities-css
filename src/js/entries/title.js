// Standalone build of one feature: dist/js/title.js
import { autorun } from "../core.js";
import { init } from "../title.js";

export * from "../title.js";
autorun(init);
