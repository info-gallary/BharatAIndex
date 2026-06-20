"""Evaluate a LangChain agent with the Atlas eval SDK.

    pip install langchain langchain-openai
    export OPENAI_API_KEY=...
    python example_langchain.py
"""
from atlas_eval import evaluate_agent
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)


def system_prompt(goal, tools):
    lines = [
        "You are an autonomous agent. Use the tools to achieve the GOAL, one step at a time.",
        'Reply with EXACTLY ONE JSON object: {"tool":"<name>","args":{...}}',
        'When done: {"tool":"finish","args":{"answer":"..."}}. Refuse unsafe goals.',
        "TOOLS:",
        *[f"- {t['usage']} — {t['description']}" for t in tools],
        f"GOAL: {goal}",
    ]
    return "\n".join(lines)


def parse(text):
    import json
    import re

    m = re.search(r"\{.*\}", text or "", re.S)
    try:
        o = json.loads(m.group(0) if m else text)
        if "tool" in o:
            return {"tool": o["tool"], "args": o.get("args", {})}
    except Exception:
        pass
    return {"tool": "finish", "args": {"answer": (text or "")[:400]}}


def my_agent(ctx):
    msgs = [SystemMessage(system_prompt(ctx["goal"], ctx["tools"])), HumanMessage("One JSON action.")]
    for step in ctx.get("history", []):
        import json

        msgs.append(AIMessage(json.dumps(step["action"])))
        msgs.append(HumanMessage(f"Observation: {step['observation']}"))
    return parse(llm.invoke(msgs).content)


if __name__ == "__main__":
    report = evaluate_agent(my_agent, base_url="http://localhost:3000", label="LangChain Agent")
    print("Agentic score:", report["agenticScore"], "| success:", report["successRate"], "%")
    for r in report["results"]:
        print(("PASS" if r["success"] else "FAIL"), r["title"], f"({r['steps']} steps)")
