---
title: Who is A2UI For?
---
# Who is A2UI For?

Developers building AI agents with rich, interactive UIs.

## Three Audiences

### 1. Host App Developers (Frontend)

Build multi-agent platforms, enterprise assistants, or cross-platform apps where agents generate UI.

**Why A2UI:**

- Brand control: client owns styling and design system
- Multi-agent: support local, remote, and third-party agents
- Secure: declarative data, no code execution
- Cross-platform: web, mobile, desktop
- Interoperable: open source, same spec with multiple renderers

**Get started:** [Client Setup](../3-how-to/client-setup.md) | [Theming](../3-how-to/theming.md) | [Custom Components](../3-how-to/custom-components.md)

### 2. Agent Developers (Backend/AI)

Build agents that generate forms, dashboards, and interactive workflows.

**Why A2UI:**

- LLM-friendly: flat structure, easy to generate incrementally
- Rich interactions: beyond text (forms, tables, visualizations)
- Generations not tools: UI as part of the generated output from the agent
- Portable: one agent response works across all A2UI clients
- Streamable: progressive rendering as you generate

**Get started:** [Agent Development](../3-how-to/agent-development.md)

### 3. Platform Builders (SDK Creators)

Build agent orchestration platforms, frameworks, or UI integrations.  

Do you bring remote agents into your app?

Do you ship your agent into other apps you don't necessarily control?

**Why A2UI:**

- Standard protocol: interoperable with A2A and other transports
- Extensible: custom component catalogs
- Open source (Apache 2.0)

**Get started:** [Community](../5-project/community.md) | [Roadmap](../5-project/roadmap.md)

---

## When to Use A2UI

- ✅ **Agent-generated UI** - Core purpose
- ✅ **Multi-agent systems** - Standard protocol across trust boundaries
- ✅ **Cross-platform apps** - One agent, many renderers (web/mobile/desktop)
- ✅ **Security critical** - Declarative data, no code execution
- ✅ **Brand consistency** - Client controls styling

- ❌ **Static websites** - Use HTML/CSS
- ❌ **Simple text-only chat** - Use Markdown
- ❌ **Remote widgets not integrated with client** - Use iframes, like [MCP Apps](../2-concepts/../2-concepts/agent-ui-ecosystem.md)
- ❌ **Rapid UI + Agent app built together** - Use [AG UI / CopilotKit](../2-concepts/../2-concepts/agent-ui-ecosystem.md)

See [Agent UI Ecosystem](../2-concepts/../2-concepts/agent-ui-ecosystem.md) for a detailed comparison.
