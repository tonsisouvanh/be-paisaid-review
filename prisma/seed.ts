import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma.js"; // Adjust path if needed
import { SYSTEM_ACTION, AVAILABLE_RESOURCES } from "../src/config/permissions.js"; // Adjust path if needed
import { config } from "../src/config/env.js";

async function main() {
  try {
    console.log("🌱 Starting seed...");

    // 1. Seed Roles
    const superAdminRole = await prisma.role.upsert({
      where: { name: "Super Admin" },
      update: {},
      create: {
        name: "Super Admin",
        description: "Super Administrator with full system access",
      },
    });

    const adminRole = await prisma.role.upsert({
      where: { name: "Admin" },
      update: {},
      create: {
        name: "Admin",
        description: "Administrator with regular access",
      },
    });

    const registrarRole = await prisma.role.upsert({
      where: { name: "Registrar" },
      update: {},
      create: {
        name: "Registrar",
        description: "Marriage Registrar",
      },
    });

    const userRole = await prisma.role.upsert({
      where: { name: "User" },
      update: {},
      create: {
        name: "User",
        description: "Regular User",
      },
    });
    console.log("✅ Roles seeded.");

    // 2. Generate Permissions Dynamically
    // We'll generate standard CRUD permissions for all resources, plus "manage"
    const standardActions = [SYSTEM_ACTION.VIEW, SYSTEM_ACTION.CREATE, SYSTEM_ACTION.UPDATE, SYSTEM_ACTION.DELETE, SYSTEM_ACTION.MANAGE];

    const permissionsPayload = [];
    for (const resource of AVAILABLE_RESOURCES) {
      for (const action of standardActions) {
        permissionsPayload.push({
          slug: `${action}:${resource}`,
          description: `Permission to ${action} ${resource}`,
        });
      }
    }

    // Add specific custom permissions if needed (e.g. "approve:marriage")
    permissionsPayload.push({ slug: "approve:marriage", description: "Permission to approve marriage" }, { slug: "reject:marriage", description: "Permission to reject marriage" });

    console.log(`Generating ${permissionsPayload.length} permissions...`);

    // Bulk creation/update of permissions
    const allKnownPermissions = [];
    for (const p of permissionsPayload) {
      const perm = await prisma.permission.upsert({
        where: { slug: p.slug },
        update: {},
        create: {
          slug: p.slug,
          description: p.description,
        },
      });
      allKnownPermissions.push(perm);
    }
    console.log("✅ Permissions seeded.");

    // 3. Assign Permissions
    // Super Admin gets ALL permissions
    const superAdminPermsData = allKnownPermissions.map((perm) => ({
      roleId: superAdminRole.id,
      permissionId: perm.id,
    }));

    // Admin gets ALL permissions too (or subset if you prefer)
    const adminPermsData = allKnownPermissions.map((perm) => ({
      roleId: adminRole.id,
      permissionId: perm.id,
    }));

    // Helper to batch insert role permissions
    // First, clear existing to avoid unique constraint errors during re-seed
    await prisma.rolePermission.deleteMany({
      where: {
        roleId: { in: [superAdminRole.id, adminRole.id] },
      },
    });

    await prisma.rolePermission.createMany({
      data: [...superAdminPermsData, ...adminPermsData].filter((v, i, a) => a.findIndex((t) => t.roleId === v.roleId && t.permissionId === v.permissionId) === i), // Ensure uniqueness just in case
      skipDuplicates: true,
    });
    console.log("✅ Role Permissions assigned.");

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
      where: { id: 1 },
      update: {},
      create: {
        districtName: "Xaysettha",
        districtCode: "XST",
        nameEng: "Xaysettha",
        provinceId: province.id,
      },
    });
    console.log("✅ Locations seeded.");

    // 5. Seed Users
    const passwordHash = await bcrypt.hash(config.seedPassword, 10);

    // Super Admin User
    await prisma.user.upsert({
      where: { username: "superadmin" },
      update: {
        passwordHash,
        roleId: superAdminRole.id,
      },
      create: {
        username: "superadmin",
        passwordHash,
        fullName: "Super Administrator",
        rank: "General",
        isActive: true,
        roleId: superAdminRole.id,
        districtId: district.id,
      },
    });

    // Admin User
    await prisma.user.upsert({
      where: { username: "admin" },
      update: {
        passwordHash,
        roleId: adminRole.id,
      },
      create: {
        username: "admin",
        passwordHash,
        fullName: "System Administrator",
        rank: "Colonel",
        isActive: true,
        roleId: adminRole.id,
        districtId: district.id,
      },
    });

    console.log("✅ Users seeded.");
    console.log(`   - superadmin / ${config.seedPassword}`);
    console.log(`   - admin / ${config.seedPassword}`);
  } catch (error) {
    console.error("❌ Error during seeding:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
