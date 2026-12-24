// Standalone build of one feature: dist/js/typewriter.js
import { autorun } from "../core.js";
import { init } from "../typewriter.js";

export * from "../typewriter.js";
autorun(init);
