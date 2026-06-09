import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(ownerId: string, dto: CreateCategoryDto) {
    return this.databaseService.category.create({
      data: {
        name: dto.name,
        ownerId,
      },
    });
  }

  async findAll(ownerId: string) {
    return this.databaseService.category.findMany({
      where: { ownerId },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(ownerId: string, id: number) {
    const row = await this.databaseService.category.findFirst({
      where: { id, ownerId },
    });
    if (!row) {
      throw new NotFoundException('Category not found');
    }
    return row;
  }

  async update(ownerId: string, id: number, dto: UpdateCategoryDto) {
    await this.findOne(ownerId, id);
    return this.databaseService.category.update({
      where: { id },
      data: dto,
    });
  }

  async remove(ownerId: string, id: number) {
    await this.findOne(ownerId, id);
    return this.databaseService.category.delete({
      where: { id },
    });
  }

  /** Ensures the category exists and belongs to `ownerId`. */
  async assertOwned(ownerId: string, categoryId: number) {
    const row = await this.databaseService.category.findFirst({
      where: { id: categoryId, ownerId },
    });
    if (!row) {
      throw new ForbiddenException('Category does not belong to this user');
    }
    return row;
  }
}
