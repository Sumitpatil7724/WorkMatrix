import nodemailer from "nodemailer";


export const transporter = nodemailer.createTransport({
    service: "gmail",
    auth:{
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    }
});

export const sendEmail = async(
    toEmail: string,
    WorkspaceName: string,
    token: string
): Promise<void> => {

     const inviteLink =
        `${process.env.FRONTEND_URL}/invite/accept?token=${token}`;

    await transporter.sendMail({
        from: `"Workspace Team" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: `Invitation to join ${WorkspaceName}`,
        html: `
            <h2>You are invited to join ${WorkspaceName}</h2>
            <p>Click below to accept invitation:</p>
            <a href="${inviteLink}">Accept Invite</a>
            <p>This invite expires in 7 days.</p>
        `,
    });
}