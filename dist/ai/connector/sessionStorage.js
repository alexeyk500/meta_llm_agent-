"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionStorage = void 0;
class SessionStorage {
    constructor(initSession) {
        this.initSession = initSession;
        this.sessions = {};
    }
    get(sessionId) {
        if (!this.sessions[sessionId]) {
            this.sessions[sessionId] = this.initSession();
        }
        return this.sessions[sessionId];
    }
    set(sessionId, messages) {
        this.sessions[sessionId] = messages;
    }
    reset(sessionId) {
        delete this.sessions[sessionId];
    }
    has(sessionId) {
        return sessionId in this.sessions;
    }
}
exports.SessionStorage = SessionStorage;
