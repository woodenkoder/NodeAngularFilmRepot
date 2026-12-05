const crypto = require('crypto');
const config = require('../config');

// Not wired to any route yet: kept for a future account-activation feature.
module.exports = {
  sendEmail: function (mailUser, token, username) {
    const mailer = require('nodemailer');
    const smtpTransport = mailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });

    const mail = {
      from: config.smtp.from,
      to: mailUser,
      subject: 'Active email',
      html: `<p>Bonjour, voici le lien qui pourra activer votre mail:</p> <a href="${config.appUrl}/register/enableAccount/${token}/${username}" >Ici</a>`,
    };

    smtpTransport.sendMail(mail, (error) => {
      if (error) {
        console.log("Erreur lors de l'envoie du mail!");
        console.log(error);
      } else {
        console.log('Mail envoyé avec succès!');
      }
      smtpTransport.close();
    });
  },

  randomValueHex: function (len) {
    return crypto
      .randomBytes(Math.ceil(len / 2))
      .toString('hex') // convert to hexadecimal format
      .slice(0, len); // return required number of characters
  },
};
