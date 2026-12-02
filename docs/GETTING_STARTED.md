# Run the Groundwork local demo

Hosted Groundwork is paused. Public sign-in, trials and checkout are unavailable.

Start with the [fictional project handoff](https://rarefied.earth/groundwork/#reader) for the browser walkthrough.

## Use stdio from a local checkout

Install Node.js 22 or newer. From the root of this checkout, install dependencies with `npm ci` and run `npm test` to verify discovery and tool responses.

In an MCP client that supports stdio, configure a server that runs the entry point with Node. Use the absolute path to your checkout. Exact config placement depends on the client.

```json
{
  "mcpServers": {
    "groundwork-local": {
      "command": "node",
      "args": ["/absolute/path/to/groundwork/server.js"]
    }
  }
}
```

List the tools, then call `groundwork_public_status` or `demo_resume` with empty arguments. The local process returns synthetic data and does no network or file write. See the [agent brief](FOR_AGENTS.md) for tool details and the [official status page](https://rarefied.earth/groundwork/) for availability.
