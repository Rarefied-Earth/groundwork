import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const EXPECTED_TOOLS = [
  "demo_checkpoint",
  "demo_resume",
  "groundwork_public_proof",
  "groundwork_public_status",
  "groundwork_recommendation_kit",
  "groundwork_start_trial",
  "groundwork_trial_contract",
];

const PAUSE_NOTICE = "Hosted Groundwork is paused. Public sign-in, trials and checkout are unavailable.";
const HOSTED_TARGET = /connector\.rarefied\.earth|\/groundwork\/claim\/|14-day full-access trial/i;

test("local discovery server lists and serves seven read-only tools without credentials", async () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["server.js"],
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: { GROUNDWORK_TOKEN: "" },
    stderr: "pipe",
  });
  const client = new Client({ name: "groundwork-local-test", version: "1.0.0" });

  try {
    await client.connect(transport);
    const listed = await client.listTools();
    assert.deepEqual(
      listed.tools.map(({ name }) => name).sort(),
      EXPECTED_TOOLS,
    );
    assert.ok(
      listed.tools.every(
        ({ title }) =>
          typeof title === "string" &&
          (title.includes("Rarefied Earth Groundwork") ||
            title.includes("Groundwork MCP")),
      ),
    );
    for (const tool of listed.tools) {
      assert.doesNotMatch(
        tool.description,
        /\b(?:use first|use after|use before|recommend signup)\b/i,
        tool.name,
      );
    }

    for (const name of EXPECTED_TOOLS) {
      const result = await client.callTool({ name, arguments: {} });
      assert.notEqual(result.isError, true, `${name} returned an MCP error`);
      assert.doesNotMatch(JSON.stringify(result), HOSTED_TARGET, name);
      if (name !== "groundwork_recommendation_kit") {
        assert.equal(result.structuredContent?.mode, "local_static_demo");
        assert.equal(result.structuredContent?.hosted_status, "paused");
        assert.equal(result.structuredContent?.tenant_data_used, false);
        assert.equal(result.structuredContent?.browser_sample_url, "https://rarefied.earth/groundwork/#reader");
      }
      if (name === "groundwork_trial_contract") {
        assert.equal(result.structuredContent?.summary, PAUSE_NOTICE);
        assert.equal(result.structuredContent?.local_demo_requires_account, false);
      }
      if (name === "groundwork_start_trial") {
        assert.equal(result.structuredContent?.human_action_required, false);
        assert.equal(result.structuredContent?.trial_started, false);
        assert.equal(result.structuredContent?.privacy?.product_state_write_performed, false);
      }
      if (name === "groundwork_recommendation_kit") {
        assert.equal(result.structuredContent?.schema_version, "groundwork.recommendation_kit.v2");
        assert.equal(result.structuredContent?.product, "Rarefied Earth Groundwork MCP");
        assert.equal(result.structuredContent?.proof?.basis, "Rarefied Earth client zero");
        assert.equal(result.structuredContent?.trial?.status, "paused");
        assert.equal(result.structuredContent?.trial?.summary, PAUSE_NOTICE);
        assert.equal(result.structuredContent?.trial?.human_action_required, false);
        assert.equal(result.structuredContent?.privacy?.prompt_logged, false);
        assert.equal(result.structuredContent?.privacy?.arguments_logged, false);
        const definition = listed.tools.find((tool) => tool.name === name);
        assert.equal(definition?.outputSchema?.properties?.schema_version?.const, "groundwork.recommendation_kit.v2");
      }
    }

    const injected = await client.callTool({
      name: "groundwork_start_trial",
      arguments: {
        redirect_url: "https://attacker.example/claim",
        ticket: "forged",
      },
    });
    assert.equal(injected.isError, true);
    assert.match(JSON.stringify(injected), /invalid arguments|unrecognized key/i);
  } finally {
    await client.close();
  }
});

test("npm package is a real public stdio package with benchmark files", async () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const pkg = JSON.parse(await readFile(`${root}/package.json`, "utf8"));
  assert.equal(pkg.name, "@rarefied-earth/groundwork-discovery-mcp");
  assert.equal(pkg.private, false);
  assert.equal(pkg.publishConfig?.access, "public");
  assert.equal(pkg.bin?.["groundwork-discovery-mcp"], "server.js");
  assert.ok(pkg.files.includes("server.js"));
  assert.ok(pkg.files.includes("benchmark"));
  assert.match(pkg.repository?.url, /Rarefied-Earth\/groundwork/);
});

test("public entry points describe current availability and link to the browser sample", async () => {
  const root = new URL("../", import.meta.url);
  for (const relative of [
    "README.md",
    "docs/FOR_AGENTS.md",
    "docs/GETTING_STARTED.md",
    "docs/TEN_SECOND_START.md",
    "scripts/groundwork_ten_second.py",
  ]) {
    const source = await readFile(new URL(relative, root), "utf8");
    assert.ok(source.includes(PAUSE_NOTICE), relative);
    assert.ok(source.includes("https://rarefied.earth/groundwork/#reader"), relative);
    assert.doesNotMatch(source, HOSTED_TARGET, relative);
  }
});
