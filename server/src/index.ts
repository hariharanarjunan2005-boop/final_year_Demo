import { createApp } from './app';
import { config, isGeminiConfigured } from './config';

const app = createApp();

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`AI Resume Analyzer API listening on http://localhost:${config.port}`);
  if (!isGeminiConfigured()) {
    // eslint-disable-next-line no-console
    console.warn(
      '[warn] GEMINI_API_KEY is not set. Analysis requests will return 503 until it is configured.',
    );
  }
});
