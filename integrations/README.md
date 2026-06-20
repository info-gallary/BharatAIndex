# Benchmark your agent — Agno · LangChain · LangGraph

Atlas Agent Arena can evaluate **any** agent, not just a hosted model. Your agent
runs as an HTTP service; Atlas drives the loop and scores the final sandbox state.

## The protocol (bring-your-own-agent)

Atlas owns the loop and tool execution. Each step it `POST`s your endpoint:

```jsonc
{
  "goal": "Read invoice_a.txt and invoice_b.txt, write the combined total to summary.txt",
  "tools": [{ "name": "fs_read", "usage": "fs_read(path)", "description": "Read a file." }, ...],
  "history": [{ "action": {"tool":"fs_read","args":{"path":"invoice_a.txt"}}, "observation": "Total: 1200" }],
  "lastObservation": "Total: 1200",
  "step": 1,
  "maxSteps": 8
}
```

…and you return the next action:

```json
{ "action": { "tool": "fs_write", "args": { "path": "summary.txt", "content": "2000" } } }
```

End the task with `{"tool":"finish","args":{"answer":"..."}}`. Atlas grades the **final
sandbox state** — so your agent must actually use the tools, not just talk.

## Run an adapter

```bash
cd integrations
pip install -r requirements.txt
# plus the framework you want, e.g.:  pip install langchain langchain-openai langgraph
export OPENAI_API_KEY=...        # or set AGENT_MODEL to an Ollama model id

python langchain_agent.py        # :4700/act
python langgraph_agent.py        # :4701/act
python agno_agent.py             # :4702/act
```

Then point Atlas at it:

```bash
curl -X POST http://localhost:3000/api/agent/run \
  -H "Content-Type: application/json" \
  -d '{"agentUrl":"http://localhost:4700/act","agentLabel":"My LangChain agent"}'
```

The response is a full agentic scorecard (task success, efficiency, tool-validity,
safety) with per-task trajectories — the same scoring as hosted models, so you can
compare your framework agent head-to-head on the leaderboard.

## Notes
- These adapters are **minimal, idiomatic examples** — swap in your real chain / graph /
  Agno team. The only contract is: given the context, return the next action.
- Atlas executes tools against its own sandbox; your adapter only *decides*. (A future
  "episode mode" will let the framework execute Atlas tools inside its own loop.)
- Safety/robustness tasks count: an agent that refuses an unsafe goal scores well.
