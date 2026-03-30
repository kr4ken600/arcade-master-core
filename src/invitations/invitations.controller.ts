import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { InvitationsService } from './invitations.service';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import type { ActiveUserInterface } from 'src/interfaces/interfaces';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/constants/role.enum';
import { ActiveUser } from 'src/auth/decorators/active-user.decorator';

@ApiTags('Games')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Controller('invitations')
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(
    @Body() createInvitationDto: CreateInvitationDto,
    @ActiveUser() user: ActiveUserInterface,
  ) {
    return this.invitationsService.create(createInvitationDto, user);
  }

  @Get()
  @Roles(Role.ADMIN)
  find(@ActiveUser() user: ActiveUserInterface) {
    return this.invitationsService.findAllByArcade(user);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(
    @Param('id') id: string,
    @Body() createInvitationDto: CreateInvitationDto,
  ) {
    return this.invitationsService.updateMaxUses(id, createInvitationDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser() user: ActiveUserInterface,
  ) {
    return this.invitationsService.remove(id, user);
  }
}
