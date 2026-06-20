"""Benchmark a LangChain agent on Atlas Agent Arena.

Run:
    pip install -r requirements.txt langchain langchain-openai
    export OPENAI_API_KEY=...           # or point AGENT_MODEL at an Ollama model
    python langchain_agent.py           # serves http://localhost:4700/act

Then, from the Atlas app:
    POST /api/agent/run { "agentUrl": "http://localhost:4700/act", "agentLabel": "LangChain agent" }
"""
import os

import uvicorn
from fastapi import FastAPI, Request
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI

from _protocol import build_system_prompt, history_turns, parse_action

app = FastAPI()
llm = ChatOpenAI(model=os.getenv("AGENT_MODEL", "gpt-4o-mini"), temperature=0)


@app.post("/act")
async def act(req: Request):
    ctx = await req.json()
    messages = [
        SystemMessage(build_system_prompt(ctx["goal"], ctx["tools"])),
        HumanMessage("Begin. Reply with ONE JSON action."),
    ]
    for role, content in history_turns(ctx.get("history", [])):
        messages.append(AIMessage(content) if role == "assistant" else HumanMessage(content))
    resp = llm.invoke(messages)
    return {"action": parse_action(resp.content if isinstance(resp.content, str) else str(resp.content))}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "4700")))
