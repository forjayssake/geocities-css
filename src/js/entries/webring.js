// Standalone build of one feature: dist/js/webring.js
import { autorun } from "../core.js";
import { init } from "../webring.js";

export * from "../webring.js";
autorun(init);
