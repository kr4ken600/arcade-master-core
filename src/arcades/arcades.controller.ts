import { Controller, Get, Post, Body, Param, Delete } from '@nestjs/common';
import { ArcadesService } from './arcades.service';
import { CreateArcadeDto } from './dto/create-arcade.dto';
import { Role } from 'src/constants/role.enum';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('arcades')
export class ArcadesController {
  constructor(private readonly arcadesService: ArcadesService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() createArcadeDto: CreateArcadeDto) {
    return this.arcadesService.create(createArcadeDto);
  }

  @Get(':name')
  findOne(@Param('name') name: string) {
    return this.arcadesService.findOne(name);
  }

  @Delete(':name')
  @Roles(Role.ADMIN)
  remove(@Param('name') name: string) {
    return this.arcadesService.remove(name);
  }
}
