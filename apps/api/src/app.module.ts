import { Module } from '@nestjs/common';
import { RedisModule } from './redis/redis.module';
import { WebsocketModule } from './websocket/websocket.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { PgModule } from './modules/pg/pg.module';
import { MembershipModule } from './modules/membership/membership.module';
import { BillingModule } from './modules/billing/billing.module';
import { NoticesModule } from './modules/notices/notices.module';
import { DiscoveryModule } from './modules/discovery/discovery.module';

@Module({
  imports: [
    RedisModule,
    WebsocketModule,
    PrismaModule,
    AuthModule,
    PgModule,
    MembershipModule,
    BillingModule,
    NoticesModule,
    DiscoveryModule,
  ],
})
export class AppModule { }
