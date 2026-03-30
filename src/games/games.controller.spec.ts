import { Test, TestingModule } from '@nestjs/testing';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';
import type { ActiveUserInterface } from 'src/interfaces/interfaces';
import { Role } from 'src/constants/role.enum';
import { CloudinaryService } from './cloudinary.service';

describe('GamesController', () => {
  let controller: GamesController;
  let gamesService: GamesService;
  let cloudinaryService: CloudinaryService;

  const mockGamesService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    updateImage: jest.fn(),
  };

  const mockCloudinaryService = {
    uploadImage: jest.fn(),
  };

  const mockUser: ActiveUserInterface = {
    userId: 1,
    email: 'admin@arcade.com',
    arcadeId: 1,
    role: Role.ADMIN,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GamesController],
      providers: [
        { provide: GamesService, useValue: mockGamesService },
        { provide: CloudinaryService, useValue: mockCloudinaryService },
      ],
    }).compile();

    controller = module.get<GamesController>(GamesController);
    gamesService = module.get<GamesService>(GamesService);
    cloudinaryService = module.get<CloudinaryService>(CloudinaryService);
  });

  describe('create', () => {
    it('debería llamar al service para crear un juego', async () => {
      const dto = { title: 'Metal Slug', genre: 'Action', year: 1996 };
      mockGamesService.create.mockResolvedValue({ id: 1, ...dto });

      const result = await controller.create(dto, mockUser);
      expect(result).toEqual({ id: 1, ...dto });
      expect(gamesService.create).toHaveBeenCalledWith(dto, mockUser);
    });
  });

  describe('findOne', () => {
    it('debería llamar al service con un ID numérico', async () => {
      mockGamesService.findOne.mockResolvedValue({ id: 5 });
      await controller.findOne('5', mockUser);
      expect(gamesService.findOne).toHaveBeenCalledWith(5, mockUser);
    });
  });

  describe('remove', () => {
    it('debería llamar al service para eliminar', async () => {
      mockGamesService.remove.mockResolvedValue(undefined);
      await controller.remove(1, mockUser);
      expect(gamesService.remove).toHaveBeenCalledWith(1, mockUser);
    });
  });

  describe('uploadGameImage', () => {
    it('debería subir la imagen a Cloudinary y actualizar la BD', async () => {
      const mockFile = { originalname: 'portada.jpg', buffer: Buffer.from('test') } as Express.Multer.File;
      const mockCloudinaryResponse = { secure_url: 'https://nube.com/portada.jpg' };
      
      mockCloudinaryService.uploadImage.mockResolvedValue(mockCloudinaryResponse);
      mockGamesService.updateImage.mockResolvedValue({ id: 1, imageUrl: mockCloudinaryResponse.secure_url });

      const result = await controller.uploadGameImage(1, mockFile, mockUser);

      expect(cloudinaryService.uploadImage).toHaveBeenCalledWith(mockFile);
      expect(gamesService.updateImage).toHaveBeenCalledWith(1, mockCloudinaryResponse.secure_url, mockUser);
      expect(result).toEqual({ id: 1, imageUrl: mockCloudinaryResponse.secure_url });
    });
  });
});