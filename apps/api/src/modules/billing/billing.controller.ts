import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { BillingService } from './billing.service';
import { CreatePaymentDto, RecordPaymentDto } from './dto/create-payment.dto';
import { CreateAgreementDto } from './dto/create-agreement.dto';
import { CreateUtilityChargeDto } from './dto/create-utility-charge.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('billing')
@UseGuards(JwtAuthGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('payments')
  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  async createPayment(@Body() dto: CreatePaymentDto) {
    return this.billingService.createPayment(dto);
  }

  @Post('payments/record')
  async recordPayment(@Body() dto: RecordPaymentDto) {
    return this.billingService.recordPayment(dto);
  }

  @Get('payments/membership/:membershipId')
  async getMembershipPayments(@Param('membershipId') membershipId: string) {
    return this.billingService.getMembershipPayments(membershipId);
  }

  @Post('agreements')
  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  async createAgreement(@Body() dto: CreateAgreementDto) {
    return this.billingService.createAgreement(dto);
  }

  @Post('utility-charges')
  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  async createUtilityCharge(@Body() dto: CreateUtilityChargeDto) {
    return this.billingService.createUtilityCharge(dto);
  }
}
