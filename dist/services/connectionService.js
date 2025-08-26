"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConnectionService = void 0;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
class ConnectionService {
    constructor() {
        this.filePath = path_1.default.resolve(process.cwd(), 'data/connections.json');
    }
    async loadConnections() {
        try {
            const data = await promises_1.default.readFile(this.filePath, 'utf-8');
            return JSON.parse(data);
        }
        catch {
            return [];
        }
    }
    async saveConnections(connection) {
        await promises_1.default.writeFile(this.filePath, JSON.stringify(connection, null, 2), 'utf-8');
    }
    async addConnection(connection) {
        const regex = /[А-Яа-яЁё]/;
        if (regex.test(connection.connectionName)) {
            return `В имени подлючения "${connection.connectionName}" есть русские буквы, придумайте другое имя`;
        }
        const connections = await this.loadConnections();
        connections.push(connection);
        await this.saveConnections(connections);
        return `Подключение "${connection}" успешно создано.`;
    }
    async removeConnection(connectionName) {
        const connections = await this.loadConnections();
        const exists = connections.some((conn) => conn.connectionName === connectionName);
        if (!exists) {
            return `Подключение с именем "${connectionName}" не существует`;
        }
        const filtered = connections.filter((conn) => conn.connectionName !== connectionName);
        await this.saveConnections(filtered);
        return `Подключение с именем "${connectionName}" удалено`;
    }
    async getSortedConnectionsByConnectionName() {
        const connections = await this.loadConnections();
        return connections.sort((a, b) => a.connectionName.localeCompare(b.connectionName, 'ru', {
            sensitivity: 'base',
        }));
    }
    async getConnections() {
        return this.loadConnections();
    }
}
exports.ConnectionService = ConnectionService;
