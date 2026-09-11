import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Role } from '@prisma/client';

@Injectable()
export class OwnerMembershipGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || user.role !== Role.OWNER) {
      throw new ForbiddenException('Only PG Owners are authorized to perform membership management operations.');
    }

    // TODO: Verify that user.id matches the ownerId of the target PG in the database
    return true;
  }
}
