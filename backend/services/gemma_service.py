
import json
import os
from typing import Dict, Any, Optional
import requests

# Attempt to import Groq as fallback
try:
    from groq import Groq
    GROQ_AVAILABLE = True
except ImportError:
    GROQ_AVAILABLE = False

# LM Studio configuration
LM_STUDIO_URL = os.getenv("LM_STUDIO_URL", "http://localhost:1234/v1")
LM_STUDIO_MODEL = os.getenv("LM_STUDIO_MODEL", "google/gemma-4-e2b")
LM_STUDIO_TIMEOUT = int(os.getenv("LM_STUDIO_TIMEOUT", "30"))

# Groq configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = "llama-3.3-70b-versatile"


def _check_lm_studio_available() -> bool:
    """Check if LM Studio is running and accessible."""
    try:
        response = requests.get(
            f"{LM_STUDIO_URL}/models",
            timeout=1
        )
        return response.status_code == 200
    except (requests.ConnectionError, requests.Timeout, Exception):
        return False


def _is_complex_query(prompt: str) -> bool:
    """Heuristic to determine if a query needs the capability of a larger cloud model."""
    complex_keywords = ["forecast", "predict", "analyze trend", "optimization", "complex", "comparison"]
    if any(k in prompt.lower() for k in complex_keywords):
        return True
    # If the prompt is very long, it might be a complex context processing task
    if len(prompt) > 3000:
        return True
    return False


def _raw_generate(prompt: str, max_tokens: int = 1024, temperature: float = 0.7) -> str:
    """
    Tiered generation strategy: local model first, cloud model for complexity or fallback.
    """
    use_cloud_first = _is_complex_query(prompt)
    
    # 1. Try Local (if not complex or if cloud is unavailable)
    if not use_cloud_first and _check_lm_studio_available():
        try:
            response = requests.post(
                f"{LM_STUDIO_URL}/chat/completions",
                json={
                    "model": LM_STUDIO_MODEL,
                    "messages": [
                        {"role": "system", "content": "You are a helpful financial assistant."},
                        {"role": "user", "content": prompt}
                    ],
                    "max_tokens": max_tokens,
                    "temperature": temperature
                },
                timeout=LM_STUDIO_TIMEOUT
            )
            if response.status_code == 200:
                content = response.json()["choices"][0]["message"]["content"].strip()
                if content:
                    return content
        except Exception:
            pass

    # 2. Try Cloud (Groq) for complex queries or as fallback
    if GROQ_AVAILABLE and GROQ_API_KEY:
        try:
            client = Groq(api_key=GROQ_API_KEY)
            message = client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[
                    {"role": "system", "content": "You are an expert AI CFO."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=max_tokens,
                temperature=temperature
            )
            return message.choices[0].message.content.strip()
        except Exception:
            pass

    # 3. Final attempt at local if cloud failed but was preferred
    if use_cloud_first and _check_lm_studio_available():
        try:
            # (Same local call as above)
            response = requests.post(
                f"{LM_STUDIO_URL}/chat/completions",
                json={
                    "model": LM_STUDIO_MODEL,
                    "messages": [
                        {"role": "system", "content": "You are a helpful financial assistant."},
                        {"role": "user", "content": prompt}
                    ],
                    "max_tokens": max_tokens,
                    "temperature": temperature
                },
                timeout=LM_STUDIO_TIMEOUT
            )
            if response.status_code == 200:
                return response.json()["choices"][0]["message"]["content"].strip()
        except Exception:
            pass

    return ""


def extract_document_json(text: str) -> Dict[str, Any]:
    """
    Extract structured metadata from document text using LLM.
    
    Returns a dict with keys like:
    - document_type: invoice, bank_statement, etc.
    - entities: List of key entities found
    - transactions: Any transactions mentioned
    - summary: Brief summary
    """
    if not text or len(text.strip()) < 20:
        return {}
    
    extraction_prompt = f"""
    Analyze this financial document and extract structured data. Return ONLY a valid JSON object with these fields:
    - document_type: "invoice" | "statement" | "receipt" | "other"
    - key_entities: List of important entities (client names, amounts, dates)
    - transaction_summary: Brief summary if transactions are present
    - confidence: 0-1 confidence score
    
    Document text:
    {text[:2000]}
    
    Return ONLY the JSON object, no other text.
    """
    
    response = _raw_generate(extraction_prompt, max_tokens=500)
    
    if not response:
        return {}
    
    try:
        # Try to parse JSON from response
        result = json.loads(response)
        return result
    except json.JSONDecodeError:
        # If JSON parsing fails, try to extract JSON from the response
        try:
            import re
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                return json.loads(json_match.group(0))
        except Exception:
            pass
        
        return {
            "document_type": "unknown",
            "error": "Failed to parse LLM response",
            "raw_response": response[:200]
        }


def generate_structured(question: str, context: str) -> Dict[str, Any]:
    """
    Generate a structured answer to a financial question given context.
    
    Returns a dict with:
    - answer: The main response
    - why: Explanation of reasoning
    - supporting_items: List of key points
    """
    
    system_prompt = """
    You are an AI CFO assistant for freelancers and small businesses. 
    Provide clear, actionable, financially sound advice grounded in the provided context.
    Always mention specific numbers, dates, and source documents.
    Format your response as JSON with fields: answer, why, supporting_items.
    """
    
    user_prompt = f"""
    Given this financial context:
    
    {context}
    
    Answer this question: {question}
    
    Return ONLY a JSON object with:
    - answer: Your detailed answer (markdown format, 2-3 paragraphs)
    - why: One sentence explaining the reasoning
    - supporting_items: Array of 3 key supporting facts or metrics
    
    Do not include any text outside the JSON object.
    """
    
    full_prompt = f"{system_prompt}\n\n{user_prompt}"
    response = _raw_generate(full_prompt, max_tokens=1024, temperature=0.7)
    
    if not response:
        return {
            "answer": "Unable to generate response. Please check LM Studio or Groq configuration.",
            "why": "LLM service unavailable",
            "supporting_items": []
        }
    
    try:
        result = json.loads(response)
        
        # Validate response structure
        if "answer" not in result:
            result["answer"] = response[:500]
        if "why" not in result:
            result["why"] = "Generated via financial assistant"
        if "supporting_items" not in result:
            result["supporting_items"] = []
        
        return result
    except json.JSONDecodeError:
        # Try to extract JSON
        try:
            import re
            json_match = re.search(r'\{.*\}', response, re.DOTALL)
            if json_match:
                return json.loads(json_match.group(0))
        except Exception:
            pass
        
        # Fallback: wrap response
        return {
            "answer": response[:1000],
            "why": "Parsed from LLM response",
            "supporting_items": ["Generated via AI financial assistant"]
        }

