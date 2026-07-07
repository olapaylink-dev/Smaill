import crypto from "crypto";

const CHARACTERS =
  "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateVerificationCode() {
  let code = "SMA-";

  for (let i = 0; i < 8; i++) {
    const index = crypto.randomInt(
      0,
      CHARACTERS.length
    );

    code += CHARACTERS[index];

    if (i === 3) {
      code += "-";
    }
  }

  return code;
}