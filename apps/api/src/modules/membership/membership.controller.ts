import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { MembershipService } from './membership.service';
import { CreateJoinCodeDto } from './dto/create-join-code.dto';
import { SubmitJoinRequestDto, ReviewJoinRequestDto } from './dto/join-request.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { PgOwnerGuard } from '../pg/guards/pg-owner.guard';

@Controller('membership')
export class MembershipController {
  constructor(private readonly membershipService: MembershipService) {}

  // Join Code Generation (Owner only)
  @Post('join-code')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  async generateJoinCode(@Request() req: any, @Body() dto: CreateJoinCodeDto) {
    const ownerId = req.user?.id;
    return this.membershipService.generateJoinCode(ownerId, dto);
  }

  // Join Code Validation (Public - for tenant to validate before joining)
  @Post('join-code/validate')
  async validateJoinCode(@Body('code') code: string) {
    return this.membershipService.validateJoinCode(code);
  }

  // Tenant Join Request
  @Post('join-request')
  @UseGuards(JwtAuthGuard)
  async submitJoinRequest(@Request() req: any, @Body() dto: SubmitJoinRequestDto) {
    const tenantId = req.user?.id;
    return this.membershipService.submitJoinRequest(tenantId, dto);
  }

  // Owner: Review Join Request (Approve/Reject)
  @Post('review-request')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  async reviewJoinRequest(@Request() req: any, @Body() dto: ReviewJoinRequestDto) {
    const ownerId = req.user?.id;
    return this.membershipService.reviewJoinRequest(ownerId, dto);
  }

  // Owner: Get Pending Join Requests for PG
  @Get('pg/:pgId/join-requests')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @UseGuards(PgOwnerGuard)
  async getPgJoinRequests(@Param('pgId') pgId: string, @Request() req: any) {
    const ownerId = req.user?.id;
    return this.membershipService.getPgJoinRequests(pgId, ownerId);
  }

  // Get Membership Details
  @Get(':membershipId')
  @UseGuards(JwtAuthGuard)
  async getMembership(@Param('membershipId') membershipId: string) {
    return this.membershipService.getMembership(membershipId);
  }

  // Get Current User's Memberships
  @Get('me/memberships')
  @UseGuards(JwtAuthGuard)
  async getMyMemberships(@Request() req: any) {
    const tenantId = req.user?.id;
    return this.membershipService.getMyMemberships(tenantId);
  }
}