import { eq,asc } from "drizzle-orm";
import { db } from "../db/index.js";
import { organizations } from "../db/schema/organizations.ts";

import {
  organizationMembers
} from "../db/schema/organization_members.ts";

import {
  users
} from "../db/schema/users.ts";

import {
  roles
} from "../db/schema/roles.ts";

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

    //console.log(req.body, "-------------------------------", ownerId)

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
  const organizatns = await db.query.organizations.findMany({
    where: eq(
      organizations.ownerId,
      req.user.id,
    ),
  });

  //console.log(organizatns,"   oooooooooooooooooooooooo");

  res.json({
    success: true,
    data: organizatns,
  });
}


export const getOrganizationEmployees = async (
  organizationId,
) => {

  console.log(organizations.id)
  console.log(organizations.userId)
  console.log(organizations.roleId)
  console.log(organizations.id)
  console.log(users.id)
  const members = await db
    .select({
      id: organizationMembers.id,

      organizationId:
          organizationMembers.organizationId,

      userId:
          organizationMembers.userId,

      // roleId:
      //     organizationMembers.roleId,

      // status:
      //     organizationMembers.status,

      // joinedAt:
      //     organizationMembers.joinedAt,

      // //-----------------------------------
      // // User
      // //-----------------------------------

      // fullName: users.fullName,

      // email: users.email,

      // phoneNumber: users.phoneNumber,

      // profileImage: users.profileImage,

      // //-----------------------------------
      // // Role
      // //-----------------------------------

      // roleName: roles.name,
    })

    .from(organizationMembers)

    .leftJoin(
      users,
      eq(
        organizationMembers.userId,
        users.id,
      ),
    )

    .leftJoin(
      roles,
      eq(
        organizationMembers.roleId,
        roles.id,
      ),
    )

    .where(
      eq(
        organizationMembers.organizationId,
        organizationId,
      ),
    )

    .orderBy(
      asc(users.fullName),
    );

    console.log("3333333333333333")

  return members;
};


export const getEmployees = async (
  req,
  res,
) => {

  console.log("11111111111111111");
  try {
    const { organizationId } =
      req.params;
  console.log("2222222222222",organizationId);

    const employees =
      await getOrganizationEmployees(
        organizationId,
      );

    // console.log(employees,"   555555555555555");

    return res.json({
      success: true,
      employees,
    });
  } catch (e) {
    console.error(e);

    return res.status(500).json({
      success: false,
      message: e.message,
    });
  }
};