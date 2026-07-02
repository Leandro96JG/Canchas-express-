import 'express';

declare module 'express' {
  interface Request {
    user?: {
      userId: number;
      roleId: number;
    };
  }
}

export {};
