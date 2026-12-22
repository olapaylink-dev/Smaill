import { Resend } from "resend";
import dotenv from "dotenv";

dotenv.config();

export const sendInvitationEmail = async ({
    email,
    organizationName,
    token,
}) => {

    const inviteUrl =
        `${process.env.APP_URL}/accept-invitation?token=${token}`;

       //console.log(email,organizationName,token,"++++++++++++++++++++");

       if (!process.env.RESEND_API_KEY) {
            throw new Error("RESEND_API_KEY is not configured.");
        }

        const resend = new Resend(process.env.RESEND_API_KEY);

    const { data, error } =
        await resend.emails.send({

            from:
                process.env.FROM_EMAIL,

            to: email,

            subject:
                `Invitation to join ${organizationName}`,

            html: `
<!DOCTYPE html>
<html>

<head>
<meta charset="UTF-8" />

<style>

body{
    background:#f4f7fb;
    font-family:Arial,sans-serif;
    padding:40px;
}

.card{
    max-width:650px;
    margin:auto;
    background:#fff;
    border-radius:16px;
    padding:40px;
    box-shadow:0 10px 30px rgba(0,0,0,.08);
}

.logo{
    font-size:30px;
    font-weight:bold;
    color:#2563EB;
    text-align:center;
}

h2{
    margin-top:30px;
    color:#111827;
}

p{
    color:#4B5563;
    line-height:1.7;
}

.button{
    display:inline-block;
    margin-top:30px;
    padding:15px 30px;
    background:#2563EB;
    color:white!important;
    text-decoration:none;
    border-radius:10px;
    font-weight:bold;
}

.footer{
    margin-top:40px;
    font-size:13px;
    color:#9CA3AF;
}

</style>

</head>

<body>

<div class="card">

<div class="logo">
Smaill
</div>

<h2>You're invited 🎉</h2>

<p>

You have been invited to join
<strong>${organizationName}</strong>
on Smaill.

</p>

<p>

Click the button below to accept
your invitation and create your
employee account.

</p>

<a
class="button"
href="${inviteUrl}"
>
Accept Invitation
</a>

<p>

Or copy this link into your browser:

</p>

<p>

<a href="${inviteUrl}">
${inviteUrl}
</a>

</p>

<p>

This invitation expires in
<strong>7 days.</strong>

</p>

<div class="footer">

If you didn't expect this invitation,
you can safely ignore this email.

</div>

</div>

</body>

</html>
`,
        });

       //console.log("Email sent --------------", data);

    if (error) {
       // console.error(error);
        throw new Error(
            "Unable to send invitation email.",
        );
    }

    return data;
};





export async function sendPasswordResetLink(email,resetLink) {

   try {

    if (!process.env.RESEND_API_KEY) {
        throw new Error("RESEND_API_KEY is not configured.");
    }

const resend = new Resend(process.env.RESEND_API_KEY);

    const dat = 
      {
      //from: 'Shindeeg <onboarding@resend.dev>',
      from: process.env.FROM_EMAIL,
      to: [email],
      subject: "Reset your password",
      react: ResetPasswordTemplate({ resetLink }),
    }

   // console.log(dat,"  mmmmmmmmmmmmmmmmmmmmmmmmmZZZ")
    
    const { data, error } = await resend.emails.send(dat);
    if (error) {
      return Response.json({ error }, { status: 500 });
    }

    return Response.json(data);
  } catch (error) {
    //console.lo(error,"   eeeeeeeeeerrrrrrrrrrooooooooorrrrrrrr")
    return Response.json({ error }, { status: 500 });
  }

}