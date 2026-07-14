import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";

import { db } from "../db/index.js";
import { users } from "../db/schema.ts";
import { eq } from "drizzle-orm";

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