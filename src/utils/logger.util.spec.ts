import { loggerInternalServer, loggerOnly } from './logger.util';
import { Logger, InternalServerErrorException, BadRequestException } from '@nestjs/common';


describe('Sentry Utils', () => {
  const mockContext = 'PruebaArcadeService';
  let loggerErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    loggerErrorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => { });
  });

  afterEach(() => {
    loggerErrorSpy.mockRestore();
  });

  describe('loggerInternalServer', () => {
    it('debería retornar el mismo error si es instancia de HttpException sin enviarlo a Sentry', () => {
      const httpError = new BadRequestException('Error de validación');

      const result = loggerInternalServer(mockContext, httpError);

      expect(result).toBe(httpError);
      expect(loggerErrorSpy).not.toHaveBeenCalled();
    });

    it('debería procesar un objeto Error estándar y enviarlo a Sentry', () => {
      const testError = new Error('Se atoró el monedero');
      testError.stack = 'Stack_Trace_Falso';

      const result = loggerInternalServer(mockContext, testError);

      expect(loggerErrorSpy).toHaveBeenCalledWith(
        `Excepción capturada: Se atoró el monedero`,
        'Stack_Trace_Falso'
      );

      expect(result).toBeInstanceOf(InternalServerErrorException);
      expect((result as InternalServerErrorException).message).toBe('Ocurrió un error inesperado en el Arcade. Por favor, inténtalo de nuevo más tarde.');
    });

    it('debería procesar un error que llega como texto crudo', () => {
      const stringError = 'Fallo crítico de hardware';

      loggerInternalServer(mockContext, stringError);

      expect(loggerErrorSpy).toHaveBeenCalledWith(
        `Excepción capturada: Fallo crítico de hardware`,
        undefined
      );
    });

    it('debería procesar un error de tipo desconocido usando JSON.stringify', () => {
      const objError = { code: 999, status: 'crash' };

      loggerInternalServer(mockContext, objError);

      expect(loggerErrorSpy).toHaveBeenCalledWith(
        `Excepción capturada: {"code":999,"status":"crash"}`,
        undefined
      );
    });
  });

  describe('loggerOnlySentry', () => {
    it('debería enviar el error a Sentry sin usar Logger ni retornar nada', () => {
      const testError = new Error('Error silencioso');

      const result = loggerOnly(mockContext, testError);

      expect(loggerErrorSpy).not.toHaveBeenCalled();
      expect(result).toBeUndefined();
    });
  });
});