import { GoogleGenAI, Type, Schema } from "@google/genai";
import { StudyPoint, QuizQuestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_FAST = 'gemini-3-flash-preview';
const MODEL_SMART = 'gemini-3-pro-preview';

// Schema for Study Points
const studyPointSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      content: { type: Type.STRING, description: "Detailed explanation of the concept" },
      importance: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
      tags: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ['title', 'content', 'importance', 'tags']
  }
};

// Schema for Quiz Questions
const quizSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      question: { type: Type.STRING },
      options: { type: Type.ARRAY, items: { type: Type.STRING }, minItems: 4, maxItems: 4 },
      correctAnswerIndex: { type: Type.INTEGER, description: "Index of the correct option (0-3)" },
      explanation: { type: Type.STRING, description: "Why the answer is correct" }
    },
    required: ['question', 'options', 'correctAnswerIndex', 'explanation']
  }
};

export const generatePreStudyPlan = async (topic: string, grade: string): Promise<StudyPoint[]> => {
  const prompt = `
    Generate a pre-study (preview) plan for a student in ${grade} studying English.
    The unit/topic is: "${topic}".
    
    STRICT CONSTRAINT: The content MUST be based on the standard textbook nodes (curriculum standards common in Northeast China, e.g., PEP 'Go For It!').
    
    Generate 5 key points following this textbook structure:
    1. New Vocabulary (Section A): Key words introduced in this unit.
    2. Target Language (Sentence Patterns): The core conversational structures in this unit.
    3. Cultural Context/Background: If applicable to the unit's theme.
    
    Do not just list random grammar; focus on what the textbook introduces in this specific unit.
    Language: Simplified Chinese for explanations, English for examples.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: studyPointSchema
      }
    });

    const rawData = JSON.parse(response.text || "[]");
    return rawData.map((item: any, index: number) => ({
      ...item,
      id: `preview-${Date.now()}-${index}`,
      completed: false
    }));
  } catch (error) {
    console.error("Error generating pre-study plan:", error);
    return [];
  }
};

export const generateDetailedLearning = async (topic: string, grade: string): Promise<StudyPoint[]> => {
  const prompt = `
    Generate a detailed learning guide for ${grade} English, topic: "${topic}".
    
    STRICT CONSTRAINT: Center the content around the **Standard Textbook Nodes** (教材标准节点) and Syllabus Requirements (教学大纲).
    
    Include exactly these aspects:
    1. Text Analysis (课文详解): Deep dive into the main reading passage or dialogue of the unit.
    2. Grammar Focus (语法重点): The specific grammatical rule taught in this unit (e.g., Grammar Focus box).
    3. Key Expressions & Collocations (重点短语): High-frequency phrases from the text.
    4. Exam Focus (中考考点): How this unit's content appears in standard exams (应试技巧).
    
    Limit to 5-6 comprehensive points.
    Language: Simplified Chinese for explanations.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_SMART, // Use Pro for better reasoning on "how to study"
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: studyPointSchema
      }
    });

    const rawData = JSON.parse(response.text || "[]");
    return rawData.map((item: any, index: number) => ({
      ...item,
      id: `learn-${Date.now()}-${index}`,
      completed: false
    }));
  } catch (error) {
    console.error("Error generating learning content:", error);
    return [];
  }
};

export const generateQuiz = async (topic: string, type: 'light' | 'full', count: number = 5): Promise<QuizQuestion[]> => {
  const prompt = `
    Create a ${type === 'light' ? 'simple check-up' : 'challenging simulated exam'} quiz for English textbook unit: "${topic}".
    Generate ${count} multiple choice questions based on the standard curriculum nodes for this unit.
    ${type === 'full' ? 'Include questions that are typically "easy to mistake" (易错题) for Chinese students within this specific unit context.' : ''}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema
      }
    });

    const rawData = JSON.parse(response.text || "[]");
    return rawData.map((item: any, index: number) => ({
      ...item,
      id: `quiz-${Date.now()}-${index}`,
    }));
  } catch (error) {
    console.error("Error generating quiz:", error);
    return [];
  }
};

export const generateReport = async (score: number, total: number, mistakes: QuizQuestion[]): Promise<string> => {
    const prompt = `
      A student scored ${score}/${total} on an English test.
      The student made mistakes on questions involving these concepts: ${mistakes.map(m => m.explanation).join('; ')}.
      
      Write a positive, encouraging report in Simplified Chinese.
      1. Acknowledge effort.
      2. Analyze the weak points gently.
      3. Give specific actionable advice for the "Review" phase.
      4. Adopt the persona of a supportive senior teacher.
    `;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_FAST,
            contents: prompt
        });
        return response.text || "Report generation failed.";
    } catch (e) {
        return "Could not generate report.";
    }
}