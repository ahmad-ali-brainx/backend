import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CategoriesService } from './categories.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

@Injectable()
export class TodosService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(ownerId: string, dto: CreateTodoDto) {
    if (dto.categoryId != null) {
      await this.categoriesService.assertOwned(ownerId, dto.categoryId);
    }
    return this.databaseService.todo.create({
      data: {
        title: dto.title,
        ownerId,
        categoryId: dto.categoryId ?? undefined,
      },
      include: { category: true },
    });
  }

  async findAll(ownerId: string, categoryId?: number) {
    return this.databaseService.todo.findMany({
      where: {
        ownerId,
        ...(categoryId != null ? { categoryId } : {}),
      },
      orderBy: [{ completed: 'asc' }, { updatedAt: 'desc' }],
      include: { category: true },
    });
  }

  async findOne(ownerId: string, id: number) {
    const row = await this.databaseService.todo.findFirst({
      where: { id, ownerId },
      include: { category: true },
    });
    if (!row) {
      throw new NotFoundException('Todo not found');
    }
    return row;
  }

  async update(ownerId: string, id: number, dto: UpdateTodoDto) {
    await this.findOne(ownerId, id);
    if (dto.categoryId !== undefined && dto.categoryId !== null) {
      await this.categoriesService.assertOwned(ownerId, dto.categoryId);
    }

    return this.databaseService.todo.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.completed !== undefined ? { completed: dto.completed } : {}),
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
      },
      include: { category: true },
    });
  }

  async remove(ownerId: string, id: number) {
    await this.findOne(ownerId, id);
    return this.databaseService.todo.delete({
      where: { id },
    });
  }
}
