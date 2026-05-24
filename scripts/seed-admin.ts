import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/auth'
import * as Sentry from "@sentry/nextjs";

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL || process.env.DATABASE_URL
    }
  },
  log: ['error', 'warn']
})

async function seedAdmins() {
  try {
    const adminsData = [
      {
        email: 'superadmin@example.com',
        password: '12345678',
        full_name: 'Super Administrator',
        permission_level: 'SUPERADMIN' as const
      },
      {
        email: 'admin@example.com',
        password: '12345678',
        full_name: 'Administrator',
        permission_level: 'ADMIN' as const
      },
      {
        email: 'admin2@example.com',
        password: '12345678',
        full_name: 'Administrator 2',
        permission_level: 'ADMIN' as const
      }
    ]

    for (const adminData of adminsData) {
      console.log(`\n ${adminData.email}`)

      const existingAdmin = await prisma.admin.findUnique({
        where: { email: adminData.email }
      })

      if (existingAdmin) {
        console.log(`${adminData.email} skip`)
        continue
      }

      const hashedPassword = await hashPassword(adminData.password)

      const admin = await prisma.admin.create({
        data: {
          email: adminData.email,
          password_has: hashedPassword,
          full_name: adminData.full_name,
          permission_level: adminData.permission_level
        },
        select: {
          admin_id: true,
          email: true,
          full_name: true,
          permission_level: true
        }
      })

      console.log(`   ID: ${admin.admin_id}`)
      console.log(`   Email: ${admin.email}`)
      console.log(`   Name: ${admin.full_name}`)
      console.log(`   Level: ${admin.permission_level}`)
      console.log(`   Password: ${adminData.password}`)
    }

  } catch (error) {
    console.error(error)
    Sentry.captureException(error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

seedAdmins()