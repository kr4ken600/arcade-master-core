import { Test, TestingModule } from '@nestjs/testing';
import { InvitationsService } from './invitations.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Invitation } from './entities/invitation.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import * as sentryUtil from 'src/utils/logger.util';
import type { ActiveUserInterface } from 'src/interfaces/interfaces';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { Role } from 'src/constants/role.enum';

jest.mock('src/utils/logger.util', () => ({
  loggerSentry: jest.fn().mockReturnValue(new Error('Sentry Error')),
}));

describe('InvitationsService', () => {
  let service: InvitationsService;

  const mockInvitationRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    preload: jest.fn(),
    findOne: jest.fn(),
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
      providers: [
        InvitationsService,
        {
          provide: getRepositoryToken(Invitation),
          useValue: mockInvitationRepository,
        },
      ],
    }).compile();

    service = module.get<InvitationsService>(InvitationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create and save a new invitation', async () => {
      const dto: CreateInvitationDto = { maxUses: 5 };
      const expectedInvitation = { id: 'uuid-1', code: 'ARCADE-TEST', maxUses: 5, arcadeId: 1 };

      mockInvitationRepository.create.mockReturnValue(expectedInvitation);
      mockInvitationRepository.save.mockResolvedValue(expectedInvitation);

      const result = await service.create(dto, mockUser);

      expect(mockInvitationRepository.create).toHaveBeenCalledWith({
        code: expect.stringMatching(/^ARCADE-[A-Z0-9]{6}$/),
        maxUses: 5,
        arcadeId: mockUser.arcadeId,
      });
      expect(mockInvitationRepository.save).toHaveBeenCalledWith(expectedInvitation);
      expect(result).toEqual(expectedInvitation);
    });

    it('should default maxUses to 1 if not provided', async () => {
      const dto: CreateInvitationDto = {};
      const expectedInvitation = { id: 'uuid-1', code: 'ARCADE-TEST', maxUses: 1, arcadeId: 1 };

      mockInvitationRepository.create.mockReturnValue(expectedInvitation);
      mockInvitationRepository.save.mockResolvedValue(expectedInvitation);

      await service.create(dto, mockUser);

      expect(mockInvitationRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ maxUses: 1 }),
      );
    });

    it('should catch errors via loggerSentry', async () => {
      const dto: CreateInvitationDto = { maxUses: 5 };

      mockInvitationRepository.create.mockReturnValue({});
      mockInvitationRepository.save.mockRejectedValue(new Error());

      await expect(service.create(dto, mockUser)).rejects.toThrow('Sentry Error');
      expect(sentryUtil.loggerInternalServer).toHaveBeenCalled();
    });
  });

  describe('findAllByArcade', () => {
    it('should return invitations for the user arcade', async () => {
      const expectedInvitations = [{ id: 'uuid-1' }];

      mockInvitationRepository.find.mockResolvedValue(expectedInvitations);

      const result = await service.findAllByArcade(mockUser);

      expect(mockInvitationRepository.find).toHaveBeenCalledWith({
        where: { arcadeId: mockUser.arcadeId },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(expectedInvitations);
    });
  });

  describe('updateMaxUses', () => {
    it('should update maxUses of an invitation', async () => {
      const id = 'uuid-1';
      const dto: CreateInvitationDto = { maxUses: 10 };
      const preloadedInvitation = { id, maxUses: 10 };

      mockInvitationRepository.preload.mockResolvedValue(preloadedInvitation);
      mockInvitationRepository.save.mockResolvedValue(preloadedInvitation);

      const result = await service.updateMaxUses(id, dto);

      expect(mockInvitationRepository.preload).toHaveBeenCalledWith({ id, ...dto });
      expect(mockInvitationRepository.save).toHaveBeenCalledWith(preloadedInvitation);
      expect(result).toEqual(preloadedInvitation);
    });

    it('should throw NotFoundException if invitation is not found', async () => {
      const id = 'uuid-1';
      const dto: CreateInvitationDto = { maxUses: 10 };

      mockInvitationRepository.preload.mockResolvedValue(null);

      await expect(service.updateMaxUses(id, dto)).rejects.toThrow(NotFoundException);
    });

    it('should catch save errors via loggerSentry', async () => {
      const id = 'uuid-1';
      const dto: CreateInvitationDto = { maxUses: 10 };
      const preloadedInvitation = { id, maxUses: 10 };

      mockInvitationRepository.preload.mockResolvedValue(preloadedInvitation);
      mockInvitationRepository.save.mockRejectedValue(new Error());

      await expect(service.updateMaxUses(id, dto)).rejects.toThrow('Sentry Error');
      expect(sentryUtil.loggerInternalServer).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should remove an invitation successfully', async () => {
      const id = 1;
      const foundInvitation = { id: '1', arcadeId: 1 };

      mockInvitationRepository.findOne.mockResolvedValue(foundInvitation);
      mockInvitationRepository.remove.mockResolvedValue(foundInvitation);

      const result = await service.remove(id, mockUser);

      expect(mockInvitationRepository.findOne).toHaveBeenCalledWith({
        where: { id: id.toString(), arcadeId: mockUser.arcadeId },
      });
      expect(mockInvitationRepository.remove).toHaveBeenCalledWith(foundInvitation);
      expect(result).toEqual(foundInvitation);
    });

    it('should throw BadRequestException if invitation is not found', async () => {
      const id = 1;

      mockInvitationRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(id, mockUser)).rejects.toThrow(BadRequestException);
      expect(mockInvitationRepository.remove).not.toHaveBeenCalled();
    });
  });
});