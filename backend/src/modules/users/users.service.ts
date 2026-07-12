// // src/modules/users/users.service.ts
// import bcrypt from 'bcryptjs';
// import { Role } from '@prisma/client';
// import { prisma } from '../../config/database';
// import { AppError } from '../../middleware/errorHandler';

// export async function getAllUsers() {
//   return prisma.user.findMany({
//     select: {
//       id: true, name: true, email: true, role: true, department: true,
//       isActive: true, createdAt: true,
//       manager: { select: { id: true, name: true } },
//       _count: { select: { goals: true, directReports: true } },
//     },
//     orderBy: [{ role: 'asc' }, { name: 'asc' }],
//   });
// }

// export async function getTeamMembers(managerId: string) {
//   return prisma.user.findMany({
//     where: { managerId, isActive: true },
//     select: {
//       id: true, name: true, email: true, role: true, department: true,
//       _count: { select: { goals: true } },
//     },
//   });
// }

// export async function getUser(id: string) {
//   const user = await prisma.user.findUnique({
//     where: { id },
//     select: {
//       id: true, name: true, email: true, role: true, department: true, isActive: true,
//       manager: { select: { id: true, name: true } },
//       directReports: { select: { id: true, name: true } },
//     },
//   });
//   if (!user) throw new AppError('User not found', 404);
//   return user;
// }

// export async function createUser(data: {
//   email: string;
//   name: string;
//   role: Role;
//   department?: string;
//   managerId?: string;
//   password: string;
// }) {
//   const existing = await prisma.user.findUnique({ where: { email: data.email } });
//   if (existing) throw new AppError('Email already registered', 409);

//   return prisma.user.create({
//     data: {
//       email: data.email,
//       name: data.name,
//       role: data.role,
//       department: data.department,
//       managerId: data.managerId,
//       passwordHash: await bcrypt.hash(data.password, 10),
//     },
//     select: { id: true, name: true, email: true, role: true },
//   });
// }

// export async function updateUser(id: string, data: Partial<{
//   name: string; department: string; managerId: string; role: Role;
// }>) {
//   return prisma.user.update({
//     where: { id },
//     data,
//     select: { id: true, name: true, email: true, role: true, department: true },
//   });
// }

// export async function deactivateUser(id: string) {
//   return prisma.user.update({ where: { id }, data: { isActive: false } });
// }
// src/modules/users/users.service.ts
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../middleware/errorHandler';

export async function getAllUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      isActive: true,
      createdAt: true,
      managerId: true,
      manager: { select: { id: true, name: true } },
      _count: { select: { goals: true, directReports: true } },
    },
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
  });
}

export async function getTeamMembers(managerId: string) {
  return prisma.user.findMany({
    where: { managerId, isActive: true },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      managerId: true,
      _count: { select: { goals: true } },
    },
  });
}

export async function getUser(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      isActive: true,
      managerId: true,
      manager: { select: { id: true, name: true } },
      directReports: { select: { id: true, name: true } },
    },
  });
  if (!user) throw new AppError('User not found', 404);
  return user;
}

export async function createUser(data: {
  email: string;
  name: string;
  role: Role;
  department?: string;
  managerId?: string;
  password: string;
}) {
  // Check email not already taken
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new AppError('This email is already registered', 409);

  // If role is EMPLOYEE, managerId must be provided and valid
  if (data.role === Role.EMPLOYEE && data.managerId) {
    const manager = await prisma.user.findUnique({
      where: { id: data.managerId },
      select: { id: true, role: true },
    });
    if (!manager) throw new AppError('Selected manager not found', 404);
    if (manager.role !== Role.MANAGER && manager.role !== Role.ADMIN) {
      throw new AppError('Assigned user must be a Manager or Admin', 400);
    }
  }

  const newUser = await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      role: data.role,
      department: data.department || undefined,
      // Only set managerId if provided and not empty string
      managerId: data.managerId && data.managerId.trim() !== '' ? data.managerId : undefined,
      passwordHash: await bcrypt.hash(data.password, 10),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      managerId: true,
      manager: { select: { id: true, name: true } },
    },
  });

  return newUser;
}

export async function updateUser(
  id: string,
  data: Partial<{
    name: string;
    department: string;
    managerId: string;
    role: Role;
    isActive: boolean;
  }>,
) {
  // Clean up empty string managerId
  const cleanData = {
    ...data,
    managerId:
      data.managerId !== undefined
        ? data.managerId.trim() === ''
          ? null           // explicitly unassign
          : data.managerId // assign to this manager
        : undefined,       // not touched
  };

  return prisma.user.update({
    where: { id },
    data: cleanData,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      isActive: true,
      managerId: true,
      manager: { select: { id: true, name: true } },
    },
  });
}

export async function deactivateUser(id: string) {
  return prisma.user.update({
    where: { id },
    data: { isActive: false },
  });
}
