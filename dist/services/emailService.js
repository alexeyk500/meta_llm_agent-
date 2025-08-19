"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
class EmailService {
    constructor() {
        this.filePath = path_1.default.resolve(process.cwd(), 'data/emails.json');
    }
    async loadEmails() {
        try {
            const data = await promises_1.default.readFile(this.filePath, 'utf-8');
            return JSON.parse(data);
        }
        catch {
            return [];
        }
    }
    async saveEmails(emails) {
        await promises_1.default.writeFile(this.filePath, JSON.stringify(emails, null, 2), 'utf-8');
    }
    async saveEmail(text) {
        const emails = await this.loadEmails();
        const newEntry = {
            id: crypto.randomUUID(),
            text,
            timestamp: new Date().toISOString(),
        };
        emails.push(newEntry);
        await this.saveEmails(emails);
    }
}
exports.EmailService = EmailService;
