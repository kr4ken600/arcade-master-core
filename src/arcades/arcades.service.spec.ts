import { Test, TestingModule } from '@nestjs/testing';
import { ArcadesService } from './arcades.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Arcade } from './entities/arcade.entity';
import { ConflictException, NotFoundException } from '@nestjs/common';
import * as sentryUtil from 'src/utils/logger.util';
import { CreateArcadeDto } from './dto/create-arcade.dto';

jest.mock('src/utils/logger.util', () => ({
  loggerSentry: jest.fn().mockReturnValue(new Error('Sentry Error')),
}));

describe('ArcadesService', () => {
  let service: ArcadesService;

  const mockArcadesRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ArcadesService,
        {
          provide: getRepositoryToken(Arcade),
          useValue: mockArcadesRepository,
        },
      ],
    }).compile();

    service = module.get<ArcadesService>(ArcadesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should successfully create and save an arcade', async () => {
      const dto: CreateArcadeDto = { businessName: 'Neo Geo Center' } as any;
      const savedArcade = { id: 1, ...dto };

      mockArcadesRepository.create.mockReturnValue(dto);
      mockArcadesRepository.save.mockResolvedValue(savedArcade);

      const result = await service.create(dto);

      expect(mockArcadesRepository.create).toHaveBeenCalledWith(dto);
      expect(mockArcadesRepository.save).toHaveBeenCalledWith(dto);
      expect(result).toEqual(savedArcade);
    });

    it('should throw ConflictException if arcade already exists', async () => {
      const dto: CreateArcadeDto = { businessName: 'Neo Geo Center' } as any;
      
      mockArcadesRepository.create.mockReturnValue(dto);
      mockArcadesRepository.save.mockRejectedValue({ code: 'ER_DUP_ENTRY' });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });

    it('should throw via loggerSentry for unknown errors', async () => {
      const dto: CreateArcadeDto = { businessName: 'Neo Geo Center' } as any;
      
      mockArcadesRepository.create.mockReturnValue(dto);
      mockArcadesRepository.save.mockRejectedValue(new Error('Unknown Error'));

      await expect(service.create(dto)).rejects.toThrow('Sentry Error');
      expect(sentryUtil.loggerInternalServer).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return an arcade if found', async () => {
      const arcadeName = 'Neo Geo Center';
      const foundArcade = { id: 1, businessName: arcadeName };

      mockArcadesRepository.findOne.mockResolvedValue(foundArcade);

      const result = await service.findOne(arcadeName);

      expect(mockArcadesRepository.findOne).toHaveBeenCalledWith({
        where: { businessName: arcadeName },
      });
      expect(result).toEqual(foundArcade);
    });

    it('should throw NotFoundException if arcade is not found', async () => {
      const arcadeName = 'Unknown Center';

      mockArcadesRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(arcadeName)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete and return the result if arcade is found', async () => {
      const arcadeName = 'Neo Geo Center';
      const foundArcade = { id: 1, businessName: arcadeName };

      mockArcadesRepository.findOne.mockResolvedValue(foundArcade);
      mockArcadesRepository.delete.mockResolvedValue({ affected: 1 });

      const result = await service.remove(arcadeName);

      expect(mockArcadesRepository.findOne).toHaveBeenCalledWith({
        where: { businessName: arcadeName },
      });
      expect(mockArcadesRepository.delete).toHaveBeenCalledWith(foundArcade);
      expect(result).toEqual({ affected: 1 });
    });

    it('should throw NotFoundException if arcade is not found', async () => {
      const arcadeName = 'Unknown Center';

      mockArcadesRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(arcadeName)).rejects.toThrow(NotFoundException);
      expect(mockArcadesRepository.delete).not.toHaveBeenCalled();
    });
  });
});