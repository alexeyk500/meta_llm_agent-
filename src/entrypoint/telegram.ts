import { AiEntryPointInterface } from './interface';
import { ChatProcessor } from '../ai/chatProcessor';

export class TelegramEntryPoint implements AiEntryPointInterface {
  constructor(private readonly processor: ChatProcessor) {}
  async run() {
    console.log('telegram start');
  }
}
