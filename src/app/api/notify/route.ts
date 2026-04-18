import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * CHALLENGE: NOTIFICATION SYSTEM
 * 
 * Your goal is to implement a robust notification logic.
 * 1. When a scan is "completed", create a record in the Notification table.
 * 2. Return a success status to the client.
 * 3. Bonus: Handle potential errors (e.g., database connection issues).
 */


export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { scanId, status, userId, images } = body;

    if (!scanId || !status || !userId) {
      return NextResponse.json(
        { error: "Missing required fields (scanId, status, or userId)" },
        { status: 400 }
      );
    }

    const scan = await prisma.scan.upsert({
      where: { id: scanId },
      update: {
        status: status,
        images: images || "",
      },
      create: {
        id: scanId,
        status: status,
        images: images || "",
      },
    });

   
    if (status === "completed") {
      prisma.notification.create({
        data: {
          userId: userId,
          title: "Scan Completed",
          message: `Your dental scan (ID: ${scanId}) has been processed successfully.`,
          read: false, 
        },
      }).catch((err) => {
        
        console.error("Background Notification Error:", err);
      });
    }

    return NextResponse.json({
      ok: true,
      message: "Scan uploaded",
      scanId: scan.id,
    });

  } catch (err: any) {
    console.error("Notification API Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}