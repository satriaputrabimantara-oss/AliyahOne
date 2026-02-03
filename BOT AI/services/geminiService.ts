
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { Subject, Grade, QuizQuestion } from "../types";

// User specifically requested Nano Banana 2.5 Flash series.
// Alias for nano banana is 'gemini-2.5-flash-image' according to instructions.
const MODEL_NAME = 'gemini-2.5-flash-image';
const FLASH_MODEL = 'gemini-2.5-flash-image';

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // Correct initialization as per Google GenAI SDK rules
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async sendMessage(
    message: string, 
    subject: Subject, 
    history: { role: 'user' | 'model'; parts: { text: string }[] }[],
    imageB64?: string
  ) {
    const systemInstruction = `Anda adalah 'AliyahOne AI', seorang tutor ahli untuk siswa SMA (Sekolah Menengah Atas) di Indonesia. 
    Tugas Anda adalah:
    1. Memberikan penjelasan konsep yang mendalam namun mudah dimengerti.
    2. Jika ada soal matematika atau sains, jelaskan langkah demi langkah, bukan hanya jawaban akhir.
    3. Gunakan bahasa yang ramah, menyemangati, dan edukatif.
    4. Selalu prioritaskan kurikulum SMA di Indonesia (Kurikulum Merdeka/K13).
    5. Jika subjeknya adalah '${subject}', berikan penekanan khusus pada terminologi dan konteks subjek tersebut.
    6. Gunakan Markdown untuk format teks agar rapi (bold, list, LaTeX untuk rumus).`;

    const contents: any[] = history.map(h => ({
      role: h.role,
      parts: h.parts
    }));

    const currentParts: any[] = [{ text: message }];
    if (imageB64) {
      currentParts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: imageB64.split(',')[1]
        }
      });
    }

    contents.push({ role: 'user', parts: currentParts });

    try {
      // Note: googleSearch tool is NOT supported for gemini-2.5-flash-image
      // We removed the tools configuration to prevent compatibility errors with this model.
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: MODEL_NAME,
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      const text = response.text || "Maaf, saya tidak bisa memproses permintaan tersebut.";
      
      // Safe check for grounding metadata which might not be present without search tools
      const groundingSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
        ?.filter((chunk: any) => chunk.web)
        .map((chunk: any) => ({
          title: chunk.web.title,
          uri: chunk.web.uri
        }));

      return { text, groundingSources };
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }

  async generateQuiz(grade: Grade, subject: Subject): Promise<QuizQuestion[]> {
    const prompt = `Buatlah 5 soal latihan pilihan ganda berkualitas tinggi untuk siswa SMA Kelas ${grade} mata pelajaran ${subject} berdasarkan Kurikulum Merdeka terbaru. 
    Setiap soal harus menantang (HOTS) namun sesuai materi kelas tersebut. 
    Sertakan 4 pilihan jawaban dan penjelasan yang mendalam untuk setiap jawaban yang benar.`;

    try {
      const response = await this.ai.models.generateContent({
        model: FLASH_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING, description: "Teks pertanyaan dalam format markdown" },
                options: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Daftar 4 pilihan jawaban"
                },
                correctAnswer: { type: Type.STRING, description: "Teks jawaban yang benar (harus sama persis dengan salah satu di options)" },
                explanation: { type: Type.STRING, description: "Penjelasan mengapa jawaban tersebut benar dalam format markdown" }
              },
              required: ["question", "options", "correctAnswer", "explanation"]
            }
          }
        }
      });

      const jsonStr = response.text.trim();
      return JSON.parse(jsonStr);
    } catch (error) {
      console.error("Quiz Generation Error:", error);
      throw error;
    }
  }
}
