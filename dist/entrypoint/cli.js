"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CliEntryPoint = void 0;
const process_1 = require("process");
const promises_1 = __importDefault(require("readline/promises"));
class CliEntryPoint {
    constructor(processor) {
        this.processor = processor;
    }
    async run() {
        const SESSION_ID = 'cli-session';
        console.log('CLI mode started');
        // Здесь будет логика CLI
        const rl = promises_1.default.createInterface({ input: process_1.stdin, output: process_1.stdout });
        while (true) {
            const query = await rl.question('\n🗣 Ваш запрос:   ');
            if (query.trim().toLowerCase() === 'exit') {
                console.log('👋 До свидания!');
                rl.close();
                // process.exit(0);
                break;
            }
            const start = Date.now();
            console.log('🤖 Думаю...');
            const response = await this.processor.processMessage(SESSION_ID, query);
            const end = Date.now();
            const durationSec = ((end - start) / 1000).toFixed(2);
            console.log(`\n🤖 AI (${durationSec} сек):`);
            // console.log(`\n🤖 AI (${durationSec} сек):\n${response.message}`);
            if (response.tools.length > 0) {
                console.log(`🛠️  Использованные инструменты:`);
                response.tools.forEach((tool, i) => {
                    console.log(`  ${i + 1}. ${tool.name} ${JSON.stringify(tool.arguments)}`);
                });
            }
        }
        return;
    }
}
exports.CliEntryPoint = CliEntryPoint;
