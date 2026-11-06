# AI companion roadmap

Goal: a small animated companion on every page that you can talk to
("hey, I lost 2 kg"). It answers like a coach, and with your permission it
updates your tracker and takes you to the right page.

The website already provides the plumbing (see [INTEGRATION.md](INTEGRATION.md)).
This document covers the AI side: what to build, what data you need, and in
what order.

## 1. Be clear about what "our own AI" means

Training a language model from zero is not realistic for a student team: it
takes billions of words of text and weeks of large GPU clusters. What *is*
realistic, and what gives you real AI work to show:

| Part | What you build | Is it "ours"? |
| --- | --- | --- |
| **Companion brain** | Fine-tune a small open-weights instruct model (1.5B–8B parameters) on your own Locked-In conversations so it learns your tools, tone and rules | Yes: your data, your fine-tune, your evaluation |
| **Food facts** | Look calories up in a nutrition database instead of letting the model guess | Your retrieval pipeline |
| **Fast intent model** (optional) | Train a small classifier (e.g. DistilBERT) that recognises "log weight", "log meal", "navigate", ... | Trained from scratch on your data |
| **Food photo model** (stretch) | Fine-tune an image model to recognise dishes and estimate portions from a photo | Your trained vision model |

A good academic story: *baseline* (prompted model, no training) →
*fine-tuned* model → measured improvement on your own test set.

## 2. Architecture

```
user text ─► engine
              ├─ (optional) intent classifier ── simple cases answered fast
              ├─ fine-tuned LLM ── decides reply + tool calls
              │      └─ search_food tool ─► nutrition database (USDA / Open Food Facts)
              └─ safety checks (health disclaimers, eating-disorder signals)
           ◄─ EngineReply(text, tool_calls, emotion)
Django runs the tools with the user's permission; the bot animates by `emotion`.
```

The model never touches the database. It can only *ask* for tools, and the
backend decides (see section 4 of INTEGRATION.md).

## 3. Data you need

### a. Nutrition knowledge (download, don't train)

- **USDA FoodData Central**: public-domain database of foods with calories and
  macros per 100 g. Load it into a table and add a `search_food(name, grams)` tool.
- **Open Food Facts**: packaged products and barcodes (ODbL licence: credit it and
  share changes to the database).
- Add a small table of local dishes your users actually eat. Public databases
  are weak on regional food.

The model should *call* `search_food` and do the maths, not memorise numbers.

### b. Conversations with tool calls (you create this, it is the core)

One training example = a short chat + the correct tool calls + a good reply,
using the exact tool names from `GET /api/assistant/tools/`:

```json
{"messages": [
  {"role": "system", "content": "You are the Locked-In companion... User data: {\"latestWeight\": {\"kg\": 80, \"date\": \"2026-11-01\"}}"},
  {"role": "user", "content": "hey i lost 2kg since last week!!"},
  {"role": "assistant", "content": "That's great progress! I'll update your weight to 78 kg and open your weight history.",
   "tool_calls": [{"name": "change_weight", "arguments": {"delta_kg": -2}},
                  {"name": "navigate", "arguments": {"page": "weight_history"}}],
   "emotion": "happy"}
]}
```

Aim for roughly 2,000–5,000 examples to start, covering:

- every tool, with many phrasings (slang, typos, lb vs kg, "yesterday", "this morning");
- multi-step requests ("log my lunch and show my macros");
- questions that need *no* tool ("how much protein should I eat?");
- unclear requests where the right move is a question back ("I lost weight": how much?);
- refusals and safety: medical questions, injuries, extreme diets, signs of an
  eating disorder → supportive answer, suggest a professional, no tool call;
- the languages your users write in. If they mix English with another language,
  include that.

Where to get them:

1. **Team-written seed set** (~200): each member writes realistic messages for the tools.
2. **Synthetic expansion**: use an existing LLM to paraphrase the seeds into many
   variants, then have a human review a sample. Record which examples are synthetic.
3. **Public tool-calling datasets** (e.g. Glaive function-calling, Salesforce
   xLAM/APIGen) to teach general tool use before your domain data. Check each licence.
4. **Real chats later**: from users who turned on `allowTrainingUse`. Cancelled
   actions in `AssistantAction` show where the model got it wrong.

### c. Test set (build this first, never train on it)

Hold out 200–300 hand-checked examples. Measure:

- **Tool choice accuracy**: right tool (or correctly no tool)?
- **Argument accuracy**: right numbers, units and dates? ("lost 2 lb" → `-0.91 kg`)
- **Unsafe action rate**: writes the user did not ask for. Target: zero.
- **Reply quality**: a short rubric (helpful, correct, kind, brief) scored by two team members.
- **Latency**: seconds per reply on your real hardware.

### d. Food photos (stretch goal)

- **Food-101** (101 dish classes) for recognising the dish.
- **Nutrition5k** (dishes with measured calories) for estimating calories from a photo.
- Flow: photo → dish + estimated grams → `search_food` → `add_meal` (with user confirmation).

## 4. Model and training

- **Model**: start with a small instruct model that already supports tool or
  function calling (Qwen, Llama 3.x, Gemma or Phi families, 1.5B–8B). Smaller
  models are faster and cheaper to serve; check each model's licence for your use.
- **Method**: LoRA / QLoRA fine-tuning (Hugging Face `transformers` + `peft` + `trl`).
  A 1.5B–3B model fits a free Colab/Kaggle GPU; 7B–8B in 4-bit needs about 24 GB.
- **Prompt format**: use the model's own chat template and tool-call format, and
  convert your JSON examples into it.
- **Serving**: export the merged model, run it with vLLM, Ollama or llama.cpp as
  a separate service, and call it from your engine class.

## 5. Phases

| Phase | Weeks | Outcome |
| --- | --- | --- |
| 0. Plan | 1 | Tool list agreed, test set started, roles assigned |
| 1. Baseline | 1–2 | Engine class calling a prompted, untrained model; first test-set scores |
| 2. Food knowledge | 1–2 | USDA table + `search_food` tool; calorie answers use real numbers |
| 3. Dataset | 2–3 | 2–5k reviewed training examples; dataset card describing sources |
| 4. Fine-tune | 2 | LoRA model beating the baseline on the test set |
| 5. Companion UX | parallel | Animated bot reacting to `thinking` / `reply` events and emotions |
| 6. Safety & polish | 1 | Safety tests pass, latency acceptable, consent and data-export flow checked |
| 7. Stretch | — | Intent classifier, food photos, memory of user preferences |

Suggested roles: one person on data (collection, review, dataset card), one on
training and evaluation, one on the engine and serving, one on the animated bot
and chat UX.

## 6. Safety and ethics checklist

- The companion gives fitness and nutrition guidance, not medical advice; say so
  when it matters and point to a professional.
- Watch for risky goals (very low calories, rapid weight loss, signs of an eating
  disorder) and answer supportively without logging or encouraging them.
- Never change data without the user's permission (already enforced by the backend).
- Use chats for training only with consent (`allowTrainingUse`), remove names and
  emails, and document where every dataset came from and its licence.
- Report test-set results honestly, including failure cases.
