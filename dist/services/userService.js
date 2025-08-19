"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
class UserService {
    constructor() {
        this.filePath = path_1.default.resolve(process.cwd(), 'data/users.json');
    }
    async loadUsers() {
        try {
            const data = await promises_1.default.readFile(this.filePath, 'utf-8');
            return JSON.parse(data);
        }
        catch {
            return [];
        }
    }
    async saveUsers(users) {
        await promises_1.default.writeFile(this.filePath, JSON.stringify(users, null, 2), 'utf-8');
    }
    async addUser(user) {
        const users = await this.loadUsers();
        users.push(user);
        await this.saveUsers(users);
    }
    async getUsers() {
        return this.loadUsers();
    }
    async countUsersOlderThan(age) {
        const users = await this.loadUsers();
        const currentYear = new Date().getFullYear();
        return users.filter((user) => currentYear - user.birthYear > age).length;
    }
}
exports.UserService = UserService;
