import { Controller, Get, Post, Put, Patch, Delete, Body, Param, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { PgService } from './pg.service';
import { CreatePgDto } from './dto/create-pg.dto';
import { UpdatePgDto } from './dto/update-pg.dto';
import { CreateFloorDto } from './dto/create-floor.dto';
import { UpdateFloorDto } from './dto/update-floor.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { CreateSeatDto } from './dto/create-seat.dto';
import { UpdateSeatDto } from './dto/update-seat.dto';
import { SaveBlueprintDto, UpdateBlueprintLayoutDto } from './dto/blueprint.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { PgOwnerGuard } from './guards/pg-owner.guard';
import { PgNestedResourceGuard } from './guards/pg-nested-resource.guard';
import { Role } from '@prisma/client';
import { BlueprintData } from '@findable/shared-types';

@Controller('pgs')
export class PgController {
  constructor(private readonly pgService: PgService) {}

  // PG CRUD
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  async create(@Request() req: any, @Body() dto: CreatePgDto) {
    const ownerId = req.user?.id;
    return this.pgService.create(ownerId, dto);
  }

  @Get()
  async findAll(@Request() req: any) {
    const ownerId = req.user?.id;
    return this.pgService.findAll(ownerId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.pgService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgOwnerGuard)
  async update(@Param('id') id: string, @Body() dto: UpdatePgDto) {
    return this.pgService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgOwnerGuard)
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string) {
    return this.pgService.delete(id);
  }

  // Floor CRUD
  @Post(':pgId/floors')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgOwnerGuard)
  async createFloor(@Param('pgId') pgId: string, @Body() dto: CreateFloorDto) {
    return this.pgService.createFloor(pgId, dto);
  }

  @Get(':pgId/floors')
  async getFloors(@Param('pgId') pgId: string) {
    return this.pgService.getFloors(pgId);
  }

  @Get(':pgId/floors/:floorId')
  async getFloor(@Param('pgId') pgId: string, @Param('floorId') floorId: string) {
    return this.pgService.getFloor(pgId, floorId);
  }

  @Patch(':pgId/floors/:floorId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgNestedResourceGuard)
  async updateFloor(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Body() dto: UpdateFloorDto,
  ) {
    return this.pgService.updateFloor(pgId, floorId, dto);
  }

  @Delete(':pgId/floors/:floorId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgNestedResourceGuard)
  @HttpCode(HttpStatus.OK)
  async deleteFloor(@Param('pgId') pgId: string, @Param('floorId') floorId: string) {
    return this.pgService.deleteFloor(pgId, floorId);
  }

  // Room CRUD
  @Post(':pgId/floors/:floorId/rooms')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgNestedResourceGuard)
  async createRoom(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Body() dto: CreateRoomDto,
  ) {
    return this.pgService.createRoom(pgId, floorId, dto);
  }

  @Get(':pgId/floors/:floorId/rooms')
  async getRooms(@Param('pgId') pgId: string, @Param('floorId') floorId: string) {
    return this.pgService.getRooms(pgId, floorId);
  }

  @Get(':pgId/floors/:floorId/rooms/:roomId')
  async getRoom(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
  ) {
    return this.pgService.getRoom(pgId, floorId, roomId);
  }

  @Patch(':pgId/floors/:floorId/rooms/:roomId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgNestedResourceGuard)
  @HttpCode(HttpStatus.OK)
  async deleteRoom(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
  ) {
    return this.pgService.deleteRoom(pgId, floorId, roomId);
  }

  // Seat CRUD
  @Post(':pgId/floors/:floorId/rooms/:roomId/seats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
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
  async getSeats(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
  ) {
    return this.pgService.getSeats(pgId, floorId, roomId);
  }

  @Get(':pgId/floors/:floorId/rooms/:roomId/seats/:seatId')
  async getSeat(
    @Param('pgId') pgId: string,
    @Param('floorId') floorId: string,
    @Param('roomId') roomId: string,
    @Param('seatId') seatId: string,
  ) {
    return this.pgService.getSeat(pgId, floorId, roomId, seatId);
  }

  @Patch(':pgId/floors/:floorId/rooms/:roomId/seats/:seatId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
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

  // Blueprint API
  @Get(':id/blueprint')
  async getBlueprint(@Param('id') id: string): Promise<BlueprintData> {
    return this.pgService.getBlueprint(id);
  }

  @Post(':id/blueprint')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgOwnerGuard)
  async saveBlueprint(@Param('id') id: string, @Body() dto: SaveBlueprintDto) {
    // This is for full blueprint replacement - delegates to layout update for now
    return this.pgService.updateBlueprintLayout(id, dto as any);
  }

  @Patch(':id/blueprint/layout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgOwnerGuard)
  async updateBlueprintLayout(@Param('id') id: string, @Body() dto: UpdateBlueprintLayoutDto) {
    return this.pgService.updateBlueprintLayout(id, dto);
  }

  @Patch(':id/blueprint/seats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgOwnerGuard)
  async updateSeatPositions(
    @Param('id') id: string,
    @Body() seatUpdates: { id: string; x: number; y: number }[],
  ) {
    return this.pgService.updateSeatPositions(id, seatUpdates);
  }
}