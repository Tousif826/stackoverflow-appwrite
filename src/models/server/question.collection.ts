import { IndexType, Permission } from "node-appwrite";
import { databases } from "./config";
import { db, questionCollection } from "../name";

/**
 * Wait until an attribute is fully available
 */
async function waitForAttribute(attribute: string) {
  while (true) {
    try {
      await databases.getAttribute(db, questionCollection, attribute);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

export default async function createQuestionsCollection() {
  /* -------------------- CREATE COLLECTION -------------------- */
  try {
    await databases.createCollection(
      db,
      questionCollection,
      questionCollection,
      [
        Permission.read("any"),
        Permission.read("users"),
        Permission.create("users"),
        Permission.update("users"),
        Permission.delete("users"),
      ]
    );
    console.log("✅ Questions collection created");
  } catch (error: any) {
    console.log("ℹ️ Collection already exists");
  }

  /* -------------------- CREATE ATTRIBUTES -------------------- */
  try {
    await Promise.all([
      databases.createStringAttribute(db, questionCollection, "title", 100, true),
      databases.createStringAttribute(db, questionCollection, "content", 10000, true),
      databases.createStringAttribute(db, questionCollection, "authorId", 50, true),
      databases.createStringAttribute(
        db,
        questionCollection,
        "tags",
        50,
        true,
        undefined,
        true
      ),
      databases.createStringAttribute(db, questionCollection, "attachmentId", 50, false),
    ]);
    console.log("✅ Attributes created");
  } catch (error: any) {
    console.log("ℹ️ Attributes already exist");
  }

  /* -------------------- WAIT FOR ATTRIBUTES -------------------- */
  console.log("⏳ Waiting for attributes to be ready...");
  await waitForAttribute("title");
  await waitForAttribute("content");

  /* -------------------- CREATE INDEXES -------------------- */
  try {
    await Promise.all([
      databases.createIndex(
        db,
        questionCollection,
        "title_fulltext",
        IndexType.Fulltext,
        ["title"]
      ),
      databases.createIndex(
        db,
        questionCollection,
        "content_key",
        IndexType.Key,
        ["content"],
        ["asc"]
      ),
    ]);
    console.log("✅ Indexes created");
  } catch (error: any) {
    console.log(" Indexes already exist");
  }

  console.log("🚀 Questions collection setup complete");
}
