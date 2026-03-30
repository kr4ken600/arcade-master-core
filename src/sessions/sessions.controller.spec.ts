import { Test, TestingModule } from '@nestjs/testing';
import { SessionsController } from './sessions.controller';
import { SessionsService } from './sessions.service';
import type { ActiveUserInterface } from 'src/interfaces/interfaces';
import { Role } from 'src/constants/role.enum';

describe('SessionsController', () => {
  let controller: SessionsController;
  let service: SessionsService;

  const mockSessionsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    getMostPlayedGames: jest.fn(),
    getControllerStats: jest.fn(),
    getHighScores: jest.fn(),
  };

  const mockUser: ActiveUserInterface = {
    userId: 99,
    email: 'test@arcade.com',
    arcadeId: 1,
    role: Role.PLAYER,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SessionsController],
      providers: [
        {
          provide: SessionsService,
          useValue: mockSessionsService,
        },
      ],
    }).compile();

    controller = module.get<SessionsController>(SessionsController);
    service = module.get<SessionsService>(SessionsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call the service to create a session', async () => {
      const dto = {
        score: 50,
        controllerUsed: 'Playstation Dualshock 4',
        gameId: 1,
      };
      const expectedResult = { id: 1, ...dto, user: { id: mockUser.userId }, arcadeId: mockUser.arcadeId };

      mockSessionsService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(dto, mockUser);

      expect(result).toEqual(expectedResult);
      expect(service.create).toHaveBeenCalledWith(dto, mockUser);
    });
  });

  describe('findAll', () => {
    it('should call the service to get all sessions', async () => {
      const expectedResult = [{ id: 1, score: 50 }];
      
      mockSessionsService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll(mockUser);
      
      expect(result).toEqual(expectedResult);
      expect(service.findAll).toHaveBeenCalledWith(mockUser);
    });
  });

  describe('findOne', () => {
    it('should call the service to get one session', async () => {
      const expectedResult = { id: 1, score: 50 };
      
      mockSessionsService.findOne.mockResolvedValue(expectedResult);

      const result = await controller.findOne(1, mockUser);
      
      expect(result).toEqual(expectedResult);
      expect(service.findOne).toHaveBeenCalledWith(1, mockUser);
    });
  });

  describe('update', () => {
    it('should call the service to update a session', async () => {
      const dto = {
        score: 75,
        controllerUsed: 'Xbox Wireless Controller',
      };
      const expectedResult = { id: 1, ...dto };

      mockSessionsService.update.mockResolvedValue(expectedResult);

      const result = await controller.update(1, dto);
      
      expect(result).toEqual(expectedResult);
      expect(service.update).toHaveBeenCalledWith(1, dto);
    });
  });

  describe('remove', () => {
    it('should call the service to remove a session', async () => {
      mockSessionsService.remove.mockResolvedValue(undefined);

      await controller.remove(1, mockUser);
      
      expect(service.remove).toHaveBeenCalledWith(1, mockUser);
    });
  });

  describe('Estadísticas', () => {
    it('debería llamar al servicio para obtener los juegos más jugados', async () => {
      const mockStats = [{ gameTitle: 'KOF 2002', totalSessions: '15' }];
      mockSessionsService.getMostPlayedGames.mockResolvedValue(mockStats);

      const result = await controller.getMostPlayed(mockUser);

      expect(result).toEqual(mockStats);
      expect(service.getMostPlayedGames).toHaveBeenCalledWith(mockUser);
    });

    it('debería llamar al servicio para obtener las estadísticas de mandos', async () => {
      const mockStats = [{ controller: 'Arcade Stick ESP32', usageCount: '42' }];
      mockSessionsService.getControllerStats.mockResolvedValue(mockStats);

      const result = await controller.getControllerStats(mockUser);

      expect(result).toEqual(mockStats);
      expect(service.getControllerStats).toHaveBeenCalledWith(mockUser);
    });

    it('debería llamar al servicio para obtener los high scores de un juego', async () => {
      const mockScores = [{ id: 1, score: 99500, user: { username: 'IOR' } }];
      mockSessionsService.getHighScores.mockResolvedValue(mockScores);

      const result = await controller.getHighScores(5, mockUser);

      expect(result).toEqual(mockScores);
      expect(service.getHighScores).toHaveBeenCalledWith(5, mockUser);
    });
  });
});