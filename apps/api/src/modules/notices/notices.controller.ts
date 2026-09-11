import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { NoticesService } from './notices.service';
import { CreateNoticeDto } from './dto/create-notice.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('notices')
@UseGuards(JwtAuthGuard)
export class NoticesController {
  constructor(private readonly noticesService: NoticesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.OWNER, Role.STAFF)
  async create(@Body() dto: CreateNoticeDto) {
    return this.noticesService.create(dto);
  }

  @Get('pg/:pgId')
  async findByPg(@Param('pgId') pgId: string) {
    return this.noticesService.findByPg(pgId);
  }
}
