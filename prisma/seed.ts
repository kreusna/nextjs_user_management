import { PrismaClient, Role } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  // Create Global Organization
  const globalOrg = await prisma.organization.upsert({
    where: { slug: 'global' },
    update: {},
    create: {
      name: 'Global Organization',
      slug: 'global',
    },
  })

  // Hash password
  const adminPasswordHash = await bcrypt.hash('admin12345', 10)

  // Create Admin User
  await prisma.user.upsert({
    where: { email: 'admin' },
    update: {},
    create: {
      email: 'admin',
      passwordHash: adminPasswordHash,
      role: Role.SUPER_ADMIN,
      organizationId: globalOrg.id,
    },
  })

  // Create 2 Mock Organizations
  const org1 = await prisma.organization.upsert({
    where: { slug: 'mock-org-1' },
    update: {},
    create: {
      name: 'Mock Organization 1',
      slug: 'mock-org-1',
    },
  })

  const org2 = await prisma.organization.upsert({
    where: { slug: 'mock-org-2' },
    update: {},
    create: {
      name: 'Mock Organization 2',
      slug: 'mock-org-2',
    },
  })

  // Create 10 Mock Users
  const orgs = [org1, org2]
  for (let i = 1; i <= 10; i++) {
    const passwordHash = await bcrypt.hash(`password${i}`, 10)
    const role = i % 5 === 0 ? Role.ORG_ADMIN : Role.USER
    const org = orgs[i % 2]
    
    await prisma.user.upsert({
      where: { email: `user${i}@example.com` },
      update: {},
      create: {
        email: `user${i}@example.com`,
        passwordHash,
        role,
        organizationId: org.id,
      },
    })
  }

  console.log('Seeding complete.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
