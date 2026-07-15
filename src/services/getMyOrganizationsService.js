import { db, organizations } from "../db/index.js";
import { organizationMembers } from "../db/schema/organization_members.js";

export const getMyOrganizationsService = async (
    userId,
) => {

    const result = await db
        .select({

            organizationId: organizations.id,

            name: organizations.name,

            logo: organizations.logo,

            description: organizations.description,

            country: organizations.country,

            state: organizations.state,

            city: organizations.city,

            memberStatus:
                organizationMembers.status,

            joinedAt:
                organizationMembers.joinedAt,

            roleId: roles.id,

            roleName: roles.name,

            permissions:
                roles.permissions,

            isSystem:
                roles.isSystem,

        })

        .from(organizationMembers)

        .innerJoin(
            organizations,
            eq(
                organizationMembers.organizationId,
                organizations.id,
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
                organizationMembers.userId,
                userId,
            ),
        );

    return result;
};
