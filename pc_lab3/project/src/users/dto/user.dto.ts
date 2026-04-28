import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'Андрій Коваленко' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'andrii@example.com' })
  @IsEmail()
  email: string;
}

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Андрій Коваленко' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 'andrii@example.com' })
  @IsEmail()
  @IsOptional()
  email?: string;
}
