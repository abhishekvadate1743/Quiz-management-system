from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage
from dotenv import load_dotenv

load_dotenv()  # Loads variables from .env

# Initialize langchain Chat Model 
llm = ChatOpenAI(
    model="gpt-3.5-turbo",  # You can change model if needed
    temperature=0.7
)

# Send a message
response = llm.invoke([HumanMessage(content="what is use of langchain ?")])

# Print response
print(response.content)