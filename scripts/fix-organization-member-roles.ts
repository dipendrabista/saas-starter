/**
 * Fix Organization Member Roles
 *
 * Updates OWNER → tenant_admin and USER → member in organization settings JSON
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fix() {
  try {
    console.log('🔧 Fixing Organization Member Roles...\n');

    // Get all organizations with settings
    const organizations = await prisma.organization.findMany({
      where: {
        settings: {
          not: null,
        },
      },
    });

    console.log(`📋 Found ${organizations.length} organizations\n`);

    let updated = 0;
    let noChanges = 0;

    for (const org of organizations) {
      if (!org.settings) continue;

      try {
        const settings = JSON.parse(org.settings);
        let modified = false;

        // Fix members array
        if (settings.members && Array.isArray(settings.members)) {
          settings.members = settings.members.map((member: any) => {
            if (member.role === 'OWNER') {
              console.log(
                `   🔄 ${org.name}: ${member.email} OWNER → tenant_admin`
              );
              member.role = 'tenant_admin';
              modified = true;
            }
            if (member.role === 'USER') {
              console.log(`   🔄 ${org.name}: ${member.email} USER → member`);
              member.role = 'member';
              modified = true;
            }
            if (member.role === 'MEMBER') {
              // Already correct
            }
            return member;
          });
        }

        // Fix pending invites array
        if (settings.pendingInvites && Array.isArray(settings.pendingInvites)) {
          settings.pendingInvites = settings.pendingInvites.map(
            (invite: any) => {
              if (invite.role === 'OWNER') {
                console.log(
                  `   🔄 ${org.name}: Invite to ${invite.email} OWNER → tenant_admin`
                );
                invite.role = 'tenant_admin';
                modified = true;
              }
              if (invite.role === 'USER') {
                console.log(
                  `   🔄 ${org.name}: Invite to ${invite.email} USER → member`
                );
                invite.role = 'member';
                modified = true;
              }
              return invite;
            }
          );
        }

        if (modified) {
          // Update organization with fixed settings
          await prisma.organization.update({
            where: { id: org.id },
            data: {
              settings: JSON.stringify(settings),
            },
          });
          updated++;
          console.log(`   ✅ Updated ${org.name}`);
        } else {
          noChanges++;
        }
      } catch (error) {
        console.error(`   ❌ Error parsing settings for ${org.name}:`, error);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log(`\n📊 Summary:`);
    console.log(`   Total organizations: ${organizations.length}`);
    console.log(`   Updated: ${updated}`);
    console.log(`   No changes needed: ${noChanges}`);

    if (updated > 0) {
      console.log('\n✅ All organization member roles fixed!');
    } else {
      console.log('\n✅ No changes needed!');
    }

    console.log('');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fix();
