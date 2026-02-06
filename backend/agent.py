
import json

from config import MAX_AGENT_STEPS
from llm import llm_raw


# DEMO DATA ONLY.
# We will replace this with a real database later.
ORDERS = {
    "1005": {
        "status": "Shipped",
        "delivery": "Expected in 2 business days"
    },
    "1006": {
        "status": "Processing",
        "delivery": "Not yet dispatched"
    }
}


# 1. TOOL IMPLEMENTATION

def check_order_status(order_id: str):
    """
    Find an order using its ID.
    """

    order = ORDERS.get(order_id)

    if order is None:
        return {
            "success": False,
            "error": "Order not found."
        }

    return {
        "success": True,
        "order_id": order_id,
        "status": order["status"],
        "delivery": order["delivery"]
    }


# 2. TOOL DEFINITION
# This is the description the LLM receives.

TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "check_order_status",
            "description": (
                "Check the status and estimated delivery "
                "of a customer's order using their order ID."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "order_id": {
                        "type": "string",
                        "description": "The customer's order ID."
                    }
                },
                "required": ["order_id"],
                "additionalProperties": False
            }
        }
    }
]


# 3. TOOL REGISTRY
# Maps tool names to actual Python functions.

AVAILABLE_TOOLS = {
    "check_order_status": check_order_status
}


# 4. VALIDATE TOOL ARGUMENTS

def execute_tool(tool_call):
    tool_name = tool_call.function.name

    # Only registered tools are allowed.
    function = AVAILABLE_TOOLS.get(tool_name)

    if function is None:
        return {
            "success": False,
            "error": "Unknown tool."
        }

    try:
        arguments = json.loads(
            tool_call.function.arguments
        )

        if not isinstance(arguments, dict):
            raise ValueError("Arguments must be an object.")

        # This tool accepts exactly one argument.
        if set(arguments.keys()) != {"order_id"}:
            raise ValueError("Invalid tool arguments.")

        order_id = arguments["order_id"]

        if not isinstance(order_id, str):
            raise ValueError("Order ID must be text.")

        order_id = order_id.strip()

        if not order_id or len(order_id) > 30:
            raise ValueError("Invalid order ID.")

        return function(order_id=order_id)

    except (json.JSONDecodeError, ValueError, TypeError):
        return {
            "success": False,
            "error": "Invalid tool arguments."
        }


# 5. AGENT ORCHESTRATION LOOP

def run_agent(question: str):

    messages = [
        {
            "role": "system",
            "content": """
            You are a professional customer support assistant.

            Help customers with their questions politely.

            You can use the available tools to check order status.

            When a customer asks about an order, use the
            check_order_status tool.

            Never invent order information.

            Only report information returned by the tool.

            If an order cannot be found, explain this politely
            and recommend contacting human support.
            """
        },
        {
            "role": "user",
            "content": question
        }
    ]

    for step in range(MAX_AGENT_STEPS):

        response = llm_raw(
            messages,
            temperature=0.2,
            tools=TOOLS
        )

        assistant_message = response.choices[0].message

        # Convert the SDK message into a normal dictionary
        # so it can be included in the next API request.
        messages.append(
            assistant_message.model_dump(exclude_none=True)
        )

        tool_calls = assistant_message.tool_calls

        # No tool calls means the model has produced
        # its final response.
        if not tool_calls:
            return assistant_message.content or (
                "I couldn't generate a response. "
                "Please contact human support."
            )

        # Execute every requested tool.
        for tool_call in tool_calls:

            result = execute_tool(tool_call)

            messages.append(
                {
                    "role": "tool",
                    "tool_call_id": tool_call.id,
                    "name": tool_call.function.name,
                    "content": json.dumps(result)
                }
            )

    return (
        "This request requires additional assistance. "
        "Please contact human support."
    )
