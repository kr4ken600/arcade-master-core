import { Test, TestingModule } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';
import { Role } from 'src/constants/role.enum';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  beforeEach(async () => {
    process.env.JWT_SECRET = 'test_secret';

    const module: TestingModule = await Test.createTestingModule({
      providers: [JwtStrategy],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('debería retornar un objeto de usuario basado en el payload del JWT', async () => {
      const mockPayload = {
        sub: 99,
        email: 'rugal@arcade.com',
        arcadeId: 1,
        role: Role.PLAYER,
      };

      const result = await strategy.validate(mockPayload);

      expect(result).toEqual({
        userId: 99,
        email: 'rugal@arcade.com',
        arcadeId: 1,
        role: Role.PLAYER,
      });
    });
  });
});