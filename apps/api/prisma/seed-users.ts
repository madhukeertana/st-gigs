/**
 * st. Gigs — seed demo users (DEV/DEMO ONLY)
 * Place at: apps/api/prisma/seed-users.ts
 * Run:      pnpm --filter api exec tsx prisma/seed-users.ts
 *
 * Reads demo-users.json (same folder), hashes SEED_DEMO_PASSWORD with argon2id,
 * and upserts users + profiles.
 */
import { PrismaClient, Role, SkillLevel, SkillSource } from '@prisma/client';
import argon2 from 'argon2';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const prisma = new PrismaClient();

type SkillSeed = { slug: string; source: string; level: string; score: number; gigsCount: number };

export async function seedDemoUsers(client: PrismaClient = prisma) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed demo users in production.');
  }
  const password = process.env.SEED_DEMO_PASSWORD;
  if (!password || password.length < 10) {
    throw new Error('Set SEED_DEMO_PASSWORD (min 10 chars) in apps/api/.env before seeding.');
  }

  const data = JSON.parse(readFileSync(join(__dirname, 'demo-users.json'), 'utf8'));
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
  const now = new Date();

  const skillId = async (slug: string) => {
    const skill = await client.skill.findUnique({ where: { slug } });
    if (!skill) throw new Error(`Skill "${slug}" missing. Seed skills before users.`);
    return skill.id;
  };

  for (const s of data.students) {
    const user = await client.user.upsert({
      where: { email: s.email },
      update: { passwordHash, status: s.status },
      create: {
        email: s.email,
        name: s.name,
        role: Role.STUDENT,
        passwordHash,
        status: s.status,
        emailVerifiedAt: s.emailVerified ? now : null,
        studentProfile: {
          create: {
            college: s.college,
            year: s.year,
            city: s.city,
            remoteOk: s.remoteOk,
            weeklyHours: s.weeklyHours,
          },
        },
        preference: { create: { openToTeamGigs: s.openToTeamGigs } },
      },
    });

    for (const sk of s.skills as SkillSeed[]) {
      const id = await skillId(sk.slug);
      await client.studentSkill.upsert({
        where: { studentId_skillId: { studentId: user.id, skillId: id } },
        update: {
          level: sk.level as SkillLevel,
          score: sk.score,
          gigsCount: sk.gigsCount,
          source: sk.source as SkillSource,
          verified: sk.level !== 'NONE',
        },
        create: {
          studentId: user.id,
          skillId: id,
          level: sk.level as SkillLevel,
          score: sk.score,
          gigsCount: sk.gigsCount,
          source: sk.source as SkillSource,
          verified: sk.level !== 'NONE',
          confidence: Math.min(1, sk.gigsCount / 8),
        },
      });
    }
  }

  for (const e of data.employers) {
    await client.user.upsert({
      where: { email: e.email },
      update: { passwordHash, status: e.status },
      create: {
        email: e.email,
        name: e.contactName,
        role: Role.EMPLOYER,
        passwordHash,
        status: e.status,
        emailVerifiedAt: now,
        employerProfile: {
          create: {
            businessName: e.businessName,
            website: e.website,
            city: e.city,
            verificationStatus: e.verificationStatus,
            verifiedAt: e.verificationStatus === 'VERIFIED' ? now : null,
          },
        },
      },
    });
  }

  for (const a of data.assessors) {
    const user = await client.user.upsert({
      where: { email: a.email },
      update: { passwordHash, status: a.status },
      create: {
        email: a.email,
        name: a.name,
        role: Role.ASSESSOR,
        passwordHash,
        status: a.status,
        emailVerifiedAt: now,
        assessorProfile: { create: { title: a.title } },
      },
    });
    for (const slug of a.skills as string[]) {
      const id = await skillId(slug);
      await client.assessorSkill.upsert({
        where: { assessorId_skillId: { assessorId: user.id, skillId: id } },
        update: {},
        create: { assessorId: user.id, skillId: id },
      });
    }
  }

  for (const ad of data.admins) {
    await client.user.upsert({
      where: { email: ad.email },
      update: { passwordHash, status: ad.status },
      create: {
        email: ad.email,
        name: ad.name,
        role: Role.ADMIN,
        passwordHash,
        status: ad.status,
        emailVerifiedAt: now,
      },
    });
  }

  const total = data.students.length + data.employers.length + data.assessors.length + data.admins.length;
  console.log(`Seeded ${total} demo users (password = SEED_DEMO_PASSWORD).`);
}

if (require.main === module) {
  seedDemoUsers()
    .catch((err) => {
      console.error(err);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
