import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_KEY;

const genAI = new GoogleGenerativeAI(API_KEY);

export default genAI;