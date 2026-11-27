// import { handler } from "next/dist/build/templates/app-page";
// import { mutation, query } from "./_generated/server";
// import { v } from "convex/values";


// export const generateUploadUrl = mutation({
//   handler: async (ctx) => {
//     return await ctx.storage.generateUploadUrl();
//   },
// });

// export const AddFileEntryToDb=mutation({
//     args:v.object({
//         fileId:v.string(),
//         storageId:v.string(),
//         fileName:v.string(),
//         createdBy:v.string(),
//         fileUrl:v.string()
//     }),
//     handler:async(ctx,args)=>{
//         const result=await ctx.db.insert('pdfFiles',{
//             fileId:args.fileId,
//             fileName:args.fileName,
//             storageId:args.storageId,
//             fileUrl:args.fileUrl,
//             createdBy:args.createdBy
//         })
//         return 'Inserted'
//     }
// })

// export const getFileUrl=mutation({
//     args:{
//         storageId:v.string()
//     },
//     handler:async(ctx,args)=>{
//         const url=await ctx.storage.getUrl(args.storageId);
//         return url;
//     }
// })

// export const GetFileRecord=query({
//     args:{
//         fileId:v.string()
//     },
//     handler:async(ctx,args)=>{
//         const result=await ctx.db.query('pdfFiles')
//         .filter((q)=>q.eq(q.field('fileId'),args.fileId))
//         .collect();
//         console.log(result);

//         return result[0];

//     }
// })

// export const GetUserFiles=query({
//     args:{
//         userEmail:v.optional(v.string())
//     },
//     handler:async(ctx,args)=>{

//         if(!args?.userEmail){
//             return;
//         }

//         const result=await ctx.db.query('pdfFiles')
//         .filter((q)=>q.eq(q.field('createdBy'),args.userEmail)).collect();

//         return (result);
//     }
// })


// import { mutation, query } from "./_generated/server";
// import { v } from "convex/values";

// export const generateUploadUrl = mutation({
//   handler: async (ctx) => {
//     return await ctx.storage.generateUploadUrl();
//   },
// });

// export const AddFileEntryToDb = mutation({
//   args: v.object({
//     fileId: v.string(),
//     storageId: v.string(),
//     fileName: v.string(),
//     createdBy: v.string(),
//     fileUrl: v.string(),
//   }),
//   handler: async (ctx, args) => {
//     await ctx.db.insert("pdfFiles", {
//       fileId: args.fileId,
//       fileName: args.fileName,
//       storageId: args.storageId,
//       fileUrl: args.fileUrl,
//       createdBy: args.createdBy,
//     });
//     return "Inserted";
//   },
// });

// export const getFileUrl = mutation({
//   args: {
//     storageId: v.string(),
//   },
//   handler: async (ctx, args) => {
//     const url = await ctx.storage.getUrl(args.storageId);
//     return url;
//   },
// });

// export const GetFileRecord = query({
//   args: {
//     fileId: v.string(),
//   },
//   handler: async (ctx, args) => {
//     const result = await ctx.db
//       .query("pdfFiles")
//       .filter((q) => q.eq(q.field("fileId"), args.fileId))
//       .collect();
//     return result[0];
//   },
// });

// export const GetUserFiles = query({
//   args: {
//     userEmail: v.optional(v.string()),
//   },
//   handler: async (ctx, args) => {
//     if (!args?.userEmail) {
//       return;
//     }
//     return await ctx.db
//       .query("pdfFiles")
//       .filter((q) => q.eq(q.field("createdBy"), args.userEmail))
//       .collect();
//   },
// });

// // Delete mutation to remove file for paid users only
// export const deleteFile = mutation({
//   args: v.object({
//     storageId: v.string(),
//     fileId: v.string(),
//     userEmail: v.string(),
//   }),
//   handler: async (ctx, args) => {
//     // Check if the user is a paid subscriber
//     const user = await ctx.db
//       .query("users")  // FIX: should be "users" not "user"
//       .filter((q) => q.eq(q.field("email"), args.userEmail))
//       .unique();

//     if (!user?.upgrade) {
//       throw new Error("Only paid users can delete files.");
//     }

//     // Delete from storage
//     await ctx.storage.delete(args.storageId);

//     // Delete from database
//     await ctx.db.delete(args.fileId);

//     return { success: true };
//   },
// });



import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const AddFileEntryToDb = mutation({
  args: v.object({
    fileId: v.string(),
    storageId: v.string(),
    fileName: v.string(),
    createdBy: v.string(),
    fileUrl: v.string(),
  }),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || identity.email?.toLowerCase() !== args.createdBy.toLowerCase()) {
      throw new Error("Not authorized");
    }

    await ctx.db.insert("pdfFiles", {
      fileId: args.fileId,
      fileName: args.fileName,
      storageId: args.storageId,
      fileUrl: args.fileUrl,
      createdBy: args.createdBy,
    });
    return "Inserted";
  },
});

export const getFileUrl = mutation({
  args: {
    storageId: v.string(),
  },
  handler: async (ctx, args) => {
    const url = await ctx.storage.getUrl(args.storageId);
    return url;
  },
});

export const GetFileRecord = query({
  args: {
    fileId: v.string(),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db
      .query("pdfFiles")
      .filter((q) => q.eq(q.field("fileId"), args.fileId))
      .collect();
    return result[0];
  },
});

export const GetUserFiles = query({
  args: {
    userEmail: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args?.userEmail) {
      return [];
    }
    return await ctx.db
      .query("pdfFiles")
      .filter((q) => q.eq(q.field("createdBy"), args.userEmail))
      .collect();
  },
});

// Delete mutation to remove file for paid users only
export const deleteFile = mutation({
  args: v.object({
    storageId: v.string(),
    fileId: v.string(),
    userEmail: v.string(),
  }),
  handler: async (ctx, args) => {
    // Verify caller identity via ctx.auth
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || identity.email?.toLowerCase() !== args.userEmail.toLowerCase()) {
      throw new Error("Not authorized");
    }

    // Check if the user is a paid subscriber
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.userEmail))
      .unique();

    if (!user?.upgrade) {
      throw new Error("Only paid users can delete files.");
    }

    // Find the database record first using custom fileId
    const fileRecord = await ctx.db
      .query("pdfFiles")
      .filter((q) => q.eq(q.field("fileId"), args.fileId))
      .unique();

    if (!fileRecord) {
      throw new Error("File not found");
    }

    // Verify ownership: only creator can delete this file
    if (fileRecord.createdBy?.toLowerCase() !== args.userEmail.toLowerCase()) {
      throw new Error("Not authorized to delete this file");
    }

    // Delete from storage
    await ctx.storage.delete(args.storageId);

    // Delete file entry from database
    await ctx.db.delete(fileRecord._id);

    // Cascade delete any notes linked to this file
    const notesRecords = await ctx.db
      .query("notes")
      .filter((q) => q.eq(q.field("fileId"), args.fileId))
      .collect();
    for (const note of notesRecords) {
      await ctx.db.delete(note._id);
    }

    return { success: true };
  },
});