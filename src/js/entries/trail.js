// Standalone build of one feature: dist/js/trail.js
import { autorun } from "../core.js";
import { init } from "../trail.js";

export * from "../trail.js";
autorun(init);
