"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatProcessor = void 0;
class ChatProcessor {
    async processMessage(sessionId, message) {
        return {
            message: `Echo: ${sessionId} ${message}`,
            tools: [
                {
                    name: 'awesome_tool',
                    arguments: [
                        {
                            test: true,
                        },
                    ],
                },
            ],
        };
    }
}
exports.ChatProcessor = ChatProcessor;
