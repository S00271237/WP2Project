import { Request, Response, NextFunction } from 'express';
import { AuthService, TokenPayload  } from '../services/auth';
import { UnauthorizedError } from '../utils/apperrors';
import { Types } from 'mongoose';
import { AnglerModel } from '../models/anglers';


// Tell TypeScript that Request can now carry the decoded token
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

const authService = new AuthService();


// Expects the header:  Authorization: Bearer <token>
export const authenticateJWT = (req : Request, _res : Response, next : NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        next(new UnauthorizedError('Missing or invalid Authorization header'));
        return;
    }

    const token = authHeader.split(' ')[1];

    try {
        // throws if the signature is wrong or the token has expired
        req.user = authService.verifyToken(token);
        next();
    } catch {
        next(new UnauthorizedError('Invalid or expired token'));
    }
};


export const authenticateKey = async (req : Request, res : Response, next : NextFunction): Promise<void> => {
    const apiKey = req.headers['x-api-key'];

    if (apiKey != "test") {
       res.status(401).json({
      status: 'fail',
      message: 'Unauthorized: Missing api-key header'
    });

     return;
    }
    next();
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'admin') {
    res.status(403).json({ message: 'Admins only' });
    return;
  }
  next();
};

export const requireAnglerOwner = async (req: Request, res: Response, next: NextFunction) => {
  const id = String(req.params.anglerId ?? req.params.id);

  if (!Types.ObjectId.isValid(id)) {
    res.status(400).json({ message: 'Invalid angler ID' });
    return;
  }

  const angler = await AnglerModel.findById(id).select('user').lean();
  if (!angler) {
    res.status(404).json({ message: 'Angler not found' });
    return;
  }

  const isOwner = angler.user.toString() === req.user!.sub;
  const isAdmin = req.user!.role === 'admin';

  if (!isOwner && !isAdmin) {
    res.status(403).json({ message: 'You can only access your own angler profile' });
    return;
  }

  next();
};
