"""
Quiz routes: generate, take, and view quizzes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas
from app.auth import create_access_token, decode_access_token
from app.dependencies import get_current_user, get_optional_user
from dotenv import load_dotenv
import os
import json
import re
import requests
import logging

load_dotenv()

# Setup logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/quiz", tags=["Quiz"])

# Get OpenAI API key
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "your-openai-api-key-here")
logger.info(f"OpenAI API Key loaded: {OPENAI_API_KEY[:20]}..." if OPENAI_API_KEY != "your-openai-api-key-here" else "OpenAI API Key not set")

# Store previously generated questions (server memory)
generated_questions_history = set()

# Sample questions database for fallback
SAMPLE_QUESTIONS_DB = {
    "Science": {
        "Physics": [
            {"question": "What is the SI unit of force?", "options": {"a": "Newton", "b": "Joule", "c": "Watt", "d": "Pascal"}, "answer": ["a"], "points": 5},
            {"question": "Which of the following is NOT a type of energy?", "options": {"a": "Kinetic energy", "b": "Potential energy", "c": "Thermal energy", "d": "Magnetic energy"}, "answer": ["d"], "points": 5},
            {"question": "What does Newton's first law of motion state?", "options": {"a": "F = ma", "b": "An object at rest stays at rest unless acted upon by a force", "c": "Action and reaction are equal", "d": "Energy is conserved"}, "answer": ["b"], "points": 10},
            {"question": "The speed of light in vacuum is approximately:", "options": {"a": "3 × 10^8 m/s", "b": "3 × 10^6 m/s", "c": "3 × 10^10 m/s", "d": "3 × 10^5 m/s"}, "answer": ["a"], "points": 10},
            {"question": "Which phenomenon explains why the sky appears blue?", "options": {"a": "Refraction", "b": "Diffraction", "c": "Rayleigh scattering", "d": "Total internal reflection"}, "answer": ["c"], "points": 15},
            {"question": "What is the formula for kinetic energy?", "options": {"a": "KE = mgh", "b": "KE = 1/2 mv²", "c": "KE = Fd", "d": "KE = qV"}, "answer": ["b"], "points": 10},
            {"question": "Define velocity:", "options": {"a": "Speed in a direction", "b": "Rate of change of position", "c": "Distance traveled", "d": "Both a and b"}, "answer": ["d"], "points": 5},
            {"question": "What is the SI unit of pressure?", "options": {"a": "Bar", "b": "Pascal", "c": "Atmosphere", "d": "Torr"}, "answer": ["b"], "points": 5},
            {"question": "Which law states that energy cannot be created or destroyed?", "options": {"a": "Newton's First Law", "b": "Law of Conservation of Energy", "c": "Hooke's Law", "d": "Ohm's Law"}, "answer": ["b"], "points": 10},
            {"question": "What is the acceleration due to gravity on Earth?", "options": {"a": "9.8 m/s²", "b": "10 m/s²", "c": "8.8 m/s²", "d": "11 m/s²"}, "answer": ["a"], "points": 5},
        ],
        "Chemistry": [
            {"question": "What is the chemical formula for table salt?", "options": {"a": "NaCl", "b": "KCl", "c": "CaCl2", "d": "MgCl2"}, "answer": ["a"], "points": 5},
            {"question": "Which element has the atomic number 6?", "options": {"a": "Oxygen", "b": "Carbon", "c": "Nitrogen", "d": "Boron"}, "answer": ["b"], "points": 5},
            {"question": "What is the pH of a neutral solution?", "options": {"a": "0", "b": "7", "c": "14", "d": "10"}, "answer": ["b"], "points": 10},
            {"question": "Which of the following is an exothermic reaction?", "options": {"a": "Melting ice", "b": "Combustion", "c": "Evaporation", "d": "Dissolution of salt"}, "answer": ["b"], "points": 10},
            {"question": "What is the molecular geometry of methane (CH4)?", "options": {"a": "Linear", "b": "Planar", "c": "Tetrahedral", "d": "Octahedral"}, "answer": ["c"], "points": 15},
            {"question": "What is the atomic number of Oxygen?", "options": {"a": "6", "b": "7", "c": "8", "d": "9"}, "answer": ["c"], "points": 5},
            {"question": "Which is the most electronegative element?", "options": {"a": "Oxygen", "b": "Chlorine", "c": "Fluorine", "d": "Nitrogen"}, "answer": ["c"], "points": 10},
            {"question": "What is the valence of Carbon?", "options": {"a": "2", "b": "3", "c": "4", "d": "5"}, "answer": ["c"], "points": 5},
            {"question": "Define oxidation:", "options": {"a": "Loss of electrons", "b": "Gain of electrons", "c": "Loss of oxygen", "d": "Gain of hydrogen"}, "answer": ["a"], "points": 10},
            {"question": "What is the formula for sulfuric acid?", "options": {"a": "H2SO3", "b": "H2SO4", "c": "HSO4", "d": "H3SO4"}, "answer": ["b"], "points": 5},
        ],
        "Biology": [
            {"question": "What is the powerhouse of the cell?", "options": {"a": "Nucleus", "b": "Mitochondria", "c": "Ribosome", "d": "Golgi apparatus"}, "answer": ["b"], "points": 5},
            {"question": "How many chromosomes do humans have?", "options": {"a": "23", "b": "46", "c": "92", "d": "48"}, "answer": ["b"], "points": 5},
            {"question": "What is the process by which plants make their own food?", "options": {"a": "Respiration", "b": "Photosynthesis", "c": "Fermentation", "d": "Digestion"}, "answer": ["b"], "points": 10},
            {"question": "Which blood type is considered the universal donor?", "options": {"a": "O+", "b": "O-", "c": "AB+", "d": "AB-"}, "answer": ["b"], "points": 10},
            {"question": "What is the primary function of the immune system?", "options": {"a": "Transport oxygen", "b": "Digest food", "c": "Defend against pathogens", "d": "Regulate temperature"}, "answer": ["c"], "points": 15},
            {"question": "What is the basic unit of life?", "options": {"a": "Atom", "b": "Molecule", "c": "Cell", "d": "Tissue"}, "answer": ["c"], "points": 5},
            {"question": "Which organelle is responsible for protein synthesis?", "options": {"a": "Ribosome", "b": "Lysosome", "c": "Peroxisome", "d": "Centriole"}, "answer": ["a"], "points": 10},
            {"question": "What is the function of hemoglobin?", "options": {"a": "Transport oxygen", "b": "Fight infections", "c": "Digest food", "d": "Produce energy"}, "answer": ["a"], "points": 5},
            {"question": "Define photosynthesis:", "options": {"a": "Breaking down glucose", "b": "Converting light to chemical energy", "c": "Cellular respiration", "d": "Protein synthesis"}, "answer": ["b"], "points": 10},
            {"question": "What is the pH inside the human stomach?", "options": {"a": "1-2", "b": "3-4", "c": "5-6", "d": "7-8"}, "answer": ["a"], "points": 5},
        ]
    },
    "Mathematics": {
        "Algebra": [
            {"question": "What is the solution to 2x + 5 = 13?", "options": {"a": "x = 4", "b": "x = 9", "c": "x = 3", "d": "x = 8"}, "answer": ["a"], "points": 5},
            {"question": "Expand (a + b)²", "options": {"a": "a² + b²", "b": "a² + 2ab + b²", "c": "a² - 2ab + b²", "d": "a + 2ab + b"}, "answer": ["b"], "points": 10},
            {"question": "What is the quadratic formula?", "options": {"a": "x = -b ± √(b² - 4ac) / 2a", "b": "x = b ± √(b² - 4ac) / 2a", "c": "x = -b ± √(b² + 4ac) / 2a", "d": "x = b ± √(b² + 4ac) / 2a"}, "answer": ["a"], "points": 15},
            {"question": "Solve: 3x - 7 = 2", "options": {"a": "x = 3", "b": "x = 2", "c": "x = 1", "d": "x = 4"}, "answer": ["a"], "points": 5},
            {"question": "What is the value of x in: x/2 = 5?", "options": {"a": "5", "b": "10", "c": "2.5", "d": "7"}, "answer": ["b"], "points": 5},
            {"question": "Factorize: x² - 5x + 6", "options": {"a": "(x-2)(x-3)", "b": "(x+2)(x+3)", "c": "(x-1)(x-6)", "d": "(x+1)(x+6)"}, "answer": ["a"], "points": 10},
            {"question": "What is the slope of the line y = 2x + 3?", "options": {"a": "2", "b": "3", "c": "-2", "d": "-3"}, "answer": ["a"], "points": 10},
            {"question": "Solve: 5x = 25", "options": {"a": "x = 5", "b": "x = 20", "c": "x = 30", "d": "x = 125"}, "answer": ["a"], "points": 5},
            {"question": "What is the value of 2³?", "options": {"a": "6", "b": "8", "c": "9", "d": "12"}, "answer": ["b"], "points": 5},
            {"question": "Simplify: (x²y³)/(xy²)", "options": {"a": "xy", "b": "x²y", "c": "xy²", "d": "x³y"}, "answer": ["a"], "points": 10},
        ],
        "Geometry": [
            {"question": "What is the sum of angles in a triangle?", "options": {"a": "90°", "b": "180°", "c": "270°", "d": "360°"}, "answer": ["b"], "points": 5},
            {"question": "What is the area of a circle with radius r?", "options": {"a": "πr", "b": "2πr", "c": "πr²", "d": "2πr²"}, "answer": ["c"], "points": 10},
            {"question": "What is the circumference of a circle with radius r?", "options": {"a": "πr", "b": "2πr", "c": "πr²", "d": "πr/2"}, "answer": ["b"], "points": 10},
            {"question": "What is the area of a rectangle with length l and width w?", "options": {"a": "l + w", "b": "2(l + w)", "c": "l × w", "d": "l² + w²"}, "answer": ["c"], "points": 5},
            {"question": "What is the Pythagorean theorem?", "options": {"a": "a + b = c", "b": "a² + b² = c²", "c": "a² - b² = c²", "d": "ab = c²"}, "answer": ["b"], "points": 15},
            {"question": "What is the area of a triangle?", "options": {"a": "base × height", "b": "1/2 × base × height", "c": "base + height", "d": "2 × base × height"}, "answer": ["b"], "points": 5},
            {"question": "How many sides does a hexagon have?", "options": {"a": "4", "b": "5", "c": "6", "d": "8"}, "answer": ["c"], "points": 5},
            {"question": "What is the volume of a cube with side a?", "options": {"a": "a", "b": "a²", "c": "a³", "d": "4a²"}, "answer": ["c"], "points": 10},
            {"question": "What is the perimeter of a square with side s?", "options": {"a": "s", "b": "2s", "c": "4s", "d": "s²"}, "answer": ["c"], "points": 5},
            {"question": "What is the sum of angles in a quadrilateral?", "options": {"a": "180°", "b": "270°", "c": "360°", "d": "450°"}, "answer": ["c"], "points": 5},
        ]
    },
    "History": {
        "World War II": [
            {"question": "In which year did World War II end?", "options": {"a": "1943", "b": "1944", "c": "1945", "d": "1946"}, "answer": ["c"], "points": 5},
            {"question": "Who was the first President of the United States?", "options": {"a": "Thomas Jefferson", "b": "George Washington", "c": "John Adams", "d": "Benjamin Franklin"}, "answer": ["b"], "points": 5},
            {"question": "Which country was the primary aggressor in World War II?", "options": {"a": "Italy", "b": "Japan", "c": "Germany", "d": "Soviet Union"}, "answer": ["c"], "points": 10},
            {"question": "In which year did World War II begin?", "options": {"a": "1937", "b": "1938", "c": "1939", "d": "1940"}, "answer": ["c"], "points": 5},
            {"question": "Who was the leader of Nazi Germany?", "options": {"a": "Benito Mussolini", "b": "Adolf Hitler", "c": "Francisco Franco", "d": "Hideki Tojo"}, "answer": ["b"], "points": 10},
            {"question": "Which event triggered the United States entry into World War II?", "options": {"a": "Invasion of Poland", "b": "Pearl Harbor attack", "c": "Battle of Britain", "d": "Fall of France"}, "answer": ["b"], "points": 10},
            {"question": "What was the Holocaust?", "options": {"a": "A battle", "b": "Systematic genocide of Jews", "c": "A treaty", "d": "A peace conference"}, "answer": ["b"], "points": 15},
            {"question": "Which country was divided after World War II?", "options": {"a": "France", "b": "Italy", "c": "Germany", "d": "Japan"}, "answer": ["c"], "points": 10},
            {"question": "Who was the Prime Minister of Britain during World War II?", "options": {"a": "Neville Chamberlain", "b": "Winston Churchill", "c": "Clement Attlee", "d": "Anthony Eden"}, "answer": ["b"], "points": 5},
            {"question": "What was the D-Day invasion?", "options": {"a": "Invasion of Poland", "b": "Invasion of France", "c": "Invasion of Russia", "d": "Invasion of Japan"}, "answer": ["b"], "points": 10},
        ],
        "Ancient History": [
            {"question": "Which ancient wonder is still standing today?", "options": {"a": "Colossus of Rhodes", "b": "Great Pyramid of Giza", "c": "Hanging Gardens of Babylon", "d": "Lighthouse of Alexandria"}, "answer": ["b"], "points": 10},
            {"question": "In which country were the ancient pyramids built?", "options": {"a": "Greece", "b": "Mexico", "c": "Egypt", "d": "Peru"}, "answer": ["c"], "points": 5},
            {"question": "Who was the first Roman Emperor?", "options": {"a": "Julius Caesar", "b": "Augustus", "c": "Nero", "d": "Caligula"}, "answer": ["b"], "points": 10},
            {"question": "What was the capital of the Roman Empire?", "options": {"a": "Athens", "b": "Rome", "c": "Constantinople", "d": "Alexandria"}, "answer": ["b"], "points": 5},
            {"question": "In which century did the Roman Empire fall?", "options": {"a": "3rd century", "b": "4th century", "c": "5th century", "d": "6th century"}, "answer": ["c"], "points": 10},
            {"question": "Who was Cleopatra?", "options": {"a": "Greek philosopher", "b": "Egyptian queen", "c": "Roman general", "d": "Persian king"}, "answer": ["b"], "points": 5},
            {"question": "What was the Great Wall of China built for?", "options": {"a": "Trade", "b": "Defense", "c": "Religion", "d": "Entertainment"}, "answer": ["b"], "points": 10},
            {"question": "In which country was the Colosseum built?", "options": {"a": "Greece", "b": "Egypt", "c": "Italy", "d": "Spain"}, "answer": ["c"], "points": 5},
            {"question": "What was the Silk Road?", "options": {"a": "A river", "b": "A mountain range", "c": "A trade route", "d": "A city"}, "answer": ["c"], "points": 10},
            {"question": "Who was Socrates?", "options": {"a": "Greek philosopher", "b": "Roman general", "c": "Egyptian pharaoh", "d": "Persian king"}, "answer": ["a"], "points": 5},
        ]
    }
}



def generate_quiz_with_openai(category, subcategory, num_questions, difficulty, collaboration_mode):
    """Generate quiz using OpenAI API directly"""
    # Check if API key is valid (should start with sk-)
    if not OPENAI_API_KEY or OPENAI_API_KEY == "your-openai-api-key-here":
        logger.warning("OpenAI API key not configured")
        return None
    
    difficulty_guidelines = {
        'easy': 'Basic definitions & fundamental understanding',
        'medium': 'Concept application & moderate reasoning',
        'hard': 'Multi-concept integration, analysis, tricky logic'
    }
    
    points_map = {'easy': 5, 'medium': 10, 'hard': 15}
    default_points = points_map.get(difficulty, 10)
    
    collaboration_text = ""
    if collaboration_mode == 'collaborative':
        collaboration_text = """
- Create a balanced mix of conceptual and discussion-based questions.
- Include at least 20% analytical or scenario-based questions.
- Encourage problem-solving and deeper thinking.
"""

    prompt = f"""Generate a high-quality quiz using the following inputs:

Category: {category}
Subcategory: {subcategory}
Difficulty Level: {difficulty} ({difficulty_guidelines.get(difficulty, 'Medium level')})
Number of Questions: {num_questions}
Question Type: MCQ Multi-answer
Collaboration Mode: {collaboration_mode}

{collaboration_text}
Difficulty Guidelines:
- Easy: Basic definitions & fundamental understanding
- Medium: Concept application & moderate reasoning
- Hard: Multi-concept integration, analysis, tricky logic

Rules:
1. Questions must be unique and non-repetitive.
2. Avoid copying textbook definitions.
3. Avoid ambiguous wording.
4. Ensure academic correctness.
5. Ensure semantic variation.
6. For MCQs:
   - Minimum 4 options.
   - Clearly define correct_answers array.
   - Support multi-answer questions.
7. Assign points: Easy: 5 points, Medium: 10 points, Hard: 15 points
8. Do NOT include explanations unless requested.

Output ONLY in valid JSON format:
{{
  "quiz_title": "{category} - {subcategory} Quiz",
  "category": "{category}",
  "subcategory": "{subcategory}",
  "difficulty": "{difficulty}",
  "collaboration_mode": "{collaboration_mode}",
  "total_questions": {num_questions},
  "questions": [
    {{
      "id": 1,
      "question": "Question text here",
      "type": "MCQ",
      "options": {{"a": "Option A", "b": "Option B", "c": "Option C", "d": "Option D"}},
      "answer": ["a"],
      "points": {default_points}
    }}
  ]
}}

IMPORTANT: Return ONLY the JSON object, no additional text or markdown formatting.
"""

    try:
        logger.info(f"Calling OpenAI API for {category} - {subcategory}")
        response = requests.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {OPENAI_API_KEY}"
            },
            json={
                "model": "gpt-3.5-turbo",
                "messages": [
                    {"role": "system", "content": "You are a quiz generation assistant. Return only valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                "temperature": 0.7
            },
            timeout=30
        )
        
        logger.info(f"OpenAI API response status: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            content = result.get("choices", [{}])[0].get("message", {}).get("content", "")
            content = re.sub(r"```json|```", "", content).strip()
            parsed = json.loads(content)
            logger.info(f"Successfully generated {len(parsed.get('questions', []))} questions")
            return parsed
        else:
            logger.error(f"OpenAI API error: {response.status_code} - {response.text}")
            return None
    except Exception as e:
        logger.error(f"Error calling OpenAI API: {str(e)}")
        return None


@router.post("/generate", response_model=schemas.QuizResponse)
def generate_quiz(
    quiz_data: schemas.QuizGenerateRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_optional_user)
):
    """
    Generate a new quiz using AI with enhanced prompt
    """
    global generated_questions_history

    # Determine difficulty level (default to medium if not provided)
    difficulty = getattr(quiz_data, 'difficulty', 'medium').lower()
    collaboration_mode = getattr(quiz_data, 'collaboration_mode', 'individual')
    
    # Difficulty guidelines
    difficulty_guidelines = {
        'easy': 'Basic definitions & fundamental understanding',
        'medium': 'Concept application & moderate reasoning',
        'hard': 'Multi-concept integration, analysis, tricky logic'
    }
    
    # Points assignment
    points_map = {'easy': 5, 'medium': 10, 'hard': 15}
    default_points = points_map.get(difficulty, 10)

    # Build enhanced prompt
    prompt = f"""Generate a high-quality quiz using the following inputs:

Category: {quiz_data.category}
Subcategory: {quiz_data.subcategory}
Difficulty Level: {difficulty} ({difficulty_guidelines.get(difficulty, 'Medium level')})
Number of Questions: {quiz_data.num_questions}
Question Type: MCQ Multi-answer
Collaboration Mode: {collaboration_mode}

{"If Collaboration Mode is 'Collaborative':" if collaboration_mode.lower() == 'collaborative' else ""}
{"- Create a balanced mix of conceptual and discussion-based questions." if collaboration_mode.lower() == 'collaborative' else ""}
{"- Include at least 20% analytical or scenario-based questions." if collaboration_mode.lower() == 'collaborative' else ""}
{"- Encourage problem-solving and deeper thinking." if collaboration_mode.lower() == 'collaborative' else ""}

Difficulty Guidelines:
- Easy → Basic definitions & fundamental understanding.
- Medium → Concept application & moderate reasoning.
- Hard → Multi-concept integration, analysis, tricky logic.

Rules:
1. Questions must be unique and non-repetitive.
2. Avoid copying textbook definitions.
3. Avoid ambiguous wording.
4. Ensure academic correctness.
5. Ensure semantic variation.
6. For MCQs:
   - Minimum 4 options.
   - Clearly define correct_answers array.
   - Support multi-answer questions.
7. Assign points: Easy → 5 points, Medium → 10 points, Hard → 15 points
8. Do NOT include explanations unless requested.

Output ONLY in valid JSON format:
{{
  "quiz_title": "{quiz_data.category} - {quiz_data.subcategory} Quiz",
  "category": "{quiz_data.category}",
  "subcategory": "{quiz_data.subcategory}",
  "difficulty": "{difficulty}",
  "collaboration_mode": "{collaboration_mode}",
  "total_questions": {quiz_data.num_questions},
  "questions": [
    {{
      "id": 1,
      "question": "Question text here",
      "type": "MCQ",
      "options": {{"a": "Option A", "b": "Option B", "c": "Option C", "d": "Option D"}},
      "answer": ["a"],
      "points": {default_points}
    }}
  ]
}}

IMPORTANT: Return ONLY the JSON object, no additional text or markdown formatting.
"""

    unique_questions = []
    current_quiz_set = set()
    attempts = 0
    max_attempts = 5
    quiz_metadata = {}

    # Try to generate with OpenAI
    quiz_response = None
    if OPENAI_API_KEY != "your-openai-api-key-here":
        quiz_response = generate_quiz_with_openai(
            quiz_data.category,
            quiz_data.subcategory,
            quiz_data.num_questions,
            difficulty,
            collaboration_mode
        )
    
    # Fallback: generate sample questions if OpenAI fails or API key not set
    if not quiz_response:
        logger.info(f"Using fallback questions for {quiz_data.category} - {quiz_data.subcategory}")
        
        # Get questions from database
        category_questions = SAMPLE_QUESTIONS_DB.get(quiz_data.category, {}).get(quiz_data.subcategory, [])
        
        if not category_questions:
            # If category/subcategory not found, create generic questions
            logger.warning(f"No questions found for {quiz_data.category} - {quiz_data.subcategory}, using generic questions")
            category_questions = [
                {
                    "question": f"What is the definition of {quiz_data.subcategory}?",
                    "options": {"a": "Definition A", "b": "Definition B", "c": "Definition C", "d": "Definition D"},
                    "answer": ["a"],
                    "points": 5
                },
                {
                    "question": f"Which of the following is related to {quiz_data.subcategory}?",
                    "options": {"a": "Option A", "b": "Option B", "c": "Option C", "d": "Option D"},
                    "answer": ["a"],
                    "points": 10
                }
            ]
        
        # Select exactly the requested number of questions
        # Shuffle and select to get variety
        import random
        selected_questions = []
        
        # If we have enough questions, select the requested number
        if len(category_questions) >= quiz_data.num_questions:
            selected_questions = random.sample(category_questions, quiz_data.num_questions)
        else:
            # If not enough questions, use all and repeat if necessary
            selected_questions = category_questions.copy()
            while len(selected_questions) < quiz_data.num_questions:
                # Add more questions by cycling through the list
                remaining_needed = quiz_data.num_questions - len(selected_questions)
                selected_questions.extend(random.sample(category_questions, min(remaining_needed, len(category_questions))))
        
        # Ensure we have exactly the requested number
        selected_questions = selected_questions[:quiz_data.num_questions]
        
        quiz_response = {
            "quiz_title": f"{quiz_data.category} - {quiz_data.subcategory} Quiz",
            "category": quiz_data.category,
            "subcategory": quiz_data.subcategory,
            "difficulty": difficulty,
            "collaboration_mode": collaboration_mode,
            "total_questions": len(selected_questions),
            "questions": selected_questions
        }

    # Extract metadata
    quiz_metadata = {
        'quiz_title': quiz_response.get('quiz_title', f"{quiz_data.category} - {quiz_data.subcategory} Quiz"),
        'difficulty': quiz_response.get('difficulty', difficulty),
        'collaboration_mode': quiz_response.get('collaboration_mode', collaboration_mode)
    }
    
    # Extract questions
    questions = quiz_response.get('questions', [])
    
    # Format questions with proper IDs
    unique_questions = []
    for idx, q in enumerate(questions):
        formatted_q = {
            "id": idx + 1,
            "question": q.get("question", ""),
            "type": q.get("type", "MCQ"),
            "options": q.get("options", {}),
            "answer": q.get("answer", q.get("correct_answers", [])),
            "points": q.get("points", 10)
        }
        unique_questions.append(formatted_q)
    
    # Ensure we have exactly the requested number of questions
    unique_questions = unique_questions[:quiz_data.num_questions]
    logger.info(f"Generated quiz with {len(unique_questions)} questions (requested: {quiz_data.num_questions})")

    # Save quiz to database with metadata
    quiz = models.Quiz(
        category=quiz_data.category,
        subcategory=quiz_data.subcategory,
        num_questions=len(unique_questions),
        questions=unique_questions,
        collaboration_mode=collaboration_mode,
        created_by=current_user.id if current_user else None
    )
    db.add(quiz)
    db.commit()
    db.refresh(quiz)

    share_code = f"quiz_{quiz.id}_{current_user.id}" if (collaboration_mode == 'collaborative' and current_user) else None

    return {
        "id": quiz.id,
        "category": quiz.category,
        "subcategory": quiz.subcategory,
        "num_questions": quiz.num_questions,
        "questions": quiz.questions,
        "created_at": quiz.created_at,
        "quiz_title": quiz_metadata.get('quiz_title', f"{quiz.category} - {quiz.subcategory} Quiz"),
        "difficulty": quiz_metadata.get('difficulty', difficulty),
        "collaboration_mode": quiz_metadata.get('collaboration_mode', collaboration_mode),
        "share_code": share_code
    }


@router.post("/take", response_model=schemas.QuizAttemptResponse)
def take_quiz(
    attempt_data: schemas.QuizAttemptRequest,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Submit quiz answers and get score
    """
    # Get quiz from database
    quiz = db.query(models.Quiz).filter(models.Quiz.id == attempt_data.quiz_id).first()
    
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )

    questions = quiz.questions
    results = []
    score = 0

    for i, q in enumerate(questions):
        # Handle different answer formats
        user_keys = attempt_data.answers.get(str(i), [])
        if isinstance(user_keys, str):
            user_keys = [user_keys]
        
        correct_keys = q["answer"]
        if isinstance(correct_keys, str):
            correct_keys = [correct_keys]

        if user_keys:
            user_answer = ", ".join(
                [f"{key} - {q['options'][key]}" for key in user_keys if key in q["options"]]
            )
        else:
            user_answer = "Not Answered"

        correct_answer = ", ".join(
            [f"{key} - {q['options'][key]}" for key in correct_keys]
        )

        is_correct = set(user_keys) == set(correct_keys)

        if is_correct:
            score += 1

        results.append({
            "question": q["question"],
            "user_answer": user_answer,
            "correct_answer": correct_answer,
            "is_correct": is_correct
        })

    # Calculate percentage
    percentage = round((score / len(questions)) * 100, 2)

    # Save quiz attempt to database
    quiz_attempt = models.QuizAttempt(
        user_id=current_user.id,
        quiz_id=attempt_data.quiz_id,
        score=score,
        total_questions=len(questions),
        answers={str(i): attempt_data.answers.get(str(i), []) for i in range(len(questions))}
    )
    db.add(quiz_attempt)
    db.commit()
    db.refresh(quiz_attempt)

    # Update leaderboard
    from app.routers.leaderboard import update_leaderboard
    update_leaderboard(
        user_id=current_user.id,
        user_name=f"{current_user.first_name} {current_user.last_name}",
        score=score,
        total_questions=len(questions),
        db=db
    )

    return {
        "score": score,
        "total": len(questions),
        "percentage": percentage,
        "results": results
    }


@router.get("/history", response_model=List[schemas.QuizResponse])
def get_quiz_history(
    db: Session = Depends(get_db)
):
    """
    Get all generated quizzes
    """
    quizzes = db.query(models.Quiz).order_by(models.Quiz.created_at.desc()).all()
    return [
        {
            "id": q.id,
            "category": q.category,
            "subcategory": q.subcategory,
            "num_questions": q.num_questions,
            "questions": q.questions,
            "created_at": q.created_at
        }
        for q in quizzes
    ]


@router.get("/{quiz_id}", response_model=schemas.QuizResponse)
def get_quiz(
    quiz_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific quiz by ID
    """
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    return {
        "id": quiz.id,
        "category": quiz.category,
        "subcategory": quiz.subcategory,
        "num_questions": quiz.num_questions,
        "questions": quiz.questions,
        "created_at": quiz.created_at
    }
