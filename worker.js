import { choose } from "./ai.js";
self.onmessage = ({ data }) => postMessage(choose(data));
