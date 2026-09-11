import { Global, Module } from '@nestjs/common';
import { SeatStatusGateway } from './seat-status.gateway';

@Global()
@Module({
  providers: [SeatStatusGateway],
  exports: [SeatStatusGateway],
})
export class WebsocketModule {}
