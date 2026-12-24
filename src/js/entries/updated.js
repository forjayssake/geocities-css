// Standalone build of one feature: dist/js/updated.js
import { autorun } from "../core.js";
import { init } from "../updated.js";

export * from "../updated.js";
autorun(init);
