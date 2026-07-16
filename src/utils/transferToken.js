import crypto from "crypto";

////////////////////////////////////////////////////////////
//
// Generate Transfer Token
//
////////////////////////////////////////////////////////////

export function generateTransferToken() {
    return crypto.randomUUID();
}

////////////////////////////////////////////////////////////
//
// Generate Expiry Time
//
// Default: 5 minutes
//
////////////////////////////////////////////////////////////

export function generateExpiryTime(
    minutes = 5,
) {
    const expiresAt = new Date();

    expiresAt.setMinutes(
        expiresAt.getMinutes() + minutes,
    );

    return expiresAt;
}

////////////////////////////////////////////////////////////
//
// Check if Transfer Expired
//
////////////////////////////////////////////////////////////

export function isTransferExpired(
    expiresAt,
) {
    return new Date(expiresAt) < new Date();
}

////////////////////////////////////////////////////////////
//
// Generate QR Payload
//
// This is what will be encoded
// into the QR Code.
//
////////////////////////////////////////////////////////////

export function buildTransferPayload(
    transferToken,
) {
    return JSON.stringify({
        type: "PRODUCT_TRANSFER",
        token: transferToken,
        version: 1,
    });
}

////////////////////////////////////////////////////////////
//
// Parse QR Payload
//
////////////////////////////////////////////////////////////

export function parseTransferPayload(
    payload,
) {
    try {
        const data =
            typeof payload === "string"
                ? JSON.parse(payload)
                : payload;

        if (
            data.type !==
            "PRODUCT_TRANSFER"
        ) {
            throw new Error(
                "Invalid transfer QR.",
            );
        }

        return data;
    } catch (e) {
        throw new Error(
            "Invalid QR Code.",
        );
    }
}