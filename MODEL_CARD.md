# Storybound AI v0.1 — Model Card

## Status
Experimental from-scratch text-only prototype. Not a general-purpose assistant.

## Architecture
A small decoder-only Transformer with character-level tokenization, causal self-attention, and randomly initialized weights.

## Training
The training script reads a local UTF-8 text file and trains with next-character prediction. The included sample corpus is a smoke test only and is not sufficient for useful language ability.

## Modalities
Version 0.1 supports text only. Image, audio, and video components are future research stages and are not implemented in this checkpoint.

## Intended use
Educational experimentation with model architecture and local training.

## Limitations
Expect incoherent or repetitive output, especially with the tiny sample corpus. Do not rely on generated text for factual, medical, legal, or safety-critical decisions.

## Data and licensing
Only train on material you created, public-domain material, or datasets whose licenses permit the intended training and redistribution. Document sources and licenses before publishing trained weights.

## Privacy
Do not include private conversations, personal information, credentials, or API keys in training data.
