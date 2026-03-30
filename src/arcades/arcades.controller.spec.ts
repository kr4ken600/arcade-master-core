import { Test, TestingModule } from '@nestjs/testing';
import { ArcadesController } from './arcades.controller';
import { ArcadesService } from './arcades.service';
import { CreateArcadeDto } from './dto/create-arcade.dto';

describe('ArcadesController', () => {
  let controller: ArcadesController;
  let service: ArcadesService;

  const mockArcadesService = {
    create: jest.fn((dto: CreateArcadeDto) => {
      return Promise.resolve({ id: 1, ...dto, isActive: true });
    }),
    findOne: jest.fn((name: string) => {
      return Promise.resolve({ id: 1, name, isActive: true });
    }),
    remove: jest.fn((name: string) => {
      return Promise.resolve({ message: `Arcade ${name} eliminado con éxito` });
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ArcadesController],
      providers: [
        {
          provide: ArcadesService,
          useValue: mockArcadesService,
        },
      ],
    }).compile();

    controller = module.get<ArcadesController>(ArcadesController);
    service = module.get<ArcadesService>(ArcadesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('debería llamar a arcadesService.create y retornar el nuevo arcade', async () => {
      const createArcadeDto: CreateArcadeDto = { businessName: 'Neo Geo Center' } as any;

      const result = await controller.create(createArcadeDto);

      expect(service.create).toHaveBeenCalledWith(createArcadeDto);
      expect(result).toEqual({ id: 1, ...createArcadeDto, isActive: true });
    });
  });

  describe('findOne', () => {
    it('debería llamar a arcadesService.findOne y retornar un arcade', async () => {
      const arcadeName = 'Neo Geo Center';

      const result = await controller.findOne(arcadeName);

      expect(service.findOne).toHaveBeenCalledWith(arcadeName);
      expect(result).toEqual({ id: 1, name: arcadeName, isActive: true });
    });
  });

  describe('remove', () => {
    it('debería llamar a arcadesService.remove y eliminar el arcade', async () => {
      const arcadeName = 'Neo Geo Center';

      const result = await controller.remove(arcadeName);

      expect(service.remove).toHaveBeenCalledWith(arcadeName);
      expect(result).toEqual({ message: `Arcade ${arcadeName} eliminado con éxito` });
    });
  });
});