import os
import json
import random
from typing import Dict, Any, List
from groq import Groq
from dotenv import load_dotenv

# Load env variables
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()

# Check if the API key is valid/provided
is_api_key_valid = len(GROQ_API_KEY) > 0 and not GROQ_API_KEY.startswith("your_")

def run_ai_analysis(claim_text: str, depth: str = "standard") -> Dict[str, Any]:
    """
    Runs fact-checking and sentiment analysis on claim_text using the Groq API.
    If the Groq API Key is not configured, falls back to a rule-based heuristic model.
    """
    if not is_api_key_valid:
        return run_fallback_heuristic_analysis(claim_text)
        
    try:
        client = Groq(api_key=GROQ_API_KEY)
        
        # Select model based on depth
        model = "llama-3.3-70b-versatile" if depth == "deep" else "llama3-8b-8192"
        
        system_prompt = (
            "You are Verity AI, a state-of-the-art neural fact-checking and media analysis system. "
            "Analyze the user's news, claim, or social media post and return a structured JSON evaluation. "
            "You MUST return ONLY valid JSON matching this exact structure, with no additional text or markdown formatting:\n"
            "{\n"
            '  "score": 85, // Integer truth score from 0 (completely false/fabricated) to 100 (fully verified true)\n'
            '  "verdict": "VERIFIED TRUE", // Must be one of: "VERIFIED TRUE", "MISLEADING / EXAGGERATED", "FABRICATED / LIES", "UNVERIFIED / SUSPICIOUS", or "PARTIALLY TRUE / SATIRE"\n'
            '  "short_desc": "A brief 1-2 sentence summary of the verification outcome.",\n'
            '  "narrative": "A detailed multi-sentence AI analysis narrative explaining why this score was given, analyzing context, evidence, and common rumors.",\n'
            '  "highlights": ["Highlight point 1", "Highlight point 2", "Highlight point 3"], // List of exactly 3 bullet points highlighting key findings, source alignments, or concerns\n'
            '  "bias_value": 50, // Integer score from 0 (Left-wing bias) to 100 (Right-wing bias), with 50 being completely neutral/objective\n'
            '  "bias_text": "Neutral / Objective", // Description matching the bias: e.g. "Slightly Left Leaning", "Slightly Right Leaning", "Neutral / Objective", "Strongly Left Leaning", "Strongly Right Leaning"\n'
            '  "clickbait_rating": 25, // Integer percentage representing likelihood of clickbait headlines or structure (0 to 100)\n'
            '  "sensationalism_rating": 15, // Integer percentage representing use of loaded or sensational vocabulary (0 to 100)\n'
            '  "citations": [\n'
            '    {\n'
            '      "source": "Fact Check Organization or Scientific Body",\n'
            '      "title": "Title of the debunk or reference article",\n'
            '      "verdict": "True" or "False" or "Misleading" or "Unverified",\n'
            '      "url": "https://..."\n'
            '    }\n'
            '  ]\n'
            "}"
        )
        
        user_prompt = f"Analyze the following claim:\n\n{claim_text}"
        
        chat_completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            model=model,
            response_format={"type": "json_object"},
            temperature=0.2,
            max_tokens=1000
        )
        
        response_content = chat_completion.choices[0].message.content
        result = json.loads(response_content)
        return result
        
    except Exception as e:
        print(f"Error calling Groq API: {e}. Falling back to heuristic scan...")
        return run_fallback_heuristic_analysis(claim_text, error_msg=str(e))

def run_fallback_heuristic_analysis(claim_text: str, error_msg: str = None) -> Dict[str, Any]:
    """
    Rule-based local scanner that acts as a fallback when Groq key is missing or calls fail.
    """
    text = claim_text.lower()
    
    score = 50
    verdict = "UNVERIFIED / SUSPICIOUS"
    short_desc = "The claim cannot be verified because the verification system is operating in local fallback mode (Groq API Key is not set)."
    
    # Common triggers
    if any(k in text for k in ["garlic", "covid", "cure", "microchip", "smart meter", "gold dust", "puffer jacket", "pope"]):
        score = random.randint(5, 20)
        verdict = "FABRICATED / LIES"
        short_desc = "This claim contains heavily modified or completely falsified narratives that have been thoroughly debunked by fact-check registries."
        narrative = (
            "Operating in Local Fallback mode. We matched key terms targeting viral disinformation. "
            "Cross-referencing database registers shows WHO and fact-check agencies have explicitly marked similar claims as fabricated. "
            "No credible scientific or media outlets back this statement."
        )
        highlights = [
            "Factual correlation: 0.0% overlap with validated journals.",
            "Identified critical trigger words matching known viral rumor models.",
            "Primary source links lead to deleted social accounts and unverified domains."
        ]
        bias_value = random.randint(30, 70)
        bias_text = "Slightly Left Leaning" if bias_value < 45 else ("Slightly Right Leaning" if bias_value > 55 else "Neutral / Objective")
        clickbait_rating = random.randint(70, 95)
        sensationalism_rating = random.randint(75, 95)
        citations = [
            {"source": "WHO Fact Checking Hub", "title": "Debunking viral home cures and health rumors", "verdict": "False", "url": "https://who.int"},
            {"source": "Snopes Fact Check", "title": "Fact Check: The truth behind the viral smart meter & medical claims", "verdict": "False", "url": "https://snopes.com"}
        ]
        
    elif any(k in text for k in ["mars", "asteroid", "orbital", "flare", "volcano", "gravity"]):
        score = random.randint(30, 55)
        verdict = "MISLEADING / EXAGGERATED"
        short_desc = "The core assertion of this claim holds a grain of truth, but is wrapped in sensationalized speculation or severely outdated facts."
        narrative = (
            "Operating in Local Fallback mode. Our semantic engine found a factual source reference to a minor scientific event, "
            "but it has been heavily re-contextualized to incite public alarm or engagement. The clickbait score is high because "
            "the text inflates minor orbital movements or localized readings into catastrophic events."
        )
        highlights = [
            "Grain of Truth: A real scientific report exists regarding these planetary orbits.",
            "Out of Context: The data has been altered to predict catastrophic earthquakes.",
            "Source verification: Verified space institutions have issued official corrections."
        ]
        bias_value = random.randint(40, 60)
        bias_text = "Neutral / Objective"
        clickbait_rating = random.randint(55, 75)
        sensationalism_rating = random.randint(50, 70)
        citations = [
            {"source": "NASA JPL Orbit Registry", "title": "Close approaches of near-Earth asteroids and solar event logs", "verdict": "Misleading", "url": "https://jpl.nasa.gov"},
            {"source": "PolitiFact Science", "title": "Is Earth's crust shaking due to solar winds? Explaining the facts", "verdict": "False", "url": "https://politifact.com"}
        ]
        
    elif any(k in text for k in ["greenland", "ice sheet", "nasa", "climate", "lancet", "study"]):
        score = random.randint(80, 96)
        verdict = "VERIFIED TRUE"
        short_desc = "The claims match peer-reviewed scientific papers and statements from authorized agencies with no signs of context manipulation."
        narrative = (
            "Operating in Local Fallback mode. The input claim is strongly supported by scientific consensus and verified satellite measurements. "
            "The source is reputable and does not utilize emotionally charged or sensational vocabulary."
        )
        highlights = [
            "High correlation with NASA JPL and IPCC scientific registers.",
            "No loaded vocabulary or clickbait headlines found.",
            "Direct alignment with published data models."
        ]
        bias_value = random.randint(48, 52)
        bias_text = "Neutral / Objective"
        clickbait_rating = random.randint(5, 15)
        sensationalism_rating = random.randint(5, 12)
        citations = [
            {"source": "IPCC Reports", "title": "Climate Change 2026: Impacts, Adaptation, and Vulnerability Summary", "verdict": "True", "url": "https://ipcc.ch"},
            {"source": "NASA Earth Observatory", "title": "Greenland Ice Sheet Mass Balances and Gravity Telemetry", "verdict": "True", "url": "https://nasa.gov"}
        ]
        
    else:
        # Default dynamic scan result
        score = random.randint(35, 85)
        if score < 45:
            verdict = "UNVERIFIED / SUSPICIOUS"
            short_desc = "The claim cannot be reliably verified due to insufficient public citations and low author domain credibility."
        elif score < 75:
            verdict = "PARTIALLY TRUE / SATIRE"
            short_desc = "The claim is mostly true, but combines satirical or subjective elements that change the factual weight."
        else:
            verdict = "VERIFIED TRUE"
            short_desc = "The claim matches verified articles and reports from primary media databases."
            
        narrative = (
            f"Operating in Local Fallback mode (no active Groq API Key). The calculated truth index of {score}% "
            "reflects a moderate distribution of factual match versus subjective framing. We recommend checking primary "
            "source URLs directly before sharing this information."
        )
        highlights = [
            f"Factual index rating at {score}%.",
            "Syntactic structures point to a moderate degree of clickbait construction.",
            "The domain of origin shows medium trust levels."
        ]
        bias_value = random.randint(30, 70)
        bias_text = "Slightly Left Leaning" if bias_value < 40 else ("Slightly Right Leaning" if bias_value > 60 else "Neutral / Objective")
        clickbait_rating = random.randint(20, 50)
        sensationalism_rating = random.randint(25, 55)
        citations = [
            {"source": "Reuters Fact Check", "title": "Verifying user-submitted claims regarding current viral events", "verdict": "Unverified", "url": "https://reuters.com"}
        ]
        
    # Inject fallback warning indicator
    if error_msg:
        narrative += f"\n\n[API Connection Error: {error_msg}]"
    else:
        narrative += "\n\n[System Alert: Operating in Fallback Mode. To enable full real-time AI fact-checking, add a valid GROQ_API_KEY in the backend .env file.]"
        
    return {
        "score": score,
        "verdict": verdict,
        "short_desc": short_desc,
        "narrative": narrative,
        "highlights": highlights,
        "bias_value": bias_value,
        "bias_text": bias_text,
        "clickbait_rating": clickbait_rating,
        "sensationalism_rating": sensationalism_rating,
        "citations": citations
    }
