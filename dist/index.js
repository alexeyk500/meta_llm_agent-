"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const selector_1 = require("./entrypoint/selector");
require("dotenv/config");
(0, selector_1.selectEntrypoint)().then((entryPoint) => {
    entryPoint.run();
});
