"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatProcessor = void 0;
const openai_1 = require("./connector/openai");
const index_js_1 = require("@modelcontextprotocol/sdk/client/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/client/stdio.js");
const systemPrompt = 'Ты умный помошник, который работает с базой данных подключений портала технических метаданных.' +
    'Твоя задача выполнять задания от пользователя только инструментами которые тебе доступны среди функций.' +
    'Если среди доступных функций нет инструментов для выполнения задания то проинформируй об этом его' +
    'Если тебе не достаточно данных для выполнения задания, то спрашивай пользователя о днедостающих данных и он тебе их предоставит.' +
    'Никаких данных сам не придумывай, а спрашивай их у пользователя пока он их тебе не отправит.' +
    'Когда тебе приходит результат выполнения функции покажи его пользователю как есть, никак не преобразуй его. +' +
    'Форматируй и преобразовывай результат выполнения функции, только если тебя явно об этом попросили.';
class ChatProcessor {
    constructor() {
        this.tools = [];
        const openaiApiKey = process.env.OPENAI_API_KEY || '';
        const tools = process.env.OPENAI_MODEL_TOOLS || 'gpt-4.1-mini';
        const talk = process.env.OPENAI_MODEL_TALK || 'gpt-4.1-nano';
        this.ai = new openai_1.OpenAIHelper(openaiApiKey, {
            tools,
            talk,
        }, systemPrompt);
        this.mcp = new index_js_1.Client({ name: 'mcp-client-cli', version: '1.0.0' });
        this.transport = new stdio_js_1.StdioClientTransport({
            command: 'node',
            args: ['dist/mcp/index.js'],
        });
    }
    async init() {
        this.mcp.connect(this.transport);
        this.tools = (await this.mcp.listTools()).tools;
    }
    async processMessage(sessionId, message) {
        const toolsUsed = [];
        const finalOutput = [];
        const response = await this.ai.chatWithTools(sessionId, message, this.tools);
        // console.log(JSON.stringify(response));
        if (response.toolCalls && response.toolCalls.length > 0) {
            for (const call of response.toolCalls) {
                toolsUsed.push({ name: call.name, arguments: [call.arguments] });
                const result = await this.mcp.callTool({
                    name: call.name,
                    arguments: call.arguments,
                });
                const arrayResult = result.content;
                const flattened = arrayResult
                    .map((item) => item.type === 'text' ? item.text : item.resource?.data || '')
                    .join('\n\n');
                // Сохраняем результат для истории с LLM
                await this.ai.storeToolResult(sessionId, {
                    request: call,
                    content: flattened,
                    structuredContent: result.structuredContent,
                });
            }
            const reply = await this.ai.simpleChat(sessionId, 'Напиши мне ответ на основе результата выполнения функций, который можно было бы сразу отправить тому, кто запрашивал');
            finalOutput.push(reply);
        }
        else {
            finalOutput.push(response.message);
        }
        return {
            message: finalOutput.join('\n'),
            tools: toolsUsed,
        };
    }
    async resetSession(sessionId) {
        await this.ai.resetSession(sessionId);
    }
}
exports.ChatProcessor = ChatProcessor;
