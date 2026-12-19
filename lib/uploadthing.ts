import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError, UTApi } from "uploadthing/server";
import { headers } from "next/headers";
import { auth } from "./auth";

const f = createUploadthing();

export const utapi = new UTApi();

export const uploadRouter = {
  documentUploader: f({
    pdf: {
      maxFileSize: "16MB",
      maxFileCount: 1,
    },
    text: {
      maxFileSize: "16MB",
      maxFileCount: 1,
    },
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
      maxFileSize: "16MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      const session = await auth.api.getSession({
        headers: await headers(),
      });
      if (!session || session.user.role !== "admin") {
        console.log("[uploadthing] Rejected unauthorized upload attempt");
        throw new UploadThingError("Unauthorized");
      }
      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("[uploadthing] Document uploaded:", {
        key: file.key,
        name: file.name,
        type: file.type,
        userId: metadata.userId,
      });
      return {
        uploadedBy: metadata.userId,
        url: file.ufsUrl,
        key: file.key,
        name: file.name,
        mimeType: file.type,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;
