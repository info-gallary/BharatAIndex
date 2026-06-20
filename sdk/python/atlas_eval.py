"""Atlas eval SDK (Python) — evaluate YOUR agentic system in a few lines.

You write your agent as one function: given the step context, return the next action.
`evaluate_agent` spins up a tiny local endpoint for it, tells a running Atlas instance
to benchmark it on the Agent Arena, and returns the full scorecard. No framework lock-in
— wrap LangChain, LangGraph, Agno, or your own loop.

    from atlas_eval import evaluate_agent

    def my_agent(ctx):
        # ctx = { goal, tools, history, lastObservation, step, maxSteps }
        return {"tool": "fs_read", "args": {"path": "invoice_a.txt"}}

    report = evaluate_agent(my_agent, base_url="http://localhost:3000")
    print(report["agenticScore"], report["successRate"])

Only depends on the Python standard library.
"""
from __future__ import annotations

import json
import socketserver
import threading
import urllib.request
from http.server import BaseHTTPRequestHandler
from typing import Any, Callable, Dict

Context = Dict[str, Any]
Action = Dict[str, Any]
AgentFn = Callable[[Context], Action]


def evaluate_agent(
    decide: AgentFn,
    base_url: str = "http://localhost:3000",
    label: str = "Python Agent",
    timeout: int = 600,
) -> Dict[str, Any]:
    """Run the Atlas agentic benchmark against your `decide` function and return the run."""

    class Handler(BaseHTTPRequestHandler):
        def do_POST(self):  # noqa: N802
            length = int(self.headers.get("Content-Length", 0))
            ctx = json.loads(self.rfile.read(length) or b"{}")
            try:
                action = decide(ctx)
            except Exception as exc:  # never crash the eval on a bad step
                action = {"tool": "finish", "args": {"answer": f"agent error: {exc}"}}
            payload = json.dumps({"action": action}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)

        def log_message(self, *args):  # silence
            return

    httpd = socketserver.TCPServer(("127.0.0.1", 0), Handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    try:
        agent_url = f"http://127.0.0.1:{port}/act"
        body = json.dumps({"agentUrl": agent_url, "agentLabel": label}).encode()
        req = urllib.request.Request(
            f"{base_url.rstrip('/')}/api/agent/run",
            data=body,
            headers={"Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            out = json.loads(resp.read())
        return out.get("run", out)
    finally:
        httpd.shutdown()
        httpd.server_close()


def serve_agent(decide: AgentFn, port: int = 4700) -> None:
    """Long-running mode: expose your agent at /act and let Atlas call it on demand."""

    class Handler(BaseHTTPRequestHandler):
        def do_POST(self):  # noqa: N802
            length = int(self.headers.get("Content-Length", 0))
            ctx = json.loads(self.rfile.read(length) or b"{}")
            try:
                action = decide(ctx)
            except Exception as exc:
                action = {"tool": "finish", "args": {"answer": f"agent error: {exc}"}}
            payload = json.dumps({"action": action}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(payload)

        def log_message(self, *args):
            return

    print(f"agent listening on http://127.0.0.1:{port}/act")
    socketserver.TCPServer(("127.0.0.1", port), Handler).serve_forever()
