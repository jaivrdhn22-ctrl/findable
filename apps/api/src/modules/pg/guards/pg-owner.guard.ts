import { Injectable, CanActivate, ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class PgOwnerGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || user.role !== Role.OWNER) {
      throw new ForbiddenException('Only PG Owners are authorized to perform this operation');
    }

    const pgId = request.params.pgId || request.params.id || request.body.pgId;
    if (!pgId) {
      throw new ForbiddenException('PG ID is required');
    }

    const pg = await this.prisma.pG.findUnique({
      where: { id: pgId },
      select: { ownerId: true },
    });

    if (!pg) {
      throw new NotFoundException('PG not found');
    }

    if (pg.ownerId !== user.id) {
      throw new ForbiddenException('You do not own this PG');
    }

    return true;
  }
}