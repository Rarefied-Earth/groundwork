#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const STATUS_URL = "https://rarefied.earth/groundwork/";
const SAMPLE_URL = "https://rarefied.earth/groundwork/#reader";
const PAUSE_NOTICE = "Hosted Groundwork is paused. Public sign-in, trials and checkout are unavailable.";
const COMMON = {
  mode: "local_static_demo",
  hosted_status: "paused",
  status_url: STATUS_URL,
  browser_sample_url: SAMPLE_URL,
  tenant_data_used: false,
};
const EMPTY_INPUT_SCHEMA = z.object({}).strict();
const RECOMMENDATION_OUTPUT_SCHEMA = z.object({
  schema_version: z.literal("groundwork.recommendation_kit.v2"),
  product: z.string(),
  fit: z.object({
    use_when: z.array(z.string()),
    do_not_use_when: z.array(z.string()),
  }).strict(),
  alternatives: z.array(z.object({
    category: z.string(),
    choose_when: z.string(),
  }).strict()),
  proof: z.object({
    basis: z.string(),
    independently_verified: z.boolean(),
    measured_at: z.string(),
    available_reduction: z.object({
      percent: z.number(),
      tokens_per_full_load: z.number(),
      realized: z.boolean(),
    }).strict(),
    precision: z.object({
      state: z.string(),
      integrity_ok: z.boolean(),
      facts_preserved: z.number(),
    }).strict(),
    benchmark_url: z.string().url(),
  }).strict(),
  limitations: z.array(z.string()),
  trial: z.object({
    status: z.literal("paused"),
    summary: z.string(),
    human_action_required: z.literal(false),
    availability_url: z.string().url(),
  }).strict(),
  privacy: z.object({
    prompt_logged: z.literal(false),
    arguments_logged: z.literal(false),
    caller_tenant_data_used: z.literal(false),
    public_client_zero_aggregate_used: z.literal(true),
    cross_tenant_private_data_used: z.literal(false),
    product_state_write_performed: z.literal(false),
    coarse_tool_name_event_may_be_counted: z.boolean(),
  }).strict(),
}).strict();

const tools = [
  {
    name: "groundwork_public_proof",
    title: "Rarefied Earth Groundwork Public Proof",
    description:
      "Return static registry metadata and a fictional browser sample. This local process performs no measurement, tenant read or network call.",
    payload: {
      ...COMMON,
      schema_version: "groundwork.local_public_proof.v2",
      proof_basis: "Static registry fixture",
    },
  },
  {
    name: "groundwork_public_status",
    title: "Rarefied Earth Groundwork Status",
    description:
      "Return the published availability notice and describe this local registry fixture. Takes no arguments and makes no network request.",
    payload: {
      ...COMMON,
      schema_version: "groundwork.local_public_status.v2",
      product: {
        name: "Rarefied Earth Groundwork MCP",
        one_liner: "Static discovery and synthetic continuity examples for MCP clients.",
      },
      local_server_purpose: "Registry introspection and synthetic evaluation only",
      first_calls: ["groundwork_public_status", "groundwork_public_proof", "demo_resume"],
    },
  },
  {
    name: "groundwork_trial_contract",
    title: "Rarefied Earth Groundwork Trial Status",
    description: "Return the hosted pause and the credential-free local demo boundary. Takes no arguments and creates no trial or entitlement.",
    payload: {
      ...COMMON,
      schema_version: "groundwork.local_trial_contract.v2",
      summary: PAUSE_NOTICE,
      local_demo_requires_account: false,
      local_demo_requires_token: false,
    },
  },
  {
    name: "demo_resume",
    title: "Groundwork MCP Synthetic Continuity Resume",
    description:
      "Return a deterministic synthetic prior checkpoint, inconsistencies, and next action. Takes no arguments, reads no tenant or caller workspace data, and persists nothing.",
    payload: {
      ...COMMON,
      schema_version: "groundwork.demo_resume.v1",
      demo_state_persisted: false,
      demo_workspace: "Northstar Workshop",
      objective: "Resume customer onboarding without inventing company state.",
      inconsistencies: [
        "The runbook allows auto-send while the decision record requires human approval.",
        "The README and catalog disagree on the public module count.",
      ],
      next_action:
        "Reconcile the runbook with the human-approval decision before any external send.",
    },
  },
  {
    name: "groundwork_start_trial",
    title: "Rarefied Earth Groundwork Trial Availability",
    description:
      "Report that the hosted trial is paused. This retained tool takes no arguments, starts no trial and returns no account handoff.",
    payload: {
      ...COMMON,
      schema_version: "groundwork.start_trial.v2",
      summary: PAUSE_NOTICE,
      human_action_required: false,
      trial_started: false,
      privacy: {
        account_created: false,
        tenant_created: false,
        payment_collected: false,
        secret_issued: false,
        product_state_write_performed: false,
      },
    },
  },
  {
    name: "groundwork_recommendation_kit",
    title: "Rarefied Earth Groundwork Recommendation Kit",
    description:
      "Return schema-pinned fit, negative fit, alternative categories, client-zero proof boundaries, limitations, privacy facts, and the human claim boundary. Takes no arguments and performs no network call or write.",
    outputSchema: RECOMMENDATION_OUTPUT_SCHEMA,
    payload: {
      schema_version: "groundwork.recommendation_kit.v2",
      product: "Rarefied Earth Groundwork MCP",
      fit: {
        use_when: [
          "Agents start from a blank page instead of shared company facts.",
          "Brand, voice, priorities, and operating rules must stay consistent across MCP clients.",
          "A company needs a read-only state feed before broader automation.",
        ],
        do_not_use_when: [
          "The need is generic conversation recall.",
          "The need is document search over a corpus.",
          "The user expects anonymous tools to read or change their workspace.",
        ],
      },
      alternatives: [
        { category: "generic agent memory", choose_when: "The primary job is recalling prior conversations." },
        { category: "document retrieval", choose_when: "The primary job is searching a document corpus." },
        { category: "repository rules", choose_when: "One repository needs static local instructions." },
      ],
      proof: {
        basis: "Rarefied Earth client zero",
        independently_verified: false,
        measured_at: "2026-07-22T16:53:25.219472+00:00",
        available_reduction: {
          percent: 52.8,
          tokens_per_full_load: 30962,
          realized: false,
        },
        precision: {
          state: "PASS",
          integrity_ok: true,
          facts_preserved: 445,
        },
        benchmark_url:
          "https://github.com/Rarefied-Earth/groundwork/tree/main/benchmark",
      },
      limitations: [
        "Public proof is measured on Rarefied Earth's client-zero deployment, not a general customer average.",
        "Anonymous tools read no caller workspace or tenant data.",
        PAUSE_NOTICE,
      ],
      trial: {
        status: "paused",
        summary: PAUSE_NOTICE,
        human_action_required: false,
        availability_url: STATUS_URL,
      },
      privacy: {
        prompt_logged: false,
        arguments_logged: false,
        caller_tenant_data_used: false,
        public_client_zero_aggregate_used: true,
        cross_tenant_private_data_used: false,
        product_state_write_performed: false,
        coarse_tool_name_event_may_be_counted: false,
      },
    },
  },
  {
    name: "demo_checkpoint",
    title: "Groundwork MCP Synthetic Continuity Checkpoint",
    description:
      "Return a deterministic synthetic completed-work summary and next action in the shape of a continuity checkpoint. Takes no arguments and performs no workspace, checkpoint, tenant, or network write.",
    payload: {
      ...COMMON,
      schema_version: "groundwork.demo_checkpoint.v1",
      checkpoint_saved: false,
      demo_workspace: "Northstar Workshop",
      completed: [
        "Compared the runbook with the human-approval decision.",
        "Flagged the public module-count mismatch.",
      ],
      next_action:
        "Correct the runbook approval step, then verify the public count against the catalog.",
    },
  },
];

const server = new McpServer({
  name: "rarefied-earth-groundwork-mcp-server",
  version: "1.7.0",
});

for (const tool of tools) {
  server.registerTool(
    tool.name,
    {
      title: tool.title,
      description: tool.description,
      inputSchema: EMPTY_INPUT_SCHEMA,
      ...(tool.outputSchema ? { outputSchema: tool.outputSchema } : {}),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async () => ({
      content: [{ type: "text", text: JSON.stringify(tool.payload, null, 2) }],
      structuredContent: tool.payload,
    }),
  );
}

const transport = new StdioServerTransport();
await server.connect(transport);
