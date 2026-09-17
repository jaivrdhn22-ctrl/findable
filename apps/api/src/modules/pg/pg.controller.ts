import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PgService } from './pg.service';
import { LayoutService } from './layout/layout.service';
import { SceneService } from './scene/scene.service';
import { PgStructureService } from './pg-structure.service';
import { CreatePgDto } from './dto/create-pg.dto';
import { UpdatePgDto } from './dto/update-pg.dto';
import { CreateFloorDto } from './dto/create-floor.dto';
import { UpdateFloorDto } from './dto/update-floor.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { CreateSeatDto } from './dto/create-seat.dto';
import { UpdateSeatDto } from './dto/update-seat.dto';
import { UpdateBlueprintLayoutDto } from './dto/blueprint.dto';
import { UpdatePgLayoutDto, ReorderFloorsDto } from './dto/layout.dto';
import { CreatePgSetupDto } from './dto/pg-setup.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { PgOwnerGuard } from './guards/pg-owner.guard';
import { PgNestedResourceGuard } from './guards/pg-nested-resource.guard';
import { Role } from '@prisma/client';

@Controller('pgs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OWNER)
export class PgController {
  constructor(
    private readonly pgService: PgService,
    private readonly layoutService: LayoutService,
    private readonly sceneService: SceneService,
    private readonly structureService: PgStructureService,
  ) {}

  @Post('setup')
  async createSetup(@Request() req: any, @Body() dto: CreatePgSetupDto) {
    return this.structureService.createPgSetup(req.user.id, dto);
  }

  @Post()
  async create(@Request() req: any, @Body() dto: CreatePgDto) {
    return this.pgService.create(req.user.id, dto);
  }

  @Get()
  async findAll(@Request() req: any) {
    return this.pgService.findAll(req.user.id);
  }

  @Get(':pgId/scene-graph')
  @UseGuards(PgOwnerGuard)
  async getSceneGraph(@Param('pgId') pgId: string) {
    return this.sceneService.getSceneGraph(pgId);
  }

  @Get(':pgId/layout')
  @UseGuards(PgOwnerGuard)
  async getLayout(@Param('pgId') pgId: string) {
    return this.layoutService.getLayout(pgId);
  }

  @Patch(':pgId/layout')
  @UseGuards(PgOwnerGuard)
  async updateLayout(@Param('pgId') pgId: string, @Body() dto: UpdatePgLayoutDto) {
    return this.layoutService.updateLayout(pgId, dto);
  }

  @Post(':pgId/layout/auto')
  @UseGuards(PgOwnerGuard)
  async applyAutoLayout(@Param('pgId') pgId: string) {
    return this.layoutService.applyAutoLayout(pgId);
  }

  @Patch(':pgId/floors/reorder')
  @UseGuards(PgOwnerGuard)
  async reorderFloors(@Param('pgId') pgId: string, @Body() dto: ReorderFloorsDto) {
    return this.structureService.reorderFloors(pgId, dto.floors);
  }

  @Get(':pgId')
  @UseGuards(PgOwnerGuard)
  async findOne(@Param('pgId') pgId: string) {
    return this.pgService.findOne(pgId);
  }

  @Patch(':pgId')
  @UseGuards(PgOwnerGuard)
  async update(@Param('pgId') pgId: string, @Body() dto: UpdatePgDto) {
    return this.pgService.update(pgId, dto);
  }

  @Delete(':pgId')
  @UseGuards(PgOwnerGuard)
  @HttpCode(HttpStatus.OK)
  async delete(@Param('pgId') pgId: string) {
    return this.pgService.delete(pgId);
  }

  @Post(':pgId/floors')
  @UseGuards(PgOwnerGuard)
  async createFloor(@Param('pgId') pgId: string, @Body() dto: CreateFloorDto) {
    return this.pgService.createFloor(pgId, dto);
  }

  @Get(':pgId/floors')
  @UseGuards(PgOwnerGuard)
  async getFloors(@Param('pgId') pgId: string) {
    return this.pgService.getFloors(pgId);
  }

  @Get(':pgId/floors/:floorId')
  @UseGuards(PgOwnerGuard)
  async getFloor(@Param('pgId') pgId: string, @Param('floorId') floorId: string) {
    return this.pgService.getFloor(pgId, floorId);
  }

  @Patch(':pgId/floors/:floorId')
  @UseGuards(PgNestedResourceGuard)
  async updateFloor(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Body() dto: UpdateFloorDto,
  ) {
    return this.pgService.updateFloor(pgId, floorId, dto);
  }

  @Delete(':pgId/floors/:floorId')
  @UseGuards(PgNestedResourceGuard)
  @HttpCode(HttpStatus.OK)
  async deleteFloor(@Param('pgId') pgId: string, @Param('floorId') floorId: string) {
    return this.pgService.deleteFloor(pgId, floorId);
  }

  @Post(':pgId/floors/:floorId/rooms')
  @UseGuards(PgNestedResourceGuard)
  async createRoom(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Body() dto: CreateRoomDto,
  ) {
    return this.pgService.createRoom(pgId, floorId, dto);
  }

  @Get(':pgId/floors/:floorId/rooms')
  @UseGuards(PgOwnerGuard)
  async getRooms(@Param('pgId') pgId: string, @Param('floorId') floorId: string) {
    return this.pgService.getRooms(pgId, floorId);
  }

  @Get(':pgId/floors/:floorId/rooms/:roomId')
  @UseGuards(PgNestedResourceGuard)
  async getRoom(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
  ) {
    return this.pgService.getRoom(pgId, floorId, roomId);
  }

  @Patch(':pgId/floors/:floorId/rooms/:roomId')
  @UseGuards(PgNestedResourceGuard)
  async updateRoom(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
    @Body() dto: UpdateRoomDto,
  ) {
    return this.pgService.updateRoom(pgId, floorId, roomId, dto);
  }

  @Delete(':pgId/floors/:floorId/rooms/:roomId')
  @UseGuards(PgNestedResourceGuard)
  @HttpCode(HttpStatus.OK)
  async deleteRoom(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
  ) {
    return this.pgService.deleteRoom(pgId, floorId, roomId);
  }

  @Post(':pgId/floors/:floorId/rooms/:roomId/seats')
  @UseGuards(PgNestedResourceGuard)
  async createSeat(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
    @Body() dto: CreateSeatDto,
  ) {
    return this.pgService.createSeat(pgId, floorId, roomId, dto);
  }

  @Get(':pgId/floors/:floorId/rooms/:roomId/seats')
  @UseGuards(PgNestedResourceGuard)
  async getSeats(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
  ) {
    return this.pgService.getSeats(pgId, floorId, roomId);
  }

  @Get(':pgId/floors/:floorId/rooms/:roomId/seats/:seatId')
  @UseGuards(PgNestedResourceGuard)
  async getSeat(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
    @Param('seatId') seatId: string,
  ) {
    return this.pgService.getSeat(pgId, floorId, roomId, seatId);
  }

  @Patch(':pgId/floors/:floorId/rooms/:roomId/seats/:seatId')
  @UseGuards(PgNestedResourceGuard)
  async updateSeat(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
    @Param('seatId') seatId: string,
    @Body() dto: UpdateSeatDto,
  ) {
    return this.pgService.updateSeat(pgId, floorId, roomId, seatId, dto);
  }

  @Delete(':pgId/floors/:floorId/rooms/:roomId/seats/:seatId')
  @UseGuards(PgNestedResourceGuard)
  @HttpCode(HttpStatus.OK)
  async deleteSeat(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
    @Param('seatId') seatId: string,
  ) {
    return this.pgService.deleteSeat(pgId, floorId, roomId, seatId);
  }

  @Get(':pgId/blueprint')
  @UseGuards(PgOwnerGuard)
  async getBlueprint(@Param('pgId') pgId: string) {
    return this.pgService.getBlueprint(pgId);
  }

  @Patch(':pgId/blueprint/layout')
  @UseGuards(PgOwnerGuard)
  async updateBlueprintLayout(@Param('pgId') pgId: string, @Body() dto: UpdateBlueprintLayoutDto) {
    return this.pgService.updateBlueprintLayout(pgId, dto);
  }

  @Patch(':pgId/blueprint/seats')
  @UseGuards(PgOwnerGuard)
  async updateSeatPositions(
    @Param('pgId') pgId: string,
    @Body() seatUpdates: { id: string; x: number; y: number }[],
  ) {
    return this.pgService.updateSeatPositions(pgId, seatUpdates);
  }
}
