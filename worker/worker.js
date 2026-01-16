const { createClient } = require('redis');
const nodemailer = require('nodemailer');

const redis = createClient({
  url: process.env.REDIS_URL || 'redis://redis:6379',
  socket: {
    reconnectStrategy: (retries) => Math.min(retries * 50, 1000)
  }
});

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'mailhog',
  port: Number(process.env.SMTP_PORT) || 1025,
  secure: false,
  ignoreTLS: true
});

redis.on('error', (err) => console.log('❌ Redis Error:', err.message));

(async () => {
  await redis.connect();
  console.log('✅ Worker connected to Redis');
  console.log(`📨 SMTP Target: ${process.env.SMTP_HOST}:${process.env.SMTP_PORT}`);

  while (true) {
    try {
      // 0 means block indefinitely until an item arrives
      const result = await redis.blPop('email_queue', 0);

      if (result) {
        const { element } = result;
        const data = JSON.parse(element);

        await sendEmail(data);
      }
    } catch (error) {
      console.error('⚠️ Hub Worker Error:', error.message);
      await new Promise(r => setTimeout(r, 1000));
    }
  }
})();

async function sendEmail(data) {
  try {
    const info = await transporter.sendMail({
      from: '"BulkMailX System" <system@bulkmailx.io>',
      to: data.email,
      subject: data.subject,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
          <h2 style="color: #333;">${data.subject}</h2>
          <div style="color: #555; line-height: 1.6;">
            ${data.content}
          </div>
          <hr style="margin: 20px 0; border: 0; border-top: 1px solid #eee;" />
          <small style="color: #888;">Powered by BulkMailX Worker</small>
        </div>
      `
    });
    console.log(`✅ SENT: ${data.email} [${info.messageId}]`);

    // Rate Limiting: 20 emails/second approx
    await new Promise(r => setTimeout(r, 50));
  } catch (error) {
    console.error(`❌ FAILED: ${data.email} - ${error.message}`);
  }
}
