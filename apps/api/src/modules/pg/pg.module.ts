import { Module } from '@nestjs/common';
import { PgController } from './pg.controller';
import { PgService } from './pg.service';
import { PgOwnerGuard } from './guards/pg-owner.guard';
import { PgNestedResourceGuard } from './guards/pg-nested-resource.guard';

@Module({
  controllers: [PgController],
  providers: [PgService, PgOwnerGuard, PgNestedResourceGuard],
  exports: [PgService, PgOwnerGuard, PgNestedResourceGuard],
})
export class PgModule {}
