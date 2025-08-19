import { AiEntryPointInterface } from './interface';

export class CliEntryPoint implements AiEntryPointInterface {
  run() {
    console.log('cli start');
  }
}
