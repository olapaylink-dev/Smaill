import { asc, eq } from "drizzle-orm";

import { db } from "../db/index.js";

import { ownershipTransfers } from "../db/schema/ownership_transfers.ts";
import { users } from "../db/schema/users.ts";

export const getOwnershipHistory = async (
    req,
    res,
) => {

    try {

        const { productItemId } = req.params;

        const history = await db

            .select({

                //---------------------------------
                // Transfer
                //---------------------------------

                id: ownershipTransfers.id,

                createdAt:
                    ownershipTransfers.createdAt,

                reason:
                    ownershipTransfers.reason,

                //---------------------------------
                // Previous Owner
                //---------------------------------

                previousOwnerId:
                    ownershipTransfers.previousOwnerId,

                previousOwnerFirstName:
                    users.firstName,

                previousOwnerLastName:
                    users.lastName,

            })

            .from(
                ownershipTransfers,
            )

            .leftJoin(

                users,

                eq(
                    ownershipTransfers.previousOwnerId,
                    users.id,
                ),

            )

            .where(

                eq(
                    ownershipTransfers.productItemId,
                    productItemId,
                ),

            )

            .orderBy(

                asc(
                    ownershipTransfers.createdAt,
                ),

            );

        return res.json({

            success: true,

            data: history,

        });

    }

    catch (e) {

        return res.status(500).json({

            success: false,

            message: e.message,

        });

    }

};