import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Invitation } from 'src/invitations/entities/invitation.entity';
import { Arcade } from 'src/arcades/entities/arcade.entity';
import * as bcrypt from 'bcrypt';
import { 
  BadRequestException, 
  ConflictException, 
  InternalServerErrorException, 
  NotFoundException 
} from '@nestjs/common';
import * as sentryUtil from 'src/utils/logger.util';
import type { ActiveUserInterface } from 'src/interfaces/interfaces';
import { Role } from 'src/constants/role.enum';

jest.mock('bcrypt');
jest.mock('src/utils/logger.util', () => ({
  loggerSentry: jest.fn().mockImplementation((ctx, err) => {
    if (err instanceof require('@nestjs/common').HttpException) return err;
    return new Error('Sentry Error');
  }),
}));

describe('UsersService', () => {
  let service: UsersService;

  const mockUsersRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    preload: jest.fn(),
    remove: jest.fn(),
  };

  const mockInvitationsRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
  };

  const mockArcadesRepository = {
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockUserActive: ActiveUserInterface = {
    userId: 1,
    email: 'admin@arcade.com',
    arcadeId: 1,
    role: Role.ADMIN,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUsersRepository,
        },
        {
          provide: getRepositoryToken(Invitation),
          useValue: mockInvitationsRepository,
        },
        {
          provide: getRepositoryToken(Arcade),
          useValue: mockArcadesRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createUserDto = {
      email: 'iori@arcade.com',
      username: 'Iori',
      password: 'password123',
      invitationCode: 'ARCADE-123',
    };

    it('should create user successfully with valid invitation', async () => {
      const mockInvitation = { id: 'uuid', code: 'ARCADE-123', currentUses: 0, maxUses: 5, arcadeId: 1 };
      const hashedPassword = 'hashed_password_123';
      const savedUser = { id: 1, email: createUserDto.email, arcadeId: 1 };

      mockInvitationsRepository.findOne.mockResolvedValue(mockInvitation);
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
      mockUsersRepository.create.mockReturnValue(savedUser);
      mockUsersRepository.save.mockResolvedValue(savedUser);

      const result = await service.create(createUserDto);

      expect(mockUsersRepository.create).toHaveBeenCalledWith({
        email: createUserDto.email,
        username: createUserDto.username,
        invitationCode: createUserDto.invitationCode,
        password: hashedPassword,
        arcadeId: 1,
      });
      expect(result).toEqual(savedUser);
    });

    it('should throw BadRequestException if invitation not found', async () => {
      mockInvitationsRepository.findOne.mockResolvedValue(null);
      await expect(service.create(createUserDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if invitation is expired', async () => {
      const mockInvitation = { id: 'uuid', code: 'ARCADE-123', currentUses: 5, maxUses: 5, arcadeId: 1 };
      mockInvitationsRepository.findOne.mockResolvedValue(mockInvitation);
      await expect(service.create(createUserDto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('createOwner', () => {
    const createOwnerDto = {
      email: 'owner@arcade.com',
      username: 'owner',
      password: 'password123',
      arcadeName: 'Neo Geo Center',
    };

    it('should create arcade and owner successfully', async () => {
      const savedArcade = { id: 1, businessName: 'Neo Geo Center' };
      const hashedPassword = 'hashed_password_123';
      const savedOwner = { id: 1, email: createOwnerDto.email, arcadeId: 1, role: 'ADMIN' };

      mockArcadesRepository.create.mockReturnValue(savedArcade);
      mockArcadesRepository.save.mockResolvedValue(savedArcade);
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
      mockUsersRepository.create.mockReturnValue(savedOwner);
      mockUsersRepository.save.mockResolvedValue(savedOwner);

      const result = await service.createOwner(createOwnerDto);

      expect(mockArcadesRepository.create).toHaveBeenCalledWith({ businessName: createOwnerDto.arcadeName });
      expect(mockArcadesRepository.save).toHaveBeenCalledWith(savedArcade);
      expect(bcrypt.hash).toHaveBeenCalledWith(createOwnerDto.password, 10);
      expect(result).toEqual(savedOwner);
    });

    it('should throw ConflictException on duplicate owner email', async () => {
      const savedArcade = { id: 1, businessName: 'Neo Geo Center' };
      mockArcadesRepository.create.mockReturnValue(savedArcade);
      mockArcadesRepository.save.mockResolvedValue(savedArcade);
      mockUsersRepository.save.mockRejectedValue({ code: 'ER_DUP_ENTRY' });

      await expect(service.createOwner(createOwnerDto)).rejects.toThrow(ConflictException);
    });

    it('should catch unknown errors via loggerSentry', async () => {
      mockArcadesRepository.save.mockRejectedValue(new Error());

      await expect(service.createOwner(createOwnerDto)).rejects.toThrow('Sentry Error');
      expect(sentryUtil.loggerInternalServer).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all users for the given arcadeId', async () => {
      const mockUsers = [{ id: 1, email: 'iori@arcade.com' }];
      mockUsersRepository.find.mockResolvedValue(mockUsers);

      const result = await service.findAll(mockUserActive);

      expect(mockUsersRepository.find).toHaveBeenCalledWith({ where: { arcadeId: mockUserActive.arcadeId } });
      expect(result).toEqual(mockUsers);
    });
  });

  describe('findOne', () => {
    it('should return a user by id and arcadeId', async () => {
      const mockUserResult = { id: 1, email: 'iori@arcade.com' };
      mockUsersRepository.findOne.mockResolvedValue(mockUserResult);

      const result = await service.findOne(1, mockUserActive);

      expect(mockUsersRepository.findOne).toHaveBeenCalledWith({ where: { id: 1, arcadeId: mockUserActive.arcadeId } });
      expect(result).toEqual(mockUserResult);
    });

    it('should throw NotFoundException if user not found', async () => {
      mockUsersRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999, mockUserActive)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an existing user', async () => {
      const updateUserDto = { email: 'ioriUpdated@arcade.com' };
      const mockUserResult = { id: 1, email: 'iori@arcade.com', username: 'Iori' };
      const updatedUser = { ...mockUserResult, ...updateUserDto };

      mockUsersRepository.preload.mockResolvedValue(updatedUser);
      mockUsersRepository.save.mockResolvedValue(updatedUser);

      const result = await service.update(1, updateUserDto);

      expect(mockUsersRepository.preload).toHaveBeenCalledWith({ id: 1, ...updateUserDto });
      expect(mockUsersRepository.save).toHaveBeenCalledWith(updatedUser);
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundException if user to update does not exist', async () => {
      mockUsersRepository.preload.mockResolvedValue(undefined);

      await expect(service.update(999, {})).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException on duplicate entry during update', async () => {
      const updatedUser = { id: 1, email: 'ioriUpdated@arcade.com' };
      mockUsersRepository.preload.mockResolvedValue(updatedUser);
      mockUsersRepository.save.mockRejectedValue({ code: 'ER_DUP_ENTRY' });

      await expect(service.update(1, {})).rejects.toThrow(ConflictException);
    });

    it('should throw InternalServerErrorException on unknown error during update', async () => {
      const updatedUser = { id: 1, email: 'ioriUpdated@arcade.com' };
      mockUsersRepository.preload.mockResolvedValue(updatedUser);
      mockUsersRepository.save.mockRejectedValue(new Error());

      await expect(service.update(1, {})).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('remove', () => {
    it('should remove an existing user', async () => {
      const mockUserResult = { id: 1, email: 'iori@arcade.com' };
      
      jest.spyOn(service, 'findOne').mockResolvedValue(mockUserResult as any);
      mockUsersRepository.remove.mockResolvedValue(undefined);

      await service.remove(1, mockUserActive);

      expect(service.findOne).toHaveBeenCalledWith(1, mockUserActive);
      expect(mockUsersRepository.remove).toHaveBeenCalledWith(mockUserResult);
    });
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      const mockUserResult = { id: 1, email: 'iori@arcade.com' };
      mockUsersRepository.findOne.mockResolvedValue(mockUserResult);

      const result = await service.findByEmail('iori@arcade.com');

      expect(mockUsersRepository.findOne).toHaveBeenCalledWith({ where: { email: 'iori@arcade.com' } });
      expect(result).toEqual(mockUserResult);
    });

    it('should throw NotFoundException if user by email not found', async () => {
      mockUsersRepository.findOne.mockResolvedValue(null);

      await expect(service.findByEmail('nonexistent@arcade.com')).rejects.toThrow(NotFoundException);
    });
  });
});