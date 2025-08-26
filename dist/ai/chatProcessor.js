"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatProcessor = void 0;
const openai_1 = require("./connector/openai");
const index_js_1 = require("@modelcontextprotocol/sdk/client/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/client/stdio.js");
const systemPrompt = "Ты умный помошник, который работает с базой данных подключений портала технических метаданных." +
    "Твоя задача только выполнять задания от пользователя только инструментами которые тебе доступны среди функций." +
    "Если среди доступных функций нет инструментов для выполнения задания от пользователя то просто проинформируй об этом его" +
    "Если тебе не достаточно данных для выполнения задания, то спрашивай пользователя и он тебе их отправит." +
    "Никаких данных сам не придумывай, а спрашивай их у пользователя пока он их тебе не отправит." +
    "Когда тебе приходит результат выполнения функции просто покажи его, форматируй результат, только если тебя попросили.";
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
        // console.log('tools', this.tools);
        // const result = await this.ai.chatWithTools(
        //   'sessionCli',
        //   'Создай пользователя Иван 2013 года рождения',
        //   [
        //     {
        //       name: 'use_create',
        //       description: 'Создает нового пользователя',
        //       inputSchema: {
        //         type: 'object',
        //         properties: {
        //           name: {
        //             type: 'string',
        //             description: 'Имя пользователя, например Виктор',
        //           },
        //           birthYear: {
        //             type: 'integer',
        //             description: 'Год рождения пользователя, например 1995',
        //           },
        //         },
        //       },
        //     },
        //   ],
        // );
        const toolsUsed = [];
        const finalOutput = [];
        const response = await this.ai.chatWithTools(sessionId, message, this.tools);
        console.log(JSON.stringify(response));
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
        // return {
        //   message: `Echo: ${sessionId} ${message}`,
        //   tools: [
        //     {
        //       name: 'awesome_tool',
        //       arguments: [
        //         {
        //           test: true,
        //         },
        //       ],
        //     },
        //   ],
        // };
    }
    async resetSession(sessionId) {
        await this.ai.resetSession(sessionId);
    }
}
exports.ChatProcessor = ChatProcessor;
