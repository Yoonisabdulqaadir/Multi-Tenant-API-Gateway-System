import mongoose, { Schema, Document } from 'mongoose';
import { IInvitation, UserRole } from '@gatehub/shared';

export interface IInvitationDocument extends IInvitation, Document { }

const invitationSchema = new Schema<IInvitationDocument>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        role: {
            type: String,
            enum: [UserRole.ADMIN, UserRole.DEVELOPER, UserRole.BILLING, UserRole.ANALYST],
            required: true
        },
        token: {
            type: String,
            required: true,
            unique: true
        },
        expiresAt: {
            type: Date,
            required: true
        },
        acceptedAt: Date,
        invitedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Indexes
invitationSchema.index({ tenantId: 1 });
invitationSchema.index({ email: 1 });
invitationSchema.index({ token: 1 });
invitationSchema.index({ expiresAt: 1 });
invitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired invitations

export const Invitation = mongoose.model<IInvitationDocument>('Invitation', invitationSchema);
