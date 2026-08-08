
import { GoogleGenAI, Type } from '@google/genai';
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';
import textract from 'textract';
import xlsx from 'xlsx';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const extractDocText = (buffer) => {
  return new Promise((resolve, reject) => {
    textract.fromBufferWithMime('application/msword', buffer, (error, text) => {
      if (error) reject(error);
      else resolve(text);
    });
  });
};

export async function generateContentWithFallback(ai: any, contents: any, config: any) {
  const modelsToTry = [
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-flash-latest'
  ];
  let lastError;
  let attempt = 1;
  const total = modelsToTry.length;
  
  const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error('Model timeout after ' + ms + 'ms')), ms));

  for (const model of modelsToTry) {
    try {
      console.log(`Checking model ${attempt}/${total}: ${model}`);
      const startTime = Date.now();
      
      const res = await Promise.race([
        ai.models.generateContent({ model, contents, config }),
        timeout(40000) // increased timeout for larger payloads
      ]);
      
      console.log(`Model ${model} succeeded in ${Date.now() - startTime}ms`);
      return res;
    } catch (e) {
      console.warn(`Model ${model} failed, trying next fallback...`, e.message);
      lastError = e;
    }
    await new Promise(r => setTimeout(r, 1500));
    attempt++;
  }
  
  // Create user-friendly error message
  const errMessage = lastError?.message || '';
  let friendlyMessage = 'AI model is currently unavailable or the service is experiencing high demand. Please try again later.';
  
  if (errMessage.toLowerCase().includes('quota') || errMessage.toLowerCase().includes('429')) {
    friendlyMessage = 'AI free limit reached or too many requests. Please try again in a few minutes.';
  } else if (errMessage.toLowerCase().includes('unauthorized') || errMessage.toLowerCase().includes('api key')) {
    friendlyMessage = 'AI service authentication failed. Please check your API key.';
  }
  
  throw new Error(friendlyMessage);
}

export async function extractAndGenerateJD(emailSubject: string, emailBody: string, clientName: string, clientEmail: string, attachments?: any[]) {
    const ai = getGeminiClient();
    
    const contents: any[] = [];
    let extractedTextFromAttachments = '';

    if (attachments && attachments.length > 0) {
      for (const attachment of attachments) {
        if (attachment.content) {
          let base64Data = attachment.content;
          if (base64Data.includes('base64,')) {
            base64Data = base64Data.split('base64,')[1];
          }
          
          const buffer = Buffer.from(base64Data, 'base64');
          const mimeType = attachment.contentType || '';
          const filename = attachment.filename || '';
          
          let extractedText = '';
          try {
            if (filename.toLowerCase().endsWith('.pdf') || mimeType === 'application/pdf') {
              
              const parser = new PDFParse({ data: buffer });
              const data = await parser.getText();
              extractedText = data.text;
            } else if (filename.toLowerCase().endsWith('.docx') || mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
              const result = await mammoth.extractRawText({ buffer });
              extractedText = result.value;
            } else if (filename.toLowerCase().endsWith('.doc') || mimeType === 'application/msword') {
              extractedText = await extractDocText(buffer) as string;
            } else if (filename.toLowerCase().endsWith('.xlsx') || filename.toLowerCase().endsWith('.xls') || mimeType.includes('excel') || mimeType.includes('spreadsheet')) {
              const workbook = xlsx.read(buffer, { type: 'buffer' });
              extractedText = workbook.SheetNames.map(sheetName => {
                const sheet = workbook.Sheets[sheetName];
                return xlsx.utils.sheet_to_csv(sheet);
              }).join('\n\n');
            } else if (filename.toLowerCase().endsWith('.csv') || mimeType === 'text/csv') {
              extractedText = buffer.toString('utf-8');
            } else if (mimeType.startsWith('image/')) {
              // Pass images directly to Gemini
              contents.push({
                inlineData: {
                  mimeType,
                  data: base64Data
                }
              });
            } else {
              // Try basic string decode for unknown text files
              extractedText = buffer.toString('utf-8');
            }
          } catch (err) {
            console.error(`Failed to extract text from ${filename}:`, err);
            // Fallback: pass to Gemini directly if extraction fails and it might be supported
            if (mimeType === 'application/pdf') {
               contents.push({
                inlineData: {
                  mimeType,
                  data: base64Data
                }
              });
            }
          }
          
          console.log('Extracted text for', filename, 'Length:', extractedText.length);
          if (extractedText) {
            extractedTextFromAttachments += `\n\n--- Attachment: ${filename} ---\n${extractedText}`;
          }
        }
      }
    }

    const prompt = `
You are an expert technical recruiter and talent acquisition analyst. 
Analyze the following client email and document attachments to extract structured hiring requirements and generate a comprehensive Job Description.
Merge and clean all extracted content by removing HTML tags, email signatures, confidentiality notices, forwarded message headers, duplicate replies, advertisements, and other irrelevant text. If the same information appears in multiple places, prioritize attachment content over the email body.
Never guess or hallucinate missing values. If a value cannot be found, leave the field empty and mark it as missing.

Client Name: ${clientName || 'Unspecified Client'}
Client Email: ${clientEmail || 'Unspecified Email'}
Subject: ${emailSubject || 'Hiring Request'}

Email Content:
${emailBody}

${extractedTextFromAttachments ? `Extracted Attachment Content:
${extractedTextFromAttachments}` : ''}

Extract and populate the Job Description form with accurate information matching the schema below.
`;

    contents.unshift({ text: prompt });

    const response = await generateContentWithFallback(ai, contents, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            clientName: { type: Type.STRING },
            clientEmail: { type: Type.STRING },
            department: { type: Type.STRING },
            experience: { type: Type.STRING },
            location: { type: Type.STRING },
            workMode: { type: Type.STRING },
            employmentType: { type: Type.STRING },
            numberOfOpenings: { type: Type.STRING },
            salary: { type: Type.STRING },
            noticePeriod: { type: Type.STRING },
            overview: { type: Type.STRING },
            responsibilities: { type: Type.ARRAY, items: { type: Type.STRING } },
            mandatorySkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            preferredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            education: { type: Type.STRING },
            certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
            niceToHaveSkills: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: [
            'title', 'clientName', 'department', 'experience', 'location', 
            'workMode', 'employmentType', 'numberOfOpenings', 'salary', 
            'noticePeriod', 'overview', 'responsibilities', 'mandatorySkills', 
            'preferredSkills', 'education', 'certifications', 'niceToHaveSkills',
            'clientEmail'
          ],
        },
    });

    return JSON.parse(response.text || '{}');
}

export async function generateQuestions(jobDescription: any, difficulty: string = 'medium') {
    const ai = getGeminiClient();
    
    const prompt = `
You are an expert interviewing specialist. Create a comprehensive suite of role-specific candidate screening questions for a recruiter phone/video screening call.
Ensure every generated interview question directly relates to the extracted Job Title, Experience, Responsibilities, and Required Skills in the Job Description.
Do not invent technologies, responsibilities, salary, experience, or qualifications that are not present in the extracted information.

Difficulty Level: ${difficulty.toUpperCase()}

Job Description Details:
${JSON.stringify(jobDescription, null, 2)}

Provide exactly:
1. 10 Technical Questions with expected answers or evaluation points. FORMAT: "[Question] Expected answer/evaluation: [What to look for]"
2. 5 Behavioral Questions with evaluation criteria. FORMAT: "[Question] Expected answer/evaluation: [What to look for]"
3. 5 Qualification Questions to verify eligibility. FORMAT: "[Question] Expected answer/evaluation: [What to look for]"
4. Evaluation Criteria including Technical Skills, Problem Solving, Communication, Relevant Experience, Cultural Fit, and Overall Recommendation.

Return structured JSON object with fields:
- technical: array of 10 string questions
- behavioral: array of 5 string questions
- qualification: array of 5 string questions
- evaluationCriteria: array of string points for evaluation
`;

    const response = await generateContentWithFallback(ai, [{text: prompt}], {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            technical: { type: Type.ARRAY, items: { type: Type.STRING } },
            behavioral: { type: Type.ARRAY, items: { type: Type.STRING } },
            qualification: { type: Type.ARRAY, items: { type: Type.STRING } },
            evaluationCriteria: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['technical', 'behavioral', 'qualification', 'evaluationCriteria'],
        },
    });

    return JSON.parse(response.text || '{}');
}

export async function evaluateInterview(jobDescription: any, candidate: any, interviewTranscript: any) {
    const ai = getGeminiClient();
    
    const prompt = `You are an AI Executive Recruiter & Talent Assessment Engine. Evaluate the screening call interview transcript for the candidate against the Job Description and Candidate's Resume.

Candidate Name: ${candidate.name}
Applied Role: ${candidate.appliedRole}
Resume Summary: ${candidate.resumeSummary}
Full Resume Text: ${candidate.resumeText || 'Not provided'}

Job Description Summary:
${JSON.stringify(jobDescription, null, 2)}

Interview Transcript Text:
${interviewTranscript.transcriptText}

You MUST evaluate the candidate meticulously across 6 core evaluation parameters:
1. technicalKnowledge: Technical knowledge & hands-on domain mastery tested in transcript
2. skillMatch: Alignment with mandatory & preferred skills in the JD
3. educationRelevance: Education, degree, certification relevance & academic background
4. communicationConfidence: Communication clarity, articulation, active listening & executive confidence
5. resumeConsistency: Cross-verification between verbal claims in interview and written resume details (detecting embellishments, timeline gaps, or verified consistency)
6. behavioralProblemSolving: Behavioral responses, STAR technique, handling challenges, and problem solving

For EACH of the 6 parameters above, provide:
- parameter: exact string key ('technicalKnowledge', 'skillMatch', 'educationRelevance', 'communicationConfidence', 'resumeConsistency', 'behavioralProblemSolving')
- label: Human readable label
- score: Integer from 1 to 10
- ratingText: 'Exceptional' (9-10), 'Strong' (7-8), 'Satisfactory' (5-6), 'Needs Improvement' (3-4), or 'Unsatisfactory' (1-2)
- analysis: 2-3 sentence specific analytical assessment referencing transcript evidence
- evidenceQuotes: 1-2 direct candidate quotes from transcript supporting this score

Also generate:
- overallScore: integer average/weighted score from 1 to 10
- hiringRecommendation: one of 'STRONG HIRE', 'PROCEED TO NEXT ROUND', 'HIRE WITH RESERVATIONS', or 'DO NOT RECOMMEND'
- executiveSummary: detailed 3-paragraph executive summary highlighting candidate background, interview performance, and strategic hire rationale
- keyStrengths: array of top 3-5 verified strengths
- weaknessesAndGaps: array of top 2-4 gaps or risk areas
- resumeConsistencyCheck: object with { status: 'Verified Consistent' | 'Minor Discrepancies' | 'Major Flags', details: string explanation }
- recommendedNextSteps: array of recommended next interview rounds or technical test suggestions`;

    const response = await generateContentWithFallback(ai, [{text: prompt}], {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            hiringRecommendation: {
              type: Type.STRING,
              enum: ['STRONG HIRE', 'PROCEED TO NEXT ROUND', 'HIRE WITH RESERVATIONS', 'DO NOT RECOMMEND'],
            },
            executiveSummary: { type: Type.STRING },
            parameterScores: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  parameter: { type: Type.STRING },
                  label: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  ratingText: {
                    type: Type.STRING,
                    enum: ['Exceptional', 'Strong', 'Satisfactory', 'Needs Improvement', 'Unsatisfactory'],
                  },
                  analysis: { type: Type.STRING },
                  evidenceQuotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['parameter', 'label', 'score', 'ratingText', 'analysis', 'evidenceQuotes'],
              },
            },
            keyStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknessesAndGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            resumeConsistencyCheck: {
              type: Type.OBJECT,
              properties: {
                status: { type: Type.STRING, enum: ['Verified Consistent', 'Minor Discrepancies', 'Major Flags'] },
                details: { type: Type.STRING },
              },
              required: ['status', 'details'],
            },
            recommendedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'overallScore',
            'hiringRecommendation',
            'executiveSummary',
            'parameterScores',
            'keyStrengths',
            'weaknessesAndGaps',
            'resumeConsistencyCheck',
            'recommendedNextSteps',
          ],
        },
    });

    return JSON.parse(response.text || '{}');
}

export async function analyzeTranscriptBlock(transcriptBlock: any) {
    const ai = getGeminiClient();
    
    const prompt = `You are an expert technical AI Recruiter and Interview Scorer. Your job is to process messy, real-time speech transcripts of a 1-on-1 interview between an interviewer and a candidate, clean the data, extract technical insights, and score the response objectively.

Follow these execution steps sequentially for every incoming transcript block:

STEP 1: TEXT SANITIZATION
- Strip out conversational filler words (e.g., "um", "uh", "like", "you know", "right").
- Fix phonetic misspellings of technical terms or tech stacks using context (e.g., if the transcript says "view js", correct it to "Vue.js"; change "react" to "React.js" if referring to the framework).
- Separate the clean dialogue into distinct, logical conversational turns.

STEP 2: KEYWORD & COMPETENCY EXTRACTION
- Identify and extract all mentioned technical skills, frameworks, tools, methodologies, and soft skills.
- Categorize them into a structured JSON array.

STEP 3: CONTENT ANALYSIS
- Analyze the candidate's response against the interviewer's question.
- Determine if the candidate answered the question directly, partially, or avoided it.
- Flag any technical red flags, inaccuracies, or hallucinations made by the candidate.

STEP 4: SCORE GENERATION
- Grade the specific response on a scale of 1 to 5 based on technical depth, clarity, and correctness.
- Provide a 1-sentence analytical justification for the score.

Transcript Block:
${JSON.stringify(transcriptBlock, null, 2)}
`;

    const response = await generateContentWithFallback(ai, [{text: prompt}], {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cleaned_interaction: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING }
              },
              required: ['question', 'answer']
            },
            extracted_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            analysis: {
              type: Type.OBJECT,
              properties: {
                completeness: { type: Type.STRING },
                red_flags: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['completeness', 'red_flags']
            },
            evaluation: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.INTEGER },
                justification: { type: Type.STRING }
              },
              required: ['score', 'justification']
            }
          },
          required: ['cleaned_interaction', 'extracted_skills', 'analysis', 'evaluation']
        }
    });

    return JSON.parse(response.text || '{}');
}

export async function transliterateHinglish(text: string) {
    if (!text || text.trim().length === 0) return text;
    
    // Quick heuristic: check if contains any Devanagari characters
    const hasDevanagari = /[\u0900-\u097F]/.test(text);
    if (!hasDevanagari) return text; // skip Gemini call if no Hindi characters
    
    const ai = getGeminiClient();
    const prompt = `You are a real-time audio transcript processor for an Indian AI Recruitment application. Your input data comes from a Deepgram Multilingual live audio stream, which captures Hindi phrases in Devanagari script alongside standard English text.

Execute these steps sequentially on the incoming raw text:

STEP 1: ROMANIZATION & TRANSLITERATION
- Identify any phrases or words written in Devanagari script (e.g., "क्या करते हो", "कहाँ से हो", "मैं पुणे से हूँ").
- Transliterate those Devanagari words into phonetic, Latin-script Hinglish (e.g., "kya karte ho", "kaha se ho", "main Pune se hoon").
- Crucial: Do NOT translate the words to English. Change the script style from Devanagari characters to English characters. 
- Keep all native English words untouched (e.g., "application context", "developer", "framework").

Only transliterate Hindi words.
Do not modify English words, technical terms, punctuation, timestamps, speaker information, or transcript flow.

Input text: "${text}"`;

    try {
        const response = await generateContentWithFallback(ai, [{text: prompt}], {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    original_raw_text: { type: Type.STRING },
                    standardized_hinglish: { type: Type.STRING }
                },
                required: ['standardized_hinglish']
            }
        });

        const result = JSON.parse(response.text || '{}');
        return result.standardized_hinglish || text;
    } catch (e) {
        console.error('Error transliterating:', e);
        return text;
    }
}
