import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const AddNotes=mutation({
    args:{
        fileId:v.string(),
        notes:v.any(),
        createdBy:v.string()
    },
    handler:async(ctx,args)=>{
        const identity = await ctx.auth.getUserIdentity();
        if (!identity || identity.email?.toLowerCase() !== args.createdBy.toLowerCase()) {
            throw new Error("Not authorized");
        }

        const fileRecord = await ctx.db
            .query("pdfFiles")
            .filter((q) => q.eq(q.field("fileId"), args.fileId))
            .first();

        if (!fileRecord || fileRecord.createdBy?.toLowerCase() !== args.createdBy.toLowerCase()) {
            throw new Error("Not authorized for this file");
        }

        const record=await ctx.db.query('notes')
        .filter((q)=>q.eq(q.field('fileId'),args.fileId)).collect();

        if(record?.length==0){
            await ctx.db.insert('notes', {
                fileId:args.fileId,
                notes:args.notes,
                createdBy:args.createdBy
            })
        }
        else{
            await ctx.db.patch(record[0]._id,{notes:args.notes})

        }
    }

})

export const GetNotes=query({
    args:{
        fileId:v.string()
    },
    handler:async(ctx,args)=>{
        const result=await ctx.db.query('notes')
        .filter((q)=>q.eq(q.field('fileId'),args.fileId)).collect()

        return result[0]?.notes;
    }
})