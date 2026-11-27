import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { WebPDFLoader } from "@langchain/community/document_loaders/web/pdf";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

export async function GET(req) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const pdfUrl = searchParams.get('pdfUrl');
    if (!pdfUrl) {
        return NextResponse.json({ error: "pdfUrl is required" }, { status: 400 });
    }

    // Only allow files hosted on our own Convex deployment (prevents server-side request forgery)
    try {
        const allowedHost = new URL(process.env.NEXT_PUBLIC_CONVEX_URL).host;
        const target = new URL(pdfUrl);
        if (target.host !== allowedHost || !target.pathname.startsWith('/api/storage/')) {
            return NextResponse.json({ error: "Invalid pdfUrl" }, { status: 400 });
        }
    } catch {
        return NextResponse.json({ error: "Invalid pdfUrl" }, { status: 400 });
    }

    //1. Load the PDF File & split into chunks
    try {
        const response = await fetch(pdfUrl);
        const data = await response.blob();
        const loader = new WebPDFLoader(data);
        const docs = await loader.load();

        let pdfTextContent = '';
        docs.forEach(doc => {
            pdfTextContent = pdfTextContent + doc.pageContent + " ";
        })

        //2. Split the Text into Small Chunks
        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 800,
            chunkOverlap: 100,
        });
        const output = await splitter.createDocuments([pdfTextContent]);

        let splitterList = [];
        output.forEach(doc => {
            splitterList.push(doc.pageContent);
        })

        return NextResponse.json({ result: splitterList });
    } catch (err) {
        console.error("PDF processing error:", err);
        return NextResponse.json({ error: "Failed to process PDF" }, { status: 500 });
    }
}
