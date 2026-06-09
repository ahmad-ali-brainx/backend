import { IsInt, IsOptional } from 'class-validator';

export class QueryTodosDto {
  @IsOptional()
  @IsInt()
  categoryId?: number;
}
