import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ActiveUserInterface } from 'src/interfaces/interfaces';

export const ActiveUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): ActiveUserInterface => {
    const request = ctx
      .switchToHttp()
      .getRequest<{ user: ActiveUserInterface }>();
    return request.user;
  },
);
