import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class SeatStatusGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`Client connected to real-time seat status: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_pg_room')
  handleJoinPgRoom(client: Socket, payload: { pgId: string }) {
    client.join(`pg_${payload.pgId}`);
    return { status: 'joined', pgId: payload.pgId };
  }

  // TODO: Broadcast seat status change (VACANT, OCCUPIED, RESERVED, LOCKED) to all subscribers of a PG room
  notifySeatStatusChange(pgId: string, seatId: string, status: string, tenantId?: string) {
    this.server.to(`pg_${pgId}`).emit('seat_status_updated', {
      seatId,
      status,
      tenantId,
      timestamp: new Date().toISOString(),
    });
  }
}
