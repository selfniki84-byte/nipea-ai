import { DurableObject } from 'cloudflare:workers';
import { runner } from './engine.mjs';
import { sqlite } from './storage.mjs';
import { history, feed } from './fixtures.mjs';

// No fetch handler. Local simulator only. Separate object IDs and transports.
export class Ledger extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.store = sqlite(ctx.storage);
    this.mode = ctx.id.name;
    this.run = runner(this.mode, this.store, {
      enabled: env.SIMULATION === 'fixture' && env[this.mode.toUpperCase()] === 'on',
      request: async () => this.mode === 'observer' ? history(Date.now()) : feed(),
    });
  }
  async initialize() {
    if (this.env.SIMULATION !== 'fixture') throw Error('Unavailable');
    this.store.initialize();
  }
  async tick(time) {
    return this.run({ scheduledTime: time });
  }
}

const worker = {
  async scheduled(controller, env) {
    if (env.SIMULATION !== 'fixture') return;
    const modes = ['observer', 'shadow'].filter(mode => env[mode.toUpperCase()] === 'on');
    await Promise.all(modes.map(async mode => {
      const ledger = env.LOCAL.getByName(mode);
      const event = await ledger.tick(controller.scheduledTime);
      if (!event.status && !(mode === 'observer' ? event.report.status === 'overdue'
        : event.report.outcome === 'unchanged')) throw Error('Unexpected fixture result');
    }));
  },
};
export default worker;
