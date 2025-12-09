import { InterviewResult, InterviewStatus, Prisma } from "../generated/client";
import prisma from "../lib/prisma";
import { paginateQuery } from "../utils";
interface QueryParams {
  page?: string;
  limit?: string;
  q?: string;
  status?: string;
  result?: string;
}

export const buildInterviewFilter = (query: QueryParams): Prisma.InterviewWhereInput => {
  const where: Prisma.InterviewWhereInput = {};

  if (query.q) {
    where.OR = [
      {
        application: {
          OR: [
            {
              applicant: {
                OR: [{ firstName: { contains: query.q } }, { lastName: { contains: query.q } }],
              },
            },
            { guestFirstName: { contains: query.q } },
            { guestLastName: { contains: query.q } },
          ],
        },
      },
    ];
  }
  if (query.status) {
    where.status = {
      equals: query.status as InterviewStatus,
    };
  }
  if (query.result) {
    where.result = {
      equals: query.result as InterviewResult,
    };
  }

  return where;
};

export const fetchAllInterviews = async (query: QueryParams) => {
  const page = parseInt(query.page || "1", 10);
  const limit = parseInt(query.limit || "10", 10);
  const where = buildInterviewFilter(query);

  const totalElements = await prisma.interview.count({ where });
  const { skip, adjustedPage, totalPages } = paginateQuery(page, limit, totalElements);

  const totalInterviewsThisWeek: any = await prisma.$queryRaw`SELECT COUNT(*) as count
    FROM interviews
    WHERE WEEK(scheduled_at, 1) = WEEK(NOW(), 1);`;
  const totalInterviewsThisWeekCount = Number(totalInterviewsThisWeek[0]?.count ?? 0);

  const result = await prisma.interview.findMany({
    where,
    skip,
    take: limit,
    include: {
      application: {
        include: {
          applicant: true,
          position: {
            select: {
              title: true,
              departments: {
                include: {
                  department: {
                    select: {
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
      interviewers: {
        include: {
          interviewer: {
            include: {
              department: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      },
    },
  });
  return { data: result, currentPage: adjustedPage, totalPages, totalElements, limit, totalInterviewsThisWeekCount };
};

export const fetchInterview = async (id: number) => {
  const result = await prisma.interview.findUnique({
    where: { id },
    include: {
      application: {
        include: {
          applicant: true,
          position: {
            select: {
              departments: {
                include: {
                  department: {
                    select: {
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
      interviewers: {
        include: {
          interviewer: {
            include: {
              department: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      },
    },
  });
  return result;
};

export const checkExistingInterviewOneField = async (field: string, value: any) => {
  const result = await prisma.interview.findFirst({
    where: {
      [field]: value,
    },
  });

  return result;
};

export const checkExistingInterviewMultipleFields = async (filters: Record<string, any>) => {
  const result = await prisma.interview.findFirst({
    where: {
      ...filters,
    },
  });

  return result;
};

// TODO: require fix
export const checkExistingInterviewScheduleDate = async (scheduledAt: string) => {
  return prisma.interview.findFirst({
    where: {
      scheduledAt: new Date(scheduledAt),
      status: {
        in: ["scheduled"],
      },
    },
  });
};

export const insertInterview = async (payload: any) => {
  const result = await prisma.interview.create({
    data: payload,
  });
  return result;
};

// export const updateInterviewService = async (payload: Prisma.InterviewUpdateInput, interviewId: number, tx?: Prisma.TransactionClient): Promise<Prisma.InterviewUpdateInput> => {
//   const client = tx ?? prisma;
//   return client.interview.update({
//     where: { id: interviewId },
//     data: payload,
//   });
// };
