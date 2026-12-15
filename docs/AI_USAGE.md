# AI Usage
Development used GitHub Copilot and ChatGPT-style AI assistance for scaffolding, debugging and documentation. The candidate remains responsible for reviewing and understanding the implementation.

The application uses a mock provider by default and an optional Gemini provider. Mock responses are rule-based and never presented as Gemini output.

No password, JWT, database credential or Gemini key is sent to an AI provider. Only task title/text and aggregated task context are sent. AI output is treated as untrusted text and is not executed.
