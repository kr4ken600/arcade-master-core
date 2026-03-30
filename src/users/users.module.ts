import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Invitation } from 'src/invitations/entities/invitation.entity';
import { Arcade } from 'src/arcades/entities/arcade.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Invitation, Arcade])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
