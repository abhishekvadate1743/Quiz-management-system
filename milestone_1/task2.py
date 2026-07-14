from flask import Flask, render_template_string, request, session
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage
from dotenv import load_dotenv
import os
import json
import re

load_dotenv()

app = Flask(__name__)
app.secret_key = os.urandom(24)

# Initialize LLM
# llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.7)
llm = ChatOpenAI(
    model="gpt-3.5-turbo",
    temperature=0.7
)

# ---------------- HOME PAGE ----------------

HOME_PAGE = """
<!DOCTYPE html>
<html>
<head>
    <title>Intelligent Quiz System</title>
</head>
<body>
    <h2>AI-Based Quiz Generator</h2>
    <form method="POST" action="/generate">
        Number of Questions:
        <input type="number" name="num_questions" min="1" max="50" value="5">
        <br><br>
        <button type="submit">Generate Quiz</button>
    </form>
</body>
</html>
"""

# ---------------- QUIZ PAGE ----------------

QUIZ_PAGE = """
<!DOCTYPE html>
<html>
<head>
    <title>Quiz</title>
</head>
<body>
    <h2>Generated Quiz</h2>

    {% if error %}
        <p style="color:red;">{{ error }}</p>
    {% endif %}

    <form method="POST" action="/submit">
        {% for q in questions %}
            <p><b>Q{{ loop.index }}. {{ q.question }}</b></p>

            <input type="radio" name="q{{ loop.index0 }}" value="a"> {{ q.options.a }}<br>
            <input type="radio" name="q{{ loop.index0 }}" value="b"> {{ q.options.b }}<br>
            <input type="radio" name="q{{ loop.index0 }}" value="c"> {{ q.options.c }}<br>
            <input type="radio" name="q{{ loop.index0 }}" value="d"> {{ q.options.d }}<br><br>
        {% endfor %}

        <button type="submit">Submit Quiz</button>
    </form>
</body>
</html>
"""

# ---------------- RESULT PAGE ----------------

RESULT_PAGE = """
<!DOCTYPE html>
<html>
<head>
    <title>Result</title>
</head>
<body>
    <h2>Your Score: {{ score }}/{{ total }}</h2>
    <a href="/">Generate New Quiz</a>
</body>
</html>
"""

# ---------------- ROUTES ----------------

@app.route("/")
def home():
    return render_template_string(HOME_PAGE)


@app.route("/generate", methods=["POST"])
def generate():
    num_questions = int(request.form.get("num_questions", 5))
    num_questions = max(1, min(50, num_questions))

    prompt = f"""
Generate exactly {num_questions} academic multiple-choice questions
of medium difficulty covering science, math, history, geography, literature, technology.

Each question must have exactly 4 options: a, b, c, d.

Return ONLY valid JSON array like:

[
  {{
    "question": "Question text?",
    "options": {{
        "a": "Option A",
        "b": "Option B",
        "c": "Option C",
        "d": "Option D"
    }},
    "answer": "a"
  }}
]

Rules:
- answer must be one of: a, b, c, d
- Do NOT wrap JSON in markdown
- No extra explanation
"""

    try:
        response = llm.invoke([HumanMessage(content=prompt)])
        content = response.content.strip()

        # Remove markdown code fences if present
        content = re.sub(r"```json", "", content)
        content = re.sub(r"```", "", content)

        questions = json.loads(content)
        session["questions"] = questions

        return render_template_string(QUIZ_PAGE, questions=questions, error=None)

    except json.JSONDecodeError:
        return render_template_string(QUIZ_PAGE, questions=[], error="Failed to parse AI response.")

    except Exception as e:
        return render_template_string(QUIZ_PAGE, questions=[], error=str(e))


@app.route("/submit", methods=["POST"])
def submit():
    questions = session.get("questions", [])
    score = 0

    for i, q in enumerate(questions):
        user_answer = request.form.get(f"q{i}")
        if user_answer == q["answer"]:
            score += 1

    return render_template_string(RESULT_PAGE, score=score, total=len(questions))


if __name__ == "__main__":
    app.run(debug=True)