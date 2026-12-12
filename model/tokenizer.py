"""A deliberately simple character tokenizer for the first prototype."""
import json


class CharTokenizer:
    def __init__(self, characters):
        self.characters = sorted(set(characters))
        self.stoi = {ch: i for i, ch in enumerate(self.characters)}
        self.itos = {i: ch for ch, i in self.stoi.items()}

    @classmethod
    def from_text(cls, text):
        if not text:
            raise ValueError("Training text is empty.")
        return cls(text)

    @property
    def vocab_size(self):
        return len(self.characters)

    def encode(self, text):
        unknown = sorted(set(text) - set(self.stoi))
        if unknown:
            raise ValueError(
                "Text contains characters not in this tokenizer: "
                + repr(unknown[:10])
            )
        return [self.stoi[ch] for ch in text]

    def decode(self, ids):
        return "".join(self.itos[int(i)] for i in ids)

    def save(self, path):
        with open(path, "w", encoding="utf-8") as file:
            json.dump({"characters": self.characters}, file, ensure_ascii=False, indent=2)

    @classmethod
    def load(cls, path):
        with open(path, "r", encoding="utf-8") as file:
            data = json.load(file)
        return cls(data["characters"])
