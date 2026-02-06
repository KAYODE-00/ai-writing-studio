from agent import run_agent

questions = [
    "Where is my order 1005?",
    "Can you check order 1006?",
    "Where is my order 9999?"
]

for question in questions:
    print("\nCustomer:", question)
    print("Assistant:", run_agent(question))