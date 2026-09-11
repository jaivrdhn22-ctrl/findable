import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { PgService } from './pg.service';
import { CreatePgDto } from './dto/create-pg.dto';
import { UpdatePgDto } from './dto/update-pg.dto';
import { SaveBlueprintDto } from './dto/blueprint.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('pgs')
export class PgController {
  constructor(private readonly pgService: PgService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  async create(@Request() req: any, @Body() dto: CreatePgDto) {
    const ownerId = req.user?.id || 'mock-owner-id';
    return this.pgService.create(ownerId, dto);
  }

  @Get()
  async findAll() {
    return this.pgService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.pgService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  async update(@Param('id') id: string, @Body() dto: UpdatePgDto) {
    return this.pgService.update(id, dto);
  }

  @Get(':id/blueprint')
  async getBlueprint(@Param('id') id: string) {
    return this.pgService.getBlueprint(id);
  }

  @Post(':id/blueprint')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  async saveBlueprint(@Param('id') id: string, @Body() dto: SaveBlueprintDto) {
    return this.pgService.saveBlueprint(id, dto);
  }
}
