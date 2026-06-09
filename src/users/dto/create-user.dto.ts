import { IsEmail, IsIn, IsString, MinLength } from 'class-validator';
import { ROLES } from '../../common/role';
import type { Role } from '../../common/role';

export class CreateUserDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsEmail()
  email: string;

  @IsIn(ROLES)
  role: Role;
}
