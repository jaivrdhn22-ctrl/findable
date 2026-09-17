import { Injectable } from '@nestjs/common';
import { Role, User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByPhone(phone: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { phone } });
  }

  async findOrCreateByPhone(phone: string, role: Role): Promise<User> {
    const existing = await this.findByPhone(phone);
    if (existing) {
      return existing;
    }

    return this.prisma.user.create({
      data: { phone, role },
    });
  }

  async updateProfile(id: string, data: { name?: string }): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async setOtp(id: string, otpHash: string, expiresAt: Date): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        otpCode: otpHash,
        otpExpiresAt: expiresAt,
      },
    });
  }

  async clearOtp(id: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        otpCode: null,
        otpExpiresAt: null,
      },
    });
  }

  async getSessionSummary(userId: string) {
    const [user, ownedPgCount, activeMembershipCount] = await Promise.all([
      this.findById(userId),
      this.prisma.pG.count({ where: { ownerId: userId } }),
      this.prisma.membership.count({
        where: { tenantId: userId, status: 'ACTIVE' },
      }),
    ]);

    return { user, ownedPgCount, activeMembershipCount };
  }
}
