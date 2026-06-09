import { IsEmail, IsIn, IsString, MinLength } from 'class-validator';
import { ROLES } from '../../common/role';
import type { Role } from '../../common/role';

export class CreateEmployeeDto {
  @IsString()
  @MinLength(1, { message: 'name must not be empty' })
  name: string;

  @IsEmail()
  email: string;

  @IsIn(ROLES, { message: 'role must be INTERN, ENGINEER, or ADMIN' })
  role: Role;
}
