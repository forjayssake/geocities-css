// Standalone build of one feature: dist/js/counter.js
import { autorun } from "../core.js";
import { init } from "../counter.js";

export * from "../counter.js";
autorun(init);
