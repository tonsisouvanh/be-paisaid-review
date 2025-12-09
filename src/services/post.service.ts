import { PostStatus, Prisma } from "../generated/client";
import prisma from "../lib/prisma";
import { getLocalDateTime, paginateQuery } from "../utils";
import logger from "../utils/logger";
interface QueryParams {
  page?: string;
  limit?: string;
  q?: string;
  status?: string;
  result?: string;
  categoryId?: number;
  isFeatured?: boolean;
}

export const buildPostFilter = (query: QueryParams): Prisma.PostWhereInput => {
  const where: Prisma.PostWhereInput = {
    deletedAt: null,
    status: PostStatus.published,
  };

  if (query.q) {
    where.OR = [{ title: { contains: query.q } }, { description: { contains: query.q } }];
  }
  if (query.status) {
    where.status = query.status as PostStatus;
  }
  if (query.categoryId) {
    where.categoryId = query.categoryId;
  }
  if (query.isFeatured !== undefined) {
    where.isFeatured = query.isFeatured;
  }

  return where;
};

export const fetchAllPosts = async (query: QueryParams, status?: PostStatus) => {
  const page = parseInt(query.page || "1", 10);
  const limit = parseInt(query.limit || "10", 10);
  const where = buildPostFilter(query);

  const totalElements = await prisma.post.count({ where });
  const { skip, adjustedPage, totalPages } = paginateQuery(page, limit, totalElements);

  const result = await prisma.post.findMany({
    where: { ...where, status: status ? PostStatus.published : where.status },
    skip,
    take: limit,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      user: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return { data: result, currentPage: adjustedPage, totalPages, totalElements, limit };
};

export const fetchPostById = async (id: number, status?: PostStatus) => {
  const result = await prisma.post.findUnique({
    where: { id, deletedAt: null, status: status ? PostStatus.published : undefined },
    include: {
      category: { select: { name: true, slug: true } },
      user: { select: { firstName: true, lastName: true } },
      posts: { select: { id: true, title: true, slug: true } },
      parent: { select: { id: true, title: true, slug: true } },
    },
  });
  return result;
};

export const deletePost = async (id: number) => {
  try {
    const result = await prisma.post.update({
      where: { id, deletedAt: null },
      data: {
        updatedAt: getLocalDateTime(),
        deletedAt: getLocalDateTime(),
      },
      select: {
        id: true,
        title: true,
        slug: true,
      },
    });
    return result;
  } catch (error) {
    logger.error("Error deleting post:", error);
    return null;
  }
};

export const closePostService = async (id: number) => {
  try {
    const result = await prisma.post.update({
      where: { id, deletedAt: null },
      data: {
        status: PostStatus.closed,
        updatedAt: getLocalDateTime(),
      },
      select: {
        id: true,
        status: true,
      },
    });
    return result;
  } catch (error) {
    logger.error("Error closePost:", error);
    return null;
  }
};

export const publishPostService = async (id: number) => {
  try {
    const result = await prisma.post.update({
      where: { id, deletedAt: null },
      data: {
        status: PostStatus.published,
        publishedAt: getLocalDateTime(),
        updatedAt: getLocalDateTime(),
      },
      select: {
        id: true,
        status: true,
      },
    });
    return result;
  } catch (error) {
    logger.error("Error publishPostService:", error);
    return null;
  }
};

export const checkExistingPostOneField = async (field: string, value: any) => {
  const result = await prisma.post.findFirst({
    where: {
      [field]: value,
    },
  });

  return result;
};

export const checkExistingPostMultipleFields = async (filters: Record<string, any>) => {
  const result = await prisma.post.findFirst({
    where: {
      ...filters,
    },
  });

  return result;
};

export const insertPost = async (payload: any) => {
  const result = await prisma.post.create({
    data: payload,
  });
  return result;
};
export const updatePostService = async (id: number, payload: Prisma.PostUpdateInput) => {
  const result = await prisma.post.update({
    where: { id, deletedAt: null },
    data: {
      ...payload,
      updatedAt: getLocalDateTime(),
    },
  });
  return result;
};

export const fetchAllCategoriesService = async (query: QueryParams) => {
  const page = parseInt(query.page || "1", 10);
  const limit = parseInt(query.limit || "10", 10);
  const where: Prisma.CategoryWhereInput = { deletedAt: null };

  const totalElements = await prisma.category.count({ where });
  const { skip, adjustedPage, totalPages } = paginateQuery(page, limit, totalElements);

  const result = await prisma.category.findMany({
    where: { ...where },
    skip,
    take: limit,
  });
  return { data: result, currentPage: adjustedPage, totalPages, totalElements, limit };
};

// Category
export const getCategoryByIdService = async (id: number) => {
  const result = await prisma.category.findUnique({
    where: { id, deletedAt: null },
  });
  return result;
};

export const checkExistingCategoryOneField = async (field: string, value: any) => {
  const result = await prisma.category.findFirst({
    where: {
      AND: [
        {
          [field]: value,
        },
        {
          deletedAt: null,
        },
      ],
    },
  });

  return result;
};

export const insertCategoryService = async (payload: { name: string; slug: string }) => {
  const result = await prisma.category.create({
    data: {
      ...payload,
    },
  });
  return result;
};

export const updateCategoryService = async (id: number, payload: { name: string; slug: string }) => {
  const result = await prisma.category.update({
    where: { id },
    data: {
      ...payload,
    },
  });
  return result;
};

export const deleteCategoryService = async (id: number) => {
  const result = await prisma.category.update({
    where: { id },
    data: {
      deletedAt: getLocalDateTime(),
    },
  });
  return result;
};
