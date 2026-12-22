import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import { db } from "../db/index.js";
import { users } from "../db/schema.ts";
import { eq } from "drizzle-orm";
import { OAuth2Client } from "google-auth-library";
import axios from "axios";
// import { resend } from "../config/resend.js";
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

import { Resend } from "resend";
import dotenv from "dotenv";

dotenv.config();
// ======================
// SIGNUP
// ======================

export const signup = async (req, res) => {
  //console.log(req.body);
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
    } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields.",
      });
    }

    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email.toLowerCase()),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    //console.log("==========================")
    const [user] = await db
      .insert(users)
      .values({
        firstName,
        lastName,
        email: email.toLowerCase(),
        phone,
        passwordHash,
      })
      .returning({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        phone:users.phone
      });


    const token = jwt.sign(
      {
        id:user.id,
        email: email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success:true,
      message: "User account successfully created",
      user,
      token
    });

    // return res.status(201).json({
    //   success: true,
    //   message: "Registration successful.",
    //   data: user,
    // });

  } catch (err) {
   // console.error(err);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// export const signup = async (req, res) => {
//   try {
//     const userId = uuidv4();

//     const { email, password, firstname, lastname , profession, phone, code} = req.body;

//     if (!email || !password) {
//       return res.status(400).json({
//         error: "Missing fields",
//       });
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);

//     const resp = await db
//       .insert(users)
//       .values({
//         userId,
//         fname: firstname,
//         lname: lastname,
//         email,
//         password: hashedPassword,
//         profession,
//         phone,
//         code
//       })
//       .returning();

//     const token = jwt.sign(
//       {
//         userId: userId,
//         email: email,
//       },
//       process.env.JWT_SECRET,
//       { expiresIn: "7d" }
//     );

//     res.json({
//       message: "User account successfully created",
//       user: resp[0],
//       token
//     });
//   } catch (err) {
//     console.error(err);

//     res.status(500).json({
//       error: "Something went wrong",
//     });
//   }
// };

// ======================
// LOGIN
// ======================

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    //console.log(req.body),"  ooooooooooooooooooooo";

    const user = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, email),
    });

    if (!user) {
      return res.status(400).json({
        error: "Invalid credentials",
      });
    }

    //console.log(user),"  pppppppppppppppppppppppp";

    const validPassword = await bcrypt.compare(password, user.passwordHash);

    if (!validPassword) {
      return res.status(400).json({
        error: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        id:user.id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: _, ...userWithoutPassword } = user;

    res.json({
      message: "Login successful",
      user: userWithoutPassword,
      token,
    });
  } catch (err) {
   // console.error(err);

    res.status(500).json({
      error: "Something went wrong",
    });
  }
};




export const googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;

    console.log(idToken,"   pppppppppppppppppppppppppppp");

    if (!idToken) {
      return res.status(400).json({
        error: "Google token required",
      });
    }

    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    const googleId = payload.sub;

    const email = payload.email;

    const name = payload.name?.trim() || "";

    const nameParts = name.split(/\s+/);

    const firstName = nameParts.shift() || "";

    const lastName = nameParts.join(" ");

    const picture = payload.picture;

    //---------------------------------------
    // Find User
    //---------------------------------------

    let user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    //---------------------------------------
    // Create user
    //---------------------------------------

    if (!user) {
      const inserted = await db
        .insert(users)
        .values({
          email,
          firstName,
          lastName,
          avatar: picture,
          googleId,
          authProvider: "google",
        })
        .returning();

      user = inserted[0];
    }

    //---------------------------------------
    // JWT
    //---------------------------------------

    const token = jwt.sign(
      {
        id:user.id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "30d",
      }
    );

    console.log(token,"   ppppppppp4444444444444ppppppppppppppppppp");

    return res.json({
      success: true,
      token,
      user,
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Google authentication failed",
    });
  }
};

export const facebookLogin = async (req, res) => {

    try {

        const { accessToken } = req.body;

        console.log(accessToken,"   pppppppppppppppppppppppppppp");

        if (!accessToken) {

            return res.status(400).json({
                error: "Facebook token required",
            });

        }

        const response = await axios.get(
            "https://graph.facebook.com/me",
            {
                params: {
                    fields: "id,name,email,picture",
                    access_token: accessToken,
                },
            }
        );

        const profile = response.data;

        let user = await db.query.users.findFirst({
            where: eq(users.email, profile.email),
        });

        if (!user) {

            const inserted = await db
                .insert(users)
                .values({
                    email: profile.email,
                    fullName: profile.name,
                    facebookId: profile.id,
                    avatar: profile.picture?.data?.url,
                    authProvider: "facebook",
                })
                .returning();

            user = inserted[0];
        }

        const token = jwt.sign(
            {
                userId: user.userId,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "30d",
            }
        );

        console.log(token);

        return res.json({
            success: true,
            token,
            user,
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            error: "Facebook authentication failed",
        });

    }

};










export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    // Don't reveal if email exists
    if (!user) {
      return res.json({
        success: true,
        message:
          "If an account exists with this email, a password reset link has been sent.",
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        type: "password_reset",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "30m",
      }
    );

    const resetUrl = `${process.env.APP_URL}/reset-password?token=${token}`;

    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: process.env.FROM_EMAIL,
      to: email,
      subject: "Reset your password",
      html: `
      <div style="font-family:Arial,sans-serif">
        <h2>Password Reset</h2>

        <p>Hello ${user.firstName},</p>

        <p>You requested to reset your password.</p>

        <p>
          <a
            href="${resetUrl}"
            style="
                background:#2563eb;
                color:#fff;
                padding:12px 22px;
                text-decoration:none;
                border-radius:6px;
            "
          >
            Reset Password
          </a>
        </p>

        <p>This link expires in <b>30 minutes</b>.</p>

        <p>If you didn't request this, ignore this email.</p>
      </div>
      `,
    });

    return res.json({
      success: true,
      message:
        "If an account exists with this email, a password reset link has been sent.",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Unable to send reset email",
    });
  }
};


export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Token and password are required",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (decoded.type !== "password_reset") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    const hash = await bcrypt.hash(password, 10);

    await db
      .update(users)
      .set({
        passwordHash: hash,
        updatedAt: new Date(),
      })
      .where(eq(users.id, decoded.userId));

    return res.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (err) {
    console.error(err);

    return res.status(400).json({
      success: false,
      message: "Invalid or expired reset token.",
    });
  }
};

// ======================
// GET CURRENT USER PROFILE
// ======================

export const getMe = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthenticated.",
      });
    }

    const [user] = await db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        phone: users.phone,
        avatar: users.avatar,
        emailVerified: users.emailVerified,
        phoneVerified: users.phoneVerified,
        systemRole: users.systemRole,
        status: users.status,
        authProvider: users.authProvider,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    console.error("GET CURRENT USER ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user profile.",
    });
  }
};