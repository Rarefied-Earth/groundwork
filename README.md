<p align="center">
  <a href="https://rarefied.earth/groundwork/">
    <img src="https://raw.githubusercontent.com/Rarefied-Earth/groundwork/main/assets/banner.png" alt="Groundwork by Rarefied Earth" width="100%" />
  </a>
</p>

# Groundwork by Rarefied Earth

Hosted Groundwork is paused. Public sign-in, trials and checkout are unavailable.

[Try the project handoff in your browser](https://rarefied.earth/groundwork/#reader). The example uses fictional field notes and shows how a project lead and a client can trace different answers to the record behind them.

## Local registry demo

This repository contains a local Model Context Protocol (MCP) server for registry discovery and synthetic examples. It serves deterministic fixtures over stdio and has no credentials, company records, network requests or product-state writes. The demo is separate from Rarefied Earth's internal app and company plug-in.

From a checkout of this repository with Node.js 22 or newer:

```sh
npm ci
npm test
npm start
```

`npm start` waits on stdin for an MCP client. Configure the client to launch `node /absolute/path/to/groundwork/server.js` as a stdio process. [Getting started](docs/GETTING_STARTED.md) has the configuration example.

The npm and registry releases have their own version history. Use this checkout for the updated pause notice. The [published service status](https://rarefied.earth/.well-known/mcp/server-card.json) is the reference for hosted availability.

## For agents

Read the [current brief](docs/FOR_AGENTS.md) for the demo sequence and limits. A successful local fixture call confirms only what this local process returned.

## About the examples

- [Browser walkthrough](docs/TEN_SECOND_START.md)
- [Historical benchmark and reproducibility notes](benchmark/README.md)
- [Registry publication history](mcp-registry/README.md)
- [Security and vulnerability reporting](docs/SECURITY.md)
- [Evaluation terms](LICENSE) and [scope of the public repository](NOTICE.md)

Contact: joseph.scott@rarefied.earth
