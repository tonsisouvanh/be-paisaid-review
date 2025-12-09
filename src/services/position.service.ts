import { Request } from "express";
import { PostStatus, Prisma, SortBy } from "../generated/client";
import { nowUtc } from "../lib/date.utils";
import prisma from "../lib/prisma";
import { addDays } from "../lib/utils";
import dayjs from "../lib/dayjs-setup";

export function parseQueryParams(req: Request): QueryParams {
  const searchParams = new URLSearchParams(req.query as any);

  return {
    page: parseInt(searchParams.get("page") || "0", 10),
    limit: parseInt(searchParams.get("limit") || "0", 10),
    category: searchParams.get("category") || undefined,
    departmentId: searchParams.get("departmentId") || undefined,
    categories: searchParams.get("categories") || undefined,
    date: searchParams.get("date") || undefined,
    q: searchParams.get("q") || "",
    minSalary: searchParams.get("minSalary") || "",
    maxSalary: searchParams.get("maxSalary") || "",
    location: searchParams.get("location") || undefined,
    status: searchParams.get("status") || "all",
    isCms: req.user && req.user?.role !== "user" ? true : false,
    lang: searchParams.get("lang") || "lo",
    sortBy: searchParams.get("sortBy") || undefined,
    sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || undefined,
    orderBy: searchParams.get("orderBy") as SortBy,
  };
}

const positionIncludeOptions = {
  category: true,
  updatedBy: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      username: true,
    },
  },
  createdBy: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      username: true,
    },
  },
  departments: {
    include: {
      department: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  },
  applications: true,
  relatedPositions: true,
};

interface QueryParams {
  page?: number;
  limit?: number;
  category?: string;
  categories?: string;
  date?: string;
  q?: string;
  status?: string;
  isCms?: boolean;
  departmentId?: string;
  type?: "popular" | "new" | "near_closing";
  location?: string;
  minSalary?: string;
  maxSalary?: string;
  lang: string;
  sortBy?: string; // Field to sort by (e.g., 'publishedAt', 'createdAt', 'title')
  sortOrder?: "asc" | "desc"; // 'asc' or 'desc'
  orderBy?: SortBy;
}

const queryFilter = (queryParams: QueryParams): Prisma.PositionWhereInput => {
  const now = new Date();
  const nearClosingEnd = dayjs(now).add(7, "day").toDate();
  const where: Prisma.PositionWhereInput = { deletedAt: null };
  if (queryParams.date) {
    const date = new Date(queryParams.date);
    if (!isNaN(date.getTime())) {
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.createdAt = {
        gte: date,
        lt: endOfDay,
      };
    } else {
      throw new Error("Invalid date format");
    }
  }

  if (queryParams.departmentId) {
    where.departments = {
      some: {
        departmentId: parseInt(queryParams.departmentId),
      },
    };
  }

  if (queryParams.category) {
    where.category = {
      slug: {
        contains: queryParams.category,
      },
    };
  }

  if (queryParams.location) {
    where.location = {
      contains: queryParams.location,
    };
  }

  if (queryParams.q) {
    where.OR = [{ title: { contains: queryParams.q } }, { description: { contains: queryParams.q } }];
  }

  if (queryParams.categories) {
    const categoryIds = queryParams.categories.split(",").map((id) => parseInt(id, 10));
    where.positionCategoryId = {
      in: categoryIds,
    };
  }

  if (queryParams.status && queryParams.status !== "all") {
    if (queryParams.status.toLocaleLowerCase() === PostStatus.closed) {
      where.status = "closed";
    } else if (queryParams.status === "near_expire") {
      where.AND = [
        { status: PostStatus.published },
        {
          closingDate: {
            gte: now,
            lte: nearClosingEnd,
          },
        },
      ];
    } else if (queryParams.status === PostStatus.published) {
      where.AND = [
        {
          status: { equals: "published" },
        },
        {
          closingDate: { gte: nowUtc() },
        },
      ];
    } else if (queryParams.status === "expired") {
      where.AND = [
        {
          status: { equals: "published" },
        },
        {
          closingDate: { lt: nowUtc() },
        },
      ];
    } else where.status = queryParams.status.toLowerCase() as PostStatus;
  }

  if (!queryParams.isCms) {
    where.AND = [
      {
        status: { equals: "published" },
      },
      {
        closingDate: { gte: nowUtc() },
      },
    ];
  }

  if (queryParams.minSalary) {
    where.minSalary = { gte: parseFloat(queryParams.minSalary as string) };
  }
  if (queryParams.maxSalary) {
    where.maxSalary = { lte: parseFloat(queryParams.maxSalary as string) };
  }

  return { ...where, deletedAt: null };
};

// Interface for Translation data
interface TranslationRecord {
  entityId: number;
  language: string;
  field: string;
  value: string;
}

// Interface for formatted Position output
interface FormattedPosition {
  id: number;
  title: string;
  description: string | null;
  category: { id: number; name: string; slug: string } | null;
  departments: { id: number; name: string }[];
  updatedBy: { id: number; firstName: string; lastName: string; username: string } | null;
  createdBy: { id: number; firstName: string; lastName: string; username: string } | null;
  applications: any[];
  relatedPositions: any[];
}

// Fetch translations for a given entity type and IDs
const fetchTranslations = async (entityType: string, entityIds: number[], language: string): Promise<TranslationRecord[]> => {
  if (entityIds.length === 0) return [];
  return prisma.translation.findMany({
    where: {
      entityType,
      entityId: { in: entityIds },
      language,
    },
    select: {
      entityId: true,
      language: true,
      field: true,
      value: true,
    },
  });
};

// Create a translation map for efficient lookup
const createTranslationMap = (translations: TranslationRecord[]): Record<string, string> => {
  return translations.reduce((acc, t) => {
    const key = `${t.entityId}-${t.language}-${t.field}`;
    acc[key] = t.value;
    return acc;
  }, {} as Record<string, string>);
};

// Format a single position with translations
const formatPosition = (
  position: any,
  lang: string,
  positionTranslationMap: Record<string, string>,
  categoryTranslationMap: Record<string, string>,
  departmentTranslationMap: Record<string, string>
): FormattedPosition => {
  const titleKey = `${position.id}-${lang}-title`;
  const descriptionKey = `${position.id}-${lang}-description`;
  const categoryNameKey = position.category?.id ? `${position.category.id}-${lang}-name` : null;

  return {
    ...position,
    title: positionTranslationMap[titleKey] || position.title,
    description: positionTranslationMap[descriptionKey] || position.description,
    category: position.category
      ? {
          ...position.category,
          name: categoryNameKey ? categoryTranslationMap[categoryNameKey] || position.category.name : position.category.name,
        }
      : null,
    departments: position.departments.map((d: any) => {
      const departmentNameKey = `${d.department.id}-${lang}-name`;
      return {
        id: d.department.id,
        name: departmentTranslationMap[departmentNameKey] || d.department.name,
      };
    }),
  };
};

export async function getPositionsService(queryParams: QueryParams) {
  const now = new Date();
  const nearClosingEnd = addDays(now, 7);
  const where = queryFilter(queryParams);

  let orderBy: any = { createdAt: "desc" };

  if (queryParams.sortBy && queryParams.sortOrder) {
    if (queryParams.sortBy === "publishedAt") {
      orderBy = {
        publishedAt: {
          sort: queryParams.sortOrder,
          nulls: queryParams.sortOrder === "desc" ? "last" : "first",
        },
      };
    } else {
      orderBy = {
        [queryParams.sortBy]: queryParams.sortOrder,
      };
    }
  }

  if (queryParams.orderBy?.toUpperCase() === SortBy.PRIORITY) {
    where.status = "published";
    orderBy = {
      orderNo: {
        sort: "asc",
        nulls: "last",
      },
    };
  }

  // Do all the counts/fetches in parallel for performance
  const [totalElements, totalNearClosing, totalClosed, positions] = await Promise.all([
    prisma.position.count({ where }),
    prisma.position.count({
      where: {
        status: "published",
        closingDate: {
          gte: now,
          lte: nearClosingEnd,
        },
      },
    }),
    prisma.position.count({ where: { status: "closed" } }),
    prisma.position.findMany({
      where,
      skip: queryParams.page && queryParams.limit ? (queryParams.page - 1) * queryParams.limit : undefined,
      take: queryParams.limit || undefined,
      include: {
        ...positionIncludeOptions,
        _count: {
          select: {
            applications: true,
          },
        },
      },
      orderBy,
    }),
  ]);

  const positionIds = positions.map((p) => p.id);
  const categoryIds = positions.map((p) => p.category?.id).filter((id): id is number => !!id);
  const departmentIds = positions.flatMap((p) => p.departments.map((d: any) => d.department.id)).filter((id, index, self) => self.indexOf(id) === index);

  const [positionTranslations, categoryTranslations, departmentTranslations] = await Promise.all([
    fetchTranslations("Position", positionIds, queryParams.lang),
    fetchTranslations("position_category", categoryIds, queryParams.lang),
    fetchTranslations("department", departmentIds, queryParams.lang),
  ]);

  const formattedPositions = positions.map((position) =>
    formatPosition(position, queryParams.lang, createTranslationMap(positionTranslations), createTranslationMap(categoryTranslations), createTranslationMap(departmentTranslations))
  );

  return {
    totalElements,
    totals: {
      nearClosing: totalNearClosing,
      closed: totalClosed,
    },
    formattedPositions,
  };
}
