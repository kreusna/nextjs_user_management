import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // 1. Create Departments
  const departmentsData = [
    { name: 'Administration' },
    { name: 'Engineering' },
    { name: 'Sales' },
  ]
  const departments = []
  for (const data of departmentsData) {
    const dept = await prisma.department.upsert({
      where: { name: data.name },
      update: {},
      create: data,
    })
    departments.push(dept)
  }

  const adminDept = departments.find(d => d.name === 'Administration')!
  const engDept = departments.find(d => d.name === 'Engineering')!
  const salesDept = departments.find(d => d.name === 'Sales')!

  // 2. Primary Admin Account
  const hashedPassword = await bcrypt.hash('admin12345', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'ADMIN',
      departmentId: adminDept.id,
    },
  })
  console.log(`Admin account created: ${admin.email}`)

  // 3. Mock Data: 15 Users
  for (let i = 1; i <= 15; i++) {
    const isEng = i % 2 === 0
    const pass = await bcrypt.hash('password123', 10)
    const user = await prisma.user.upsert({
      where: { email: `user${i}@example.com` },
      update: {},
      create: {
        email: `user${i}@example.com`,
        password: pass,
        role: 'USER',
        departmentId: isEng ? engDept.id : salesDept.id,
      },
    })

    // Create 5 Mock Attendance Records per user
    const now = new Date()
    for (let dayOffset = 5; dayOffset >= 1; dayOffset--) {
      const pastDate = new Date(now)
      pastDate.setDate(pastDate.getDate() - dayOffset)
      pastDate.setHours(8, 0, 0, 0) // Check-in at 8 AM

      const checkInDate = new Date(pastDate)
      
      const checkOutDate = new Date(pastDate)
      checkOutDate.setHours(17, 0, 0, 0) // Check-out at 5 PM
      
      const totalHours = 9.0

      await prisma.attendance.create({
        data: {
          userId: user.id,
          checkIn: checkInDate,
          checkOut: checkOutDate,
          date: checkInDate,
          totalHours: totalHours,
        }
      })
    }
  }
  
  console.log('Database seeded successfully.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
