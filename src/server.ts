import express, { Request, Response } from "express";
import dotenv from "dotenv";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, AIMessage, AIMessageChunk, createAgent } from "langchain";

dotenv.config();

const app = express();
app.use(express.json());

const port = process.env.PORT ? Number(process.env.PORT) : 3000;

function getModel(): ChatGoogleGenerativeAI {
  const apiKey = (process.env.GOOGLE_API_KEY || "").trim();
  if (!apiKey) throw new Error("Missing GOOGLE_API_KEY");
  return new ChatGoogleGenerativeAI(
    { 
        model: "gemini-3.1-flash-lite-preview", 
        //   model: "gemini-3.1-flash-image-preview", 
        apiKey,
        temperature: 0.1,
        maxOutputTokens: 1000 
    });
}

app.get("/health", (_req, res) => res.json({ status: "ok" }));

interface ChatMessage {
  role: string;
  content: string;
}

interface ChatRequestBody {
  messages: ChatMessage[];
}

app.post("/chat", async (req: Request<{}, any, ChatRequestBody>, res: Response) => {
    const { messages } = req.body;
    // if (!messages) return res.status(400).json({ error: "missing messages in body" });
    // if (!Array.isArray(messages)) return res.status(400).json({ error: "messages must be an array of {role, content}" });

    let model;
    try {
        model = getModel();
    } catch (err: any) {
        return res.status(500).json({ error: err.message });
    }

    try {
        // const lcMessages = messages.map((m) => {
        // if (m.role === "assistant") return new AIMessage(m.content);
        // return new HumanMessage(m.content);
        // });

        /** Streaming of chunks by chunks*/
        // const streams = await model.stream(lcMessages);
        // let full:AIMessageChunk | null = null;
        // for await(const chunks of streams){
        //     full = full? full.concat(chunks) : chunks;
        // }

        /** Streaming events of tokens*/
        // const streamEvents = await model.streamEvents(lcMessages, { version: "v2" });

        // // accumulate streamed tokens and capture final output
        // let streamedTokens: string[] = [];
        // let finalOutput: string | undefined = undefined;

        // for await (const event of streamEvents) {
        //     if (event.event === "on_chat_model_input") {
        //         console.log("Input: ", event.data.input?.text);
        //     }
        //     if (event.event === "on_chat_model_stream") {
        //         const token = event.data?.chunk?.text;
        //         if (token) streamedTokens.push(token);
        //         console.log("Token: ", token);
        //     }
        //     if (event.event === "on_chat_model_output") {
        //         finalOutput = event.data?.output?.text ?? finalOutput;
        //         console.log("Output: ", finalOutput);
        //     }
        // }
        // console.log(streamedTokens.join(""))
        // const result = finalOutput ?? streamedTokens.join("");
        
        /**
         * Batch model for parallel process input in models
         */
        const result:AIMessageChunk[] = []
        const inputArr =[
            "Write a code of merge sorting",
            "Why Airplane fly in sky",
            // "Why SIR admits in West Bengal",
            // "What are the chances the next CM of West Bengal"
        ];

        const resArr = await model.batch(inputArr
            // , {maxConcurrency: 2} // no. of requests parallaley handles
        );
        // Extract only the text from each result (adjust property if your SDK uses a different field)
        const texts: string[] = resArr.map((r: any) => (r?.text ?? r?.output?.text ?? "").toString());
        // If you want a single string when there's one input:
        const responsePayload = texts.length === 1 ? texts[0] : texts;
        return res.status(200).json({ data: responsePayload });
    } catch (err: any) {
        console.log(err);
        return res.status(500).json({ error: err.message || err });
    }
});

app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));
