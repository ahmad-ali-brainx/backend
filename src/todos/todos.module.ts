import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { DatabaseModule } from 'src/database/database.module';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [CategoriesController, TodosController],
  providers: [CategoriesService, TodosService],
})
export class TodosModule {}
