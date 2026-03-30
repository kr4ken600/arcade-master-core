import { Test, TestingModule } from '@nestjs/testing';
import { InvitationsController } from './invitations.controller';
import { InvitationsService } from './invitations.service';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import type { ActiveUserInterface } from 'src/interfaces/interfaces';
import { Role } from 'src/constants/role.enum';

describe('InvitationsController', () => {
  let controller: InvitationsController;
  let service: InvitationsService;

  const mockInvitationsService = {
    create: jest.fn(),
    findAllByArcade: jest.fn(),
    updateMaxUses: jest.fn(),
    remove: jest.fn(),
  };

  const mockUser: ActiveUserInterface = {
    userId: 1,
    email: 'admin@arcade.com',
    arcadeId: 1,
    role: Role.ADMIN,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InvitationsController],
      providers: [
        {
          provide: InvitationsService,
          useValue: mockInvitationsService,
        },
      ],
    }).compile();

    controller = module.get<InvitationsController>(InvitationsController);
    service = module.get<InvitationsService>(InvitationsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call invitationsService.create', async () => {
      const dto: CreateInvitationDto = { maxUses: 5 };
      const expectedResult = { id: 'uuid-123', code: 'ARCADE-XYZ', maxUses: 5 };

      mockInvitationsService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(dto, mockUser);

      expect(service.create).toHaveBeenCalledWith(dto, mockUser);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('find', () => {
    it('should call invitationsService.findAllByArcade', async () => {
      const expectedResult = [{ id: 'uuid-123', code: 'ARCADE-XYZ' }];

      mockInvitationsService.findAllByArcade.mockResolvedValue(expectedResult);

      const result = await controller.find(mockUser);

      expect(service.findAllByArcade).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('should call invitationsService.updateMaxUses', async () => {
      const dto: CreateInvitationDto = { maxUses: 10 };
      const expectedResult = { id: 'uuid-123', maxUses: 10 };
      const id = 'uuid-123';

      mockInvitationsService.updateMaxUses.mockResolvedValue(expectedResult);

      const result = await controller.update(id, dto);

      expect(service.updateMaxUses).toHaveBeenCalledWith(id, dto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('remove', () => {
    it('should call invitationsService.remove', async () => {
      const id = 1;
      const expectedResult = { affected: 1 };

      mockInvitationsService.remove.mockResolvedValue(expectedResult);

      const result = await controller.remove(id, mockUser);

      expect(service.remove).toHaveBeenCalledWith(id, mockUser);
      expect(result).toEqual(expectedResult);
    });
  });
});