/**
 * Communication System Seeding Script
 * 
 * Populates the database with sample communication data
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedCommunicationSystem() {
  console.log('🌱 Seeding Communication System...');

  try {
    // Get or create demo users
    const demoUsers = await Promise.all([
      prisma.user.upsert({
        where: { email: 'demo-admin@example.com' },
        update: {},
        create: {
          email: 'demo-admin@example.com',
          name: 'Demo Admin',
          role: 'super_admin',
          isActive: true,
          emailVerified: new Date(),
        },
      }),
      prisma.user.upsert({
        where: { email: 'demo-manager@example.com' },
        update: {},
        create: {
          email: 'demo-manager@example.com',
          name: 'Demo Manager',
          role: 'tenant_admin',
          isActive: true,
          emailVerified: new Date(),
        },
      }),
      prisma.user.upsert({
        where: { email: 'demo-user@example.com' },
        update: {},
        create: {
          email: 'demo-user@example.com',
          name: 'Demo User',
          role: 'member',
          isActive: true,
          emailVerified: new Date(),
        },
      }),
    ]);

    console.log('✅ Created demo users');

    // Create chat rooms
    const chatRooms = await Promise.all([
      prisma.chatRoom.create({
        data: {
          name: 'General Discussion',
          description: 'General team discussion',
          type: 'GROUP',
          isPrivate: false,
          isActive: true,
          createdBy: demoUsers[0].id,
          settings: JSON.stringify({
            enableReactions: true,
            enableMentions: true,
            enableFileUpload: true,
          }),
        },
      }),
      prisma.chatRoom.create({
        data: {
          name: 'Project Alpha',
          description: 'Project Alpha team chat',
          type: 'PROJECT',
          isPrivate: false,
          isActive: true,
          createdBy: demoUsers[1].id,
          settings: JSON.stringify({
            enableReactions: true,
            enableMentions: true,
            enableFileUpload: true,
            enablePolls: true,
          }),
        },
      }),
      prisma.chatRoom.create({
        data: {
          name: 'Support Channel',
          description: 'Customer support channel',
          type: 'SUPPORT',
          isPrivate: true,
          isActive: true,
          createdBy: demoUsers[0].id,
          settings: JSON.stringify({
            enableReactions: false,
            enableMentions: true,
            enableFileUpload: true,
            enableTranscripts: true,
          }),
        },
      }),
    ]);

    console.log('✅ Created chat rooms');

    // Add participants to chat rooms
    for (const room of chatRooms) {
      await Promise.all(
        demoUsers.map(user =>
          prisma.chatParticipant.create({
            data: {
              roomId: room.id,
              userId: user.id,
              role: user.id === room.createdBy ? 'OWNER' : 'MEMBER',
              notificationsEnabled: true,
            },
          })
        )
      );
    }

    console.log('✅ Added participants to chat rooms');

    // Create chat messages
    const messages = await Promise.all([
      prisma.chatMessage.create({
        data: {
          roomId: chatRooms[0].id,
          userId: demoUsers[1].id,
          content: 'Hello everyone! 👋 Welcome to our general discussion room.',
          messageType: 'TEXT',
        },
      }),
      prisma.chatMessage.create({
        data: {
          roomId: chatRooms[0].id,
          userId: demoUsers[2].id,
          content: 'Thanks for the welcome! Looking forward to working with everyone.',
          messageType: 'TEXT',
        },
      }),
      prisma.chatMessage.create({
        data: {
          roomId: chatRooms[1].id,
          userId: demoUsers[1].id,
          content: 'Great work on the latest update! The new features look amazing.',
          messageType: 'TEXT',
        },
      }),
    ]);

    console.log('✅ Created chat messages');

    // Create comments
    const comment1 = await prisma.comment.create({
      data: {
        content: 'This looks great! I have a few suggestions for improvement.',
        contentType: 'file',
        contentId: 'file-1',
        userId: demoUsers[1].id,
      },
    });

    const comment2 = await prisma.comment.create({
      data: {
        content: 'Thanks for the feedback! What specific improvements do you suggest?',
        contentType: 'file',
        contentId: 'file-1',
        userId: demoUsers[2].id,
        parentId: comment1.id,
      },
    });

    const comments = [comment1, comment2];

    console.log('✅ Created comments');

    // Create comment reactions
    await prisma.commentReaction.create({
      data: {
        commentId: comments[0].id,
        userId: demoUsers[2].id,
        emoji: '👍',
      },
    });

    console.log('✅ Created comment reactions');

    // Create activity feeds
    const activities = await Promise.all([
      prisma.activityFeed.create({
        data: {
          userId: demoUsers[1].id,
          actorId: demoUsers[1].id,
          action: 'uploaded',
          objectType: 'file',
          objectId: 'file-1',
          title: 'Demo Manager uploaded Project Proposal.pdf',
          description: 'A comprehensive project proposal document',
          isPublic: true,
        },
      }),
      prisma.activityFeed.create({
        data: {
          userId: demoUsers[2].id,
          actorId: demoUsers[2].id,
          action: 'commented',
          objectType: 'file',
          objectId: 'file-1',
          title: 'Demo User commented on Project Proposal.pdf',
          description: 'Great work on the proposal!',
          isPublic: true,
        },
      }),
    ]);

    console.log('✅ Created activity feeds');

    // Create mentions
    const mentions = await Promise.all([
      prisma.mention.create({
        data: {
          mentionedUserId: demoUsers[0].id,
          mentionerId: demoUsers[1].id,
          contextType: 'chat',
          contextId: chatRooms[0].id,
          content: 'Hey @demo-admin, can you review this document?',
          isRead: false,
        },
      }),
      prisma.mention.create({
        data: {
          mentionedUserId: demoUsers[0].id,
          mentionerId: demoUsers[2].id,
          contextType: 'comment',
          contextId: comments[0].id,
          content: '@demo-admin what do you think about this approach?',
          isRead: true,
          readAt: new Date(),
        },
      }),
    ]);

    console.log('✅ Created mentions');

    // Create message templates
    const templates = await Promise.all([
      prisma.messageTemplate.create({
        data: {
          name: 'Welcome Message',
          description: 'Welcome new team members',
          category: 'greeting',
          content: 'Welcome to the team, {{name}}! We\'re excited to have you on board.',
          variables: JSON.stringify(['name']),
          isActive: true,
          isPublic: true,
          createdBy: demoUsers[1].id,
          usageCount: 15,
          lastUsedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
        },
      }),
      prisma.messageTemplate.create({
        data: {
          name: 'Meeting Reminder',
          description: 'Remind about upcoming meetings',
          category: 'reminder',
          content: 'Reminder: {{meetingName}} is scheduled for {{date}} at {{time}}.',
          variables: JSON.stringify(['meetingName', 'date', 'time']),
          isActive: true,
          isPublic: false,
          createdBy: demoUsers[0].id,
          usageCount: 8,
          lastUsedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
        },
      }),
      prisma.messageTemplate.create({
        data: {
          name: 'Project Update',
          description: 'Send project status updates',
          category: 'notification',
          content: 'Project {{projectName}} status: {{status}}. Next milestone: {{milestone}}.',
          variables: JSON.stringify(['projectName', 'status', 'milestone']),
          isActive: true,
          isPublic: true,
          createdBy: demoUsers[1].id,
          usageCount: 5,
          lastUsedAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
        },
      }),
    ]);

    console.log('✅ Created message templates');

    // Create template usage records
    await Promise.all([
      prisma.templateUsage.create({
        data: {
          templateId: templates[0].id,
          userId: demoUsers[1].id,
          contextType: 'chat',
          contextId: chatRooms[0].id,
          variables: JSON.stringify({ name: 'Demo User' }),
        },
      }),
      prisma.templateUsage.create({
        data: {
          templateId: templates[1].id,
          userId: demoUsers[0].id,
          contextType: 'email',
          variables: JSON.stringify({ 
            meetingName: 'Sprint Planning', 
            date: '2024-01-15', 
            time: '10:00 AM' 
          }),
        },
      }),
    ]);

    console.log('✅ Created template usage records');

    // Create communication settings for users
    await Promise.all(
      demoUsers.map(user =>
        prisma.communicationSettings.upsert({
          where: { userId: user.id },
          update: {},
          create: {
            userId: user.id,
            chatNotifications: true,
            chatSoundEnabled: true,
            chatTypingIndicators: true,
            chatReadReceipts: true,
            commentNotifications: true,
            commentMentions: true,
            activityNotifications: true,
            mentionNotifications: true,
            mentionSoundEnabled: true,
            showOnlineStatus: true,
            allowDirectMessages: true,
            allowGroupInvites: true,
          },
        })
      )
    );

    console.log('✅ Created communication settings');

    console.log('🎉 Communication System seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- ${demoUsers.length} demo users created`);
    console.log(`- ${chatRooms.length} chat rooms created`);
    console.log(`- ${messages.length} chat messages created`);
    console.log(`- ${comments.length} comments created`);
    console.log(`- ${activities.length} activity feeds created`);
    console.log(`- ${mentions.length} mentions created`);
    console.log(`- ${templates.length} message templates created`);

  } catch (error) {
    console.error('❌ Error seeding communication system:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeding function
if (require.main === module) {
  seedCommunicationSystem()
    .then(() => {
      console.log('✅ Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}

export default seedCommunicationSystem;
