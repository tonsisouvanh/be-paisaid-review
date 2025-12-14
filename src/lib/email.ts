import nodemailer from "nodemailer";

interface SendEmailOptions {
  to: string;
  text: string; // This is the OTP code, which remains in plain text
  firstName: string;
  lastName: string;
  locale?: string; // Optional locale, defaults to "en"
}

// Define a structure for email translations
interface EmailTranslations {
  subject: string;
  langAttribute: string;
  title: string;
  logoAlt: string;
  headerTitle: string;
  dearSalutation: string;
  bodyParagraph1: string;
  bodyParagraph2: string;
  bodyParagraph3: string;
  sincerely: string;
  teamName: string;
  footerCopyright: string;
  visitWebsite: string;
}

// Translation strings for English, Lao, and Vietnamese
const emailTranslations: Record<string, EmailTranslations> = {
  en: {
    subject: "Your Unitel Star Telecom Verification Code",
    langAttribute: "en",
    title: "Unitel Star Telecom - Email Verification",
    logoAlt: "Unitel Star Telecom Logo",
    headerTitle: "Unitel Star Telecom Careers",
    dearSalutation: "Hi",
    bodyParagraph1: "Here's your Unitel Star Telecom verification code:",
    bodyParagraph2: "This code is valid for **1 minute**. Please do not share it with anyone.",
    bodyParagraph3: "If you didn't request this, please disregard this email.",
    sincerely: "Thanks,",
    teamName: "The Unitel Star Telecom Careers Team",
    footerCopyright: "Unitel Star Telecom. All rights reserved.",
    visitWebsite: "Visit Our Careers Website",
  },
  lo: {
    subject: "ລະຫັດຢືນຢັນ Unitel Star Telecom ຂອງທ່ານ",
    langAttribute: "lo",
    title: "ຢູນິເທວ ສະຕາເທເລຄອມ - ຢືນຢັນອີເມວ",
    logoAlt: "ໂລໂກ້ ຢູນິເທວ ສະຕາເທເລຄອມ",
    headerTitle: "ຢູນິເທວ ສະຕາເທເລຄອມ ອາຊີບ",
    dearSalutation: "ສະບາຍດີ",
    bodyParagraph1: "ນີ້ແມ່ນລະຫັດຢືນຢັນ Unitel Star Telecom ຂອງທ່ານ:",
    bodyParagraph2: "ລະຫັດນີ້ໃຊ້ໄດ້ພາຍໃນ **1 ນາທີ**. ກະລຸນາຢ່າແບ່ງປັນກັບຜູ້ອື່ນ.",
    bodyParagraph3: "ຖ້າທ່ານບໍ່ໄດ້ຮ້ອງຂໍສິ່ງນີ້, ກະລຸນາບໍ່ສົນໃຈອີເມວນີ້.",
    sincerely: "ຂອບໃຈ,",
    teamName: "ທີມງານ ຢູນິເທວ ສະຕາເທເລຄອມ ອາຊີບ",
    footerCopyright: "ຢູນິເທວ ສະຕາເທເລຄອມ. ສະຫງວນລິຂະສິດທຸກປະການ.",
    visitWebsite: "ເຂົ້າເບິ່ງເວັບໄຊທ໌ອາຊີບຂອງພວກເຮົາ",
  },
  vi: {
    subject: "Mã Xác Minh Unitel Star Telecom của Bạn",
    langAttribute: "vi",
    title: "Unitel Star Telecom - Xác minh Email",
    logoAlt: "Logo Unitel Star Telecom",
    headerTitle: "Unitel Star Telecom Tuyển dụng",
    dearSalutation: "Chào bạn,",
    bodyParagraph1: "Đây là mã xác minh Unitel Star Telecom của bạn:",
    bodyParagraph2: "Mã này có hiệu lực trong **1 phút**. Vui lòng không chia sẻ mã này với bất kỳ ai.",
    bodyParagraph3: "Nếu bạn không yêu cầu xác minh này, vui lòng bỏ qua email này.",
    sincerely: "Trân trọng,",
    teamName: "Đội ngũ Unitel Star Telecom Tuyển dụng",
    footerCopyright: "Unitel Star Telecom. Bảo lưu mọi quyền.",
    visitWebsite: "Truy cập Website Tuyển dụng của chúng tôi",
  },
};

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendVerificationEmail = async ({ to, text, firstName, lastName, locale = "en" }: SendEmailOptions): Promise<void> => {
  try {
    // Get translations for the specified locale, fallback to English if not found
    const translations = emailTranslations[locale] || emailTranslations["en"];

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="${translations.langAttribute}">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${translations.title}</title>
          <style>
              body {
                  font-family: 'Arial', 'Helvetica Neue', 'Helvetica', sans-serif;
                  margin: 0;
                  padding: 0;
                  background-color: #f4f4f4;
                  -webkit-text-size-adjust: 100%;
                  -ms-text-size-adjust: 100%;
              }
              table {
                  border-collapse: collapse;
                  mso-table-lspace: 0pt;
                  mso-table-rspace: 0pt;
              }
              td {
                  padding: 0;
              }
              .container {
                  max-width: 600px;
                  margin: 20px auto;
                  background-color: #ffffff;
                  border-radius: 8px;
                  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
                  overflow: hidden;
              }
              .header {
                  background-color: #f97316; /* Unitel orange */
                  padding: 20px;
                  text-align: center;
                  color: #ffffff;
              }
              .header img {
                  max-width: 70px;
                  height: auto;
                  display: block;
                  margin: 0 auto 10px;
              }
              .header h1 {
                  margin: 0;
                  font-size: 24px;
                  font-weight: bold;
              }
              .content {
                  padding: 30px;
                  color: #333333;
                  line-height: 1.6;
              }
              .content h2 {
                  color: #1a202c; /* dark gray for headings */
                  font-size: 20px;
                  margin-top: 0;
                  margin-bottom: 20px;
              }
              .otp-code {
                  background-color: #fff7ed; /* Light orange background */
                  color: #f97316; /* Unitel orange text */
                  font-size: 32px;
                  font-weight: bold;
                  text-align: center;
                  padding: 15px 25px;
                  border-radius: 8px;
                  display: inline-block;
                  margin: 25px 0;
                  letter-spacing: 2px;
                  border: 1px dashed #fcd34d; /* Yellow dashed border */
              }
              .footer {
                  background-color: #f8f8f8;
                  padding: 20px;
                  text-align: center;
                  font-size: 12px;
                  color: #666666;
                  border-top: 1px solid #eeeeee;
              }
              .footer a {
                  color: #f97316;
                  text-decoration: none;
              }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <img src="https://careers.paisaid.com.la/assets/images/logo-no-text-white.png" alt="${translations.logoAlt}" />
                  <h1>${translations.headerTitle}</h1>
              </div>
              <div class="content">
                  <p>${translations.dearSalutation} ${firstName} ${lastName},</p>
                  <p>
                      ${translations.bodyParagraph1}
                  </p>
                  <div style="text-align: center;">
                      <span class="otp-code">${text}</span>
                  </div>
                  <p>
                      ${translations.bodyParagraph2}
                  </p>
                  <p>
                      ${translations.bodyParagraph3}
                  </p>
                  <p>${translations.sincerely}</p>
                  <p>${translations.teamName}</p>
              </div>
              <div class="footer">
                  &copy; ${new Date().getFullYear()} ${translations.footerCopyright}<br />
                  <a href="https://careers.paisaid.com.la" target="_blank">${translations.visitWebsite}</a>
              </div>
          </div>
      </body>
      </html>
    `;

    await transporter.sendMail({
      from: `"Unitel Star Telecom Careers" <${process.env.EMAIL_USER}>`, // Sender name remains consistent
      to,
      subject: translations.subject, // Translated subject line
      text, // Plain text fallback (the OTP code)
      html: htmlContent, // Dynamically generated HTML content
    });
  } catch (error) {
    throw new Error(`Failed to send email: ${(error as Error).message}`);
  }
};
