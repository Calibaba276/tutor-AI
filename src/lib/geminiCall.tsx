import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyAnHZEOpXRYOT5iwPE792nQbjSelYQYyyc";

const genAI = new GoogleGenerativeAI(API_KEY);

export default genAI;