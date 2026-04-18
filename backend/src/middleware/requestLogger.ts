import pinoHttp from "pino-http";
import pino from "pino";

export const requestLogger = pinoHttp({
  logger: pino({
    name: "http",
    transport:
      process.env.NODE_ENV === "development"
        ? { target: "pino-pretty", options: { colorize: true } }
        : undefined,
  }),
});
