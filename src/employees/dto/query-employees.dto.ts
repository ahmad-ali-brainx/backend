import { IsIn, IsOptional } from 'class-validator';
import { ROLES } from '../../common/role';
import type { Role } from '../../common/role';

export class QueryEmployeesDto {
  @IsOptional()
  @IsIn(ROLES)
  role?: Role;
}
