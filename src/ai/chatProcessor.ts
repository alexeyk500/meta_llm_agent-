export type ToolResultType = {
  name: string;
  arguments: Record<string, unknown>[];
};

export type ProcessResultType = {
  message: string;
  tools: ToolResultType[];
};

export class ChatProcessor {
  public async processMessage(
    sessionId: string,
    message: string,
  ): Promise<ProcessResultType> {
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
