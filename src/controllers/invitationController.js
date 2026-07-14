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