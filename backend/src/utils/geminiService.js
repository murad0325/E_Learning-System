/**
 * Gemini AI Service
 * Provides AI capabilities using Google's Gemini API
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini with API key from environment
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

/**
 * Summarize content using AI
 * @param {string} text - The text to summarize
 * @returns {Promise<string>} - The summary
 */
const summarizeContent = async (text) => {
    const prompt = `Please provide a concise summary of the following educational content in 2-3 sentences. Focus on the key learning points:

${text}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
};

/**
 * Generate quiz questions from course content
 * @param {string} content - The course content to generate questions from
 * @param {number} numQuestions - Number of questions to generate
 * @returns {Promise<Array>} - Array of quiz questions
 */
const generateQuizQuestions = async (content, numQuestions = 5) => {
    const prompt = `Based on the following educational content, generate ${numQuestions} multiple choice quiz questions. 

For each question provide:
1. The question text
2. Four options (a, b, c, d)
3. The correct answer letter
4. A brief explanation

Content:
${content}

IMPORTANT: Respond ONLY with a valid JSON array in this exact format, no other text:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option A",
    "explanation": "Brief explanation why this is correct"
  }
]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse JSON from response
    try {
        // Extract JSON from potential markdown code blocks
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return JSON.parse(text);
    } catch (error) {
        console.error('Failed to parse quiz questions:', error);
        throw new Error('Failed to parse AI response. Please try again.');
    }
};

/**
 * Get personalized course recommendations
 * @param {Array} enrolledCourses - Courses the user is enrolled in
 * @param {Array} allCourses - All available courses
 * @returns {Promise<Array>} - Array of recommended course IDs
 */
const getRecommendations = async (enrolledCourses, allCourses) => {
    // Build context from enrolled courses
    const enrolledInfo = enrolledCourses.map(c => `- ${c.title} (${c.category?.name || 'General'})`).join('\n');
    const availableInfo = allCourses.map(c => `- ID: ${c._id}, Title: ${c.title}, Category: ${c.category?.name || 'General'}, Level: ${c.level}`).join('\n');

    const prompt = `You are a course recommendation system. Based on the student's enrolled courses, recommend 3-5 courses they would likely be interested in.

Student's enrolled courses:
${enrolledInfo || 'None yet'}

Available courses (not enrolled):
${availableInfo}

IMPORTANT: Respond ONLY with a valid JSON array of course IDs, no other text:
["id1", "id2", "id3"]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    try {
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return JSON.parse(text);
    } catch (error) {
        console.error('Failed to parse recommendations:', error);
        return []; // Return empty array on parse failure
    }
};

module.exports = {
    summarizeContent,
    generateQuizQuestions,
    getRecommendations
};
