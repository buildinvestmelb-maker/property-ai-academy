import type { DiagnosticQuestion } from "@/data/types";

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: "diag-1",
    number: 1,
    topic: "How Language Models Work",
    prompt:
      "A junior analyst asks a general AI chat assistant to calculate the Residual Land Value (RLV) and GST margin scheme on a 42-townhouse project directly in chat without a spreadsheet. Why is this risky?",
    options: [
      {
        id: "a",
        label:
          "Language models predict plausible next words rather than running a deterministic financial calculator, so multi-step circular math like RLV and capitalised interest can quietly contain plausible-looking arithmetic errors.",
      },
      {
        id: "b",
        label:
          "AI tools are prohibited from reading financial terminology such as GST or interest rates.",
      },
      {
        id: "c",
        label:
          "AI calculations are always accurate as long as you ask the assistant to double-check its answer in a second message.",
      },
      {
        id: "d",
        label:
          "Language models can only perform arithmetic on whole numbers and never display decimals.",
      },
    ],
    correctOptionId: "a",
    explanation:
      "Large language models generate text probabilistically. Use AI to extract assumptions, structure checklists, or inspect logic—never as a substitute for a deterministic spreadsheet or certified feasibility model.",
  },
  {
    id: "diag-2",
    number: 2,
    topic: "Choosing the Right AI Mode",
    prompt:
      "You need to verify whether a specific local council recently updated its car-parking rate overlay, and you also want to summarise a 60-page redacted geotechnical report PDF. Which workflow is best?",
    options: [
      {
        id: "a",
        label:
          "Ask a standard offline chat window from memory for both tasks so you save upload time.",
      },
      {
        id: "b",
        label:
          "Use web search with live source citations for the current council overlay (then open the official council link), and upload the redacted PDF directly into the chat context with page-citation instructions for the geotechnical summary.",
      },
      {
        id: "c",
        label:
          "Paste the entire geotechnical report into a public social forum and ask AI to search for it.",
      },
      {
        id: "d",
        label:
          "Ask AI to invent typical Australian council parking rates because local overlays rarely change.",
      },
    ],
    correctOptionId: "b",
    explanation:
      "Match the mode to the source of truth: live cited search (verified on the official planning portal) for current statutory controls, and direct PDF upload with strict page references for project appendices.",
  },
  {
    id: "diag-3",
    number: 3,
    topic: "Structured Prompting",
    prompt:
      "Which prompt structure produces the most reliable, auditable draft for a property consultant?",
    options: [
      {
        id: "a",
        label: "\"Write a council RFI response for our site, make it sound persuasive.\"",
      },
      {
        id: "b",
        label:
          "Role + Project Context + Specific Task + Structured Output Format (including a rule to cite exact source clauses and write 'Not stated in source' instead of guessing).",
      },
      {
        id: "c",
        label:
          "A single keyword list of technical terms pasted without explaining the audience or output format.",
      },
      {
        id: "d",
        label:
          "Asking AI to adopt an aggressive tone so it overrides missing engineering evidence.",
      },
    ],
    correctOptionId: "b",
    explanation:
      "The Four-Part Starter Prompt (Role, Context, Task, Output Format) paired with an explicit 'Not stated in source' rule dramatically cuts hallucinations and makes peer review fast.",
  },
  {
    id: "diag-4",
    number: 4,
    topic: "Confidentiality & Redaction Hygiene",
    prompt:
      "Before uploading a live off-market acquisition Information Memorandum and three confidential subcontractor tender quotes to an AI tool, what is your mandatory first step?",
    options: [
      {
        id: "a",
        label:
          "Upload the raw files immediately as long as you write 'keep this private' at the top of the prompt.",
      },
      {
        id: "b",
        label:
          "Confirm you are using an approved zero-training enterprise workspace and redact vendor identities, off-market bid terms, personal tenant details, and commercially sensitive unit rates unless expressly authorised.",
      },
      {
        id: "c",
        label:
          "Rename the file to 'draft.pdf' because AI tools only inspect filenames for confidential material.",
      },
      {
        id: "d",
        label:
          "Convert the PDF to a screenshot so the AI cannot read the sensitive text.",
      },
    ],
    correctOptionId: "b",
    explanation:
      "Typing 'keep this private' into a consumer chat does not change data retention policies. Always use approved enterprise workspaces and apply redaction hygiene before uploading commercial or personal data.",
  },
  {
    id: "diag-5",
    number: 5,
    topic: "Verification & Human Sign-Off",
    prompt:
      "An AI summary of a 120-page construction tender package extracts 45 trade exclusions and cites page numbers neatly. Under the March 2026 RICS Responsible Use of AI standard, what should you do before issuing the tender recommendation to your client?",
    options: [
      {
        id: "a",
        label:
          "Issue the report immediately because clean formatting and page numbers guarantee accuracy.",
      },
      {
        id: "b",
        label:
          "Dip-sample source pages against the extracted exclusions, independently verify all high-value cost items and provisional sums, record a concise Written Reliability Decision, and have a qualified practitioner sign off.",
      },
      {
        id: "c",
        label:
          "Delete any mention that AI assisted so the client does not ask questions.",
      },
      {
        id: "d",
        label:
          "Run the same prompt twice and accept the answer if both outputs sound confident.",
      },
    ],
    correctOptionId: "b",
    explanation:
      "Confident tone and neat tables never guarantee completeness. RICS governance requires independent verification, dip-sampling of bulk extractions, a concise Written Reliability Decision, and qualified human sign-off.",
  },
];
