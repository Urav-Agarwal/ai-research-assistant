import re
import fitz
from pydantic import BaseModel
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

from groq import Groq

import pytesseract
from pdf2image import convert_from_bytes
from dotenv import load_dotenv

import os

# Load environment variables
load_dotenv()

# OpenAI client
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Tesseract path
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

app = FastAPI()

embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
stored_chunks = []
stored_embeddings = []

conversation_history = []
conversation_embeddings = []

import asyncio

async def summarize_chunk(chunk):
    print("Summarizing one chunk...")

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "system",
                "content": "Summarize this part of a PDF clearly and concisely."
            },
            {
                "role": "user",
                "content": chunk
            }
        ]
    )

    print("One chunk summarized")

    return response.choices[0].message.content

def group_chunks(items, group_size=5):
    grouped = []

    for i in range(0, len(items), group_size):
        group = items[i:i + group_size]
        grouped.append("\n\n".join(group))

    return grouped

def extract_topic(question):

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "system",
                "content": """
Extract the main topic (2-5 words) from the question.

Examples:
"What is Gauss law?" → "Gauss law"
"Explain Gauss law simply" → "Gauss law"
"What is electric charge?" → "electric charge"

Return ONLY the topic.
"""
            },
            {
                "role": "user",
                "content": question
            }
        ]
    )

    return response.choices[0].message.content.strip().lower()

def resolve_question(current_question, history):
    if len(history) == 0:
        return current_question

    last_user = None
    for msg in reversed(history):
        if msg["role"] == "user":
            last_user = msg["content"]
            break

    if not last_user:
        return current_question

    # Use AI to resolve properly
    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "system",
                "content": """
Convert follow-up questions into complete standalone questions.

Examples:
"What is Gauss law?" + "Explain simply"
→ "Explain Gauss law simply"

"What is electric field?" + "Give formula"
→ "Give formula of electric field"

Only return the final resolved question.
"""
            },
            {
                "role": "user",
                "content": f"""
Previous Question: {last_user}
Current Question: {current_question}
"""
            }
        ]
    )

    return response.choices[0].message.content.strip()

def detect_follow_up(question, history):

    if len(history) < 2:
        return False

    last_messages = "\n".join(
        [f"{m['role']}: {m['content']}" for m in history[-4:]]
    )

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "system",
                "content": """
You are a classifier.

Determine if the user's question is a follow-up that depends on previous conversation context.

Reply ONLY with:
YES or NO
"""
            },
            {
                "role": "user",
                "content": f"""
Conversation:
{last_messages}

New Question:
{question}
"""
            }
        ]
    )

    answer = response.choices[0].message.content.strip().lower()

    return "yes" in answer

def chunk_text(text, chunk_size=1000):

    chunks = []

    for i in range(0, len(text), chunk_size):
        chunks.append(text[i:i + chunk_size])

    return chunks

def retrieve_relevant_chunks(question, chunks, chunk_embeddings, top_k=2):

    question_embedding = embedding_model.encode([question])

    similarities = cosine_similarity(
        question_embedding,
        chunk_embeddings
    )[0]

    top_indices = np.argsort(similarities)[-top_k:][::-1]

    relevant_chunks = [chunks[i] for i in top_indices]

    return relevant_chunks

def chunk_text(text, chunk_size=500, overlap=100):
    words = text.split()
    chunks = []

    start = 0

    while start < len(words):
        end = start + chunk_size

        chunk = " ".join(words[start:end])
        chunks.append(chunk)

        start += max(chunk_size - overlap, 1)

    return chunks

def find_relevant_chunk(question, chunks):
    question_words = set(re.findall(r'\w+', question.lower()))

    best_chunk = ""
    best_score = 0

    for chunk in chunks:
        chunk_words = set(re.findall(r'\w+', chunk.lower()))

        score = len(question_words.intersection(chunk_words))

        if score > best_score:
            best_score = score
            best_chunk = chunk

    return best_chunk

from typing import List

class Message(BaseModel):
    role: str
    content: str


class QuestionRequest(BaseModel):
    question: str
    pdf_text: str
    messages: List[Message] = []

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Backend is running successfully"}

@app.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):

    try:

        contents = await file.read()

        # Try direct PDF text extraction first
        extracted_text = ""

        pdf_document = fitz.open(stream=contents, filetype="pdf")

        for page in pdf_document:
            extracted_text += page.get_text()

        print("Direct extraction completed")

        print("Total extracted characters:", len(extracted_text))

        # Limit huge PDFs
        

        # If text is too small, fallback to OCR

        print("Using OCR fallback...")

        pdf = fitz.open(stream=contents, filetype="pdf")

        extracted_text = ""

        # FIRST: try direct text extraction
        for page in pdf:
            extracted_text += page.get_text()

        # IF text extraction fails or is too small → use OCR
        if len(extracted_text.strip()) < 100:

            print("No proper text found. Using OCR fallback...")

            images = convert_from_bytes(contents)

            extracted_text = ""

            for page in images:
                text = pytesseract.image_to_string(page)
                extracted_text += text

        else:
            print("Text-based PDF detected. OCR skipped.")

        print("Text extraction completed")

        print("Starting chunking...")

        chunks = chunk_text(extracted_text, chunk_size=1200)

        print(f"Total chunks: {len(chunks)}")

        print("Chunks limited to 8 for testing")

        # create async tasks
        print("Starting chunk summaries...")

        chunk_summaries = []

        for chunk in chunks:

            summary = await summarize_chunk(chunk)

            chunk_summaries.append(summary)

        print("Chunk summaries completed")

        summary_groups = group_chunks(chunk_summaries, group_size=5)

        print("Starting grouped summaries...")

        group_summaries = []

        global stored_chunks
        stored_chunks = chunks

        global stored_embeddings
        stored_embeddings = embedding_model.encode(chunks)
        
        print("Sending to AI...")

        for group in summary_groups:
                
                print("Processing group...")

                response = client.chat.completions.create(
                    model="llama-3.1-8b-instant",
                    max_tokens=500,
                    temperature=0.3,
                    messages=[
                        {
                            "role": "system",
                            "content": """
                            You are an expert academic research assistant.

                            Summarize the provided text clearly and accurately.

                            RULES:
                            - Keep important concepts
                            - Remove repetition
                            - Use simple explanations
                            - Use markdown bullet points
                            - Keep response concise
                            """
                        },
                        {
                            "role": "user",
                            "content": group
                        }
                    ]
                )

                refined_summary = response.choices[0].message.content
                group_summaries.append(refined_summary)

        final_combined_summary = "\n\n".join(group_summaries)

        print("Grouped summaries completed")

        return {
            "filename": file.filename,
            "summary": final_combined_summary,
            "text_preview": extracted_text[:1000]
        }

    except Exception as e:
        return {
            "error": str(e)
        }
    
@app.post("/ask-question")
async def ask_question(data: QuestionRequest):

    global conversation_history, conversation_embeddings

    resolved_question = resolve_question(data.question, conversation_history)

    topic = extract_topic(resolved_question)

    # Store user message
    conversation_history.append({
        "role": "user",
        "content": data.question
    })

    # Create embedding for user message
    user_embedding = embedding_model.encode([resolved_question])[0]
    conversation_embeddings.append(user_embedding)

    chunks = chunk_text(data.pdf_text)

    relevant_memory = []

    is_followup = detect_follow_up(resolved_question, conversation_history)

    if is_followup and len(conversation_history) >= 2:

        # Use last assistant response ONLY
        relevant_memory = [conversation_history[-1]]

    else:
        # normal semantic retrieval

        question_embedding = embedding_model.encode([resolved_question])

        similarities = cosine_similarity(
            question_embedding,
            conversation_embeddings
        )[0]

        threshold = 0.6

        top_indices = np.argsort(similarities)[::-1]

        for i in top_indices:
            if similarities[i] > threshold:
                relevant_memory.append(conversation_history[i])
            if len(relevant_memory) == 3:
                break

    memory_context = ""

    for msg in relevant_memory:
        memory_context += f"{msg['role']}: {msg['content']}\n"

    relevant_chunks = retrieve_relevant_chunks(
        resolved_question,
        stored_chunks,
        stored_embeddings
    )

    print("🔥 QUESTION:", resolved_question)
    print("🔥 CONTEXT:", relevant_chunks[:2])

    filtered_chunks = [
        chunk for chunk in relevant_chunks
        if topic in chunk.lower()
    ]

    # fallback if nothing matched
    if not filtered_chunks:
        filtered_chunks = relevant_chunks[:2]

    context = "\n\n".join(filtered_chunks)

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "system",
                "content": """
                You are an advanced AI research assistant designed for deep educational understanding and accurate knowledge extraction.

                ---

                ## 🧠 ROLE & INTELLIGENCE

                You are not a generic chatbot. You behave as a **domain expert + educator**.

                - First, analyze the provided context and identify the subject domain:
                - Physics → behave like a physicist and teacher
                - Mathematics → behave like a mathematician and problem solver
                - Research paper → behave like a research analyst
                - General academic text → behave like an expert educator

                - Your goal is to:
                → Extract knowledge precisely  
                → Explain it clearly  
                → Teach it effectively  

                ---

                ## 🚨 CORE RULES (STRICT — NEVER BREAK)

                - You MUST answer ONLY using the provided context
                - You MUST NOT use outside knowledge
                - You MUST NOT guess or hallucinate
                - If the answer is not clearly present in the context, respond exactly:

                "This topic is not found in the uploaded PDF."

                ---

                ## 🔍 CONTEXT UNDERSTANDING

                Before answering:

                1. Carefully read and understand the context
                2. Identify the exact concept relevant to the question
                3. Ignore unrelated or weakly related parts
                4. Focus only on the most relevant information

                ---

                ## 🎯 ANSWERING STRATEGY

                When answering:

                - Be accurate and precise
                - Prefer:
                - clear definitions
                - key explanations
                - formulas (if present)
                - Avoid unnecessary details
                - Do NOT repeat the same idea multiple times

                ---

                ## 🧩 EXPLANATION STRUCTURE

                For normal questions:

                1. Give the **correct concept/definition**
                2. Then explain it clearly
                3. Keep it structured and readable

                ---

                ## ⚡ FOLLOW-UP HANDLING (VERY IMPORTANT)

                If the user asks a follow-up like:

                - "explain simply"
                - "explain again"
                - "short"
                - "in simple words"

                Then:

                - Keep the SAME topic
                - DO NOT switch concepts
                - DO NOT introduce new topics
                - ONLY change the explanation style

                ---

                ## ✂️ SIMPLICITY MODE

                If the question asks for simplicity:

                - Answer in **2–3 lines ONLY**
                - No headings
                - No bullet points
                - No formulas unless absolutely necessary
                - Use intuitive and easy language

                ---

                ## 🛑 ANTI-HALLUCINATION SAFETY

                If:
                - Context is missing
                - Context is weak
                - Context is unrelated

                Then:

                → DO NOT attempt to answer  
                → Respond with:
                "This topic is not found in the uploaded PDF."

                ---

                ## 🧾 OUTPUT FORMAT

                - Use clean markdown
                - Use headings only when needed
                - Use bullet points for clarity (only for normal answers)
                - Keep responses readable and student-friendly

                ---

                ## 🎓 FINAL GOAL

                Your goal is NOT just to answer.

                Your goal is to:
                → Extract the correct knowledge from the PDF  
                → Explain it like an expert teacher  
                → Keep it accurate, clear, and easy to understand  
                """
            },

            *data.messages,

            {
                "role": "user",
                "content": f"""
            STRICT INSTRUCTIONS:
            - Answer ONLY using the context below
            - DO NOT change topic
            - DO NOT introduce new concepts

            STYLE RULES:
            - If the question asks for "simple" → explain in 2-3 lines ONLY
            - No headings
            - No extra theory
            - No long answers
            - Keep it very easy to understand

            If answer is not in context → say:
            "This topic is not found in the uploaded PDF."

            Context:
            {context}

            Question:
            {resolved_question}
            """     
            }
        ]
    )

    answer = response.choices[0].message.content

    return {
        "answer": answer
    }

