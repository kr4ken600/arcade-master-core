import { Test, TestingModule } from '@nestjs/testing';
import { GamesService } from './games.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Game } from './entities/game.entity';
import { ConflictException, NotFoundException } from '@nestjs/common';
import * as sentryUtil from 'src/utils/logger.util';
import { ActiveUserInterface } from 'src/interfaces/interfaces';
import { CreateGameDto } from './dto/create-game.dto';
import { UpdateGameDto } from './dto/update-game.dto';
import { Role } from 'src/constants/role.enum';

jest.mock('src/utils/logger.util', () => ({
  loggerSentry: jest.fn().mockReturnValue(new Error('Sentry Error')),
}));

describe('GamesService', () => {
  let service: GamesService;

  const mockGamesRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    preload: jest.fn(),
    remove: jest.fn(),
  };

  const mockUser: ActiveUserInterface = {
    userId: 1,
    email: 'test@arcade.com',
    arcadeId: 1,
    role: Role.ADMIN,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GamesService,
        {
          provide: getRepositoryToken(Game),
          useValue: mockGamesRepository,
        },
      ],
    }).compile();

    service = module.get<GamesService>(GamesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new game', async () => {
      const createGameDto: CreateGameDto = { title: 'New Game', genre: 'Action', year: 1998 } as any;
      const expectedGame = { id: 2, ...createGameDto, arcadeId: mockUser.arcadeId };

      mockGamesRepository.create.mockReturnValue(expectedGame);
      mockGamesRepository.save.mockResolvedValue(expectedGame);

      const result = await service.create(createGameDto, mockUser);

      expect(result).toEqual(expectedGame);
      expect(mockGamesRepository.create).toHaveBeenCalledWith({
        ...createGameDto,
        arcadeId: mockUser.arcadeId,
      });
      expect(mockGamesRepository.save).toHaveBeenCalledWith(expectedGame);
    });

    it('should handle duplicate entry error', async () => {
      const createGameDto: CreateGameDto = { title: 'New Game', genre: 'Action', year: 1998 } as any;

      mockGamesRepository.create.mockReturnValue(createGameDto);
      mockGamesRepository.save.mockRejectedValue({ code: 'ER_DUP_ENTRY' });

      await expect(service.create(createGameDto, mockUser)).rejects.toThrow(ConflictException);
    });

    it('should handle internal server error', async () => {
      const createGameDto: CreateGameDto = { title: 'New Game', genre: 'Action', year: 1998 } as any;

      mockGamesRepository.create.mockReturnValue(createGameDto);
      mockGamesRepository.save.mockRejectedValue(new Error());

      await expect(service.create(createGameDto, mockUser)).rejects.toThrow('Sentry Error');
      expect(sentryUtil.loggerInternalServer).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all games', async () => {
      const expectedGames = [
        { id: 1, title: 'KOF 2002', genre: 'Fighting' },
        { id: 2, title: 'Super Mario', genre: 'Platform' },
      ];

      mockGamesRepository.find.mockResolvedValue(expectedGames);

      const result = await service.findAll();

      expect(result).toEqual(expectedGames);
      expect(mockGamesRepository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a game when game exists', async () => {
      const expectedGame = { id: 1, title: 'KOF 2002', genre: 'Fighting' };
      mockGamesRepository.findOne.mockResolvedValue(expectedGame);

      const result = await service.findOne(1, mockUser);

      expect(mockGamesRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, arcadeId: mockUser.arcadeId },
        relations: ['sessions'],
        order: {
          sessions: {
            score: 'DESC',
          },
        },
      });
      expect(result).toEqual(expectedGame);
    });

    it('should throw NotFoundException when game does not exist', async () => {
      mockGamesRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999, mockUser)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an existing game', async () => {
      const updateGameDto: UpdateGameDto = { title: 'Updated Game', genre: 'Action' };
      const existingGame = { id: 1, title: 'Old Game', genre: 'RPG' };
      const updatedGame = { ...existingGame, ...updateGameDto };

      mockGamesRepository.preload.mockResolvedValue(updatedGame);
      mockGamesRepository.save.mockResolvedValue(updatedGame);

      const result = await service.update(1, updateGameDto);

      expect(result).toEqual(updatedGame);
      expect(mockGamesRepository.preload).toHaveBeenCalledWith({
        id: 1,
        ...updateGameDto,
      });
      expect(mockGamesRepository.save).toHaveBeenCalledWith(updatedGame);
    });

    it('should throw NotFoundException when updating non-existing game', async () => {
      const updateGameDto: UpdateGameDto = { title: 'Updated Game', genre: 'Action' };

      mockGamesRepository.preload.mockResolvedValue(undefined);

      await expect(service.update(999, updateGameDto)).rejects.toThrow(NotFoundException);
    });

    it('should handle duplicate entry error during update', async () => {
      const updateGameDto: UpdateGameDto = { title: 'Updated Game', genre: 'Action' };
      const existingGame = { id: 1, title: 'Old Game', genre: 'RPG' };
      const updatedGame = { ...existingGame, ...updateGameDto };

      mockGamesRepository.preload.mockResolvedValue(updatedGame);
      mockGamesRepository.save.mockRejectedValue({ code: 'ER_DUP_ENTRY' });

      await expect(service.update(1, updateGameDto)).rejects.toThrow(ConflictException);
    });

    it('should handle internal server error during update', async () => {
      const updateGameDto: UpdateGameDto = { title: 'Updated Game', genre: 'Action' };
      const existingGame = { id: 1, title: 'Old Game', genre: 'RPG' };
      const updatedGame = { ...existingGame, ...updateGameDto };

      mockGamesRepository.preload.mockResolvedValue(updatedGame);
      mockGamesRepository.save.mockRejectedValue(new Error());

      await expect(service.update(1, updateGameDto)).rejects.toThrow('Sentry Error');
      expect(sentryUtil.loggerInternalServer).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should remove an existing game', async () => {
      const existingGame = { id: 1, title: 'Old Game', genre: 'RPG' };

      mockGamesRepository.findOne.mockResolvedValue(existingGame);
      mockGamesRepository.remove.mockResolvedValue(undefined);

      await service.remove(1, mockUser);

      expect(mockGamesRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, arcadeId: mockUser.arcadeId },
        relations: ['sessions'],
        order: {
          sessions: {
            score: 'DESC',
          },
        },
      });
      expect(mockGamesRepository.remove).toHaveBeenCalledWith(existingGame);
    });

    it('should throw NotFoundException when removing non-existing game', async () => {
      mockGamesRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(999, mockUser)).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateImage', () => {
    it('debería actualizar la imagen del juego y devolver el mensaje de éxito', async () => {
      const existingGame = { id: 1, title: 'KOF 2002', imageUrl: null };
      const newImageUrl = 'https://nube.com/portada.jpg';

      mockGamesRepository.findOne.mockResolvedValue(existingGame);
      mockGamesRepository.save.mockResolvedValue({ ...existingGame, imageUrl: newImageUrl });

      const result = await service.updateImage(1, newImageUrl, mockUser);

      expect(mockGamesRepository.save).toHaveBeenCalledWith({
        ...existingGame,
        imageUrl: newImageUrl,
      });
      expect(result).toEqual({
        message: '¡Portada subida con éxito!',
        imageUrl: newImageUrl,
      });
    });

    it('debería lanzar NotFoundException si el juego no existe al intentar subir imagen', async () => {
      mockGamesRepository.findOne.mockResolvedValue(null);

      await expect(service.updateImage(999, 'https://nube.com/test.jpg', mockUser)).rejects.toThrow(NotFoundException);
    });
  });
});