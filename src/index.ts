import { selectEntrypoint } from './entrypoint/selector';
import { AiEntryPointInterface } from './entrypoint/interface';

selectEntrypoint().then((entryPoint: AiEntryPointInterface) => {
  entryPoint.run();
});
