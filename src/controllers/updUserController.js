import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import { db } from "../db/index.js";
import { incidentReports, professions, users } from "../db/schema.js";
import { eq, ilike, sql } from "drizzle-orm";
import fs from "fs";

export const saveHomeArea = async (
  req,
  res
) => {
  try {
    const { userId, homeArea } = req.body;

    if (!userId) {
      return res.status(400).json({
        message: "userId is required",
      });
    }

    if (!Array.isArray(homeArea) || homeArea.length < 3) {
      return res.status(400).json({
        message:
          "A polygon must contain at least 3 points",
      });
    }

    await db
      .update(users)
      .set({
        homeArea,
      })
      .where(eq(users.userId, userId));

      console.log("Saving area", JSON.stringify(homeArea));

    return res.status(200).json({
      success: true,
      message: "Home area saved successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to save home area",
    });
  }
};

export const saveLightOn = async (
  req,
  res
) => {
  try {
    const { userId, lightOn } = req.body;
    if (!userId) {
      return res.status(400).json({
        message: "userId is required",
      });
    }

    await db
      .update(users)
      .set({
        lightOn,
      })
      .where(eq(users.userId, userId));

    return res.status(200).json({
      success: true,
      message: "Light on saved successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to save light on",
    });
  }
};

export const checkLightOn = async (
  req,
  res
) => {
  try {
    const { userId,latitude,longitude } = req.body;
    if (!userId) {
      return res.status(400).json({
        message: "userId is required",
      });
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    
    //Find nearby people
     const nearbyUsersRes = await db.execute(sql`
        SELECT *
        FROM users
        WHERE latitude BETWEEN ${lat - 0.02} AND ${lat + 0.02}
        AND longitude BETWEEN ${lng - 0.02} AND ${lng + 0.02};
    `);

    const nearbyUsers = nearbyUsersRes.rows;

    

    await db
      .update(users)
      .set({
        lightOn,
      })
      .where(eq(users.userId, userId));

    return res.status(200).json({
      success: true,
      message: "Light on saved successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to save light on",
    });
  }
};