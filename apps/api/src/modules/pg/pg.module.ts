import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PgController } from './pg.controller';
import { PgService } from './pg.service';
import { PgStructureService } from './pg-structure.service';
import { LayoutService } from './layout/layout.service';
import { SceneService } from './scene/scene.service';
import { PgOwnerGuard } from './guards/pg-owner.guard';
import { PgNestedResourceGuard } from './guards/pg-nested-resource.guard';

@Module({
  imports: [AuthModule],
  controllers: [PgController],
  providers: [PgService, PgStructureService, LayoutService, SceneService, PgOwnerGuard, PgNestedResourceGuard],
  exports: [PgService, PgStructureService, LayoutService, SceneService, PgOwnerGuard, PgNestedResourceGuard],
})
export class PgModule {}
