import { Prisma } from "../generated/client";
import prisma from "../lib/prisma";
import ExcelJS from "exceljs";

export const checkExistingApplicationOneField = async (field: string, value: any) => {
  const result = await prisma.application.findFirst({
    where: {
      [field]: value,
    },
    select: { id: true },
  });

  return result;
};

export const fetchInterviewApplicaitons = async (query: any) => {
  const { q } = query;

  let where: Prisma.ApplicationWhereInput = { interviews: { none: {} } };

  if (q) {
    where.OR = [
      { isGuest: true, OR: [{ guestFirstName: { contains: q } }, { guestLastName: { contains: q } }] },
      { isGuest: false, applicant: { OR: [{ firstName: { contains: q } }, { lastName: { contains: q } }] } },
    ];
  }

  const applications = await prisma.application.findMany({
    where,
    orderBy: {
      submittedAt: "desc",
    },
    include: {
      position: {
        select: {
          title: true,
          publishedAt: true,
          closingDate: true,
          departments: {
            select: {
              department: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      },
      applicant: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });

  return applications;
};

// ##################################################################### //
// ###################### Export application list ###################### //
// ##################################################################### //
interface ExportFilters {
  startDate?: string;
  endDate?: string;
  status?: string;
  publicStatus?: string;
  positionId?: string;
  departmentId?: string;
  isGuest?: string;
  gender?: string;
}

export const exportApplicationsService = async (filters: ExportFilters, columnsToExport: string[]) => {
  const where: any = {
    deletedAt: null,
  };

  // Date filter
  if (filters.startDate) {
    where.submittedAt = {
      ...(where.submittedAt || {}),
      gte: new Date(filters.startDate),
    };
  }

  if (filters.endDate) {
    where.submittedAt = {
      ...(where.submittedAt || {}),
      lte: new Date(new Date(filters.endDate).setHours(23, 59, 59, 999)),
    };
  }

  if (filters.status) where.status = filters.status;
  if (filters.publicStatus) where.publicStatus = filters.publicStatus;
  if (filters.positionId) where.positionId = Number(filters.positionId);
  if (filters.gender) where.gender = filters.gender;
  if (filters.isGuest !== undefined) where.isGuest = filters.isGuest === "true";

  // Filter applications by department using nested relational filter
  if (filters.departmentId) {
    where.position = {
      departments: {
        some: {
          departmentId: Number(filters.departmentId),
        },
      },
    };
  }

  const applications = await prisma.application.findMany({
    where,
    include: {
      position: {
        select: {
          title: true,
          departments: {
            select: {
              department: { select: { name: true, id: true } },
            },
          },
        },
      },
      applicant: true,
      attachments: true,
    },
    orderBy: { submittedAt: "desc" },
  });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Applications");

  const allColumns = [
    // { header: "ID", key: "id", width: 10 },
    { header: "Full Name", key: "name", width: 25 },
    { header: "Phone", key: "phone", width: 18 },
    { header: "Email", key: "email", width: 25 },
    { header: "Date of Birth", key: "dob", width: 12 },
    { header: "Major", key: "major", width: 20 },
    { header: "University", key: "university", width: 25 },
    { header: "Province", key: "province", width: 20 },
    { header: "District", key: "district", width: 20 },
    { header: "Village", key: "village", width: 20 },
    { header: "Applied for Position", key: "position", width: 30 },
    { header: "Department", key: "department", width: 20 },
    { header: "Degree", key: "degree", width: 15 },
    { header: "Submitted At", key: "submittedAt", width: 20 },
    { header: "Status", key: "status", width: 15 },
    // { header: "Public Status", key: "publicStatus", width: 15 },
    { header: "Gender", key: "gender", width: 10 },
    { header: "Salary Expectation", key: "salary", width: 20 },
    { header: "Application Link", key: "applicationLink", width: 30 },
  ];

  if (columnsToExport && columnsToExport.length > 0) {
    sheet.columns = allColumns.filter((column) => columnsToExport.includes(column.key));
  } else {
    sheet.columns = allColumns;
  }

  for (const a of applications) {
    const isGuest = a.isGuest;

    const name = isGuest ? `${a.guestFirstName ?? ""} ${a.guestLastName ?? ""}` : `${a.applicant?.firstName ?? ""} ${a.applicant?.lastName ?? ""}`;
    const departmentName = a.position?.departments[0].department.name ?? "N/A";
    const applicationLink = `${process.env.CLIENT_APP_URL || "http://localhost:3000"}/unitel-cms/applications/${a.id}/detail`;

    sheet.addRow({
      // id: a.id,
      name,
      phone: isGuest ? a.guestPhone : a.applicant?.phone,
      email: isGuest ? a.guestEmail : a.applicant?.email,
      position: a.position?.title,
      department: departmentName,
      status: a.status,
      // publicStatus: a.publicStatus,
      gender: a.gender,
      dob: a.dob?.toISOString().split("T")[0],
      university: a.university,
      province: a.province,
      district: a.district,
      village: a.village,
      major: a.major,
      degree: a.degree,
      salary: a.salaryExpectation,
      submittedAt: a.submittedAt.toISOString(),
      applicationLink,
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};
