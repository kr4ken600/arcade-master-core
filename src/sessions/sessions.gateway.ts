import { OnEvent } from '@nestjs/event-emitter';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import type { SessionCreatedPayload } from 'src/interfaces/interfaces';

@WebSocketGateway({ cors: true })
export class SessionsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`🎮 Jugador conectado a la sala de Arcade: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`👋 Jugador desconectado: ${client.id}`);
  }

  @OnEvent('session.created')
  broadcastNewRecord(payload: SessionCreatedPayload) {
    this.server.emit('newHighScore', {
      message: '¡NUEVO RÉCORD ESTABLECIDO!',
      score: payload.score,
      arcadeId: payload.arcadeId,
      sessionId: payload.sessionId,
      controller: payload.controller,
    });
  }
}
