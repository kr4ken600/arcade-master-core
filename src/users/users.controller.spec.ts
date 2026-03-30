import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import type { ActiveUserInterface } from 'src/interfaces/interfaces';
import { Role } from 'src/constants/role.enum';
import { UsersController } from './users.controller';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUsersService = {
    create: jest.fn(),
    createOwner: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const mockUser: ActiveUserInterface = {
    userId: 1,
    email: 'admin@arcade.com',
    arcadeId: 1,
    role: Role.ADMIN,
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a user', async () => {
      const dto = { email: 'test@example.com', password: 'password', username: 'user', invitationCode: 'ARCADE-123' };
      const result = { id: 1, ...dto, arcadeId: 1 };

      mockUsersService.create.mockResolvedValue(result);

      const response = await controller.create(dto);
      expect(response).toEqual(result);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('registerOwner', () => {
    it('should create an owner', async () => {
      const dto = { email: 'owner@arcade.com', username: 'owner', password: 'password', arcadeName: 'Neo Geo Center' };
      const result = { id: 1, ...dto, arcadeId: 1 };

      mockUsersService.createOwner.mockResolvedValue(result);

      const response = await controller.registerOwner(dto);
      expect(response).toEqual(result);
      expect(service.createOwner).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('should return an array of users', async () => {
      const result = [{ id: 1, email: 'test1@example.com', username: 'user1' }];

      mockUsersService.findAll.mockResolvedValue(result);

      const response = await controller.findAll(mockUser);
      expect(response).toEqual(result);
      expect(service.findAll).toHaveBeenCalledWith(mockUser);
    });
  });

  describe('findOne', () => {
    it('should return a user', async () => {
      const result = { id: 1, email: 'test@example.com', username: 'user' };

      mockUsersService.findOne.mockResolvedValue(result);

      const response = await controller.findOne(1, mockUser);
      expect(response).toEqual(result);
      expect(service.findOne).toHaveBeenCalledWith(1, mockUser);
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const dto = { email: 'test@example.com', username: 'userUpdated' };
      const result = { id: 1, ...dto };

      mockUsersService.update.mockResolvedValue(result);

      const response = await controller.update(1, dto);
      expect(response).toEqual(result);
      expect(service.update).toHaveBeenCalledWith(1, dto);
    });
  });

  describe('remove', () => {
    it('should remove a user', async () => {
      mockUsersService.remove.mockResolvedValue(undefined);

      await controller.remove(1, mockUser);
      expect(service.remove).toHaveBeenCalledWith(1, mockUser);
    });
  });
});