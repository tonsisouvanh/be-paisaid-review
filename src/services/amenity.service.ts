import { Prisma } from "../generated/client/client.js";
import { prisma } from "../lib/prisma.js";
import { PaginatedResponse } from "../types/app.type.js";
import { paginate } from "../lib/pagination.js";
import { slugify } from "../lib/utils.js";

export interface AmenityQuery {
  q?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

/**
 * Fetch Amenities with Pagination and Search
 */
export const fetchAllAmenities = async (query: AmenityQuery): Promise<PaginatedResponse<any>> => {
  const page = query.page || 1;
  const limit = query.limit || 10;
  const sortBy = query.sortBy || "createdAt";
  const sortDir = query.sortDir === "asc" ? "asc" : "desc";

  const where: Prisma.AmenityWhereInput = {};

  // Search
  if (query.q) {
    const search = query.q.trim();
    where.name = { contains: search };
  }

  return await paginate(
    prisma.amenity,
    {
      where,
      orderBy: { [sortBy]: sortDir },
    },
    { page, limit }
  );
};

export const getAmenityById = async (id: number) => {
  return await prisma.amenity.findUnique({
    where: { id },
  });
};

export const createAmenity = async (data: { name: string; icon?: string | null }) => {
  const slug = slugify(data.name);

  // Check unique name or slug
  const existing = await prisma.amenity.findFirst({
    where: { OR: [{ name: data.name }, { slug }] },
  });

  if (existing) {
    throw new Error("Amenity with this name already exists");
  }

  return await prisma.amenity.create({
    data: {
      name: data.name,
      slug,
      icon: data.icon,
    },
  });
};

export const updateAmenity = async (id: number, data: { name?: string; icon?: string | null }) => {
  const updateData: Prisma.AmenityUpdateInput = {};

  if (data.name) {
    updateData.name = data.name;
    updateData.slug = slugify(data.name);

    // Check uniqueness if name changes
    const existing = await prisma.amenity.findFirst({
      where: {
        OR: [{ name: data.name }, { slug: updateData.slug as string }],
        NOT: { id },
      },
    });

    if (existing) {
      throw new Error("Amenity with this name already exists");
    }
  }

  if (data.icon !== undefined) {
    updateData.icon = data.icon;
  }

  return await prisma.amenity.update({
    where: { id },
    data: updateData,
  });
};

export const deleteAmenity = async (id: number) => {
  return await prisma.amenity.delete({
    where: { id },
  });
};
