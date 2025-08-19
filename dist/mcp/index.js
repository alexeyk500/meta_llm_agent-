"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
const emailService_1 = require("../services/emailService");
const userService_1 = require("../services/userService");
const userService = new userService_1.UserService();
const emailService = new emailService_1.EmailService();
const server = new mcp_js_1.McpServer({
    name: 'demo-server',
    version: '1.0.0',
});
server.registerTool('send_message', {
    title: 'Отправка сообщения',
    description: 'Отправляет сообщение с переданным текстом. Поле текста обязательное',
    inputSchema: {
        text: zod_1.z.string(),
    },
}, async (req) => {
    await emailService.saveEmail(req.text);
    return { content: [{ type: 'text', text: `Сообщение отправлено` }] };
});
server.registerTool('create_user', {
    title: 'Создание пользователя',
    description: 'Создает пользователя. Имя и год рождения обязательные поля. Если пользователь их не передал, то их нужно запросить отдельно. Самому ИИ придумывать нельзя',
    inputSchema: {
        name: zod_1.z.string(),
        birthYear: zod_1.z.number(),
    },
}, async (req) => {
    await userService.addUser({
        name: req.name,
        birthYear: req.birthYear,
    });
    return {
        content: [
            {
                type: 'text',
                text: `Пользователь ${req.name} успешно создан.`,
            },
        ],
    };
});
// 📌 Инструмент: users-list
server.registerTool('users_list', {
    title: 'Получение списка пользователей',
    description: 'Возвращает список пользователей со всеми полями',
    outputSchema: {
        elements: zod_1.z.array(zod_1.z.object({
            name: zod_1.z.string(),
            birthYear: zod_1.z.number(),
        })),
    },
}, async () => {
    const elements = await userService.getUsers();
    return {
        structuredContent: {
            elements: elements,
        },
        content: [
            {
                type: 'text',
                text: elements.map((u) => `${u.name} (${u.birthYear})`).join(', ') ||
                    'Нет пользователей',
            },
        ],
    };
});
server.registerTool('user_count', {
    title: 'Получить количество пользователей старше переданного возраста',
    description: 'Возвращает количество пользователей. Если этот инструмент вызывается,' +
        ' то он должен вернуть количество пользователей в системе и это число точно нужно передать пользователю.' +
        'Если возраст не был передан, то подставить 0',
    inputSchema: {
        age: zod_1.z.number().optional().default(0),
    },
}, async (req) => {
    const users = await userService.countUsersOlderThan(req.age);
    return {
        content: [{ type: 'text', text: String(users) }],
    };
});
// Получаем команду через stdio, выполняем её и отдаем ответ
const transport = new stdio_js_1.StdioServerTransport();
server.connect(transport);
