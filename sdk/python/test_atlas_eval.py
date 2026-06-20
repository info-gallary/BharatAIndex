"""Pure unit tests for the local eval primitives (no server needed).

Run with pytest, or directly:  python test_atlas_eval.py
"""
from atlas_eval import PerformanceEval, ReliabilityEval, __version__


def test_version():
    assert isinstance(__version__, str) and __version__


def test_reliability_pass():
    r = ReliabilityEval(["search", "finish"], ["search"]).run()
    assert r.passed and r.missing == []


def test_reliability_missing():
    r = ReliabilityEval(["finish"], ["search", "calc"]).run()
    assert not r.passed and r.missing == ["search", "calc"]


def test_reliability_objects():
    class Tool:
        def __init__(self, name):
            self.name = name

    r = ReliabilityEval([Tool("search"), Tool("finish")], ["search"]).run()
    assert r.passed


def test_performance():
    r = PerformanceEval(func=lambda: None, num_iterations=4, warmup=1).run()
    assert r.iterations == 4 and r.avg_ms >= 0 and r.p95_ms >= r.min_ms


if __name__ == "__main__":
    for _name, _fn in list(globals().items()):
        if _name.startswith("test_") and callable(_fn):
            _fn()
            print("ok", _name)
    print("all tests passed")
