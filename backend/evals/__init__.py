"""Evaluation harness for the Alervio agents, built on DeepEval.

    docker compose up -d db                       # the recipe database must be running
    cd backend
    pip install -r requirements-eval.txt
    pytest                                        # everything (about 60 judge-model calls)
    pytest evals/test_retrieval.py                # one agent
    pytest -k "pad_thai or Pad_Thai"              # one case
    deepeval test run evals/test_chatbot.py       # same tests with DeepEval's own report

What is evaluated:
    test_retrieval.py       retrieval agent      right recipes found, nothing invented, RAG relevancy
    test_allergen_agent.py  allergen/health      allergen recall and accuracy, diets, conditions
    test_critic_agent.py    critic               repairs planted mistakes, never relaxes, ingredient coverage
    test_chatbot.py         whole graph          routing, answer safety, faithfulness, refusals

Ground truth is in evals/datasets/*.json. Checks that have one right answer (allergens, diets,
routing) are scored in code; open-ended ones use DeepEval LLM judges (EVAL_JUDGE_MODEL, default gpt-4o).
"""
