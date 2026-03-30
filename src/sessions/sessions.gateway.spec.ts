import { Test, TestingModule } from '@nestjs/testing';
import { SessionsGateway } from './sessions.gateway';

describe('SessionsGateway', () => {
  let gateway: SessionsGateway;

  const mockServer = {
    emit: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [SessionsGateway],
    }).compile();

    gateway = module.get<SessionsGateway>(SessionsGateway);
    gateway.server = mockServer as any;
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });

  describe('handleSessionCreated', () => {
    it('debería emitir el evento newHighScore con los datos de la sesión', () => {
      const mockSessionData = {
        score: 99500,
        arcadeId: 1,
        sessionId: 10,
        gameId: 1,
        controller: 'Arcade Stick Custom',
      };

      gateway.broadcastNewRecord(mockSessionData);

      expect(mockServer.emit).toHaveBeenCalledWith('newHighScore', {
        message: '¡NUEVO RÉCORD ESTABLECIDO!',
        score: mockSessionData.score,
        sessionId: mockSessionData.sessionId,
        arcadeId: mockSessionData.arcadeId,
      });
    });
  });
});