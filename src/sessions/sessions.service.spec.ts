import { Test, TestingModule } from '@nestjs/testing';
import { SessionsService } from './sessions.service';
import { Game } from 'src/games/entities/game.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Session } from './entities/session.entity';
import { NotFoundException } from '@nestjs/common';
import { RedisService } from 'src/redis/redis.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ActiveUserInterface } from 'src/interfaces/interfaces';
import {
  CONTROLLER_STATS_KEY,
  LEADERBOARD_KEY,
  MOST_PLAYED_GAMES_KEY,
} from 'src/constants/keys.constants';
import { Role } from 'src/constants/role.enum';

describe('SessionsService', () => {
  let service: SessionsService;

  const mockQueryBuilder = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
    getRawMany: jest.fn(),
  };

  const mockGamesRepository = {
    findOneBy: jest.fn(),
  };

  const mockSessionsRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    preload: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
  };

  const mockRedisService = {
    get: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
  };

  const mockEventEmitter = {
    emit: jest.fn(),
  };

  const mockUser: ActiveUserInterface = {
    userId: 99,
    email: 'test@arcade.com',
    arcadeId: 1,
    role: Role.PLAYER,
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionsService,
        {
          provide: getRepositoryToken(Game),
          useValue: mockGamesRepository,
        },
        {
          provide: getRepositoryToken(Session),
          useValue: mockSessionsRepository,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
        },
      ],
    }).compile();

    service = module.get<SessionsService>(SessionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createSessionMock = {
      score: 50,
      controllerUsed: 'Playstation Dualshock 4',
      gameId: 1,
    };
    const game = { id: 1, title: 'KOF 97' };

    it('debería crear la sesión, emitir evento si es récord e invalidar caché', async () => {
      mockGamesRepository.findOneBy.mockResolvedValue(game);
      jest.spyOn(service as any, 'compareScores').mockResolvedValue(true);
      
      const newSession = { id: 1, ...createSessionMock, game, user: { id: mockUser.userId }, arcadeId: mockUser.arcadeId };
      mockSessionsRepository.create.mockReturnValue(newSession);
      mockSessionsRepository.save.mockResolvedValue(newSession);
      jest.spyOn(service as any, 'invalidateCache').mockResolvedValue(undefined);

      const result = await service.create(createSessionMock, mockUser);

      expect(result).toEqual(newSession);
      expect(mockEventEmitter.emit).toHaveBeenCalledWith('session.created', {
        arcadeId: mockUser.arcadeId,
        sessionId: newSession.id,
        score: newSession.score,
      });
      expect((service as any).invalidateCache).toHaveBeenCalledWith(mockUser.arcadeId);
    });

    it('debería crear la sesión SIN emitir evento si NO es récord', async () => {
      mockGamesRepository.findOneBy.mockResolvedValue(game);
      jest.spyOn(service as any, 'compareScores').mockResolvedValue(false);
      
      const newSession = { id: 1, ...createSessionMock, game, user: { id: mockUser.userId }, arcadeId: mockUser.arcadeId };
      mockSessionsRepository.create.mockReturnValue(newSession);
      mockSessionsRepository.save.mockResolvedValue(newSession);
      jest.spyOn(service as any, 'invalidateCache').mockResolvedValue(undefined);

      await service.create(createSessionMock, mockUser);

      expect(mockSessionsRepository.save).toHaveBeenCalled();
      expect(mockEventEmitter.emit).not.toHaveBeenCalled();
      expect((service as any).invalidateCache).toHaveBeenCalledWith(mockUser.arcadeId);
    });

    it('debería lanzar NotFoundException si el juego no existe', async () => {
      mockGamesRepository.findOneBy.mockResolvedValue(null);

      await expect(service.create(createSessionMock, mockUser)).rejects.toThrow(
        '¡Ese juego no existe en el catálogo!',
      );
    });
  });

  describe('findAll', () => {
    it('debería obtener todas las sesiones del arcade del usuario', async () => {
      const sessionsMock = [{ id: 1, score: 50 }];
      mockSessionsRepository.find.mockResolvedValue(sessionsMock);

      const result = await service.findAll(mockUser);

      expect(result).toEqual(sessionsMock);
      expect(mockSessionsRepository.find).toHaveBeenCalledWith({
        relations: ['game'],
        where: { arcadeId: mockUser.arcadeId },
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('findOne', () => {
    it('debería encontrar una sesión por ID y arcadeId', async () => {
      const sessionMock = { id: 1, score: 50 };
      mockSessionsRepository.findOne.mockResolvedValue(sessionMock);

      const result = await service.findOne(1, mockUser);

      expect(result).toEqual(sessionMock);
      expect(mockSessionsRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, arcadeId: mockUser.arcadeId },
        relations: ['game'],
      });
    });

    it('debería lanzar NotFoundException si no encuentra la sesión', async () => {
      mockSessionsRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999, mockUser)).rejects.toThrow('La sesión con ID #999 no existe');
    });
  });

  describe('update', () => {
    it('debería actualizar una sesión', async () => {
      const updateMock = { score: 100 };
      const updatedSession = { id: 1, score: 100 };

      mockSessionsRepository.preload.mockResolvedValue(updatedSession);
      mockSessionsRepository.save.mockResolvedValue(updatedSession);

      const result = await service.update(1, updateMock);

      expect(result).toEqual(updatedSession);
      expect(mockSessionsRepository.preload).toHaveBeenCalledWith({
        id: 1,
        ...updateMock,
      });
    });

    it('debería lanzar NotFoundException si la sesión a actualizar no existe', async () => {
      mockSessionsRepository.preload.mockResolvedValue(null);

      await expect(service.update(999, { score: 100 })).rejects.toThrow(
        'La sesión con ID #999 no existe para actualizar',
      );
    });
  });

  describe('remove', () => {
    it('debería eliminar una sesión', async () => {
      const sessionMock = { id: 1, score: 50 };
      
      jest.spyOn(service, 'findOne').mockResolvedValue(sessionMock as any);
      mockSessionsRepository.remove.mockResolvedValue(undefined);

      await service.remove(1, mockUser);

      expect(service.findOne).toHaveBeenCalledWith(1, mockUser);
      expect(mockSessionsRepository.remove).toHaveBeenCalledWith(sessionMock);
    });
  });

  describe('Estadísticas y Caché', () => {
    describe('getHighScores', () => {
      it('debería devolver datos de la caché si existen', async () => {
        const cachedData = [{ score: 100 }];
        mockRedisService.get.mockResolvedValue(cachedData);

        const result = await service.getHighScores(1, mockUser);

        expect(result).toEqual(cachedData);
        expect(mockQueryBuilder.getMany).not.toHaveBeenCalled();
      });

      it('debería consultar BD, guardar en caché y retornar datos si no están en caché', async () => {
        const mockScores = [{ score: 100 }];
        mockRedisService.get.mockResolvedValue(null);
        mockQueryBuilder.getMany.mockResolvedValue(mockScores);

        const result = await service.getHighScores(1, mockUser);

        expect(result).toEqual(mockScores);
        expect(mockRedisService.set).toHaveBeenCalled();
      });

      it('debería lanzar NotFoundException si BD no retorna records', async () => {
        mockRedisService.get.mockResolvedValue(null);
        mockQueryBuilder.getMany.mockResolvedValue([]);

        await expect(service.getHighScores(1, mockUser)).rejects.toThrow(
          'No hay puntuaciones registradas para este juego',
        );
      });
    });

    describe('getMostPlayedGames', () => {
      it('debería devolver datos de la caché si existen', async () => {
        const cachedData = [{ gameTitle: 'KOF', totalSessions: 10 }];
        mockRedisService.get.mockResolvedValue(cachedData);

        const result = await service.getMostPlayedGames(mockUser);

        expect(result).toEqual(cachedData);
      });

      it('debería consultar BD y guardar en caché si hay miss', async () => {
        const mockResult = [{ gameTitle: 'KOF', totalSessions: '10' }];
        mockRedisService.get.mockResolvedValue(null);
        mockQueryBuilder.getRawMany.mockResolvedValue(mockResult);

        const result = await service.getMostPlayedGames(mockUser);

        expect(result).toEqual(mockResult);
        expect(mockRedisService.set).toHaveBeenCalled();
      });
    });

    describe('getControllerStats', () => {
      it('debería devolver datos de la caché si existen', async () => {
        const cachedData = [{ controller: 'Arcade Stick', usageCount: 5 }];
        mockRedisService.get.mockResolvedValue(cachedData);

        const result = await service.getControllerStats(mockUser);

        expect(result).toEqual(cachedData);
      });

      it('debería consultar BD y guardar en caché si hay miss', async () => {
        const mockResult = [{ controller: 'Arcade Stick', usageCount: '5' }];
        mockRedisService.get.mockResolvedValue(null);
        mockQueryBuilder.getRawMany.mockResolvedValue(mockResult);

        const result = await service.getControllerStats(mockUser);

        expect(result).toEqual(mockResult);
        expect(mockRedisService.set).toHaveBeenCalled();
      });
    });
  });

  describe('compareScores (private)', () => {
    it('debería retornar false si no existe una sesión previa', async () => {
      mockSessionsRepository.findOne.mockResolvedValue(null);
      
      const result = await (service as any).compareScores(100, 1);
      expect(result).toBe(false);
    });

    it('debería retornar true si el nuevo score es mayor al histórico', async () => {
      mockSessionsRepository.findOne.mockResolvedValue({ score: 50 }); 
      
      const result = await (service as any).compareScores(100, 1); 
      expect(result).toBe(true);
    });

    it('debería retornar false si el nuevo score es menor o igual al histórico', async () => {
      mockSessionsRepository.findOne.mockResolvedValue({ score: 100 }); 
      
      const result = await (service as any).compareScores(80, 1); 
      expect(result).toBe(false);
    });
  });

  describe('invalidateCache (private)', () => {
    it('debería eliminar las claves correspondientes en Redis', async () => {
      mockRedisService.delete.mockResolvedValue(undefined);

      await (service as any).invalidateCache(1);

      expect(mockRedisService.delete).toHaveBeenCalledWith(LEADERBOARD_KEY.replace('{id}', '1'));
      expect(mockRedisService.delete).toHaveBeenCalledWith(MOST_PLAYED_GAMES_KEY.replace('{id}', '1'));
      expect(mockRedisService.delete).toHaveBeenCalledWith(CONTROLLER_STATS_KEY.replace('{id}', '1'));
    });

    it('debería capturar el error sin interrumpir el flujo si falla una eliminación', async () => {
      mockRedisService.delete.mockRejectedValue(new Error('Redis Timeout'));

      await (service as any).invalidateCache(1);

      expect(console.error).toHaveBeenCalled();
    });
  });
});