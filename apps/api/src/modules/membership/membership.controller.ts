import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { MembershipService } from './membership.service';
import { CreateJoinCodeDto } from './dto/create-join-code.dto';
import { SubmitJoinRequestDto, ReviewJoinRequestDto } from './dto/join-request.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OwnerMembershipGuard } from './guards/owner-membership.guard';

@Controller('membership')
export class MembershipController {
  constructor(private readonly membershipService: MembershipService) {}

  @Post('join-code')
  @UseGuards(JwtAuthGuard, OwnerMembershipGuard)
  async generateJoinCode(@Request() req: any, @Body() dto: CreateJoinCodeDto) {
    const ownerId = req.user?.id || 'mock-owner-id';
    return this.membershipService.generateJoinCode(ownerId, dto);
  }

  @Post('join-request')
  @UseGuards(JwtAuthGuard)
  async submitJoinRequest(@Request() req: any, @Body() dto: SubmitJoinRequestDto) {
    const tenantId = req.user?.id || 'mock-tenant-id';
    return this.membershipService.submitJoinRequest(tenantId, dto);
  }

  @Post('review-request')
  @UseGuards(JwtAuthGuard, OwnerMembershipGuard)
  async reviewJoinRequest(@Request() req: any, @Body() dto: ReviewJoinRequestDto) {
    const ownerId = req.user?.id || 'mock-owner-id';
    return this.membershipService.reviewJoinRequest(ownerId, dto);
  }

  @Get('pg/:pgId')
  @UseGuards(JwtAuthGuard, OwnerMembershipGuard)
  async getPgMemberships(@Param('pgId') pgId: string) {
    return this.membershipService.getPgMemberships(pgId);
  }
}
