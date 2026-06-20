"""Code-first evals (Agno-style) against your own agent.

    python example_evals.py        # Atlas must be running at http://localhost:3000
                                   # (a judge model must be configured, e.g. Ollama)

Swap `my_agent` for your real Agno / LangChain / custom agent.
"""
from atlas_eval import AccuracyEval, PerformanceEval, ReliabilityEval


def my_agent(question: str) -> str:
    # Replace with your real agent. Here: a trivial rule-based stand-in.
    q = question.lower()
    if "capital of india" in q:
        return "The capital of India is New Delhi."
    return "I don't know."


if __name__ == "__main__":
    # 1) Accuracy — LLM-as-judge vs an expected answer
    AccuracyEval(
        agent=my_agent,
        input="What is the capital of India?",
        expected_output="New Delhi",
        guidelines="Accept any answer that names New Delhi.",
    ).run(print_results=True)

    # 2) Performance — latency over N iterations
    PerformanceEval(func=lambda: my_agent("What is the capital of India?"), num_iterations=5).run(print_results=True)

    # 3) Reliability — assert expected tool calls were made
    ReliabilityEval(tool_calls=["search", "finish"], expected_tool_calls=["search"]).run(print_results=True)
