"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIHelper = void 0;
const openai_1 = require("openai");
const sessionStorage_1 = require("./sessionStorage");
class OpenAIHelper {
    constructor(apiKey, models, systemPrompt) {
        this.models = models;
        this.systemPrompt = systemPrompt;
        this.session = new sessionStorage_1.SessionStorage(() => ({
            // messages: [
            //   {
            //     role: 'system',
            //     content: [
            //       {
            //         type: 'text',
            //         text: 'Ты умный помошник, который управляет вызовом функций, через передачу команд моей системе',
            //       },
            //     ],
            //   },
            // ],
            messages: this.systemPrompt
                ? [
                    {
                        role: 'system',
                        content: [
                            {
                                type: 'text',
                                text: this.systemPrompt,
                            },
                        ],
                    },
                ]
                : [],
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
        // console.log('session.messages', JSON.stringify(session.messages));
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
        this.session.reset(sessionId);
    }
    async simpleChat(sessionId, message) {
        const session = this.session.get(sessionId);
        session.messages.push({
            role: 'user',
            content: [
                {
                    type: 'text',
                    text: message,
                },
            ],
        });
        const response = await this.openai.chat.completions.create({
            model: this.models.talk,
            messages: session.messages,
        });
        return response.choices[0].message.content ?? '';
    }
    async storeToolResult(sessionId, result) {
        if (!result.request.id) {
            console.warn('Tool call result does not have an id. This is likely a bug.', result);
            return;
        }
        this.session.get(sessionId).messages.push({
            role: 'tool',
            tool_call_id: result.request.id,
            content: result.content,
        });
        if (result.structuredContent) {
            this.session.get(sessionId).toolResult[result.request.id] =
                result.structuredContent;
        }
    }
}
exports.OpenAIHelper = OpenAIHelper;
