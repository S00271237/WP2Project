import { Schema, model, Types } from 'mongoose';
import { z } from 'zod';

export interface ICatch {
  species: string;
  quantity: number;
  sizeCm?: number;
  bait?: string;
}

export interface ILocation {
  area: string;
  waterBody: string;
}

export interface ISession {
  location: ILocation;
  startTime: Date;
  endTime?: Date;
  catches: Types.DocumentArray<ICatch>;
}

export interface IAngler {
  user: Types.ObjectId;
  name: string;
  sessions: Types.DocumentArray<ISession>;
}

// Schemas for Mongoose
const catchSchema = new Schema<ICatch>({
  species: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  sizeCm: { type: Number, min: 0 },
  bait: { type: String, trim: true },
});

const locationSchema = new Schema<ILocation>(
  {
    area: { type: String, required: true, trim: true },
    waterBody: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const sessionSchema = new Schema<ISession>({
  location: { type: locationSchema, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date },
  catches: { type: [catchSchema], default: [] },
});

const anglerSchema = new Schema<IAngler>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    sessions: { type: [sessionSchema], default: [] },
  },
  { timestamps: true }
);


// Zod schemas for validation

export const locationZSchema = z.object({
  area: z.string().trim().min(1),
  waterBody: z.string().trim().min(1),
});

export const createAnglerZSchema = z.object({
  /**
   * @openapi
   * components:
   *   schemas:
   *     CreateAnglerInput:
   *       type: object
   *       required:
   *         - name
   *       properties:
   *         name:
   *           type: string
   *           example: David
   */
body: z.object({
  name: z.string().trim().min(2).max(50),
}),
});

export const updateAnglerZSchema = z.object({
  body: z.object({
  name: z.string().trim().min(2).max(50).optional(),
  }),
});

export const sessionBaseZSchema = z.object({
  location: z.object({
    area: z.string().min(1),
    waterBody: z.string().min(1),
  }),
  startTime: z.coerce.date(),
  endTime: z.coerce.date().optional(),
});

export const createSessionZSchema = z.object({
  body: sessionBaseZSchema,
});

export const updateSessionZSchema = z.object({
  body: sessionBaseZSchema.partial(),
});

/**
 * @openapi
 * components:
 *   schemas:
 *     CreateSessionInput:
 *       type: object
 *       required:
 *         - location
 *         - startTime
 *       properties:
 *         location:
 *           type: object
 *           required: [area, waterBody]
 *           properties:
 *             area:
 *               type: string
 *               example: Lough Key
 *             waterBody:
 *               type: string
 *               example: Lake
 *         startTime:
 *           type: string
 *           format: date-time
 *         endTime:
 *           type: string
 *           format: date-time
 *         catches:
 *           type: array
 *           items:
 *             type: object
 *             required: [species]
 *             properties:
 *               species:
 *                 type: string
 *                 example: Pike
 *               quantity:
 *                 type: integer
 *                 example: 1
 *               sizeCm:
 *                 type: number
 *                 example: 68
 *               bait:
 *                 type: string
 *                 example: Spinner
 */



// catch fields with no defaults
const catchFields = z.object({
  species: z.string().trim().min(1),
  quantity: z.number().int().min(1),
  sizeCm: z.number().min(0).optional(),
  bait: z.string().trim().optional(),
});

// Create: quantity defaults to 1 if it isn't sent
export const catchZSchema = z.object({
  body: catchFields.extend({ quantity: z.number().int().min(1).default(1) }),
});

// Update: every field optional, and nothing is filled in with a default
export const updateCatchZSchema = z.object({
  /**
   * @openapi
   * components:
   *   schemas:
   *     UpdateCatchInput:
   *       type: object
   *       properties:
   *         species:
   *           type: string
   *           example: Pike
   *         quantity:
   *           type: integer
   *           minimum: 1
   *           example: 1
   *         sizeCm:
   *           type: number
   *           minimum: 0
   *           example: 72
   *         bait:
   *           type: string
   *           example: Spinner
   */
  body: catchFields.partial(),
});



export const addCatchZSchema = z.object({
  body: catchZSchema,
});



export const AnglerModel = model<IAngler>('Angler', anglerSchema);