const fs = require('node:fs/promises');
const path = require('node:path');

const Logger = require('../../Logger');
const Router = require('./Router');
const ChatService = require('../../chat/ChatService');

const router = Router.create();
const PROMPTS_PATH = path.join(__dirname, '..', '..', 'chat', 'prompts');
const SUPPORTED_PROMPT_LANGUAGES = ['de', 'en'];

router.post('/', async (request, response) => {
  const input = request.body;

  if (!input.mode) {
    input.message = "Property 'mode' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.message) {
    input.message = "Property 'message' not found";
    Router.send(response, input, 400);
    return;
  }

  Logger.log(`Chat request:\t${input.mode}`);

  try {
    if (input.stream) {
      await streamMessage(input, response);
      Logger.success(`Chat stream success:\t${input.mode}`);
      return;
    }

    const output = await ChatService.sendMessage(input);
    Logger.success(`Chat success:\t${input.mode}`);
    Router.send(response, output);
  } catch (error) {
    Logger.error(`Chat fail:   \t${input.mode}: ${error.message}`);
    if (!response.headersSent) {
      Router.send(response, { message: error.message }, 500);
    }
  }
});

router.get('/prompts/:language/:file', async (request, response) => {
  const language = request.params.language;
  const file = request.params.file;

  if (!SUPPORTED_PROMPT_LANGUAGES.includes(language) || path.basename(file) !== file || !file.endsWith('.md')) {
    Router.send(response, { message: 'Invalid prompt path' }, 400);
    return;
  }

  try {
    const prompt = await fs.readFile(path.join(PROMPTS_PATH, language, file), 'utf8');
    Router.sendText(response, prompt);
  } catch (error) {
    Router.send(response, { message: 'Prompt not found' }, 404);
  }
});

async function streamMessage (input, response) {
  // Send Server-Sent Events so the browser can render the answer while it is generated.
  response.setHeader('Content-Type', 'text/event-stream');
  response.setHeader('Cache-Control', 'no-cache');
  response.setHeader('Connection', 'keep-alive');
  response.setHeader('X-Accel-Buffering', 'no');
  response.flushHeaders();

  try {
    await ChatService.streamMessage(input, chunk => {
      writeStreamChunk(response, { content: chunk });
    }, metadata => {
      writeStreamChunk(response, { metadata });
    });
  } catch (error) {
    writeStreamChunk(response, { error: error.message });
  }

  response.write('data: [DONE]\n\n');
  response.end();
}

function writeStreamChunk (response, chunk) {
  // Every chunk is JSON so the frontend can distinguish content from future metadata/errors.
  response.write(`data: ${JSON.stringify(chunk)}\n\n`);
  if (response.flush) {
    response.flush();
  }
}

module.exports = router;
