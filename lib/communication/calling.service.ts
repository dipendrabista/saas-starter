/**
 * Video/Audio Calling System
 * 
 * WebRTC-based video and audio calling functionality
 */

import { PrismaClient } from '@prisma/client';
import { Server as SocketIOServer } from 'socket.io';

const prisma = new PrismaClient();

export interface CallSession {
  id: string;
  roomId: string;
  initiatorId: string;
  participants: string[];
  type: 'audio' | 'video';
  status: 'initiating' | 'ringing' | 'active' | 'ended';
  startedAt: Date;
  endedAt?: Date;
  duration?: number;
}

export interface CallOffer {
  offer: RTCSessionDescriptionInit;
  callerId: string;
  calleeId: string;
  callType: 'audio' | 'video';
  roomId: string;
}

export interface CallAnswer {
  answer: RTCSessionDescriptionInit;
  callId: string;
}

export interface IceCandidate {
  candidate: RTCIceCandidateInit;
  callId: string;
  fromUserId: string;
  toUserId: string;
}

export class CallingService {
  private io: SocketIOServer;
  private activeCalls: Map<string, CallSession> = new Map();

  constructor(io: SocketIOServer) {
    this.io = io;
    this.setupCallHandlers();
  }

  private setupCallHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`User connected for calling: ${socket.id}`);

      // Initiate a call
      socket.on('call:initiate', async (data: {
        calleeId: string;
        callType: 'audio' | 'video';
        roomId: string;
        callerId: string;
      }) => {
        try {
          const callSession = await this.createCallSession({
            roomId: data.roomId,
            initiatorId: data.callerId,
            participants: [data.callerId, data.calleeId],
            type: data.callType,
            status: 'initiating'
          });

          // Send call offer to callee
          socket.to(`user:${data.calleeId}`).emit('call:offer', {
            callId: callSession.id,
            callerId: data.callerId,
            callType: data.callType,
            roomId: data.roomId
          });

          // Notify caller that call is ringing
          socket.emit('call:status', {
            callId: callSession.id,
            status: 'ringing'
          });

        } catch (error) {
          socket.emit('call:error', { message: 'Failed to initiate call' });
        }
      });

      // Accept a call
      socket.on('call:accept', async (data: { callId: string; userId: string }) => {
        try {
          const callSession = this.activeCalls.get(data.callId);
          if (!callSession) {
            socket.emit('call:error', { message: 'Call session not found' });
            return;
          }

          await this.updateCallStatus(data.callId, 'active');
          
          // Notify all participants
          callSession.participants.forEach(participantId => {
            this.io.to(`user:${participantId}`).emit('call:accepted', {
              callId: data.callId,
              acceptedBy: data.userId
            });
          });

        } catch (error) {
          socket.emit('call:error', { message: 'Failed to accept call' });
        }
      });

      // Reject a call
      socket.on('call:reject', async (data: { callId: string; userId: string }) => {
        try {
          const callSession = this.activeCalls.get(data.callId);
          if (!callSession) {
            return;
          }

          await this.endCall(data.callId, data.userId, 'rejected');
          
          // Notify caller
          this.io.to(`user:${callSession.initiatorId}`).emit('call:rejected', {
            callId: data.callId,
            rejectedBy: data.userId
          });

        } catch (error) {
          socket.emit('call:error', { message: 'Failed to reject call' });
        }
      });

      // End a call
      socket.on('call:end', async (data: { callId: string; userId: string }) => {
        try {
          await this.endCall(data.callId, data.userId, 'ended');
        } catch (error) {
          socket.emit('call:error', { message: 'Failed to end call' });
        }
      });

      // Handle WebRTC offer
      socket.on('webrtc:offer', (data: CallOffer) => {
        socket.to(`user:${data.calleeId}`).emit('webrtc:offer', data);
      });

      // Handle WebRTC answer
      socket.on('webrtc:answer', (data: CallAnswer) => {
        const callSession = this.activeCalls.get(data.callId);
        if (callSession) {
          callSession.participants.forEach(participantId => {
            this.io.to(`user:${participantId}`).emit('webrtc:answer', data);
          });
        }
      });

      // Handle ICE candidates
      socket.on('webrtc:ice-candidate', (data: IceCandidate) => {
        socket.to(`user:${data.toUserId}`).emit('webrtc:ice-candidate', data);
      });

      // Join user to their personal calling room
      socket.on('user:join-calling', (data: { userId: string }) => {
        socket.join(`user:${data.userId}`);
      });

      // Screen sharing
      socket.on('call:start-screen-share', (data: { callId: string; userId: string }) => {
        const callSession = this.activeCalls.get(data.callId);
        if (callSession) {
          callSession.participants.forEach(participantId => {
            if (participantId !== data.userId) {
              this.io.to(`user:${participantId}`).emit('call:screen-share-started', {
                callId: data.callId,
                sharerId: data.userId
              });
            }
          });
        }
      });

      socket.on('call:stop-screen-share', (data: { callId: string; userId: string }) => {
        const callSession = this.activeCalls.get(data.callId);
        if (callSession) {
          callSession.participants.forEach(participantId => {
            if (participantId !== data.userId) {
              this.io.to(`user:${participantId}`).emit('call:screen-share-stopped', {
                callId: data.callId,
                sharerId: data.userId
              });
            }
          });
        }
      });

      // Call recording
      socket.on('call:start-recording', async (data: { callId: string; userId: string }) => {
        try {
          const callSession = this.activeCalls.get(data.callId);
          if (!callSession) {
            socket.emit('call:error', { message: 'Call session not found' });
            return;
          }

          // Check if user has permission to record
          const canRecord = await this.canUserRecordCall(data.userId, data.callId);
          if (!canRecord) {
            socket.emit('call:error', { message: 'No permission to record call' });
            return;
          }

          await this.startCallRecording(data.callId, data.userId);
          
          callSession.participants.forEach(participantId => {
            this.io.to(`user:${participantId}`).emit('call:recording-started', {
              callId: data.callId,
              recordedBy: data.userId
            });
          });

        } catch (error) {
          socket.emit('call:error', { message: 'Failed to start recording' });
        }
      });

      socket.on('call:stop-recording', async (data: { callId: string; userId: string }) => {
        try {
          await this.stopCallRecording(data.callId, data.userId);
          
          const callSession = this.activeCalls.get(data.callId);
          if (callSession) {
            callSession.participants.forEach(participantId => {
              this.io.to(`user:${participantId}`).emit('call:recording-stopped', {
                callId: data.callId,
                recordedBy: data.userId
              });
            });
          }

        } catch (error) {
          socket.emit('call:error', { message: 'Failed to stop recording' });
        }
      });
    });
  }

  private async createCallSession(data: {
    roomId: string;
    initiatorId: string;
    participants: string[];
    type: 'audio' | 'video';
    status: string;
  }): Promise<CallSession> {
    const callSession: CallSession = {
      id: `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      roomId: data.roomId,
      initiatorId: data.initiatorId,
      participants: data.participants,
      type: data.type,
      status: data.status as any,
      startedAt: new Date()
    };

    this.activeCalls.set(callSession.id, callSession);

    // Save to database
    await prisma.callSession.create({
      data: {
        id: callSession.id,
        roomId: callSession.roomId,
        initiatorId: callSession.initiatorId,
        participants: JSON.stringify(callSession.participants),
        type: callSession.type,
        status: callSession.status,
        startedAt: callSession.startedAt
      }
    });

    return callSession;
  }

  private async updateCallStatus(callId: string, status: string): Promise<void> {
    const callSession = this.activeCalls.get(callId);
    if (callSession) {
      callSession.status = status as any;
    }

    await prisma.callSession.update({
      where: { id: callId },
      data: { status }
    });
  }

  private async endCall(callId: string, endedBy: string, reason: string): Promise<void> {
    const callSession = this.activeCalls.get(callId);
    if (!callSession) return;

    const endedAt = new Date();
    const duration = Math.floor((endedAt.getTime() - callSession.startedAt.getTime()) / 1000);

    callSession.status = 'ended';
    callSession.endedAt = endedAt;
    callSession.duration = duration;

    // Update database
    await prisma.callSession.update({
      where: { id: callId },
      data: {
        status: 'ended',
        endedAt,
        duration,
        endedBy,
        endReason: reason
      }
    });

    // Notify all participants
    callSession.participants.forEach(participantId => {
      this.io.to(`user:${participantId}`).emit('call:ended', {
        callId,
        endedBy,
        reason,
        duration
      });
    });

    // Remove from active calls
    this.activeCalls.delete(callId);
  }

  private async canUserRecordCall(userId: string, callId: string): Promise<boolean> {
    // Check if user is admin or has recording permissions
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true }
    });

    if (!user) return false;

    // Super admins and tenant admins can record calls
    return user.role === 'super_admin' || user.role === 'tenant_admin';
  }

  private async startCallRecording(callId: string, userId: string): Promise<void> {
    await prisma.callRecording.create({
      data: {
        callId,
        startedBy: userId,
        startedAt: new Date(),
        status: 'recording'
      }
    });
  }

  private async stopCallRecording(callId: string, userId: string): Promise<void> {
    await prisma.callRecording.updateMany({
      where: { callId, status: 'recording' },
      data: {
        status: 'stopped',
        stoppedAt: new Date(),
        stoppedBy: userId
      }
    });
  }

  // Public methods
  public async getCallHistory(userId: string, limit: number = 50): Promise<CallSession[]> {
    const calls = await prisma.callSession.findMany({
      where: {
        participants: {
          contains: userId
        }
      },
      orderBy: { startedAt: 'desc' },
      take: limit
    });

    return calls.map(call => ({
      id: call.id,
      roomId: call.roomId,
      initiatorId: call.initiatorId,
      participants: JSON.parse(call.participants),
      type: call.type as 'audio' | 'video',
      status: call.status as any,
      startedAt: call.startedAt,
      endedAt: call.endedAt || undefined,
      duration: call.duration || undefined
    }));
  }

  public async getActiveCalls(userId: string): Promise<CallSession[]> {
    const activeCalls = Array.from(this.activeCalls.values())
      .filter(call => call.participants.includes(userId) && call.status === 'active');
    
    return activeCalls;
  }

  public async getCallStats(userId: string, days: number = 30): Promise<{
    totalCalls: number;
    totalDuration: number;
    averageDuration: number;
    callsByType: { audio: number; video: number };
  }> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const calls = await prisma.callSession.findMany({
      where: {
        participants: { contains: userId },
        startedAt: { gte: startDate },
        status: 'ended'
      }
    });

    const totalCalls = calls.length;
    const totalDuration = calls.reduce((sum, call) => sum + (call.duration || 0), 0);
    const averageDuration = totalCalls > 0 ? totalDuration / totalCalls : 0;
    
    const callsByType = {
      audio: calls.filter(call => call.type === 'audio').length,
      video: calls.filter(call => call.type === 'video').length
    };

    return {
      totalCalls,
      totalDuration,
      averageDuration,
      callsByType
    };
  }
}

export default CallingService;
