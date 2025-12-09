import { ROOT_PATH } from "../config/const";
import { CareerNotificationType, Prisma, PrismaClient, UserStatus } from "../generated/client";
import { getLocalDateTime } from "../lib/utils";

interface CreateNotificationPayload {
  recipientId: number;
  applicationId?: number;
  title: string;
  message: string;
  type: CareerNotificationType;
  senderId?: number;
  link?: string;
  data?: Prisma.JsonValue;
}

export const createNotifications = async (payloads: CreateNotificationPayload | CreateNotificationPayload[], tx: Prisma.TransactionClient | PrismaClient): Promise<any> => {
  const notificationsToCreate = Array.isArray(payloads) ? payloads : [payloads];

  const dataWithTimestamps = notificationsToCreate.map((payload) => ({
    ...payload,
    createdAt: getLocalDateTime(),
    isRead: false,
    data: payload.data == null ? undefined : payload.data,
  }));

  await tx.careerNotification.createMany({
    data: dataWithTimestamps,
    skipDuplicates: true,
  });

  return [];
};

export const sendNewApplicationSubmitNotification = async (
  applicationId: number,
  applicantFirstName: string,
  applicantLastName: string,
  applicantEmail: string | null,
  tx: Prisma.TransactionClient
): Promise<void> => {
  const adminUsers = await tx.user.findMany({
    where: {
      role: {
        slug: {
          not: "user",
        },
      },
      status: UserStatus.active,
    },
    select: { id: true },
  });

  if (adminUsers.length > 0) {
    const notificationTitle = `New Applicant: ${applicantFirstName} ${applicantLastName}`;
    const notificationMessage = `${applicantFirstName} ${applicantLastName} has applied for position. Review their application now.`;
    const notificationLink = `${ROOT_PATH.ROOT}/applications/${applicationId}/detail`;

    const notificationsToCreate: CreateNotificationPayload[] = adminUsers.map((admin) => ({
      recipientId: admin.id,
      applicationId,
      title: notificationTitle,
      message: notificationMessage,
      type: CareerNotificationType.APPLICATION_SUBMITTED,
      senderId: undefined,
      link: notificationLink,
    }));

    await createNotifications(notificationsToCreate, tx);
    console.log(`Notifications created for ${adminUsers.length} admin users for new applicant: ${applicationId}`);
  } else {
    console.warn("No active super_admin users found to send new applicant registration notification.");
  }
};

export const sendPasswordResetNotification = async (userId: number, token: string, tx: Prisma.TransactionClient): Promise<void> => {
  const user = await tx.user.findUnique({
    where: { id: userId },
    select: { email: true, firstName: true, lastName: true },
  });

  if (!user) {
    console.warn(`User with ID ${userId} not found for password reset notification.`);
    return;
  }

  const notificationTitle = `Password Reset Request`;
  const notificationMessage = `Hi ${user.firstName} ${user.lastName}, a password reset request was made for your account. Use the link to reset your password.`;
  const notificationLink = `${ROOT_PATH.ROOT}/reset-password?token=${token}&email=${encodeURIComponent(user.email || "")}`;

  const notificationPayload: CreateNotificationPayload = {
    recipientId: userId,
    title: notificationTitle,
    message: notificationMessage,
    type: CareerNotificationType.PASSWORD_RESET,
    senderId: undefined,
    link: notificationLink,
    data: { token },
  };

  await createNotifications(notificationPayload, tx);
  console.log(`Password reset notification sent to user: ${userId}`);
};

export const sendApplicationStatusUpdate = async (applicantId: number, status: string, tx: Prisma.TransactionClient): Promise<void> => {
  const application = await tx.application.findUnique({
    where: { id: applicantId },
    select: {
      applicant: { select: { id: true, firstName: true, lastName: true, email: true } },
      guestFirstName: true,
      guestLastName: true,
      guestEmail: true,
      position: { select: { title: true } },
    },
  });

  if (!application) {
    console.warn(`Application with ID ${applicantId} not found for status update notification.`);
    return;
  }

  const recipientId = application.applicant?.id;
  const recipientName = application.applicant ? `${application.applicant.firstName} ${application.applicant.lastName}` : `${application.guestFirstName || ""} ${application.guestLastName || ""}`;
  const recipientEmail = application.applicant?.email || application.guestEmail || "N/A";
  const positionTitle = application.position?.title || "Unknown Position";

  const notificationTitle = `Application Status Updated: ${positionTitle}`;
  const notificationMessage = `Dear ${recipientName}, your application for ${positionTitle} has been updated to "${status}".`;
  const notificationLink = `${ROOT_PATH.ROOT}/applications/${applicantId}`;

  const notificationPayload: CreateNotificationPayload = {
    recipientId: recipientId || 0, // Use 0 for guest applicants (no user ID)
    title: notificationTitle,
    message: notificationMessage,
    type: CareerNotificationType.APPLICATION_STATUS_UPDATED,
    senderId: undefined,
    link: notificationLink,
    data: { status },
  };

  await createNotifications(notificationPayload, tx);
  console.log(`Application status update notification sent for application: ${applicantId}, status: ${status}`);
};

export const sendInterviewScheduledNotificationToInterviewer = async (interviewId: number, tx: Prisma.TransactionClient): Promise<void> => {
  const interview = await tx.interview.findUnique({
    where: { id: interviewId },
    select: {
      application: {
        select: {
          id: true,
          applicant: { select: { id: true, firstName: true, lastName: true, email: true } },
          guestFirstName: true,
          guestLastName: true,
          guestEmail: true,
          position: { select: { title: true } },
        },
      },
      scheduledAt: true,
      interviewers: true,
    },
  });

  if (!interview || !interview.application) {
    console.warn(`Interview with ID ${interviewId} or associated application not found for notification.`);
    return;
  }

  const recipientIds = interview.interviewers.map((i) => i.id);
  const recipientName = interview.application.applicant
    ? `${interview.application.applicant.firstName} ${interview.application.applicant.lastName}`
    : `${interview.application.guestFirstName || ""} ${interview.application.guestLastName || ""}`;
  const positionTitle = interview.application.position?.title || "Unknown Position";
  const scheduledAt = interview.scheduledAt ? getLocalDateTime(interview.scheduledAt).toLocaleString() : "TBD";

  const notificationTitle = `Interview Scheduled for ${positionTitle}`;
  const notificationMessage = `An interview has been scheduled on ${scheduledAt}.`;
  const notificationLink = `${ROOT_PATH.ROOT}/applications/${interview.application.id}`;

  const notificationPayload: CreateNotificationPayload = {
    recipientId: 0,
    title: notificationTitle,
    message: notificationMessage,
    type: CareerNotificationType.INTERVIEW_SCHEDULED,
    senderId: undefined,
    link: notificationLink,
    data: { scheduledAt },
  };

  // await createNotifications(notificationPayload, tx);
  console.log(`Interview scheduled notification sent for interview: ${interviewId}`);
};

export const sendOfferAcceptedNotification = async (applicationId: number, tx: Prisma.TransactionClient): Promise<void> => {
  const application = await tx.application.findUnique({
    where: { id: applicationId },
    select: {
      applicant: { select: { id: true, firstName: true, lastName: true, email: true } },
      guestFirstName: true,
      guestLastName: true,
      guestEmail: true,
      position: { select: { title: true } },
    },
  });

  if (!application) {
    console.warn(`Application with ID ${applicationId} not found for offer accepted notification.`);
    return;
  }

  const adminUsers = await tx.user.findMany({
    where: {
      role: {
        slug: {
          not: "user",
        },
      },
      status: UserStatus.active,
    },
    select: { id: true },
  });

  if (adminUsers.length > 0) {
    const applicantName = application.applicant ? `${application.applicant.firstName} ${application.applicant.lastName}` : `${application.guestFirstName || ""} ${application.guestLastName || ""}`;
    const positionTitle = application.position?.title || "Unknown Position";

    const notificationTitle = `Offer Accepted: ${applicantName}`;
    const notificationMessage = `${applicantName} has accepted an offer for ${positionTitle}.`;
    const notificationLink = `${ROOT_PATH.ROOT}/applications/${applicationId}/detail`;

    const notificationsToCreate: CreateNotificationPayload[] = adminUsers.map((admin) => ({
      recipientId: admin.id,
      title: notificationTitle,
      message: notificationMessage,
      type: CareerNotificationType.OFFER_ACCEPTED,
      senderId: undefined,
      entityType: "Applications",
      entityId: applicationId,
      link: notificationLink,
    }));

    await createNotifications(notificationsToCreate, tx);
    console.log(`Offer accepted notifications created for ${adminUsers.length} admin users for application: ${applicationId}`);
  } else {
    console.warn("No active super_admin users found to send offer accepted notification.");
  }
};
