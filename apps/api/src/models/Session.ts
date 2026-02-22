import mongoose, { Schema, Document } from 'mongoose';
import { ISession } from '@gatehub/shared';

export interface ISessionDocument extends ISession, Document { }

const sessionSchema = new Schema<ISessionDocument>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        refreshToken: {
            type: String,
            required: true,
            unique: true
        },
        ipAddress: {
            type: String,
            required: true
        },
        userAgent: String,
        expiresAt: {
            type: Date,
            required: true,
            index: true
        }
    },
    {
        timestamps: true
    }
);

// Indexes
sessionSchema.index({ refreshToken: 1 });
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired sessions

export const Session = mongoose.model<ISessionDocument>('Session', sessionSchema);
