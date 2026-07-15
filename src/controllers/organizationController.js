import { eq,asc, and } from "drizzle-orm";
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
import { fetchOrganizationRoles } from "../services/fetchOrganizationRoles.js";
import { createOrganizationRole } from "../services/createOrganizationRole.js";
import { fetchOrganizationProducts } from "../services/fetchOrganizationProducts.js";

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
   // console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to create organization.",
      error: error.message,
    });
  }
}


export async function getMyOrganizations(req, res) {

  // let result = [];
  const organizatns = await db.query.organizations.findMany({
    where: eq(
      organizations.ownerId,
      req.user.id,
    ),
  });

  //console.log(organizatns,"   ddddddddddddddddddddddddd", typeof(organizatns));

  const membersOrganization = await getMemberOrganizations(req.user.id);

  // const result = [
  //   ...organizatns,
  //   ...membersOrganization
  // ]

  res.json({
    success: true,
    data:
      (organizatns?.length ?? 0) > 0
        ? organizatns
        : membersOrganization,
  });

}


export const getMyOrganizationsService = async (
    userId,
) => {

    // const result = await db
    //     .select({

    //         organizationId: organizations.id,

    //         name: organizations.name,

    //         logo: organizations.logo,

    //         description: organizations.description,

    //         country: organizations.country,

    //         state: organizations.state,

    //         city: organizations.city,

    //         memberStatus:
    //             organizationMembers.status,

    //         joinedAt:
    //             organizationMembers.joinedAt,

    //         roleId: roles.id,

    //         roleName: roles.name,

    //         permissions:
    //             roles.permissions,

    //         isSystem:
    //             roles.isSystem,

    //     })

    //     .from(organizationMembers)

    //     .innerJoin(
    //         organizations,
    //         eq(
    //             organizationMembers.organizationId,
    //             organizations.id,
    //         ),
    //     )

    //     .leftJoin(
    //         roles,
    //         eq(
    //             organizationMembers.roleId,
    //             roles.id,
    //         ),
    //     )

    //     .where(
    //         eq(
    //             organizationMembers.userId,
    //             userId,
    //         ),
    //     );

    //     console.log(result,"  ==============");



    const organizationsList = await db
    .selectDistinct({
      id: organizations.id,
      ownerId: organizations.ownerId,
      name: organizations.name,
      description: organizations.description,
      email: organizations.email,
      phone: organizations.phone,
      website: organizations.website,
      logo: organizations.logo,
      country: organizations.country,
      state: organizations.state,
      city: organizations.city,
      address: organizations.address,
      createdAt: organizations.createdAt,
      updatedAt: organizations.updatedAt,
    })
    .from(organizations)
    .innerJoin(
      organizationMembers,
      eq(
        organizations.id,
        organizationMembers.organizationId,
      ),
    )
    .where(
      eq(
        organizationMembers.userId,
        userId,
      ),
    )
    .limit(100);



    //console.log(organizationsList,"  ssssssssssssssssssssssss", typeof(organizationsList));

    return organizationsList;
};


export const getMemberOrganizations = async (userId) => {
    try {

        const organizations =
            await getMyOrganizationsService(
                userId
            );

        return organizations;

    } catch (e) {

       
    }

};


// export const getOrganizationEmployees = async (
//   organizationId,
// ) => {

//   // console.log(organizations.id)
//   // console.log(organizations.userId)
//   // console.log(organizations.roleId)
//   // console.log(organizations.id)
//   // console.log(users.id)
//   const members = await db
//     .select({
//       id: organizationMembers.id,

//       organizationId:
//           organizationMembers.organizationId,

//       userId:
//           organizationMembers.userId,

//       roleId:
//           organizationMembers.roleId,

//       status:
//           organizationMembers.status,

//       joinedAt:
//           organizationMembers.joinedAt,

//       //-----------------------------------
//       // User
//       //-----------------------------------

//       firstName: users.firstName,

//       lastName: users.lastName,

//       email: users.email,

//       phone: users.phone,

//       avatar: users.avatar,

//       //-----------------------------------
//       // Role
//       //-----------------------------------

//       roleName: roles.name,
//       createdAt:organizationMembers.createdAt,
//       updatedAt:organizationMembers.updatedAt
//     })

//     .from(organizationMembers)

//     .leftJoin(
//       users,
//       eq(
//         organizationMembers.userId,
//         users.id,
//       ),
//     )

//     .leftJoin(
//       roles,
//       eq(
//         organizationMembers.roleId,
//         roles.id,
//       ),
//     )

//     .where(
//       eq(
//         organizationMembers.organizationId,
//         organizationId,
//       ),
//     )

//     .orderBy(
//       asc(users.firstName),
//     );

//     console.log("3333333333333333    ",members)

//   return members;
// };


export const getOrganizationEmployees = async (
    organizationId,
    userId,
) => {

    //---------------------------------------
    // Verify organization ownership
    //---------------------------------------

    const organization =
        await db.query.organizations.findFirst({
            where: and(
                eq(
                    organizations.id,
                    organizationId,
                ),
                eq(
                    organizations.ownerId,
                    userId,
                ),
            ),
        });

    if (!organization) {
        throw new Error(
            "You are not the owner of this organization."
        );
    }

    //---------------------------------------
    // Load employees
    //---------------------------------------

    return await db
        .select({
            id: organizationMembers.id,

            organizationId:
                organizationMembers.organizationId,

            userId:
                organizationMembers.userId,

            roleId:
                organizationMembers.roleId,

            status:
                organizationMembers.status,

            joinedAt:
                organizationMembers.joinedAt,

            firstName:
                users.firstName,

            lastName:
                users.lastName,

            email:
                users.email,

            phone:
                users.phone,

            avatar:
                users.avatar,

            roleName:
                roles.name,

            createdAt:
                organizationMembers.createdAt,

            updatedAt:
                organizationMembers.updatedAt,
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
            asc(users.firstName),
        );
};

// export const getEmployees = async (
//   req,
//   res,
// ) => {

//  console.log("11111111111111111");
//   try {
//     const { organizationId } =
//       req.params;
//  // console.log("2222222222222",organizationId);

//     const employees =
//       await getOrganizationEmployees(
//         organizationId,
//       );

//     // console.log(employees,"   555555555555555");

//     return res.status(200).json({
//       success: true,
//       data:employees,
//     });


    
//   } catch (e) {
//    // console.error(e);

//     return res.status(500).json({
//       success: false,
//       message: e.message,
//     });
//   }
// };


export const getEmployees = async (
    req,
    res,
) => {

    try {

        const { organizationId } =
            req.params;

        const employees =
            await getOrganizationEmployees(
                organizationId,
                req.user.id,
            );

        return res.status(200).json({
            success: true,
            data: employees,
        });

    } catch (e) {

        return res.status(403).json({
            success: false,
            message: e.message,
        });

    }

};


export const getOrganizationRoles =
async (req, res) => {

    try {

        const { organizationId } =
            req.params;

        const roles =
            await fetchOrganizationRoles(
                organizationId,
            );

        return res.json({
            success: true,
            roles,
        });

    } catch (e) {

       // console.error(e);

        return res.status(500).json({
            success: false,
            message: e.message,
        });
    }
};

export const createRole = async (req, res) => {
    try {

        const {
            organizationId,
            name,
            description,
            permissions,
            isDefault,
        } = req.body;

       // console.log("aaaaaaa111111",req.body);

        if (!organizationId) {
            return res.status(400).json({
                success: false,
                message: "Organization is required.",
            });
        }

        if (!name?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Role name is required.",
            });
        }

       // console.log("aaaaaaa2222");
        const role = await createOrganizationRole({
            organizationId,
            name: name.trim(),
            description: description?.trim() ?? "",
            permissions: permissions ?? [],
            isDefault: isDefault ?? false,
        });

        //console.log("aaaaaaa33333");
        return res.status(201).json({
            success: true,
            message: "Role created successfully.",
            role,
        });
        //console.log("aaaaaaa444444");
    } catch (e) {

       // console.error(e);

        return res.status(500).json({
            success: false,
            message: e.message,
        });

    }
};



export const getOrganizationProducts = async (
    req,
    res,
) => {
    try {

        const { organizationId } = req.params;

        const products =
            await fetchOrganizationProducts(
                organizationId,
                req.user.id,
            );

        return res.status(200).json({
            success: true,
            data: products,
        });

    } catch (e) {

        console.error(e);

        return res.status(500).json({
            success: false,
            message: e.message,
        });

    }
};