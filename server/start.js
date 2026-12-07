import { createApp } from './index.js';
import { config } from './config.js';
import { purgeExpiredTokens } from './auth.js';
import { purgeOldUsage } from './ai/budget.js';

purgeExpiredTokens();
purgeOldUsage();
setInterval(() => {
  purgeExpiredTokens();
  purgeOldUsage();
}, 6 * 3600000).unref();

createApp().listen(config.port, config.host, () => {
  console.log(`Scrivo API listening on http://${config.host || 'localhost'}:${config.port}`);
  console.log(
    `Feedback engine: ${
      { gemini: `Gemini (${config.geminiModel})`, claude: `Claude (${config.aiModel})` }[config.aiProvider] ?? 'built-in analyzer'
    }${config.aiProvider !== 'rules' ? ', with built-in fallback' : ''}`
  );
});
