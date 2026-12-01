/**
 * Assistentes de IA que conseguem usar o MCP do LinkB2B (`/api/v1/mcp`, HTTP com token no cabeçalho
 * `Authorization`). Fica de fora quem só aceita servidor com login OAuth (ChatGPT e os conectores do
 * Claude no site/app): não funcionariam com o token.
 *
 * Marcas: Simple Icons 15.22.0 (`public/assistentes/*.svg`), monocromáticas, pintadas pela cor do texto.
 */
export interface AssistenteMcp {
  id: string;
  nome: string;
  icone: string;
  /** Onde a configuração vai (arquivo ou terminal), em uma linha. */
  onde: string;
  /** O que colar, já com endereço e token. */
  configuracao: (url: string, token: string) => string;
}

const json = (v: unknown) => JSON.stringify(v, null, 2);
const cabecalho = (token: string) => ({ Authorization: `Bearer ${token}` });

export const ASSISTENTES_MCP: AssistenteMcp[] = [
  {
    id: 'claude',
    nome: 'Claude Code',
    icone: '/assistentes/claude.svg',
    onde: 'No terminal, uma vez:',
    configuracao: (url, token) => `claude mcp add --transport http linkb2b ${url} --header "Authorization: Bearer ${token}"`,
  },
  {
    id: 'cursor',
    nome: 'Cursor',
    icone: '/assistentes/cursor.svg',
    onde: 'Em ~/.cursor/mcp.json:',
    configuracao: (url, token) => json({ mcpServers: { linkb2b: { url, headers: cabecalho(token) } } }),
  },
  {
    id: 'copilot',
    nome: 'GitHub Copilot',
    icone: '/assistentes/githubcopilot.svg',
    onde: 'No VS Code, em .vscode/mcp.json:',
    configuracao: (url, token) => json({ servers: { linkb2b: { type: 'http', url, headers: cabecalho(token) } } }),
  },
  {
    id: 'windsurf',
    nome: 'Windsurf',
    icone: '/assistentes/windsurf.svg',
    onde: 'Em ~/.codeium/windsurf/mcp_config.json:',
    configuracao: (url, token) => json({ mcpServers: { linkb2b: { serverUrl: url, headers: cabecalho(token) } } }),
  },
  {
    id: 'gemini',
    nome: 'Gemini CLI',
    icone: '/assistentes/googlegemini.svg',
    onde: 'Em ~/.gemini/settings.json:',
    configuracao: (url, token) => json({ mcpServers: { linkb2b: { httpUrl: url, headers: cabecalho(token) } } }),
  },
];
