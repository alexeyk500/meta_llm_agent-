import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { z } from 'zod';
import { ConnectionService } from '../services/connectionService';

const connectionService = new ConnectionService();

const server = new McpServer({
  name: 'demo-server',
  version: '1.0.0',
});

// Создание подключения
server.registerTool(
  'create_connection',
  {
    title: 'Создание подключения',
    description:
      'Создает подключение к информационной системе. Имя информационной системы и ее url обязательные поля. Если пользователь их не передал, то их нужно запросить отдельно. Самому ИИ придумывать нельзя',
    inputSchema: {
      connectionName: z.string(),
      infoSystemName: z.string(),
      infoSystemUrl: z.string(),
    },
  },
  async (req) => {
    const createResult = await connectionService.addConnection({
      connectionName: req.connectionName,
      infoSystemName: req.infoSystemName,
      infoSystemUrl: req.infoSystemUrl,
    });

    return {
      content: [
        {
          type: 'text',
          text: createResult,
        },
      ],
    };
  },
);

// Удаление подключения
server.registerTool(
  'remove_connection',
  {
    title: 'Удаление подключения',
    description:
      'Удаляет подключение по его имени. Перед удалением подключения спроси пользователя еще раз, точно ли он хочет удалить подключение с таким именем. Без повторного подтверждения пользователя подключение не удалять. Если подключения с таким именем не существует, то возвращается сообщение что подключения с таким именем не существует. Если подлючение удалено успешно, то возвращается сообщение что подключение с таким именем успешно удалено',
    inputSchema: {
      connectionName: z.string(),
    },
  },
  async (req) => {
    const removeResult = await connectionService.removeConnection(
      req.connectionName,
    );

    return {
      content: [
        {
          type: 'text',
          text: removeResult,
        },
      ],
    };
  },
);

// Получение списка подключений
server.registerTool(
  'connections_list',
  {
    title: 'Получение списка подключений',
    description:
      'Возвращает список подключений со всеми полями: connectionName, infoSystemName, infoSystemUrl',
    outputSchema: {
      elements: z.array(
        z.object({
          connectionName: z.string(),
          infoSystemName: z.string(),
          infoSystemUrl: z.string(),
        }),
      ),
    },
  },
  async () => {
    const elements = await connectionService.getConnections();
    return {
      structuredContent: {
        elements: elements,
      },
      content: [
        {
          type: 'text',
          text:
            elements
              .map(
                (u) =>
                  `наименование подключения: ${u.connectionName}, информационная система - ${u.infoSystemName}, url подключения - ${u.infoSystemUrl}`,
              )
              .join(', ') || 'Нет подключений',
        },
      ],
    };
  },
);

// Получение списка подключений отсортированных по имени подключения
server.registerTool(
  'sorted_connections_list',
  {
    title: 'Получение списка подключений отсортированных по имени подключения',
    description:
      'Возвращает список подключений отсортированных по имени подключения со всеми полями: connectionName, infoSystemName, infoSystemUrl',
    outputSchema: {
      elements: z.array(
        z.object({
          connectionName: z.string(),
          infoSystemName: z.string(),
          infoSystemUrl: z.string(),
        }),
      ),
    },
  },
  async () => {
    const elements =
      await connectionService.getSortedConnectionsByConnectionName();
    return {
      structuredContent: {
        elements: elements,
      },
      content: [
        {
          type: 'text',
          text:
            elements
              .map(
                (u) =>
                  `наименование подключения: ${u.connectionName}, информационная система - ${u.infoSystemName}, url подключения - ${u.infoSystemUrl}`,
              )
              .join(', ') || 'Нет подключений',
        },
      ],
    };
  },
);

// Получаем команду через stdio, выполняем её и отдаем ответ
const transport = new StdioServerTransport();
server.connect(transport);
