/**
 * Cloudflare Workers entry point for the SVG Placeholder Generator.
 */

import { handleRequest } from './router.js';
import { textResponse } from './utils/response.js';

export default {
  async fetch(request, env, ctx) {
    try {
      return await handleRequest(request, env, ctx);
    } catch (err) {
      // Do not expose internal error details to clients.
      console.error('Unhandled error:', err && err.stack ? err.stack : err);
      return textResponse('Internal Server Error', {
        status: 500,
        cacheControl: 'no-store',
      });
    }
  },
};
