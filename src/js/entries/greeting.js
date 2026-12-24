// Standalone build of one feature: dist/js/greeting.js
import { autorun } from "../core.js";
import { init } from "../greeting.js";

export * from "../greeting.js";
autorun(init);
