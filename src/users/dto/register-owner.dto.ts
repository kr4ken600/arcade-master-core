import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterOwnerDto {
  @ApiProperty({
    description:
      'Correo electronico del usuario propietario de un salón (Arcade)',
    example: 'test@test.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Nombre del usuario propietario de un salón (Arcade)',
    example: 'ElManco',
  })
  @IsString()
  username: string;

  @ApiProperty({
    description: 'Contraseña del usuario propietario de un salón (Arcade)',
    example: 'p4ssw0rd!',
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({
    description: 'Nombre del nuevo salón que va a fundar',
    example: 'Arcade Name',
  })
  @IsString()
  @IsNotEmpty()
  arcadeName: string;
}
