import { Injectable } from '@nestjs/common';
import { CreatePaymentDto, RecordPaymentDto } from './dto/create-payment.dto';
import { CreateAgreementDto } from './dto/create-agreement.dto';
import { CreateUtilityChargeDto } from './dto/create-utility-charge.dto';

@Injectable()
export class BillingService {
  async createPayment(dto: CreatePaymentDto) {
    // TODO: Create rent/deposit payment invoice linked to membership
    return {
      id: 'mock-payment-id-1',
      membershipId: dto.membershipId,
      type: dto.type,
      amount: dto.amount,
      dueDate: dto.dueDate,
      status: 'PENDING',
      createdAt: new Date(),
    };
  }

  async recordPayment(dto: RecordPaymentDto) {
    // TODO: Verify Razorpay webhook signature or manual cash receipt recording, update payment status to PAID
    return {
      id: dto.paymentId,
      status: 'PAID',
      method: dto.method,
      gatewayRef: dto.gatewayRef || 'PAY_MOCK_12389',
      paidAt: new Date(),
    };
  }

  async getMembershipPayments(membershipId: string) {
    // TODO: Query payments for specific tenant membership
    return [
      {
        id: 'mock-payment-id-1',
        membershipId,
        type: 'RENT',
        amount: 8500,
        dueDate: '2026-10-05T00:00:00.000Z',
        status: 'PENDING',
      },
    ];
  }

  async createAgreement(dto: CreateAgreementDto) {
    // TODO: Generate PDF lease agreement snapshot and record signature metadata
    return {
      id: 'mock-agreement-id-1',
      membershipId: dto.membershipId,
      documentUrl: dto.documentUrl,
      validUntil: dto.validUntil,
      termsSnapshot: dto.termsSnapshot,
      createdAt: new Date(),
    };
  }

  async createUtilityCharge(dto: CreateUtilityChargeDto) {
    // TODO: Split utility charge across occupied seats in room based on splitMethod (EQUAL / METERED)
    return {
      id: 'mock-utility-id-1',
      roomId: dto.roomId,
      pgId: dto.pgId,
      type: dto.type,
      amount: dto.amount,
      splitMethod: dto.splitMethod,
      perSeatShare: dto.amount / 2, // Example 2-seater split
      createdAt: new Date(),
    };
  }
}
