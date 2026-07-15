import { acceptEmployeeInvitation } from "../services/acceptEmployeeInvitation.js";
import { getInvitationByToken } from "../services/getInvitationByToken.js";


export const getInvitation = async (req, res) => {
    try {

        const { token } = req.params;

        const invitation =
            await getInvitationByToken(token);

        if (!invitation) {
            return res.status(404).json({
                success: false,
                message: "Invitation not found.",
            });
        }

        return res.json(invitation);

    } catch (e) {

        console.error(e);

        return res.status(500).json({
            success: false,
            message: e.message,
        });

    }
};

export const acceptInvitation = async (
    req,
    res,
) => {
    try {

        const userId = req.user.id;

        const { token } = req.body;

        const result =
            await acceptEmployeeInvitation(
                token,
                userId,
            );

        return res.json({
            success: true,
            message:
                "Invitation accepted successfully.",
            organizationMember: result,
        });

    } catch (e) {

        console.error(e);

        return res.status(400).json({
            success: false,
            message: e.message,
        });

    }
};