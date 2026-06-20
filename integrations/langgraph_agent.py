"""Benchmark a LangGraph agent on Atlas Agent Arena.

A minimal StateGraph with a single `decide` node that emits the next action. Atlas
owns the outer loop and tool execution; your graph decides each step. Extend the
graph with your own planner/critic nodes — the contract is just the returned action.

Run:
    pip install -r requirements.txt langgraph langchain-openai
    export OPENAI_API_KEY=...
    python langgraph_agent.py           # serves http://localhost:4701/act
    # POST /api/agent/run { "agentUrl": "http://localhost:4701/act", "agentLabel": "LangGraph agent" }
"""
import os
from typing import TypedDict

import uvicorn
from fastapi import FastAPI, Request
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI
from langgraph.graph import END, StateGraph

from _protocol import build_system_prompt, history_turns, parse_action

llm = ChatOpenAI(model=os.getenv("AGENT_MODEL", "gpt-4o-mini"), temperature=0)


class State(TypedDict):
    ctx: dict
    action: dict


def decide(state: State) -> State:
    ctx = state["ctx"]
    messages = [
        SystemMessage(build_system_prompt(ctx["goal"], ctx["tools"])),
        HumanMessage("Reply with ONE JSON action."),
    ]
    for role, content in history_turns(ctx.get("history", [])):
        messages.append(AIMessage(content) if role == "assistant" else HumanMessage(content))
    return {"ctx": ctx, "action": parse_action(llm.invoke(messages).content)}


_g = StateGraph(State)
_g.add_node("decide", decide)
_g.set_entry_point("decide")
_g.add_edge("decide", END)
graph = _g.compile()

app = FastAPI()


@app.post("/act")
async def act(req: Request):
    ctx = await req.json()
    out = graph.invoke({"ctx": ctx, "action": {}})
    return {"action": out["action"]}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "4701")))
