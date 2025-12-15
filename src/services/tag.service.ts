import { Prisma } from "../generated/client/client.js";
import { paginate } from "../lib/pagination.js";
import { prisma } from "../lib/prisma.js";
import { slugify } from "../lib/utils.js";

// Define interface locally if not in types
export interface TagQueryInterface {
  q?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

/**
 * Fetch Tags with Pagination and Search
 */
export const fetchAllTagsService = async (query: TagQueryInterface) => {
  const page = query.page || 1;
  const limit = query.limit || 10;
  const sortBy = query.sortBy || "name";
  const sortDir = query.sortDir === "desc" ? "desc" : "asc";

  const where: Prisma.TagWhereInput = {};

  if (query.q) {
    const search = query.q.trim();
    where.name = { contains: search };
  }

  return await paginate(
    prisma.tag,
    {
      where,
      orderBy: { [sortBy]: sortDir },
      include: {
        _count: {
          select: { places: true },
        },
      },
    },
    { page, limit }
  );
};

export const getTagByIdService = async (id: number) => {
  return await prisma.tag.findUnique({
    where: { id },
    include: {
      _count: {
        select: { places: true },
      },
    },
  });
};

export const createTagService = async (data: { name: string }) => {
  const slug = slugify(data.name);

  // Check unique
  const existing = await prisma.tag.findFirst({
    where: { OR: [{ name: data.name }, { slug }] },
  });

  if (existing) {
    throw new Error("Tag with this name already exists");
  }

  return await prisma.tag.create({
    data: {
      name: data.name,
      slug,
    },
  });
};

export const updateTagService = async (id: number, data: { name?: string }) => {
  const updateData: Prisma.TagUpdateInput = {};

  if (data.name) {
    updateData.name = data.name;
    updateData.slug = slugify(data.name);

    // Check unique
    const existing = await prisma.tag.findFirst({
      where: {
        OR: [{ name: data.name }, { slug: updateData.slug as string }],
        NOT: { id },
      },
    });

    if (existing) {
      throw new Error("Tag with this name already exists");
    }
  }

  return await prisma.tag.update({
    where: { id },
    data: updateData,
  });
};

export const deleteTagService = async (id: number) => {
  return await prisma.tag.delete({
    where: { id },
  });
};
