import { db } from "../db/index.js";
import { users } from "../db/schema.ts";
import { desc } from "drizzle-orm";

export async function getUsers(req, res) {
  try {
    const result = await db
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
      .orderBy(desc(users.createdAt));

    return res.status(200).json({
      success: true,
      count: result.length,
      users: result,
    });
  } catch (error) {
    console.error("GET USERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
      error: error.message,
    });
  }
}