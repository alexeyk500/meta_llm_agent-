import { AIHelperInterface, ToolDescriptor } from './connector/interface';
import { OpenAIHelper } from './connector/openai';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

export type ToolResultType = {
  name: string;
  arguments: Record<string, unknown>[];
};

export type ProcessResultType = {
  message: string;
  tools: ToolResultType[];
};

const systemPrompt =
  'Ты умный помошник, который работает с базой данных подключений портала технических метаданных.' +
  'Твоя задача выполнять задания от пользователя только инструментами которые тебе доступны среди функций.' +
  'Если среди доступных функций нет инструментов для выполнения задания то проинформируй об этом его' +
  'Если тебе не достаточно данных для выполнения задания, то спрашивай пользователя о днедостающих данных и он тебе их предоставит.' +
  'Никаких данных сам не придумывай, а спрашивай их у пользователя пока он их тебе не отправит.' +
  'Когда тебе приходит результат выполнения функции покажи его пользователю как есть, никак не преобразуй его. +' +
  'Форматируй и преобразовывай результат выполнения функции, только если тебя явно об этом попросили.';
export class ChatProcessor {
  ai: AIHelperInterface;
  private mcp: Client;
  private transport: StdioClientTransport;
  private tools: ToolDescriptor[] = [];

  constructor() {
    const openaiApiKey = process.env.OPENAI_API_KEY || '';
    const tools = process.env.OPENAI_MODEL_TOOLS || 'gpt-4.1-mini';
    const talk = process.env.OPENAI_MODEL_TALK || 'gpt-4.1-nano';
    this.ai = new OpenAIHelper(
      openaiApiKey,
      {
        tools,
        talk,
      },
      systemPrompt,
    );
    this.mcp = new Client({ name: 'mcp-client-cli', version: '1.0.0' });
    this.transport = new StdioClientTransport({
      command: 'node',
      args: ['dist/mcp/index.js'],
    });
  }

  async init() {
    this.mcp.connect(this.transport);
    this.tools = (await this.mcp.listTools()).tools as ToolDescriptor[];
  }

  public async processMessage(
    sessionId: string,
    message: string,
  ): Promise<ProcessResultType> {
    const toolsUsed: ToolResultType[] = [];
    const finalOutput: string[] = [];

    const response = await this.ai.chatWithTools(
      sessionId,
      message,
      this.tools,
    );
    // console.log(JSON.stringify(response));

    if (response.toolCalls && response.toolCalls.length > 0) {
      for (const call of response.toolCalls) {
        toolsUsed.push({ name: call.name, arguments: [call.arguments] });

        const result = await this.mcp.callTool({
          name: call.name,
          arguments: call.arguments,
        });

        const arrayResult = result.content as any[];
        const flattened = arrayResult
          .map((item) =>
            item.type === 'text' ? item.text : item.resource?.data || '',
          )
          .join('\n\n');
        // Сохраняем результат для истории с LLM
        await this.ai.storeToolResult(sessionId, {
          request: call,
          content: flattened,
          structuredContent: result.structuredContent,
        });
      }
      const reply = await this.ai.simpleChat(
        sessionId,
        'Напиши мне ответ на основе результата выполнения функций, который можно было бы сразу отправить тому, кто запрашивал',
      );
      finalOutput.push(reply);
    } else {
      finalOutput.push(response.message);
    }

    return {
      message: finalOutput.join('\n'),
      tools: toolsUsed,
    };
  }

  async resetSession(sessionId: string): Promise<void> {
    await this.ai.resetSession(sessionId);
  }
}
