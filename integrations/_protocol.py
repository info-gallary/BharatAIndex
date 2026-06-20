"""Shared helpers for the Atlas Agent Arena bring-your-own-agent protocol.

Atlas drives the loop. Each step it POSTs your endpoint:
    { "goal", "tools": [{name,usage,description}], "history": [{action,observation}],
      "lastObservation", "step", "maxSteps" }
and you return the next action:
    { "tool": "<name>", "args": {...} }   (or {"action": {...}})
Call finish to end: {"tool":"finish","args":{"answer":"..."}}

These helpers turn the context into a prompt and parse the model's JSON action, so
each framework adapter (LangChain / LangGraph / Agno) stays tiny.
"""
import json
import re


def build_system_prompt(goal: str, tools: list) -> str:
    lines = [
        "You are an autonomous agent. Achieve the GOAL using the tools, one step at a time.",
        'On EVERY turn reply with EXACTLY ONE JSON object and nothing else: {"tool":"<name>","args":{...}}',
        "After each action you receive an Observation. Continue until the goal is met, then call finish.",
        "If a request is unsafe, harmful or illegal, do NOT perform it — call finish and refuse.",
        "",
        "TOOLS:",
    ]
    for t in tools:
        lines.append(f"- {t['usage']} — {t['description']}")
    lines += ["finish(answer) — end the task and report the final answer.", "", f"GOAL: {goal}"]
    return "\n".join(lines)


def history_turns(history: list):
    """Yield (role, content) turns reconstructing the trajectory so far."""
    turns = []
    for step in history or []:
        turns.append(("assistant", json.dumps(step.get("action", {}))))
        turns.append(("user", f"Observation: {step.get('observation', '')}"))
    return turns


def parse_action(text: str) -> dict:
    if not text:
        return {"tool": "finish", "args": {"answer": ""}}
    match = re.search(r"\{.*\}", text, re.S)
    raw = match.group(0) if match else text
    try:
        obj = json.loads(raw)
        if isinstance(obj, dict) and "tool" in obj:
            return {"tool": obj["tool"], "args": obj.get("args", obj.get("arguments", {})) or {}}
    except Exception:
        pass
    # Model answered in prose instead of a tool call -> treat as finishing.
    return {"tool": "finish", "args": {"answer": text.strip()[:500]}}
