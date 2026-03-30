import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { Invitation } from 'src/invitations/entities/invitation.entity';
import { loggerInternalServer } from 'src/utils/logger.util';
import { RegisterOwnerDto } from './dto/register-owner.dto';
import { Arcade } from 'src/arcades/entities/arcade.entity';
import { Role } from 'src/constants/role.enum';
import type { ActiveUserInterface } from 'src/interfaces/interfaces';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Invitation)
    private readonly invitationsRepository: Repository<Invitation>,
    @InjectRepository(Arcade)
    private readonly arcadesRepository: Repository<Arcade>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const invitation = await this.invitationsRepository.findOne({
        where: { code: createUserDto.invitationCode },
      });

      if (!invitation) {
        throw new BadRequestException('Código de invitación inválido');
      }
      if (invitation.currentUses >= invitation.maxUses) {
        throw new BadRequestException(
          'Este código de invitación ya expiró o alcanzó su límite',
        );
      }

      const { password, ...userData } = createUserDto;

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = this.usersRepository.create({
        ...userData,
        password: hashedPassword,
        arcadeId: invitation.arcadeId,
      });

      invitation.currentUses += 1;
      await this.invitationsRepository.save(invitation);

      return await this.usersRepository.save(newUser);
    } catch (error: unknown) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'ER_DUP_ENTRY'
      ) {
        throw new ConflictException(
          'Correo o nombre de usuario ya esta en uso',
        );
      }

      throw loggerInternalServer(UsersService.name, error);
    }
  }

  async createOwner(createOwnerDto: RegisterOwnerDto) {
    try {
      const newArcade = this.arcadesRepository.create({
        businessName: createOwnerDto.arcadeName,
      });

      const savedArcade = await this.arcadesRepository.save(newArcade);

      const { password, ...userData } = createOwnerDto;
      const hashedPassword = await bcrypt.hash(password, 10);

      const newOwner = this.usersRepository.create({
        ...userData,
        password: hashedPassword,
        role: Role.ADMIN,
        arcadeId: savedArcade.id,
      });

      return await this.usersRepository.save(newOwner);
    } catch (error: unknown) {
      if (error instanceof HttpException) {
        throw error;
      }
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'ER_DUP_ENTRY'
      ) {
        throw new ConflictException('El correo ya está registrado.');
      }
      throw loggerInternalServer(UsersService.name, error);
    }
  }

  async findAll(user: ActiveUserInterface): Promise<User[]> {
    return await this.usersRepository.find({
      where: { arcadeId: user.arcadeId },
    });
  }

  async findOne(id: number, userActive: ActiveUserInterface): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id, arcadeId: userActive.arcadeId },
    });

    if (!user) {
      throw new NotFoundException(`El usuario con ID ${id} no existe`);
    }

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.usersRepository.preload({
      id: id,
      ...updateUserDto,
    });

    if (!user) {
      throw new NotFoundException(
        `No se puede actualizar: El usuario #${id} no existe`,
      );
    }

    try {
      return await this.usersRepository.save(user);
    } catch (error: unknown) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'ER_DUP_ENTRY'
      ) {
        throw new ConflictException(
          'Correo o nombre de usuario ya esta en uso',
        );
      }

      throw new InternalServerErrorException();
    }
  }

  async remove(id: number, userActive: ActiveUserInterface) {
    const user = await this.findOne(id, userActive);

    await this.usersRepository.remove(user);
  }

  async findByEmail(email: string) {
    const user = await this.usersRepository.findOne({
      where: { email: email },
    });

    if (!user) {
      throw new NotFoundException(`El usuario con email ${email} no existe`);
    }

    return user;
  }
}
