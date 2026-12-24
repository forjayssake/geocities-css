// The full add-on: dist/geocities.js
import { autorun } from "../core.js";
import { init } from "../geocities.js";

export * from "../geocities.js";
autorun(init);
