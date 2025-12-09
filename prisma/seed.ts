import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma";

async function main() {
  try {
    console.log("Starting seed...");

    // 1. Seed Roles
    const adminRole = await prisma.role.upsert({
      where: { name: "Admin" },
      update: {},
      create: {
        id: 1,
        name: "Admin",
        description: "Administrator with regular access",
      },
    });

    const registrarRole = await prisma.role.upsert({
      where: { name: "Registrar" },
      update: {},
      create: {
        id: 2,
        name: "Registrar",
        description: "Marriage Registrar",
      },
    });

    const userRole = await prisma.role.upsert({
      where: { name: "User" },
      update: {},
      create: {
        id: 3,
        name: "User",
        description: "Regular User",
      },
    });
    console.log("Roles seeded.");

    // 2. Seed Permissions (Basic set)
    const permissions = ["user.read", "user.write", "user.delete", "marriage.read", "marriage.write", "marriage.approve", "citizen.read", "citizen.write"];

    for (const slug of permissions) {
      await prisma.permission.upsert({
        where: { slug },
        update: {},
        create: {
          slug,
          description: `Permission for ${slug}`,
        },
      });
    }
    console.log("Permissions seeded.");

    // 3. Link Admin Role to All Permissions
    const allPermissions = await prisma.permission.findMany();
    for (const perm of allPermissions) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: adminRole.id, permissionId: perm.id } },
        update: {},
        create: {
          roleId: adminRole.id,
          permissionId: perm.id,
        },
      });
    }
    console.log("Admin permissions assigned.");

    // 4. Seed Locations (Province & District)
    const province = await prisma.province.upsert({
      where: { provinceCode: "VT" },
      update: {},
      create: {
        provinceName: "Vientiane Capital",
        provinceCode: "VT",
        nameEng: "Vientiane Capital",
      },
    });

    const district = await prisma.district.upsert({
      where: { id: 1 }, // Assuming ID 1 for simplicity in seed
      update: {},
      create: {
        districtName: "Xaysettha",
        districtCode: "XST",
        nameEng: "Xaysettha",
        provinceId: province.id,
      },
    });
    console.log("Locations seeded.");

    // 5. Seed Admin User
    const hashedPassword = await bcrypt.hash("password123", 10);
    const adminUser = await prisma.user.upsert({
      where: { username: "admin" },
      update: {
        passwordHash: hashedPassword, // Ensure password is correct if user exists
        roleId: adminRole.id,
        districtId: district.id,
      },
      create: {
        username: "admin",
        passwordHash: hashedPassword,
        fullName: "System Administrator",
        rank: "General",
        isActive: true,
        roleId: adminRole.id,
        districtId: district.id,
      },
    });

    console.log("Admin user seeded: admin / password123");
  } catch (error) {
    console.error("Error during seeding:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
