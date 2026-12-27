const nodemailer = require('nodemailer');
async function sendStatusEmail(to,report) {
  const port=Number(process.env.EMAIL_PORT||587);
  const mail=nodemailer.createTransport({
    host:process.env.EMAIL_HOST, port, secure:port===465,
    auth:{user:process.env.EMAIL_USER,pass:process.env.EMAIL_PASS}
  });
  await mail.sendMail({
    from:process.env.EMAIL_USER,to,subject:"Urban Report update",
    text:["Your report has been updated.",report.category,report.description,"Status: "+report.status].join("\n")
  });
}
module.exports={sendStatusEmail};
