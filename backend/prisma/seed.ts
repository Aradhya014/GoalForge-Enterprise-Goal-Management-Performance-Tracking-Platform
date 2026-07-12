// prisma/seed.ts
import { PrismaClient, Role, UomType, GoalStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ─── Clean slate ──────────────────────────────────────────────────
  await prisma.auditLog.deleteMany();
  await prisma.checkinComment.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.sharedGoalLink.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.goalCycle.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.user.deleteMany();

  const hashPw = (pw: string) => bcrypt.hashSync(pw, 10);

  // ─── Users ─────────────────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      email: 'admin@atomquest.com',
      name: 'Rajesh Kumar (Admin)',
      passwordHash: hashPw('Admin@123'),
      role: Role.ADMIN,
      department: 'HR',
    },
  });

  const manager = await prisma.user.create({
    data: {
      email: 'manager@atomquest.com',
      name: 'Priya Sharma (Manager)',
      passwordHash: hashPw('Manager@123'),
      role: Role.MANAGER,
      department: 'Engineering',
    },
  });

  const emp1 = await prisma.user.create({
    data: {
      email: 'employee@atomquest.com',
      name: 'Arjun Mehta (Employee)',
      passwordHash: hashPw('Employee@123'),
      role: Role.EMPLOYEE,
      department: 'Engineering',
      managerId: manager.id,
    },
  });

  const emp2 = await prisma.user.create({
    data: {
      email: 'employee2@atomquest.com',
      name: 'Sneha Patel (Employee)',
      passwordHash: hashPw('Employee@123'),
      role: Role.EMPLOYEE,
      department: 'Engineering',
      managerId: manager.id,
    },
  });

  console.log('✅ Users created');

  // ─── Active Goal Cycle ─────────────────────────────────────────────
  const cycle = await prisma.goalCycle.create({
    data: {
      year: 2025,
      name: 'FY 2025-26',
      isActive: true,
      settingOpen: new Date('2025-05-01'),
      settingClose: new Date('2025-06-30'),
    },
  });

  console.log('✅ Goal cycle created');

  // ─── Goals for emp1 (Approved & Locked) ───────────────────────────
  const goal1 = await prisma.goal.create({
    data: {
      employeeId: emp1.id,
      managerId: manager.id,
      cycleId: cycle.id,
      thrustArea: 'Revenue Growth',
      title: 'Increase Q3 Sales Revenue',
      description: 'Achieve ₹50L in Q3 by expanding enterprise accounts',
      uomType: UomType.MIN,
      targetValue: 5000000,
      weightage: 40,
      status: GoalStatus.LOCKED,
      lockedAt: new Date(),
      lockedBy: manager.id,
    },
  });

  const goal2 = await prisma.goal.create({
    data: {
      employeeId: emp1.id,
      managerId: manager.id,
      cycleId: cycle.id,
      thrustArea: 'Customer Satisfaction',
      title: 'Reduce Support TAT',
      description: 'Bring average ticket resolution time below 4 hours',
      uomType: UomType.MAX,
      targetValue: 4,
      weightage: 30,
      status: GoalStatus.LOCKED,
      lockedAt: new Date(),
      lockedBy: manager.id,
    },
  });

  const goal3 = await prisma.goal.create({
    data: {
      employeeId: emp1.id,
      managerId: manager.id,
      cycleId: cycle.id,
      thrustArea: 'Safety & Compliance',
      title: 'Zero Safety Incidents',
      description: 'Maintain zero reportable safety incidents in FY',
      uomType: UomType.ZERO,
      targetValue: 0,
      weightage: 30,
      status: GoalStatus.LOCKED,
      lockedAt: new Date(),
      lockedBy: manager.id,
    },
  });

  // Q1 Achievements for emp1
  await prisma.achievement.createMany({
    data: [
      {
        goalId: goal1.id,
        period: 'Q1',
        actualValue: 3200000,
        progressStatus: 'ON_TRACK',
        computedScore: 0.64,
        submittedAt: new Date(),
      },
      {
        goalId: goal2.id,
        period: 'Q1',
        actualValue: 5.5,
        progressStatus: 'AT_RISK',
        computedScore: 0.73,
        submittedAt: new Date(),
      },
      {
        goalId: goal3.id,
        period: 'Q1',
        actualValue: 0,
        progressStatus: 'COMPLETED',
        computedScore: 1.0,
        submittedAt: new Date(),
      },
    ],
  });

  // Goals for emp2 (Draft — pending submission)
  await prisma.goal.create({
    data: {
      employeeId: emp2.id,
      managerId: manager.id,
      cycleId: cycle.id,
      thrustArea: 'Product Delivery',
      title: 'Ship 3 Major Product Features',
      uomType: UomType.MIN,
      targetValue: 3,
      weightage: 50,
      status: GoalStatus.SUBMITTED,
    },
  });

  await prisma.goal.create({
    data: {
      employeeId: emp2.id,
      managerId: manager.id,
      cycleId: cycle.id,
      thrustArea: 'Team Development',
      title: 'Complete 20 hours of L&D',
      uomType: UomType.MIN,
      targetValue: 20,
      weightage: 50,
      status: GoalStatus.SUBMITTED,
    },
  });

  console.log('✅ Goals and achievements created');

  // ─── Notifications ─────────────────────────────────────────────────
  await prisma.notification.createMany({
    data: [
      {
        userId: manager.id,
        type: 'GOAL_SUBMITTED',
        title: 'New Goals Submitted',
        body: 'Sneha Patel has submitted goals for review.',
        link: '/manager/team-goals',
      },
      {
        userId: emp1.id,
        type: 'GOAL_APPROVED',
        title: 'Goals Approved',
        body: 'Your goals have been approved by Priya Sharma.',
        link: '/employee/goal-sheet',
      },
      {
        userId: emp1.id,
        type: 'CHECKIN_REMINDER',
        title: 'Q2 Check-in Reminder',
        body: 'Q2 check-in window is now open. Please update your achievements.',
        link: '/employee/check-in',
      },
    ],
  });

  console.log('✅ Notifications created');
  console.log('\n🎉 Seed complete!');
  console.log('\n📧 Login credentials:');
  console.log('  Admin:    admin@atomquest.com    / Admin@123');
  console.log('  Manager:  manager@atomquest.com  / Manager@123');
  console.log('  Employee: employee@atomquest.com / Employee@123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());