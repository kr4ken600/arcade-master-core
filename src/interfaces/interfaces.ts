import { Role } from 'src/constants/role.enum';

export interface JwtPayload {
  sub: number;
  email: string;
  role: Role;
  arcadeId: number;
}

export interface ActiveUserInterface extends Omit<JwtPayload, 'sub'> {
  userId: number;
}

export interface SessionCreatedPayload {
  score: number;
  arcadeId: number;
  sessionId: number;
  gameId: number;
  controller: string;
}
