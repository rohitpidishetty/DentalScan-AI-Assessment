import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * CHALLENGE: MESSAGING SYSTEM
 * 
 * Your goal is to build a basic communication channel between the Patient and Dentist.
 * 1. Implement the POST handler to save a new message into a Thread.
 * 2. Implement the GET handler to retrieve message history for a given thread.
 * 3. Focus on data integrity and proper relations.
 */

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const threadId = searchParams.get("threadId");
  if (!threadId) return NextResponse.json({ error: "Missing <threadId>" }, { status: 400 });
  try {
    const messages = await prisma.message.findMany({
      where: { threadId },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ messages });
  } catch (err) {
    console.error("Error:", err);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { threadId, userId, content, sender } = await req.json();

    if (!content?.trim() || !threadId || !userId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const newMessage = await prisma.message.create({
      data: {
        content,
        sender,
        thread: {
          connectOrCreate: {
            where: { id: threadId },
            create: { 
              id: threadId, 
              patientId: userId 
            },
          },
        },
      },
    });


    await prisma.thread.update({
      where: { id: threadId },
      data: { updatedAt: new Date() }
    });

    return NextResponse.json({ ok: true, data: newMessage });
  } catch (err: any) {
    console.error("Messaging API Error:", err.message);
    return NextResponse.json({ error: "Message could not be saved" }, { status: 500 });
  }
}