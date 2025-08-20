import { selectEntrypoint } from './entrypoint/selector';
import { AiEntryPointInterface } from './entrypoint/interface';
import 'dotenv/config';

selectEntrypoint().then((entryPoint: AiEntryPointInterface) => {
  entryPoint.run();
});
