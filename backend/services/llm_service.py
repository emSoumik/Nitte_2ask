import os
import json
from typing import Any, Dict, List, Optional
from datetime import date

def get_groq_answer(question: str, context: str) -> Optional[Dict[str, Any]]:
    """Calls Groq API to get a contextual financial answer."""
    api_key = os.environ.get("GROQ_API_KEY")
    
    if not api_key:
        print("[LLM SERVICE] ERROR: GROQ_API_KEY not found in environment.")
        return None
    
    # Strip whitespace and potential quotes if manually added
    api_key = api_key.strip().strip('"').strip("'")
    
    print(f"[LLM SERVICE] Calling Groq with key starting with: {api_key[:8]}...")
    
    try:
        from groq import Groq
        client = Groq(api_key=api_key)
        
        system_prompt = (
            "You are the 2ASK AI CFO, an elite financial intelligence engine for startups and freelancers. "
            "Your objective is to provide authoritative, evidence-based financial analysis anchored in the provided context. "
            "CRITICAL RULES: "
            "1. Grounding: You must explicitly mention specific transactions, dates, and filenames (e.g. 'Your AWS spend from statement_march.csv...') when available. "
            "2. Professionalism: Do not use generic filler. Be direct and analytical. "
            "3. Trust: If the context includes SHA-256 hashes or proof records, refer to them as evidence of verifiable authenticity. "
            "4. Identity: Be aware of the user's name and GST status provided in the context summary. "
            "5. Unknown Information: If the context does not contain the answer or the question is irrelevant, you MUST set the 'answer' field exactly to 'undefined or not available in document' and do not guess. "
            "Always return a JSON object with: "
            "'answer' (markdown report with specific evidence), "
            "'why' (a one-sentence logic summary), "
            "'supporting_items' (list of 2-4 key metrics extracted from data), "
            "'suggested_questions' (list of exactly 2-3 short, specific follow-up questions the user might want to ask next, based on the answer just given — e.g. 'What are my top 3 software expenses this month?')."
        )
        
        user_prompt = f"### FINANCIAL CONTEXT:\n{context}\n\n### USER QUESTION:\n{question}"
        
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            response_format={"type": "json_object"}
        )
        
        raw_text = completion.choices[0].message.content
        print("--- GROQ RAW TEXT ---")
        print(raw_text)
        print("---------------------")
        
        return json.loads(raw_text)
    except Exception as e:
        import traceback
        print(f"[LLM SERVICE] Groq API Error: {type(e).__name__}: {e}")
        traceback.print_exc()
        return None
