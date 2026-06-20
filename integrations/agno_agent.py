"""Benchmark an Agno agent on Atlas Agent Arena.

Run:
    pip install -r requirements.txt agno openai
    export OPENAI_API_KEY=...
    python agno_agent.py                # serves http://localhost:4702/act
    # POST /api/agent/run { "agentUrl": "http://localhost:4702/act", "agentLabel": "Agno agent" }
"""
import os

import uvicorn
from agno.agent import Agent
from agno.models.openai import OpenAIChat
from fastapi import FastAPI, Request

from _protocol import build_system_prompt, history_turns, parse_action

app = FastAPI()


@app.post("/act")
async def act(req: Request):
    ctx = await req.json()
    prompt = build_system_prompt(ctx["goal"], ctx["tools"]) + "\n"
    for role, content in history_turns(ctx.get("history", [])):
        prompt += f"\n{role.upper()}: {content}"
    prompt += "\n\nReply with ONE JSON action."

    agent = Agent(model=OpenAIChat(id=os.getenv("AGENT_MODEL", "gpt-4o-mini")), markdown=False)
    resp = agent.run(prompt)
    content = getattr(resp, "content", None) or str(resp)
    return {"action": parse_action(content)}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "4702")))
