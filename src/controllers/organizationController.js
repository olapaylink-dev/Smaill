import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { organizations } from "../db/schema/organizations.ts";

export async function createOrganization(req, res) {
  try {
    const ownerId = req.user.id;

    const {
      type,
      name,
      description,
      logo,
      email,
      phone,
      website,
      country,
      state,
      city,
      address,
    } = req.body;

    console.log(req.body, "-------------------------------", ownerId)

    //-------------------------------------
    // Validation
    //-------------------------------------

    if (!type) {
      return res.status(400).json({
        success: false,
        message: "Organization type is required.",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Organization name is required.",
      });
    }

    //-------------------------------------
    // Insert
    //-------------------------------------

    const [organization] = await db
      .insert(organizations)
      .values({
        ownerId,

        type,

        name,

        description,

        logo,

        email,

        phone,

        website,

        country,

        state,

        city,

        address,
      })
      .returning();

    return res.status(201).json({
      success: true,
      message: "Organization created successfully.",
      data: organization,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to create organization.",
      error: error.message,
    });
  }
}

export async function getMyOrganizations(req, res) {
  const organizations = await db.query.organizations.findMany({
    where: eq(
      organizations.ownerId,
      req.user.id,
    ),
  });

  console.log(organizations,"   oooooooooooooooooooooooo");

  res.json({
    success: true,
    data: organizations,
  });
}