"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatProcessor = void 0;
const openai_1 = require("./connector/openai");
const index_js_1 = require("@modelcontextprotocol/sdk/client/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/client/stdio.js");
class ChatProcessor {
    constructor() {
        this.tools = [];
        const openaiApiKey = process.env.OPENAI_API_KEY || '';
        const tools = process.env.OPENAI_MODEL_TOOLS || 'gpt-4.1-mini';
        const talk = process.env.OPENAI_MODEL_TALK || 'gpt-4.1-nano';
        this.ai = new openai_1.OpenAIHelper(openaiApiKey, {
            tools,
            talk,
        });
        this.mcp = new index_js_1.Client({ name: 'mcp-client-cli', version: '1.0.0' });
        this.transport = new stdio_js_1.StdioClientTransport({ command: 'node dist/mcp/index.js' });
    }
    async init() {
        this.mcp.connect(this.transport);
        this.tools = (await this.mcp.listTools()).tools;
    }
    async processMessage(sessionId, message) {
        console.log('tools', this.tools);
        const result = await this.ai.chatWithTools('sessionCli', 'Создай пользователя Иван 2013 года рождения', [
            {
                name: 'use_create',
                description: 'Создает нового пользователя',
                inputSchema: {
                    "type": "object",
                    "properties": {
                        "name": {
                            "type": "string",
                            "description": "Имя пользователя, например Виктор"
                        },
                        "birthYear": {
                            "type": "integer",
                            "description": "Год рождения пользователя, например 1995"
                        }
                    }
                },
            },
        ]);
        console.log(JSON.stringify(result));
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
