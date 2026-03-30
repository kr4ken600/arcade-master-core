import {
  BadRequestException,
  Body,
  Injectable,
  NotFoundException,
  Param,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { ActiveUserInterface } from 'src/interfaces/interfaces';
import { Repository } from 'typeorm';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { Invitation } from './entities/invitation.entity';
import { loggerInternalServer } from 'src/utils/logger.util';

@Injectable()
export class InvitationsService {
  constructor(
    @InjectRepository(Invitation)
    private readonly invitationRepository: Repository<Invitation>,
  ) {}

  async create(
    createInvitationDto: CreateInvitationDto,
    user: ActiveUserInterface,
  ) {
    try {
      const randomString = Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();
      const uniqueCode = `ARCADE-${randomString}`;

      const newInvitation = this.invitationRepository.create({
        code: uniqueCode,
        maxUses: createInvitationDto.maxUses || 1,
        arcadeId: user.arcadeId,
      });

      return await this.invitationRepository.save(newInvitation);
    } catch (error) {
      throw loggerInternalServer(InvitationsService.name, error);
    }
  }

  async findAllByArcade(user: ActiveUserInterface) {
    return await this.invitationRepository.find({
      where: { arcadeId: user.arcadeId },
      order: { createdAt: 'DESC' },
    });
  }

  async updateMaxUses(
    @Param('id') id: string,
    @Body() createInvitationDto: CreateInvitationDto,
  ) {
    const invitation = await this.invitationRepository.preload({
      id: id,
      ...createInvitationDto,
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    try {
      return await this.invitationRepository.save(invitation);
    } catch (error) {
      throw loggerInternalServer(InvitationsService.name, error);
    }
  }

  async remove(id: number, user: ActiveUserInterface) {
    const invitation = await this.invitationRepository.findOne({
      where: { id: id.toString(), arcadeId: user.arcadeId },
    });
    if (!invitation) {
      throw new BadRequestException('Invitation not found');
    }
    return await this.invitationRepository.remove(invitation);
  }
}
