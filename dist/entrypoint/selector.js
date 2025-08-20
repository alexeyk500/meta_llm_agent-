"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectEntrypoint = selectEntrypoint;
const cli_1 = require("./cli");
const telegram_1 = require("./telegram");
const chatProcessor_1 = require("../ai/chatProcessor");
async function selectEntrypoint() {
    const args = process.argv.slice(2);
    const processor = new chatProcessor_1.ChatProcessor();
    await processor.init();
    if (args.includes('--cli')) {
        return new cli_1.CliEntryPoint(processor);
    }
    else if (args.includes('--telegram')) {
        return new telegram_1.TelegramEntryPoint(processor);
    }
    else {
        throw new Error('Usage: node dist/index.js --cli | --telegram');
    }
}
