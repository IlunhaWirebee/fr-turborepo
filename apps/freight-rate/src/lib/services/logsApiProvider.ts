import { AxiosError } from 'axios';
import pino from 'pino';

const log = pino(
  {
    level: 'info',
    formatters: {
      bindings: (bindings) => {
        return { pid: bindings.pid, host: bindings.hostname };
      },
      level: (label) => {
        return { level: label.toUpperCase() };
      },
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  },
  pino.transport(
    process.env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
          },
        }
      : {
          target: '@axiomhq/pino',
          options: {
            dataset: process.env.NEXT_PUBLIC_AXIOM_DATASET,
            token: process.env.NEXT_PUBLIC_AXIOM_TOKEN,
          },
        },
  ),
);

export const logger = {
  info: function (name: string, body?: any) {
    if (body) {
      log.info(body, name);
      return;
    }
    log.info(name);
  },
  warn: function (name: string, body?: any) {
    if (body) {
      log.warn(body, name);
      return;
    }
    log.warn(name);
  },
  error: function (name: string, body?: any) {
    if (name === 'unauthorized' || body?.message === 'unauthorized') {
      return;
    }
    if (!body) {
      log.error(name);
      return;
    }
    if (body?.name === 'AxiosError') {
      const errorBody: AxiosError = body;
      log.error(
        {
          msg: errorBody.message,
          headers: JSON.stringify(errorBody.config?.headers),
          code: errorBody.code,
          url: errorBody.config?.url,
          response: JSON.stringify(errorBody?.response?.data),
        },
        `Axios error - ${name}`,
      );
      return;
    }
    log.error(JSON.stringify(body), name as never);
  },
  flush: function () {
    log.flush();
  },
};
