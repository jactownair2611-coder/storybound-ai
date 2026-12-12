"""Train Storybound AI v0.1 from random initialization on local text.

Run from the repository root:
    python -m pip install -r requirements.txt
    python training/train_text.py --steps 200
"""
import argparse
import os
import random
import sys

import torch

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from model.config import ModelConfig
from model.tokenizer import CharTokenizer
from model.transformer import StoryboundTransformer


def choose_device():
    if torch.cuda.is_available():
        return torch.device("cuda")
    if hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
        return torch.device("mps")
    return torch.device("cpu")


def main():
    parser = argparse.ArgumentParser(description="Train Storybound AI from scratch.")
    parser.add_argument("--data", default="data/sample.txt")
    parser.add_argument("--steps", type=int, default=200)
    parser.add_argument("--batch-size", type=int, default=8)
    parser.add_argument("--learning-rate", type=float, default=3e-4)
    parser.add_argument("--output", default="checkpoints/storybound-v0.1.pt")
    args = parser.parse_args()

    if args.steps < 1 or args.batch_size < 1:
        raise SystemExit("--steps and --batch-size must be positive integers.")

    with open(args.data, "r", encoding="utf-8") as file:
        text = file.read()
    if len(text) < 100:
        raise SystemExit("Training text needs at least 100 characters.")

    tokenizer = CharTokenizer.from_text(text)
    token_data = torch.tensor(tokenizer.encode(text), dtype=torch.long)
    if len(token_data) < 100:
        raise SystemExit("Not enough tokens for a useful prototype run.")

    split = int(0.9 * len(token_data))
    train_data = token_data[:split]
    val_data = token_data[split:]
    if len(val_data) < 66:
        val_data = train_data[-min(len(train_data), 256):]

    torch.manual_seed(42)
    random.seed(42)
    device = choose_device()
    config = ModelConfig(vocab_size=tokenizer.vocab_size)
    model = StoryboundTransformer(config).to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=args.learning_rate)

    def get_batch(source):
        max_start = len(source) - config.block_size - 1
        if max_start <= 0:
            raise ValueError("Training split is too short for block_size.")
        starts = torch.randint(max_start, (args.batch_size,))
        x = torch.stack([source[i:i + config.block_size] for i in starts])
        y = torch.stack([source[i + 1:i + config.block_size + 1] for i in starts])
        return x.to(device), y.to(device)

    print(f"Device: {device}")
    print(f"Parameters: {sum(p.numel() for p in model.parameters()):,}")
    print(f"Vocabulary: {tokenizer.vocab_size} characters")
    print("Training from random initialization. This is a tiny prototype, not a capable assistant yet.")

    model.train()
    for step in range(1, args.steps + 1):
        inputs, targets = get_batch(train_data)
        _, loss = model(inputs, targets)
        optimizer.zero_grad(set_to_none=True)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()

        if step == 1 or step % 25 == 0 or step == args.steps:
            model.eval()
            with torch.no_grad():
                vx, vy = get_batch(val_data)
                _, val_loss = model(vx, vy)
            print(
                f"Step {step:4d}/{args.steps} | "
                f"train loss {loss.item():.4f} | val loss {val_loss.item():.4f}"
            )
            model.train()

    os.makedirs(os.path.dirname(args.output) or ".", exist_ok=True)
    tokenizer_path = os.path.splitext(args.output)[0] + "-tokenizer.json"
    torch.save(
        {"model_state": model.cpu().state_dict(), "config": config.__dict__},
        args.output,
    )
    tokenizer.save(tokenizer_path)
    print(f"Saved model checkpoint: {args.output}")
    print(f"Saved tokenizer: {tokenizer_path}")
    print("Version 0.1 training run complete.")


if __name__ == "__main__":
    main()
