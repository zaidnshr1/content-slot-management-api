export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  supabaseUrl: process.env.SUPABASE_URL ?? '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  jwtSecret: process.env.JWT_SECRET ?? '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  brevoSmtpHost: process.env.BREVO_SMTP_HOST ?? '',
  brevoSmtpPort: parseInt(process.env.BREVO_SMTP_PORT ?? '587', 10),
  brevoSmtpUser: process.env.BREVO_SMTP_USER ?? '',
  brevoSmtpPassword: process.env.BREVO_SMTP_PASSWORD ?? '',
  brevoSenderEmail: process.env.BREVO_SENDER_EMAIL ?? '',
  brevoSenderName: process.env.BREVO_SENDER_NAME ?? '',
});
