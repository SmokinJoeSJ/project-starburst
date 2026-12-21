import { initBotId } from 'botid/client/core';

let initialized = false;
export function initializeContactProtection() {
  if (initialized) return;
  initBotId({
    protect: [
      {
        path: '/api/contact',
        method: 'POST',
        advancedOptions: { checkLevel: 'basic' },
      },
    ],
  });
  initialized = true;
}
