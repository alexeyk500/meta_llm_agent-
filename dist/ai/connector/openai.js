"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIHelper = void 0;
const openai_1 = require("openai");
const sessionStorage_1 = require("./sessionStorage");
class OpenAIHelper {
    constructor(apiKey, models) {
        this.models = models;
        this.session = new sessionStorage_1.SessionStorage(() => ({
            messages: [
                {
                    role: 'system',
                    content: [
                        {
                            type: 'text',
                            text: 'Ты умный помошник, который управляет вызовом функций, через передачу команд моей системе',
                        },
                    ],
                },
            ],
            toolResult: {},
        }));
        this.openai = new openai_1.OpenAI({ apiKey });
    }
    async chatWithTools(sessionId, message, tools) {
        const session = this.session.get(sessionId);
        // Преобразуем описание инструментов в формат OpenAI
        const openaiTools = tools.map((tool) => ({
            type: 'function',
            function: {
                name: tool.name,
                description: tool.description,
                parameters: tool.inputSchema,
            },
        }));
        // Добавляем сообщение пользователя с запросом в сессию
        session.messages.push({
            role: 'user',
            content: [
                {
                    type: 'text',
                    text: message,
                },
            ],
        });
        // отпраляем запрос в OpenAi
        console.log('session.messages', session.messages);
        const response = await this.openai.chat.completions.create({
            model: this.models.tools,
            messages: session.messages,
            tools: openaiTools,
            tool_choice: 'auto',
        });
        // Разбираем ответ OpenAi
        const toolCalls = response.choices[0].message.tool_calls || [];
        session.messages.push(response.choices[0].message);
        return {
            message: response.choices[0].message.content ?? '',
            toolCalls: toolCalls.map((tc) => ({
                id: tc.id,
                name: tc.function.name,
                arguments: JSON.parse(tc.function.arguments || '{}'),
            })),
        };
    }
    async resetSession(sessionId) {
        console.log(sessionId);
        throw new Error('method not implemented');
    }
    async simpleChat(sessionId, message) {
        console.log(sessionId, message);
        throw new Error('method not implemented');
    }
    async storeToolResult(sessionId, result) {
        console.log(sessionId, result);
        throw new Error('method not implemented');
    }
}
exports.OpenAIHelper = OpenAIHelper;
