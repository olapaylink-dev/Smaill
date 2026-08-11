import { db } from "../db/index.js";
import { users } from "../db/schema.ts";
import { desc } from "drizzle-orm";

export async function getUsers(req, res) {

    console.log("Feting ====");
  try {
    const result = await db
      .select({
        id: users.id,
        userId: users.userId,
        fname: users.fname,
        lname: users.lname,
        email: users.email,
        phone: users.phone,
        country: users.country,
        accountType: users.accountType,
        organizationId: users.organizationId,
        role: users.role,
        profileImage: users.profileImage,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));

      console.log(result);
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