import {
  Logger,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';

export const loggerInternalServer = (context: string, error: unknown): Error => {
  if (error instanceof HttpException) {
    return error;
  }

  const logger = new Logger(context);
  let errorMessage = 'Error desconocido';
  let errorStack: string | undefined = undefined;

  if (error instanceof Error) {
    errorMessage = error.message;
    errorStack = error.stack;
  } else if (typeof error === 'string') {
    errorMessage = error;
  } else {
    errorMessage = JSON.stringify(error);
  }

  logger.error(`Excepción capturada: ${errorMessage}`, errorStack);

  return new InternalServerErrorException(
    'Ocurrió un error inesperado en el Arcade. Por favor, inténtalo de nuevo más tarde.',
  );
};

export const loggerOnly = (context: string, error: unknown): void => {
  const logger = new Logger(context);
  logger.error(`[Falso Sentry] Error silencioso capturado: ${error}`);
};
