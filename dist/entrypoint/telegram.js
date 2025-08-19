"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramEntryPoint = void 0;
class TelegramEntryPoint {
    constructor(processor) {
        this.processor = processor;
    }
    async run() {
        console.log('telegram start');
    }
}
exports.TelegramEntryPoint = TelegramEntryPoint;
