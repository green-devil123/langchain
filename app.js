import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const model = new ChatGoogleGenerativeAI({
    model:"gemini-flash-latest",
    apiKey: "AIzaSyAWJ5Zv-g9sAOfjoguD-bjoV9uTJYmgTqk"
})

const res = await model.invoke("What is your name");
console.log(res.text);