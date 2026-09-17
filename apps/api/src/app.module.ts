import { Module } from '@nestjs/common';
import { WebsocketModule } from './websocket/websocket.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { PgModule } from './modules/pg/pg.module';
import { MembershipModule } from './modules/membership/membership.module';
import { BillingModule } from './modules/billing/billing.module';
import { NoticesModule } from './modules/notices/notices.module';
import { DiscoveryModule } from './modules/discovery/discovery.module';

@Module({
  imports: [
    WebsocketModule,
    PrismaModule,
    AuthModule,
    UsersModule,
    PgModule,
    MembershipModule,
    BillingModule,
    NoticesModule,
    DiscoveryModule,
  ],
})
export class AppModule {}
