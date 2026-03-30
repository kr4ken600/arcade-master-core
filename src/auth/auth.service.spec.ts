import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from 'src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UnauthorizedException } from '@nestjs/common';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;

  const mockUsersService = {
    findByEmail: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('login', () => {
    it('debería retornar un token y los datos del usuario', async () => {
      const loginDto = { email: 'iori@arcade.com', password: 'password123' };
      const mockUser = {
        id: 1,
        email: 'iori@arcade.com',
        arcadeId: 1,
        username: 'Iori Yagami',
        role: 'PLAYER',
        password: 'hashed_password',
      };

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockJwtService.sign.mockReturnValue('mock_jwt_token');

      const result = await service.login(loginDto.email, loginDto.password);

      expect(mockUsersService.findByEmail).toHaveBeenCalledWith('iori@arcade.com');
      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashed_password');
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: mockUser.id,
        email: mockUser.email,
        arcadeId: mockUser.arcadeId,
        role: mockUser.role,
      });

      expect(result).toEqual({
        user: { username:  mockUser.username, id: mockUser.id },
        access_token: 'mock_jwt_token',
      });
    });
  });
});